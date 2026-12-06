# MouseCoordinatesControl

## Mục đích sử dụng

- Hiển thị tọa độ và mức zoom theo thời gian thực phục vụ QA hoặc thu thập dữ liệu.
- Cho phép người dùng sao chép tọa độ ở các hệ tọa độ (CRS) khác nhau khi cần.

## Props

<!--@include: ./props.md-->

`MouseCoordinatesControl` luôn dùng `controlLayout="button"` để chế độ `buttonInMobile` là `toolbar` / `menu` trên di động không ẩn thanh trạng thái này.

và

| Prop              | Mô tả | Kiểu      | Bắt buộc | Giá trị mặc định |
| ----------------- | ----- | --------- | -------- | ---------------- |
| `hideCrsSelect`   |       | `boolean` | `false`  | false            |
| `hideScale`       |       | `boolean` | `false`  | false            |
| `hideCoordinates` |       | `boolean` | `false`  | false            |
| `hideZoom`        |       | `boolean` | `false`  | false            |

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, MouseCoordinatesControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <MouseCoordinatesControl />
  </Map>
</template>
```

### React

```tsx
import { Map, MouseCoordinatesControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <MouseCoordinatesControl />
</Map>;
```
