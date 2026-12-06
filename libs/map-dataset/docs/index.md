# Map Dataset

Thư viện để tạo, liệt kê, tạo style, nhận diện (identify) và nhóm các layer bản đồ. Các package Vue và React dùng chung cùng một core (`@hungpvq/map-dataset`).

- Vue: `@hungpvq/vue-map-dataset`
- React: `@hungpvq/react-map-dataset`

Demo: [Vue](https://hung4564.github.io/demo-map/vue/) · [React](https://hung4564.github.io/demo-map/react/) · mã nguồn trong `apps/vue/demo-map` và `apps/react/demo-map`.

## Cài đặt

### Vue

```bash
npm install @hungpvq/vue-map-dataset @hungpvq/vue-map-core @hungpvq/map-dataset @hungpvq/map-core
```

Các peer package bạn cũng cần (thường đã được dùng trong các ứng dụng bản đồ thông thường):

```bash
npm install maplibre-gl @mdi/js @jamescoyle/vue-icon @hungpvq/vue-draggable @hungpvq/shared @hungpvq/shared-store @hungpvq/shared-log
```

### React

```bash
npm install @hungpvq/react-map-dataset @hungpvq/react-map-core @hungpvq/map-dataset @hungpvq/map-core
```

```bash
npm install maplibre-gl @mdi/js @mdi/react @hungpvq/react-draggable @hungpvq/shared @hungpvq/shared-store @hungpvq/shared-log
```

Import style một lần ở root của ứng dụng. Hãy dùng **đầy đủ** bộ style — các shared core **và** các framework adapter **và** draggable. Bỏ sót bất kỳ dòng nào sẽ khiến giao diện bản đồ, danh sách/menu/bảng hoặc các panel bị mất style.

**Vue**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';
```

**React**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-dataset/style.css';
import '@hungpvq/react-draggable/style.css';
```

**Đường dẫn import (breaking major):** các API theo domain nằm ở các subpath — ví dụ `createGeoJsonDataset` từ `@hungpvq/map-dataset/geojson`, highlight từ `@hungpvq/map-dataset/highlight`, attribute-table từ `@hungpvq/map-dataset/attribute-table`, `LIST_VIEW_MENU_*` từ `@hungpvq/map-dataset/menu`, `LayerSimpleMapboxBuild` từ `@hungpvq/map-dataset/style`. Root vẫn giữ `DatasetService`, các tree helper và các type `IDataset` dùng chung. Xem [Stable API](/map/core/stable-api).

## Thiết lập

Khởi tạo một lần với `installMapApp` (theme + UI tích hợp sẵn: legend, opacity, toggle show, **Add to group**, **Export**, **Attribute table**, trình chỉnh sửa style). Nếu không có bước này, các component đó sẽ không render. Ưu tiên dùng `installMapApp` thay vì chỉ dùng `createDatasetRegistryPlugin()`.

### Vue

```ts
import { createApp } from 'vue';
import { createStoreRegistryPlugin } from '@hungpvq/shared-store';
import { installMapApp } from '@hungpvq/vue-map-dataset';
import App from './App.vue';

const app = createApp(App);
app.use(createStoreRegistryPlugin());
installMapApp(app);
app.mount('#app');
```

### React

```ts
import { installMapApp } from '@hungpvq/react-map-dataset';

installMapApp();
```

## Tính năng

- Cây dataset: source, layer, list UI, identify, highlight, quản lý dữ liệu
- Danh sách layer: hiện/ẩn, độ mờ (opacity), xóa, kéo-thả nhóm
- Sắp xếp lại trong danh sách: **Move up** / **Move down**
- **Add to group** từ menu ngữ cảnh của layer
- Menu tùy chỉnh: extra / bottom / prebottom / context menu
- **Ẩn** / **vô hiệu hóa** menu từ dữ liệu layer **hoặc** state bên ngoài (Pinia, React context)
- Giao diện context-menu tùy chỉnh qua `setComponentMenuKey`
- Identify, trình chỉnh sửa style, legend
- **Xuất** các layer GeoJSON dưới dạng GeoJSON / KML / CSV / Shapefile
- **Bảng thuộc tính (Attribute table)** cho các thuộc tính feature GeoJSON (nhấp vào một dòng để zoom / highlight)

## Bắt đầu nhanh (Vue)

```vue
<template>
  <Map
    :mapId="mapId"
    @mapLoaded="onMapLoaded"
  >
    <LayerControl
      position="top-left"
      show
    >
      <template #endList="{ mapId }">
        <BaseMapCard :mapId="mapId" />
      </template>
    </LayerControl>
    <IdentifyControl position="top-right" />
    <ComponentManagementControl />
  </Map>
</template>

<script setup lang="ts">
import type { MapSimple } from '@hungpvq/map-core';
import { getUUIDv4 } from '@hungpvq/shared';
import { Map, BaseMapCard } from '@hungpvq/vue-map-core';
import { LayerControl, IdentifyControl, ComponentManagementControl, useMapDataset, useMapHighlight } from '@hungpvq/vue-map-dataset';
import { createRootDataset, createDatasetPartListViewUiComponentBuilder, createMultiMapboxLayerComponent } from '@hungpvq/map-dataset';
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';
import { createHighlightPart } from '@hungpvq/map-dataset/highlight';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';
import { onUnmounted, ref } from 'vue';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';

const mapId = ref(getUUIDv4());
const hl = useMapHighlight(mapId.value);
const unbind = hl.bindPointer({ click: false, hover: true });
onUnmounted(() => unbind());

function onMapLoaded(map: MapSimple) {
  const { addDataset } = useMapDataset(map.id);

  const dataset = createRootDataset('Sample');
  const list = createDatasetPartListViewUiComponentBuilder('Hanoi').setColor('#ff6b6b').build();
  const source = createDatasetPartGeojsonSourceComponent('source', {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'Hanoi' },
        geometry: { type: 'Point', coordinates: [105.8342, 21.0285] },
      },
    ],
  });
  const layer = createMultiMapboxLayerComponent('layer', [new LayerSimpleMapboxBuild().setStyleType('point').setColor(list.color).build()]);

  dataset.add(source);
  dataset.add(list);
  dataset.add(layer);
  dataset.add(createHighlightPart());
  addDataset(dataset);
}
</script>
```

## Bắt đầu nhanh (React)

```tsx
import type { MapSimple } from '@hungpvq/map-core';
import { Map, BaseMapCard } from '@hungpvq/react-map-core';
import { LayerControl, IdentifyControl, ComponentManagementControl, useMapDataset, useMapHighlight } from '@hungpvq/react-map-dataset';
import { createRootDataset, createDatasetPartListViewUiComponentBuilder, createMultiMapboxLayerComponent } from '@hungpvq/map-dataset';
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';
import { createHighlightPart } from '@hungpvq/map-dataset/highlight';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';
import { useEffect } from 'react';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-dataset/style.css';
import '@hungpvq/react-draggable/style.css';

function Page({ mapId }: { mapId: string }) {
  const hl = useMapHighlight(mapId);
  useEffect(() => {
    const unbind = hl.bindPointer({ click: false, hover: true });
    return unbind;
  }, [hl]);

  function onMapLoaded(map: MapSimple) {
    const { addDataset } = useMapDataset(map.id);
    const dataset = createRootDataset('Sample');
    const list = createDatasetPartListViewUiComponentBuilder('Hanoi').setColor('#ff6b6b').build();
    const source = createDatasetPartGeojsonSourceComponent('source', {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'Hanoi' },
          geometry: { type: 'Point', coordinates: [105.8342, 21.0285] },
        },
      ],
    });
    const layer = createMultiMapboxLayerComponent('layer', [
      new LayerSimpleMapboxBuild().setStyleType('point').setColor(list.color).build(),
    ]);

    dataset.add(source);
    dataset.add(list);
    dataset.add(layer);
    dataset.add(createHighlightPart());
    addDataset(dataset);
  }

  return (
    <Map
      mapId={mapId}
      onMapLoaded={onMapLoaded}
    >
      <LayerControl
        position="top-left"
        show
        endList={({ mapId }) => <BaseMapCard mapId={mapId} />}
      />
      <IdentifyControl position="top-right" />
      <ComponentManagementControl />
    </Map>
  );
}
```

Cách viết rút gọn cho một layer GeoJSON đầy đủ: [`createGeoJsonDataset`](./helper/QuickDatasetCreation.md).

Create-layer phân tích GIS và chuyển đổi hệ tọa độ (CRS) trong một [Web Worker](./worker.md). Vite / native ESM: không cần cấu hình (zero config). Webpack / CDN / static: `configureGisWorker({ url })` + `@hungpvq/map-dataset/geojson-worker`. Monorepo này cần `worker.format: 'es'` (+ `nxViteTsPaths` trong `worker.plugins`). Cài đặt các GIS peer tùy chọn khi sử dụng CreateControl — xem [CreateControl](./module/CreateControl.md).

## `src/extra` của domain so với `extra` của adapter

| Vị trí                                   | Vai trò                                                                                 | Được publish?                                                                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `libs/map-dataset/core/src/extra/`       | Các helper độc lập với framework (field builder, locale, …) cung cấp cho các domain entry | **Không** — không phải export của package; hãy dùng `@hungpvq/map-dataset` / `@hungpvq/map-dataset/<domain>` |
| `libs/vue\|react/map-dataset/src/extra/` | UI theo framework cho các menu action / condition context (`ToggleShow`, `DatasetMenuButton`, …) | Chỉ dùng nội bộ; được export có tên qua root của adapter                                    |

Import các builder, identify, menu protocol, GIS API của create-control từ `@hungpvq/map-dataset/...` — không bao giờ import từ các barrel `extra/` của adapter. Không đưa lại các re-export `builder` / `model` / `services` của domain code vào adapter.

**Các type kéo-thả của danh sách layer** (`LayerListItem`, `LayerListTreeNode`, `LayerListGroupTree`, `ListViewGroupRef`, `IListViewUI`, `IGroupListViewUI`) là các type export ổn định (Stable) trên `@hungpvq/map-dataset` — xem [List UI](./create-dataset/list.md) và [LayerControl](./module/LayerControl.md).

## Tiếp theo

- [GIS worker](./worker.md) — thiết lập ứng dụng npm so với Nx monorepo để việc phân tích + CRS không chạy trên main thread
- [Tạo dataset](./create-dataset/) — tree, source, layer, list UI
- [DeletePolicy](./helper/delete-policy.md) — các chính sách xóa cây dataset (`'root-on-empty'`, `'self'`, `'cascade'`)
- [Các component](./module/) — LayerControl, Identify, Highlight, DatasetControl, props / events
- [Menus](./create-dataset/with-helper-menu.md) — `createMenuBuilder`, `setHidden` / `setDisabled`, menu component tùy chỉnh
- [Events](./create-dataset/with-helper-event.md) — `toggleShow` / `changeOpacity` trên các node của danh sách
- [Bảng thuộc tính (Attribute table)](./create-dataset/attribute-table.md) — thuộc tính feature, nhấp để zoom
- [Xuất dữ liệu (Export)](./create-dataset/export.md) — GeoJSON / KML / CSV / Shapefile
- [Quản lý dữ liệu (Data Management)](./create-dataset/data-management.md) — bản ghi CRUD, storage adapter, đồng bộ bản đồ trực tiếp
- [Storage Adapters](./create-dataset/store.md) — `LocalStorageAdapter`, `HttpStorageAdapter`, `StagingStorageAdapter`
- [Workflow](./create-dataset/workflow.md) — các pipeline validation, enrich, prompt, confirm
- [Lịch sử (Undo / Redo)](./create-dataset/history.md) — ngăn xếp undo/redo cho các thay đổi dữ liệu
- [Draw Bridge](./create-dataset/draw-bridge.md) — kết nối `@hungpvq/map-draw` với `DataManagementComponent`
