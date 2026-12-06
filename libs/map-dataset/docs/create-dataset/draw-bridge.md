# Draw Bridge

Spatial bridge connecting interactive map drawing tools (**`@hungpvq/map-draw`**) to **`@hungpvq/map-dataset`** data management.

The Draw Bridge adapts the `MapDrawAction` contract from `@hungpvq/map-draw` to a dataset's `DataManagementComponent` without introducing a hard dependency between the two libraries. It routes map interactions—drawing points, polylines, or polygons, modifying vertices, and selecting features—directly into the dataset's workflow chains, validation steps, and data stores.

**Import:**
```ts
import type {
  DataManagementDrawBridge,
  DataManagementDrawBridgeOptions,
} from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';
```

---

## Architecture & Data Flow

```mermaid
flowchart LR
    User["User draws on Map<br/>(Point, Line, Polygon)"] --> DrawTool["MapDrawControl / Tool<br/>(@hungpvq/map-draw)"]
    DrawTool --> Bridge["DataManagementDrawBridge<br/>(createDataManagementDrawBridge)"]

    subgraph DataManagementPipeline ["DataManagement Pipeline"]
        Bridge -->|"addFeature(feature)"| ToRecord["toRecord(feature)"]
        ToRecord --> Workflow["WorkflowChain ('create', source: 'draw')"]
        Workflow -->|"Validate & Prompt"| Store["StorageAdapter (Local / Remote)"]
        Store -->|"Commit"| Sync["syncToSiblingSource()"]
    end

    Sync -->|"Live GeoJSON Update"| MapSource["MapLibre Sibling Source"]
    MapSource -->|"Rerender"| User
```

---

## Creating a Draw Bridge

```ts
import {
  createRootDataset,
  createDatasetPartGeojsonSourceComponent,
  createDatasetPartMapboxLayerComponent,
} from '@hungpvq/map-dataset';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';
import type { Feature } from 'geojson';

// 1. Create dataset with GeoJSON source & layers
const dataset = createRootDataset('Tree Inventory');
const source = createDatasetPartGeojsonSourceComponent('trees-src', {
  type: 'geojson',
  data: { type: 'FeatureCollection', features: [] },
});
const layer = createDatasetPartMapboxLayerComponent('trees-layer', {
  id: 'trees-layer',
  type: 'circle',
  paint: { 'circle-color': '#2A9D8F', 'circle-radius': 6 },
});
layer.dependsOn = [source.id];
dataset.add(source);
dataset.add(layer);

// 2. Add DataManagement leaf
const dm = createDatasetPartDataManagement('trees-dm');
dataset.add(dm);

// 3. Create Draw Bridge
const drawBridge = createDataManagementDrawBridge(dm, {
  toRecord: (feature: Feature) => ({
    id: feature.id as string,
    name: feature.properties?.name || 'Cây xanh mới',
    category: feature.properties?.category || 'Cổ thụ',
    lat: feature.geometry.type === 'Point' ? feature.geometry.coordinates[1] : undefined,
    lng: feature.geometry.type === 'Point' ? feature.geometry.coordinates[0] : undefined,
  }),
  toFeature: (record) => ({
    type: 'Feature',
    id: record.id,
    geometry: {
      type: 'Point',
      coordinates: [record.lng!, record.lat!],
    },
    properties: {
      name: record.name,
      category: record.category,
    },
  }),
});
```

---

## Integration with Map-Draw

The bridge object satisfies the contract expected by drawing controls and modules in `@hungpvq/map-draw`:

```ts
import { MapDrawModule } from '@hungpvq/vue-map-draw';
// or: import { MapDrawModule } from '@hungpvq/react-map-draw';

// Bind bridge to map-draw actions:
const drawActions = {
  selectFeature: (props, ctx) => drawBridge.selectFeature(props, ctx),
  addFeature: (feature, ctx) => drawBridge.addFeature(feature, ctx),
  updateFeature: (feature, ctx) => drawBridge.updateFeature(feature, ctx),
  deleteFeature: (feature, ctx) => drawBridge.deleteFeature(feature, ctx),
  redraw: (mapId) => drawBridge.redraw(mapId),
};
```

### Methods in `DataManagementDrawBridge<T>`

