# Data Management

CRUD and state management for dataset records using the **Composite IDataset** architecture, pluggable **Stores** (Local, HTTP, Remote-First, Optimistic), **Workflows** with modal prompt dialogs, **Draft Mode** buffering, **History Rollback** (Undo, Redo, Checkpoints), **Source Sync Adapters** (GeoJSON & Vector Tiles), standardized **mitt Event Helper**, batch mutations with atomic undo, and interactive **Map Editing** with pluggable draw adapters.

Import the full API from `@hungpvq/map-dataset/data-management`.

---

## Dedicated Documentation by Subsystem

For in-depth APIs, configuration options, and focused code examples of each individual part type, see the dedicated documentation files:

| Subsystem | Scope & Role | Dedicated Guide |
| --- | --- | --- |
| **Workflow** | Composable step-by-step pipeline execution, scenario routing, validators, and prompt modals | [Workflow Guide](./workflow.md) |
| **History Manager** | Operational undo/redo stacks, dirty state detection, uncommitted rollback, and transaction commit | [History Manager Guide](./history.md) |
| **Data Store** | Local in-memory, RESTful HTTP, optimistic UI updates, and remote-first synchronization | [Data Store Guide](./store.md) |
| **Draw Bridge** | Spatial bridge connecting `@hungpvq/map-draw` drawing tools directly to CRUD pipelines | [Draw Bridge Guide](./draw-bridge.md) |

---

## Architecture & Layer Stack

The data management architecture is designed as a decoupled, multi-layered system centered around the **Composite IDataset** pattern. Each responsibility (storage, workflow validation, draft buffering, map synchronization, map interaction, history) is encapsulated in an isolated part node.

```mermaid
flowchart TD
  subgraph Presentation ["Presentation & UI Layer"]
    UI["DatasetDataManagementViewer (Vue / React)"]
    Menu["attachDataManagementMenuToLists (Layer Menu)"]
    Registry["UniversalRegistry & ComponentManagementControl"]
  end

  subgraph Composite ["DataManagement Composite Layer"]
    DM["DataManagementComponent (type: 'data-management')"]
    Events["createWithEventHelper (mitt event emitter)"]
  end

  subgraph Workflow ["Workflow & Validation Layer"]
    WF["DataWorkflow (type: 'data-workflow')"]
  end

  subgraph AdapterTier ["Persistence StorageAdapter Layer"]
    Adapter["StorageAdapterPart (type: 'storage-adapter')"]
    Local["LocalStorageAdapter (In-Memory / LocalStorage)"]
    HTTP["HttpStorageAdapter (RESTful API / Custom Endpoints)"]
    Adapter --> Local
    Adapter --> HTTP
  end

  subgraph HistoryTier ["History Stacks Layer"]
    HM["HistoryManager (type: 'history-manager')"]
  end

  subgraph MapSync ["Live Map Synchronization"]
    SiblingSource["Sibling GeoJSON Source (live map update)"]
  end

  UI --> DM
  DM --> Events
  Menu --> Registry
  Registry --> UI

  DM -->|findSiblingOrNearestLeaf| WF
  DM -->|findSiblingOrNearestLeaf| Adapter
  DM -->|findSiblingOrNearestLeaf| HM
  DM -->|findSiblingOrNearestLeaf| SiblingSource
  SiblingSource --> MapLibre["MapLibre GL Source (type: geojson)"]
```

### Layer Responsibilities & Key Principles

1. **Decoupled Architecture (`DataManagementComponent` + `StorageAdapter`)**:
   - **`StorageAdapterPart` (`type: 'storage-adapter'`)**: Raw persistence driver responsible solely for CRUD operations (`list`, `get`, `create`, `update`, `delete`, batch operations). Pluggable backends: Local, HTTP.
   - **`DataManagementComponent` (`type: 'data-management'`)**: Composite node coordinating `storage-adapter`, `data-workflow`, `history-manager`, draft staging, optimistic updates, and emitting standard events (`record:*`, `batch:*`, `draft:*`, `history:*`).

