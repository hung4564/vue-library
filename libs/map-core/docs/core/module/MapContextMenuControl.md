# MapContextMenuControl

Nhấp chuột phải lên bản đồ để mở menu ngữ cảnh: tọa độ, sao chép GeoJSON, căn giữa / phóng to, Phân tích nhanh (Quick analysis), Google Maps / Earth.

Sử dụng `EventContextMenu` (cùng mẫu với `EventClick`) thông qua `useEventMap`. Cần có `ActionControl` trên bản đồ (đã được `Map` mount sẵn).

## Mục đích sử dụng

- Kiểm tra điểm vừa nhấp (lat, lng).
- Sao chép một điểm GeoJSON Point, căn giữa hoặc thu phóng bản đồ, mở Google Maps / Earth.
- Bật/tắt các mục, hoặc tự thêm mục của riêng bạn với `createMapMenuBuilder()` / `createMenuBuilder()`.

## Props

<!--@include: ./props.md-->

và

| Prop         | Mô tả                                                                             | Kiểu                     | Bắt buộc | Mặc định          |
| ------------ | --------------------------------------------------------------------------------- | ------------------------ | -------- | ----------------- |
| `items`      | Toàn bộ menu (bỏ qua các mục tích hợp sẵn). Cùng cấu trúc `createMenuBuilder().item().build()` | `MapContextMenuItem[]`   | `false`  | danh sách mặc định |
| `include`    | Chỉ giữ các id tích hợp sẵn này                                                   | `MapContextMenuItemId[]` | `false`  | tất cả            |
| `exclude`    | Ẩn các id tích hợp sẵn này                                                        | `MapContextMenuItemId[]` | `false`  | `[]`              |
| `extra`      | Các mục nối thêm vào cuối                                                         | `MapContextMenuItem[]`   | `false`  | `[]`              |
| `prepend`    | Các mục chèn thêm vào đầu                                                         | `MapContextMenuItem[]`   | `false`  | `[]`              |
| `showCoords` | Hiển thị phần đầu lat,lng (bấm để sao chép)                                       | `boolean`                | `false`  | `true`            |
| `enabled`    | Lắng nghe sự kiện chuột phải                                                      | `boolean`                | `false`  | `true`            |
| `zoomDelta`  | Bước zoom cho **Zoom in here**                                                    | `number`                 | `false`  | `2`               |

Các id tích hợp sẵn: `copy-geojson`, `center-here`, `zoom-in-here`, `quick-analysis`, `identify-here`, `add-geojson-here`, `copy-coords`, `copy-wkt`, `google-maps`, `google-earth`. Các mục thêm layer bổ sung dùng id riêng (mặc định `buffer-500m`, `buffer-1000m`, `buffer-5000m`).

**Identify features** (nằm dưới Quick analysis) chỉ được thêm khi [`IdentifyControl`](/map/dataset/module/IdentifyControl) được mount. Bấm vào mục này sẽ chạy truy vấn tương ứng và mở panel đó.

Các mục **Add GeoJSON here** (nằm dưới Quick analysis) chỉ được thêm khi [`LayerControl`](/map/dataset/module/LayerControl) được mount: **Buffer 500 m here**, **Buffer 1 km here**, **Buffer 5 km here**. Loại trừ cả nhóm bằng `add-geojson-here`, hoặc từng mục bằng id của nó (`buffer-500m`).

## Sự kiện

| Tên                             | Payload                                             |
| ------------------------------- | --------------------------------------------------- |
| Vue `open` / React `onOpen`     | `MapContextMenuTarget` (`lngLat`, `point`, `mapId`) |
| Vue `close` / React `onClose`   | —                                                   |
| Vue `select` / React `onSelect` | `{ item, target }`                                  |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, MapContextMenuControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <MapContextMenuControl />
  </Map>
</template>
```

Ẩn bớt một số mục, thêm mục mới bằng `createMenuBuilder` (hoặc `createMapMenuBuilder` / `createMapContextMenuBuilder`):

```ts
import { createMenuBuilder, createMapContextMenuBuilder } from '@hungpvq/map-dataset/menu';
import { createMapMenuBuilder, type MapContextMenuTarget } from '@hungpvq/map-core/menu';

const extra = createMenuBuilder<MapContextMenuTarget>()
  .item()
  .setLocation('menu')
  .setId('alert')
  .setName('Log point')
  .setClick(({ layer }) => {
    console.info(layer.lngLat);
  })
  .build();

const also = createMapContextMenuBuilder()
  .item()
  .setLocation('menu')
  .setName('Same as createMenuBuilder')
  .setClick(({ layer }) => console.info(layer.lngLat))
  .build();

const fromCore = createMapMenuBuilder()
  .item()
  .setName('Same API (core)')
  .setClick(({ layer }) => console.info(layer.lngLat))
  .build();
```

```vue
<MapContextMenuControl :exclude="['copy-geojson']" :extra="[extra, also, fromCore]" />
```

Tự lắng nghe mà không dùng giao diện menu:

```ts
import { EventContextMenu } from '@hungpvq/map-core/event';
import { useEventMap } from '@hungpvq/vue-map-core';

const { add, remove } = useEventMap(
  mapId,
  new EventContextMenu().setHandler((e) => {
    console.info(e.lngLat);
  }),
  true,
);
```

### React

```tsx
import { Map, MapContextMenuControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <MapContextMenuControl exclude={['copy-geojson']} />
</Map>;
```