| Method                                  | Description                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `selectFeature({ point }, context)`     | Hit-tests a map click coordinate `[lng, lat]` against existing dataset features within `tolerancePx` bounds. |
| `addFeature(feature, context)`          | Converts drawn `Feature` to a record and executes the dataset's `create` workflow with `source: 'draw'`.     |
| `updateFeature(feature, context)`       | Updates geometry and properties of an existing record via the `update` workflow.                              |
| `deleteFeature(feature, context)`       | Deletes the specified feature and triggers the `delete` workflow.                                            |
| `redraw(mapId)`                         | Explicitly synchronizes the sibling GeoJSON map source to match the latest store state.                      |

---

## Configuration Options

`DataManagementDrawBridgeOptions<T>`:

| Option             | Type                               | Default              | Description                                                                        |
| ------------------ | ---------------------------------- | -------------------- | ---------------------------------------------------------------------------------- |
| `targetDataset`    | `IDataset`                         | `dm.dataset`         | Target dataset node to search for sibling GeoJSON sources, layers, and identify.   |
| `toRecord`         | `(feature: Feature) => Partial<T>` | Default mapper       | Maps a GeoJSON `Feature` to a typed data record. Extracts coordinates into fields. |
| `toFeature`        | `(record: T) => Feature`           | Default mapper       | Maps a typed data record back to a GeoJSON `Feature` for map rendering.            |
| `tolerancePx`      | `number`                           | `12`                 | Pixel click tolerance when hit-testing features during `selectFeature`.            |

---

## Identify Dataset Integration for Feature Selection

When selecting features for editing (`select`) or deleting (`delete`) on the map, `DataManagementDrawBridge` automatically delegates to the attached **`IdentifyComponent`** (`IIdentifyView`):

```mermaid
flowchart TD
    Click["User clicks coordinate [lng, lat]"] --> Bridge["drawBridge.selectFeature()"]
    Bridge --> AutoDetect{"IdentifyComponent present in dataset tree?"}
    
    AutoDetect -->|"Yes (findSiblingOrNearestLeaf)"| IdentifyPath["Call handleMultiIdentify([identifyView], mapId, screen)"]
    IdentifyPath --> Hit{"Features hit?"}
    Hit -->|"Yes"| FetchRec["Query dm.get(hitId) & return toFeature(rec)"]
    Hit -->|"No"| None["Return undefined (No feature selected)"]
    
    AutoDetect -->|"No"| None
```

1. **Auto-Discovery**: The bridge queries `findSiblingOrNearestLeaf(targetDataset, d => d.type === 'identify')`.
2. **Unified Hit-Testing**: By delegating to `IdentifyComponent.getFeatures(mapId, bbox)`, Draw respects the dataset's layer hierarchy, display configuration, and ID mappings without duplicating layer query logic.
3. **Data Record Resolution**: Once identified, the hit feature's ID is retrieved from the dataset's `DataManagementComponent`, ensuring the full typed record (including rich non-spatial attributes) is populated for editing.

---

## Workflow Context Flag (`source: 'draw'`)

When an action originates from map drawing, the bridge sets `source: 'draw'` in the execution context:

```ts
export type WorkflowContext<T> = {
  action: 'create' | 'update' | 'delete';
  record: Partial<T>;
  isNew: boolean;
  source: 'draw'; // Flag indicating origin from map drawing
  mapId: string;
};
```

This allows your `WorkflowChain` scenario router to distinguish between drawing on the map versus submitting a manual form modal:

```ts
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    {
      // Creation triggered by drawing on the map: coordinates already exist
      matcher: { action: 'create', source: 'draw' },
      chain: createWorkflowChain<PlaceRecord>()
        .prompt(async (ctx) => {
          // Open simplified prompt: only prompt for Name and Category
          return await openSimplePromptDialog(ctx);
        }),
    },
    {
      // Creation triggered from top toolbar: requires manual coordinate input
      matcher: { action: 'create', source: 'modal' },
      chain: createWorkflowChain<PlaceRecord>()
        .prompt(async (ctx) => {
          return await openFullCoordinateFormDialog(ctx);
        }),
    },
  ],
});
```

> [!TIP]
> If a user cancels the prompt modal after drawing a shape on the map, the workflow chain returns `null`, and the Draw Bridge cleanly cancels the shape without altering the dataset.