2. **Dataset Tree Auto-Resolution (`findSiblingOrNearestLeaf`)**:
   Parts participate in the Dataset Tree as first-class `IDataset` nodes. All resolution between components is strictly performed using `findSiblingOrNearestLeaf` (BFS local children first, climbing to parent siblings when needed). No arbitrary tree queries (`findAllComponentsByType` is removed).

3. **Standardized Event System (`createWithEventHelper` / `mitt`)**:
   Replaces custom event emitters with a standardized `mitt` wrapper. Components subscribe via `dm.on(event, handler)` and `dm.off(event, handler)`.
   - Record mutations: `record:created`, `record:updated`, `record:deleted`.
   - Batch mutations: `batch:created`, `batch:updated`, `batch:deleted`.
   - Draft lifecycle: `draft:changed`, `draft:committed`, `draft:discarded`.
   - State & History: `history:changed`, `error`.

4. **Batch Mutations & Atomic Undo**:
   Stores and `DataManagementComponent` support `batchCreate`, `batchUpdate`, and `batchDelete`. The `HistoryManager` records batch operations as atomic history entries, ensuring that calling `undo()` rolls back the entire batch in a single step.

---

## Operation Lifecycles & Sequence Diagrams

### 1. Direct Mutation Flow (Create / Update / Delete)

In direct mode (default), user or UI actions pass through validation, update the store, record history, and push data directly to the map:

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as DatasetDataManagementViewer
  participant DM as DataManagementComponent
  participant WF as DataWorkflow
  participant Store as DataStore (Local / HTTP)
  participant HM as HistoryManager
  participant Sibling as Sibling GeoJSON Source
  participant Map as MapLibre GL Source

  User->>UI: Submit Form / Click Map in Add Mode
  UI->>DM: dm.create(record, map)
  DM->>WF: execute(action, record)
  WF->>WF: Run validators & onPrompt modal
  WF-->>DM: Validated record payload
  DM->>Store: store.create(record)
  Store-->>DM: Created record with ID
  DM->>HM: recordMutation({ action, record, prevRecord })
  DM->>Sibling: syncToSiblingSource(map)
  Sibling->>Map: source.updateData(map, featureCollection)
  DM-->>UI: Updated record list & map refreshed
```

### 2. Draft Mode Lifecycle (`withDraft(true)`)

When draft mode is enabled, mutations are isolated in a staging buffer until the user decides to persist or discard them:

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as Viewer (Draft Buffer)
  participant DM as DataManagementComponent
  participant Draft as DraftStore
  participant Store as Persistent Store
  participant Sibling as Sibling GeoJSON Source
  participant Map as MapLibre GL Source

  User->>UI: Add / Edit / Delete items
  UI->>DM: dm.create(record)
  DM->>Draft: draft.create(record) (staged in-memory)
  Draft-->>UI: draftCount increases (e.g., 2 pending)
  Note over UI,Draft: Changes NOT written to Persistent Store yet

  alt Commit Draft
    User->>UI: Click "Commit Draft"
    UI->>DM: dm.commit(map)
    DM->>Store: Flush all staged creates/updates/deletes
    Store-->>DM: Persisted
    DM->>Draft: Clear draft buffer
    DM->>Sibling: syncToSiblingSource(map)
    Sibling->>Map: Update map source & bounds
  else Discard Draft
    User->>UI: Click "Discard"
    UI->>DM: dm.discard(map)
    DM->>Draft: Clear draft buffer
    DM->>Sibling: syncToSiblingSource(map)
    Sibling->>Map: Reset map to persistent store state
  end
```

---

## Batch Operations & Atomic Undo

```ts
// 1. Batch Create
const newPoints = [
  { name: 'Point A', geometry: { type: 'Point', coordinates: [105.81, 21.01] } },
  { name: 'Point B', geometry: { type: 'Point', coordinates: [105.82, 21.02] } },
];
await dm.batchCreate(newPoints, map);

// 2. Batch Update
await dm.batchUpdate([
  { id: '1', name: 'Updated A' },
  { id: '2', name: 'Updated B' },
], map);

// 3. Batch Delete
await dm.batchDelete(['1', '2'], map);

// 4. Atomic Undo
// Reverts all items in the batch simultaneously in a single step!
await dm.undo(map);
```

