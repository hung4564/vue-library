# GotoControl

## Mục đích sử dụng

- Nhảy tới tọa độ cụ thể hoặc địa điểm đã lưu thông qua giao diện.
- Cho phép điều hướng nhanh giữa các dấu trang trong các dashboard phân tích.
- **Dán tọa độ** (thập phân `lng,lat` / `lat,lng`, DMS kèm N/S/E/W, tùy chọn `zoom`) qua nút dán (`parseCoordinateText`).

## Props

<!--@include: ./props.md-->

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, GotoControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <GotoControl />
  </Map>
</template>
```

### React

```tsx
import { Map, GotoControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <GotoControl />
</Map>;
```
