# Khởi tạo tối giản (Minimal starter)

Lộ trình nhỏ gọn và hữu ích nhất: **một bản đồ + một layer GeoJSON inline**. Không cần GIS worker, không cần CreateControl, không cần draw.

Demo trực tiếp: [Vue `/#/minimal/`](https://hung4564.github.io/demo-map/vue/#/minimal/) · [React `/#/minimal`](https://hung4564.github.io/demo-map/react/#/minimal)

Liên quan: [Cài đặt từ npm](./install-from-npm.md) · [Bắt đầu](../index.md) · [Tạo Dataset nhanh](/map/dataset/helper/QuickDatasetCreation) · [GIS worker](/map/dataset/worker) (chỉ cần khi phân tích tệp / xử lý dữ liệu địa lý nặng)

## Cài đặt + CSS + registry

Ưu tiên dùng **gói meta** (đối với ứng dụng bên ngoài). Chi tiết: [Cài đặt từ npm](./install-from-npm.md).

**Vue**

```bash
npm install @hungpvq/vue-map maplibre-gl vue
```

```ts
import { installMapApp } from '@hungpvq/vue-map';
import '@hungpvq/vue-map/style.css';

installMapApp(app); // theme + dataset registry (toàn tiến trình)
```

**React**

```bash
npm install @hungpvq/react-map maplibre-gl react react-dom
```

```ts
import { installMapApp } from '@hungpvq/react-map';
import '@hungpvq/react-map/style.css';

installMapApp(); // gọi một lần mỗi ứng dụng — theme có phạm vi toàn tiến trình, không theo từng mapId
```

### CSS rời (không dùng gói meta)

Import **đầy đủ** bộ CSS (các core dùng chung + framework adapter + draggable). Các root JS barrel không tự kéo style — thiếu bất kỳ dòng nào sẽ khiến khung giao diện / LayerControl / các panel bị mất style.

**Vue**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';

import { installMapApp } from '@hungpvq/vue-map-dataset';
installMapApp(app);
```

**React**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-dataset/style.css';
import '@hungpvq/react-draggable/style.css';

import { installMapApp } from '@hungpvq/react-map-dataset';
installMapApp();
```

> **Đa bản đồ (Multi-map):** các _instance_ bản đồ được tách theo `mapId`, nhưng theme giao diện (`bootstrapMapTheme`) và kết nối `getMap` nền tảng (`registerMapAccessor`) mặc định có phạm vi **toàn tiến trình (process-global)**. Xem [Map store](./map-store.md#multi-map-caveats-apps-with-map-a--map-b).

Ưu tiên dùng `installMapApp` thay vì chỉ gọi riêng `createDatasetRegistryPlugin()`. Chỉ sử dụng plugin khi bạn cần giao diện registry **mà không** khởi tạo theme. Về theme: bỏ qua bằng `{ theme: false }` nếu ứng dụng đã gọi `bootstrapMapTheme('auto')`.

**Không** cần `@hungpvq/map-dataset/vite` / `mapDatasetGisWorker()` cho lộ trình này.

Peers: xem [Peers và dung lượng bundle](./peers-and-bundle.md) (bộ tối giản so với các peer GIS tùy chọn của CreateControl).

## Phím tắt

Với cấu hình props mặc định của `Map` (`keyboardShortcuts` là true):

- **Esc** — đóng panel bản đồ đang mở trên cùng
- **`/`** — mở LayerControl và focus vào ô tìm kiếm layer

Tắt tính năng này: `:keyboard-shortcuts="false"` / `keyboardShortcuts={false}`.

## Vue

```vue
<script setup lang="ts">
import type { MapSimple } from '@hungpvq/map-core';
import { Map } from '@hungpvq/vue-map-core';
import { LayerControl, useMapDataset } from '@hungpvq/vue-map-dataset';
import { createGeoJsonDataset } from '@hungpvq/map-dataset/geojson';
import type { FeatureCollection } from 'geojson';

const sample: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'A' },
      geometry: { type: 'Point', coordinates: [106.7, 10.8] },
    },
  ],
};

function onMapLoaded(map: MapSimple) {
  const { addDataset } = useMapDataset(map.id);
  addDataset(
    createGeoJsonDataset({
      name: 'Sample points',
      geojson: sample,
      type: 'point',
      color: '#e74c3c',
    }),
  );
}
</script>

<template>
  <Map @mapLoaded="onMapLoaded">
    <LayerControl
      position="top-left"
      show
    />
  </Map>
</template>
```

## React

Gọi `useMapDataset()` ở cấp cao nhất của component (theo Rules of Hooks). Khi bản đồ tải xong, gọi `setMapId` rồi `addDataset` — `setMapId` chạy đồng bộ nên cả hai hoạt động tốt trong cùng một callback.

```tsx
import type { MapSimple } from '@hungpvq/map-core';
import { Map } from '@hungpvq/react-map-core';
import { LayerControl, useMapDataset } from '@hungpvq/react-map-dataset';
import { createGeoJsonDataset } from '@hungpvq/map-dataset/geojson';
import type { FeatureCollection } from 'geojson';

const sample: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'A' },
      geometry: { type: 'Point', coordinates: [106.7, 10.8] },
    },
  ],
};

export function MinimalMap() {
  const { addDataset, setMapId } = useMapDataset();

  function onMapLoaded(map: MapSimple) {
    setMapId(map.id);
    void addDataset(
      createGeoJsonDataset({
        name: 'Sample points',
        geojson: sample,
        type: 'point',
        color: '#e74c3c',
      }),
    );
  }

  return (
    <Map onMapLoaded={onMapLoaded}>
      <LayerControl
        position="top-left"
        show
      />
    </Map>
  );
}
```

## Tối giản so với bộ GIS đầy đủ

| Nhu cầu                                                           | Sử dụng                                                                                      |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| FeatureCollection inline / dữ liệu nhỏ trong bộ nhớ               | **Trang này** (không cần worker)                                                             |
| Tải lên KML/SHP/CSV, tệp lớn, phân tích ngoài luồng chính         | [GIS worker](/map/dataset/worker) + CreateControl + [peer tùy chọn](./peers-and-bundle.md)   |
| Vẽ / chỉnh sửa hình học                                           | [Draw](/map/draw/) (Vue đầy đủ + React mount/save)                                           |
| Trải nghiệm Identify / style / bảng thuộc tính                    | Các control Dataset + `installMapApp` / plugin registry                                      |
| Vấn đề cài đặt / peer / CSS (ứng dụng bên ngoài)                  | [Cài đặt từ npm](./install-from-npm.md)                                                      |
