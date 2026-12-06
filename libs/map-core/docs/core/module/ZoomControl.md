# ZoomControl

## Mục đích sử dụng

- Thêm nút thu phóng và la bàn cơ bản cho kiosk hoặc bản đồ chỉ đọc.
- Cung cấp bộ điều hướng nhỏ gọn khi các control mặc định của MapLibre bị ẩn.

## Props

<!--@include: ./props.md-->

và

| Prop          | Mô tả | Kiểu      | Bắt buộc | Giá trị mặc định |
| ------------- | ----- | --------- | -------- | ---------------- |
| `showCompass` |       | `boolean` | `false`  | `true`           |
| `showZoom`    |       | `boolean` | `false`  | `true`           |

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, ZoomControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <ZoomControl />
  </Map>
</template>
```

### React

```tsx
import { Map, ZoomControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <ZoomControl />
</Map>;
```