---

## 4 Concrete Dataset Patterns

The data management architecture supports 4 primary dataset patterns showcasing core GIS editing flows:

| Pattern | Factory Function | Store Backend | Draft Mode | Overlay Color | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Display-Only** | `createDemoDisplayOnlyPlacesDataset` | None (Static) | No | `#0d9488` (Teal) | Pure read-only GeoJSON points. No DataManagement overhead or edit menus. |
| **2. Direct Edit** | `createDemoDirectEditPlacesDataset` | `LocalStore` | No | `#2563eb` (Royal Blue) | Instant local edits with automatic `localStorage` persistence and map sync. |
| **3. Draft-Managed** | `createDemoDraftManagedPlacesDataset` | `LocalStore` | **Yes** | `#d97706` (Amber) | Mutations held in draft buffer; requires explicit commit or discard. |
| **4. API-Managed** | `createDemoApiManagedPlacesDataset` | `HttpStore` | No | `#7c3aed` (Violet) | Full async REST API persistence with mock/real endpoints and pagination. |

> [!NOTE]
> **Pattern 5 (Delta Overlay)** for vector-tile feature-state masking is temporarily parked while focusing on the 4 primary editing patterns.

### Pattern 1: Display-Only Dataset (Read-Only)

A lightweight dataset that visualizes GeoJSON features with toggle and bounding capabilities, but omits editing parts:

```ts
import {
  createDatasetPartBoundComponent,
  createDatasetPartListViewUiComponentBuilder,
  createMultiMapboxLayerComponent,
  createRootDataset,
  type IDataset,
} from '@hungpvq/map-dataset';
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';
import {
  createMenuItemToggleShow,
  createMenuItemToBoundActionForList,
} from '@hungpvq/map-dataset/menu';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';

export function createDisplayOnlyDataset(): IDataset {
  const root = createRootDataset('Display Only Places');

  const source = createDatasetPartGeojsonSourceComponent('disp-source', {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        id: '1',
        geometry: { type: 'Point', coordinates: [105.85, 21.03] },
        properties: { id: '1', name: 'Hanoi Opera House' },
      },
    ],
  });

  const list = createDatasetPartListViewUiComponentBuilder('Display Only Places').build();
  list.color = '#0d9488';
  list.addMenus([createMenuItemToggleShow(), createMenuItemToBoundActionForList()]);

  const layer = createMultiMapboxLayerComponent('disp-layer', [
    new LayerSimpleMapboxBuild().setStyleType('point').setColor(list.color).build(),
  ]);

  root.add(list);
  root.add(source);
  root.add(layer);
  return root;
}
```

### Pattern 2: Direct Edit Dataset (Local Store)

Direct editing with `LocalStore` where every create, update, or delete immediately mutates the store and updates the map:

```ts
import { createDatasetPartLocalStorageAdapter } from '@hungpvq/map-dataset/adapters';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';
import {
  createDatasetPartWorkflow,
  DataWorkflow,
} from '@hungpvq/map-dataset/workflow';

const workflow = new DataWorkflow({
  validators: [(rec) => (!rec.name?.trim() ? 'Name is required' : true)],
});

const adapter = createDatasetPartLocalStorageAdapter('places-store', {
  persistKey: 'places-local',
  initData: [{ id: '1', name: 'Hoan Kiem Lake', geometry: { type: 'Point', coordinates: [105.85, 21.02] } }],
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('Direct Edit Places');

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);
attachDataManagementMenuToLists(rootDataset);
```

### Pattern 3: Draft-Managed Dataset (`withDraft(true)`)

Enables the staging buffer using `{ draft: true }` or `.withDraft(true)`. Mutations remain in draft until committed or discarded:

