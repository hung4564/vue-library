# Cài đặt từ npm (ứng dụng bên ngoài)

Hướng dẫn dành cho **các ứng dụng bên ngoài monorepo này** cài đặt `@hungpvq/*` từ npm registry (dự án mới).

Liên quan: [Bắt đầu](../index.md) · [Minimal starter](./minimal-starter.md) · [Peers và bundle](./peers-and-bundle.md) · [Stable API](./stable-api.md) · [Thử với consumer cục bộ](./try-local-consumers.md) (`file:` → `vue-3-test-map` / `react-demo-map` ngang hàng)

## Cần cài đặt gì

**Khuyến nghị — gói meta** (tự kéo map-core, map-dataset, framework adapters, draggable, shared):

```bash
# Vue
npm install @hungpvq/vue-map maplibre-gl vue

# React
npm install @hungpvq/react-map maplibre-gl react react-dom
```

`maplibre-gl` và framework vẫn là **peers** (chỉ có một instance duy nhất trong ứng dụng). Không để xảy ra tình trạng có bản sao thứ hai lồng bên dưới `@hungpvq/*`.

### Nhóm phiên bản

Các gói bản đồ phát hành cùng nhau dưới tag `map@{version}` (nhóm cố định). Nên đồng bộ `@hungpvq/map-*` / `vue-map-*` / `react-map-*` trên **cùng phiên bản minor**. Các gói meta khai báo dải `^` trên toàn stack; hãy pin phiên bản hoặc dùng lockfile nếu bạn cần kiểm soát chặt chẽ hơn.

## Import từ Meta so với Domain

| Từ gói meta (`@hungpvq/vue-map` / `react-map`)                | Vẫn import từ các gói domain                                                  |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `installMapApp` (+ Vue `createMapAppPlugin`)                  | UI: `Map`, các control → `vue-map-core` / `react-map-core`                    |
| `./style.css` (toàn bộ CSS khung)                             | Dataset UI: `LayerControl`, hooks → `vue-map-dataset` / `react-map-dataset`   |
| Các dependency bắc cầu (core, dataset, draggable, shared, icons) | Builders / types: `@hungpvq/map-core`, `@hungpvq/map-dataset` (và các subpath) |

Gói meta là một **gói cài đặt + khởi tạo**, không phải là barrel export mọi component.

## Khởi tạo (một lần cho mỗi ứng dụng)

```ts
// Vue
import { createApp } from 'vue';
import { installMapApp } from '@hungpvq/vue-map';
import '@hungpvq/vue-map/style.css';

const app = createApp(App);
installMapApp(app);
app.mount('#app');
```

```ts
// React — gọi một lần ở entry của ứng dụng (trước lần mount bản đồ đầu tiên)
import { installMapApp } from '@hungpvq/react-map';
import '@hungpvq/react-map/style.css';

installMapApp();
```

Nếu không có `installMapApp`, giao diện menu layer / style / export / bảng thuộc tính **sẽ không được đăng ký**.

## Bản đồ tối giản (copy-paste)

Giao diện tương tự [Minimal starter](./minimal-starter.md), dùng meta CSS + khởi tạo.

### Vue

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

Entry:

```ts
import { createApp } from 'vue';
import { installMapApp } from '@hungpvq/vue-map';
import '@hungpvq/vue-map/style.css';
import App from './App.vue';

const app = createApp(App);
installMapApp(app);
app.mount('#app');
```

### React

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

Entry (một lần):

```ts
import { installMapApp } from '@hungpvq/react-map';
import '@hungpvq/react-map/style.css';

installMapApp();
```

## Cài đặt tùy chọn (feature peers)

Chỉ cài đặt khi bạn sử dụng tính năng tương ứng:

| Tính năng                        | Các gói                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| In / `exportFile`                | `file-saver`                                                                                                                         |
| Đánh giá biểu thức Legend        | `@maplibre/maplibre-gl-style-spec`                                                                                                   |
| Định dạng file cho CreateControl | `shpjs`, `papaparse`, `@tmcw/togeojson`, `@xmldom/xmldom`, `jszip`, `topojson-client`, … — [Peers và bundle](./peers-and-bundle.md) |
| Parse GIS ngoài main-thread      | Vite plugin `@hungpvq/map-dataset/vite` — [Worker](/map/dataset/worker)                                                              |
| Vẽ / chỉnh sửa                   | `@hungpvq/vue-map-draw` hoặc `react-map-draw` + `@hungpvq/map-draw` — [Draw](/map/draw/)                                             |
| Bảng Devtools                    | `@hungpvq/vue-map-devtools` hoặc `react-map-devtools` — [Devtools](./devtools.md)                                                    |

## Mặc định (một ứng dụng / một theme)

Mặc định ban đầu:

- Theme: `scope: 'document'` (`html` + `prefers-color-scheme` khi để `auto`)
- Stores / platform accessors: toàn tiến trình (`globalThis`)

Để dùng theme độc lập cho nhiều bản đồ, hãy dùng `ThemeControl` / `applyMapTheme` với `scope: 'map'` — [Map store](./map-store.md#multi-map-caveats-apps-with-map-a--map-b).

## Xử lý sự cố (bên ngoài)

| Triệu chứng                                         | Kiểm tra                                                                                                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Giao diện không có style                            | Import `@hungpvq/vue-map/style.css` (hoặc `react-map`) một lần; hoặc bộ CSS cài lẻ đầy đủ                                                              |
| Thanh cuộn ngang trong popup / chi tiết layer       | Import `style.css` của map + draggable (các gói tự chứa `box-sizing: border-box`) — [CSS variables → Box model](./css-variables.md#box-model-box-sizing) |
| Menu layer trống / không có trình sửa style         | Gọi `installMapApp` trước khi mount bản đồ                                                                                                              |
| Hai instance MapLibre / lỗi GL                      | Chỉ có một `maplibre-gl` trong ứng dụng (peer); tránh bundle bản sao thứ hai                                                                            |
| Cảnh báo peer cho turf / proj4                      | Dự kiến đi **kèm** `@hungpvq/map-core` — không cần cài riêng `@turf/turf` cho thư viện                                                                  |
| CreateControl thiếu định dạng                       | Cài đặt optional GIS peer cho định dạng đó                                                                                                              |
| Thiếu types / exports                               | Import các ký hiệu Stable từ các gói đã tài liệu hóa — [Stable API](./stable-api.md)                                                                    |

## Consumer cục bộ (`file:` dist)

Để thử nhanh stack bản đồ vừa build mà không cần publish, hãy dùng các ứng dụng ngang hàng trỏ `file:` tới `../vue-library/dist/libs/...` sau khi chạy `npm run map:build`. Hướng dẫn: [Thử với consumer cục bộ](./try-local-consumers.md) · `g:\code\0-library\vue-3-test-map\TRY-LOCAL.md` · `g:\code\0-library\react-demo-map\TRY-LOCAL.md`.

## Tiếp theo

- Bảng peer cài lẻ đầy đủ: [Peers và bundle](./peers-and-bundle.md)
- Chỉ bản đồ + layer dạng copy-paste: [Minimal starter](./minimal-starter.md)
- Tổng quan chính: [Bắt đầu](../index.md)
- Thử `file:` cục bộ: [Thử với consumer cục bộ](./try-local-consumers.md)
