# BaseMap Card

## Trường hợp sử dụng

- Hiển thị bản xem trước bản đồ nền có thể chọn bên trong bảng cài đặt.
- Cung cấp bộ chọn trực quan khi có nhiều style khả dụng.

## Props

| Prop              | Mô tả                                                                                                                               | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------ | -------- | ---------------- |
| `mapId`           | Định danh bản đồ                                                                                                                    | `string`     | Có       | —                |
| `title`           |                                                                                                                                     | `string`     | `false`  | ``               |
| `showOpacity`     | Hiển thị thanh trượt độ mờ (opacity)                                                                                                | `boolean`    | `false`  | `false`          |
| `allowAddBasemap` | Hiển thị nút **Add basemap** (Thêm bản đồ nền); các mục tùy chỉnh hiện tại có thể xóa sẽ hiển thị dấu × trên ảnh thu nhỏ            | `boolean`    | `false`  | `false`          |

## Events

| Event            | Payload   | Mô tả                                   |
| ---------------- | --------- | --------------------------------------- |
| `basemap-select` | `Basemap` | Được kích hoạt khi bản đồ nền được chọn |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { BaseMapControl, BaseMapCard } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
const baseMaps = [];
</script>

<template>
  <Map>
    <BaseMapControl :baseMaps="baseMaps" />
    <BaseMapCard
      show-opacity
      allow-add-basemap
    />
  </Map>
</template>
```

### React

```tsx
import { Map, BaseMapControl, BaseMapCard } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

const baseMaps = [];

<Map>
  <BaseMapControl baseMaps={baseMaps} />
  <BaseMapCard
    mapId="map"
    showOpacity
    allowAddBasemap
  />
</Map>;
```