```ts
const adapter = createDatasetPartLocalStorageAdapter('places-store', {
  persistKey: 'places-draft-mode',
  initData: [{ id: '1', name: 'Temple of Literature', geometry: { type: 'Point', coordinates: [105.83, 21.02] } }],
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('Draft Managed Places', { draft: true });

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);

// User checks staged items
const draftItems = dm.getDraftItems();

// User commits pending changes to store and syncs map
await dm.commit(map);

// Or abandons pending changes
await dm.discard(map);
```

### Pattern 4: API-Managed Dataset (`HttpStore`)

Integrates with a RESTful backend API (or mock `fetch`) supporting full pagination and remote mutations:

```ts
const adapter = createDatasetPartHttpStorageAdapter('places-http-store', {
  baseUrl: '/api/v1/places',
  geometryField: 'geometry',
  query: { page: 'page', pageSize: 'limit' },
  // Custom fetch handler (e.g., auth tokens, mock fetch)
  fetch: myCustomFetch,
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('API Managed Places');

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);
```

---

## Dynamic UI & Menu Attachment (`attachDataManagementMenuToLists`)

### Purpose

In complex GIS applications, users interact with datasets through the layer list (`LayerControl`). Instead of hardcoding UI buttons for every layer, `attachDataManagementMenuToLists` automatically traverses a dataset tree, detects interactive layers, and appends the following actions to each layer's ⋮ menu:

1. **Data Management (`createMenuItemDataManagement`)**: Launches `DatasetDataManagementViewer` inside a draggable floating modal (`ComponentManagementControl`).
2. **Fill Bound (`createMenuItemToBoundActionForList`)**: Zooms and pans the map to fit the layer's bounding box.

```mermaid
flowchart LR
  subgraph DatasetTree ["Dataset Hierarchy"]
    Root["Root Dataset"] --> List1["2. Direct Edit Places (WithList)"]
    Root --> List2["3. Draft Managed Places (WithList)"]
    Root --> List3["5. Delta Overlay (Base) (WithList)"]
    Root --> Delta["Draft Changes (Delta) (WithList)"]
  end

  subgraph AttachmentProcess ["attachDataManagementMenuToLists"]
    Filter{"Is List valid & not Draft Overlay?"}
    AttachDM["Add 'Data Management' Menu"]
    AttachBound["Add 'Fill Bound' Menu"]
  end

  List1 --> Filter
  List2 --> Filter
  List3 --> Filter
  Delta -. Skipped .-> Filter

  Filter -- Yes --> AttachDM
  Filter -- Yes --> AttachBound
```

### Implementation Details

The attachment helper inspects children conforming to `WithList`. To avoid confusing recursion, it skips secondary delta overlay layers (names starting with `'Draft Changes'`):

```ts
import {
  createMenuItemDataManagement,
  attachDataManagementMenuToLists,
} from '@hungpvq/demo-map-datasets';

// Automatically attach to all eligible lists under a root dataset
attachDataManagementMenuToLists(rootDataset);
```

### Component Registration

For the menu action to open the viewer, register the viewer component with `UniversalRegistry`:

```ts
import { UniversalRegistry } from '@hungpvq/vue-map-core'; // or @hungpvq/react-map-core
import { DEMO_DATASET_DATA_MANAGEMENT_KEY } from '@hungpvq/demo-map-datasets';
import DatasetDataManagementViewer from './components/DatasetDataManagementViewer.vue';

UniversalRegistry.registerComponent(
  DEMO_DATASET_DATA_MANAGEMENT_KEY,
  DatasetDataManagementViewer,
);
```

---

## Pluggable Stores

Four distinct store implementations are provided to fit different persistence models:

### LocalStore
In-memory or `localStorage` persistence. Supports automatic spatial bounding and search filtering.

```ts
import { createDatasetPartLocalStorageAdapter } from '@hungpvq/map-dataset/adapters';

dm.add(createDatasetPartLocalStorageAdapter('local', {
  persistKey: 'places-cache',
  initData: [{ id: '1', name: 'Hanoi', geometry: { type: 'Point', coordinates: [105.85, 21.03] } }],
}));
```

### HttpStore
RESTful API store supporting standard `{ data, meta }` or custom paginated endpoints via `parseList` / `parseItem` / `serializeBody`.

```ts
import { createDatasetPartHttpStorageAdapter } from '@hungpvq/map-dataset/adapters';

dm.add(createDatasetPartHttpStorageAdapter('http', {
  baseUrl: '/api/v1/places',
  query: { page: 'page', pageSize: 'limit' },
}));
```

### Optimistic Mode
Applies mutations to the stateful DataStore immediately for instant UI feedback. Persists to the storage adapter in the background; if the operation fails, automatically rolls back state to the previous snapshot via `HistoryManager`.

```ts
import { createDatasetPartHttpStorageAdapter } from '@hungpvq/map-dataset/adapters';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';

const adapter = createDatasetPartHttpStorageAdapter('parcels-store', {
  baseUrl: '/api/v1/places',
});
const history = createDatasetPartHistoryManager('parcels-history', { maxHistory: 50 });
const dm = createDatasetPartDataManagement('parcels', { optimistic: true });

root.add(adapter);
root.add(history);
root.add(dm);
```
```

---

## Workflows, Chains & Scenario Routing

Workflows intercept data operations (`create`, `update`, `delete`) before they reach persistence stores. They support sequential pipeline chains (`WorkflowChain`) and conditional scenario routing (`.when(...)`):

### Scenario-Driven Pipeline Chains

A workflow can route distinct execution chains depending on the action (`create`, `update`, `delete`), trigger source (`draw`, `modal`, `batch`), or custom predicates:

```ts
import {
  DataWorkflow,
  createWorkflowChain,
  createDatasetPartWorkflow,
} from '@hungpvq/map-dataset/workflow';

const workflow = new DataWorkflow<PlaceRecord>()
  // 1. Scenario: DELETE -> Confirmation prompt dialog
  .when('delete', (chain) =>
    chain
      .confirm(async (ctx) => {
        // Return true to proceed, false/null to cancel
        return await showDeleteConfirmationModal(ctx);
      })
      .tap((rec, ctx) => console.log('Deleted:', rec.id)),
  )

  // 2. Scenario: CREATE from MAP DRAW -> Prompt for missing fields, validate & enrich
  .when({ action: 'create', source: 'draw' }, (chain) =>
    chain
      .prompt(async (ctx) => {
        // Open modal popup for drawn feature; return null if cancelled
        return await showPlaceDetailsModal(ctx);
      })
      .validate((rec) => (!rec.name || rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({
        ...rec,
        description: rec.description || `Drawn on map at ${new Date().toLocaleTimeString()}`,
      })),
  )

  // 3. Scenario: CREATE from MODAL -> Fields already filled, run validation & enrich
  .when({ action: 'create', source: 'modal' }, (chain) =>
    chain
      .validate((rec) => (!rec.name || rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({ ...rec, createdAt: Date.now() })),
  )

  // 4. Scenario: UPDATE -> Validate & update audit timestamp
  .when('update', (chain) =>
    chain
      .validate((rec) => (rec.name && rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({ ...rec, updatedAt: Date.now() })),
  )

  // 5. Default fallback chain for batch import or unhandled triggers
  .default((chain) =>
    chain.enrich((rec) => ({ ...rec, batchSource: 'import' })),
  );

dm.add(createDatasetPartWorkflow('main-workflow', workflow));
```

### WorkflowChain Methods

A `WorkflowChain` executes functional steps sequentially. If any step returns `null` or `false`, the operation is aborted:
- `.pipe(step)`: Raw step `(record, ctx) => Promise<Partial<T> | boolean | void | null>`.
- `.validate(validator)`: Throws an `Error` if the validator returns `false`, `string`, or `string[]`.
- `.prompt(prompter)`: Prompts the user (modal dialog). Returning `null` or `false` aborts the pipeline.
- `.confirm(confirmer)`: Boolean confirmation check (e.g. before deletion). Returning `false` or `null` aborts.
- `.enrich(enricher)`: Transforms or merges fields into the record (timestamps, defaults, audit metadata).
- `.tap(fn)`: Non-mutating side-effect (logging, telemetry).

### Pre-built Workflow Helpers

- `createPassThroughWorkflowPart(name?)`: Default pass-through (no prompts or validation).
- `createSimpleWorkflowPart(name, { validate, validators })`: Pre-configured with validation functions without modal prompts.
- `createPromptModalWorkflowPart(name, options)`: Pre-configured with modal prompt callback and optional validators.

---

## History Rollback & Checkpoints

Tracks mutations (`create`, `update`, `delete`) and allows undoing, redoing, and reverting to checkpoints:

```ts
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';

dm.add(createDatasetPartHistoryManager('history', { maxHistory: 100 }));

// Undo the last action (reverts store and syncs map)
const undone = await dm.undo(map);

// Redo the last undone action
const redone = await dm.redo(map);

// Create a named checkpoint
const cp = dm.createCheckpoint('initial_import');

// Roll back all actions since the checkpoint
const revertedEntries = await dm.rollbackToCheckpoint('initial_import', map);
```

---

## External Map Drawing & User Interface Decoupling

`@hungpvq/map-dataset` does **not** integrate default drawing flows, editing toolbars, or map click interceptors. Map interactions and UI are strictly externalized:
- **Map Drawing & Spatial Editing**: Handled by external drawing controls such as `@hungpvq/map-draw` (e.g. `DrawControl`, `useMapDraw`).
- **Data Integration Bridge**: Decoupled drawing systems communicate with `DataManagementComponent` via the standardized `DataManagementDrawBridge` interface.
- **UI Management**: Dialogs and popups (e.g., `DatasetDataManagementViewer`) provide form modals, history undo/redo, draft commits, and batch controls without coupling to internal map editor modes.

### DataManagementDrawBridge Interface

To allow external map drawing tools (such as `@hungpvq/map-draw`) to interact seamlessly with any `DataManagementComponent` without tight coupling, `@hungpvq/map-dataset/data-management` defines the `DataManagementDrawBridge` contract (implemented in `@hungpvq/demo-map-datasets` via `createDataManagementDrawBridge`):

```ts
import type { DataManagementDrawBridge } from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';

const drawBridge: DataManagementDrawBridge = createDataManagementDrawBridge(dm, {
  tolerancePx: 12,
});

// 1. Select a feature by click coordinate (2-phase hit testing)
const hit = await drawBridge.selectFeature([105.85, 21.03]);
if (hit) {
  console.log('Selected record:', hit.record.id, hit.feature);
}

// 2. Add drawn geometry into data management
await drawBridge.addFeature({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [105.85, 21.03] },
  properties: { name: 'New Drawn Place', category: 'Park' },
});

// 3. Update existing feature
await drawBridge.updateFeature({
  type: 'Feature',
  id: 'hn-1',
  geometry: { type: 'Point', coordinates: [105.86, 21.04] },
  properties: { id: 'hn-1', name: 'Updated Place' },
});

// 4. Delete feature
await drawBridge.deleteFeature('hn-1');
```

#### Key Capabilities of DrawBridge:
1. **2-Phase Hit Testing**:
   - *Phase 1 (Visual)*: Queries rendered MapLibre layers at point coordinate (`map.queryRenderedFeatures`).
   - *Phase 2 (Spatial Fallback)*: Performs point proximity distance matching and polygon ray-casting point-in-polygon checks when visual layers are not queryable.
2. **Draft Buffer Awareness**: If the dataset has `withDraft(true)`, mutations are staged directly into the draft buffer rather than instantly committed.
3. **Dynamic BBox Synchronization**: Automatically keeps sibling `BoundPart` up to date via `resolveDatasetBbox`.

---

## UI Presentation & Internationalization (i18n)

### BaseButton Standard
Inside application popups, sidebars, modals, and management viewers (such as `DatasetDataManagementViewer`), generic button elements must use **`BaseButton`** from `@hungpvq/vue-ui-core` / `@hungpvq/react-ui-core`.
> [!IMPORTANT]
> `MapControlButton` is strictly reserved for map canvas chrome buttons placed inside the `#control` slot of `ModuleContainer`. All forms, popups, and toolbar actions within draggable dialogs must use `BaseButton` (`filled`, `outlined`, `text`, or `plain`).

### Localization in UI Components

For UI components (such as `DatasetDataManagementViewer` in demo applications), localization catalogs for English and Vietnamese are registered via `@hungpvq/demo-map-datasets`:

```ts
import { registerDemoDataManagementLocales } from '@hungpvq/demo-map-datasets';
import { useLang } from '@hungpvq/vue-map-core'; // or @hungpvq/react-map-core

const { registerLocale } = useLang(mapId);
registerDemoDataManagementLocales(mapId, registerLocale);
```

Available keys under the `map.data-management` namespace in the demo catalog:
- `title`: Window / popup title.
- `section-actions`, `section-history`, `section-draft`, `section-items`: Section header labels (supports `{count}` interpolation).
- `action-create`, `action-add`, `action-import`, `action-clear-all`, `action-fill-bound`, `action-zoom`: Action button text.
- `action-undo`, `action-redo`, `action-save-checkpoint`, `action-rollback`: History control buttons.
- `action-commit`, `action-discard`: Draft buffer controls.
- `field-name`, `field-name-placeholder`, `field-category`, `field-description`: Modal form labels and placeholders.

---

## React Integration Guide

Because `@hungpvq/map-dataset/data-management` is written in vanilla TypeScript with zero DOM/framework lock-in, it works identically in **React** applications:

```tsx
import { useCallback, useRef, useState } from 'react';
import type { MapSimple } from '@hungpvq/map-core';
import {
  createDataManagementBuilder,
  type DataManagementComponent,
} from '@hungpvq/map-dataset/data-management';
import { DataWorkflow } from '@hungpvq/map-dataset/workflow';

export function MyReactMapComponent() {
  const dmRef = useRef<DataManagementComponent | null>(null);
  const promptResolveRef = useRef<((val: any) => void) | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: '' });
  const [canUndo, setCanUndo] = useState(false);

  // Workflow onPrompt opens React dialog
  const openPrompt = useCallback((ctx: any) => {
    return new Promise((resolve) => {
      promptResolveRef.current = resolve;
      setForm({ name: ctx.record.name ?? '', category: ctx.record.category ?? '' });
      setModalOpen(true);
    });
  }, []);

  const handleModalSubmit = () => {
    setModalOpen(false);
    promptResolveRef.current?.(form); // resolves payload to workflow pipeline
  };

  const handleModalCancel = () => {
    setModalOpen(false);
    promptResolveRef.current?.(false); // cancels creation/update
  };

  const onMapLoaded = useCallback(async (map: MapSimple) => {
    const workflow = new DataWorkflow({
      onPrompt: openPrompt,
      validators: [(rec) => (!rec.name ? 'Name is required' : true)],
    });

    const adapter = createDatasetPartLocalStorageAdapter('react-places-store', {
      persistKey: 'react-places',
      initData: [],
    });
    const history = createDatasetPartHistoryManager('react-places-history', { maxHistory: 50 });
    const workflowPart = createDatasetPartWorkflow('react-places-workflow', workflow);
    const dm = createDatasetPartDataManagement('React Places', { draft: true });

    root.add(adapter);
    root.add(history);
    root.add(workflowPart);
    root.add(dm);

    dmRef.current = dm;
  }, [openPrompt]);

  const onAddPoint = async () => {
    if (!dmRef.current) return;
    await dmRef.current.create({
      name: 'New Point',
      geometry: { type: 'Point', coordinates: [105.85, 21.03] },
    });
    setCanUndo(dmRef.current.getHistoryManager()?.canUndo() ?? false);
  };

  return (
    <div>
      <button onClick={onAddPoint}>+ Add Point</button>
      <button onClick={() => dmRef.current?.commit()}>Commit Draft</button>
      <button onClick={() => dmRef.current?.discard()}>Discard</button>
    </div>
  );
}
```
