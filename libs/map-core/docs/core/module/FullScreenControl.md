# FullScreenControl

## Mục đích sử dụng

- Trình bày bản đồ toàn màn hình cho các bản demo hoặc dashboard.
- Tăng độ tập trung vào bản đồ bằng cách ẩn phần bố cục xung quanh khi cần.

Sử dụng các helper dùng chung có tiền tố **webkit/moz** cho Safari / Firefox cũ. Ưu tiên `isMapRootFullscreen` / `isDocumentFullscreen(doc, root)` khi phần tử đang hoạt động phải là gốc bản đồ (không phải bất kỳ chế độ toàn màn hình nào của trang).

## Props

<!--@include: ./props.md-->

và

| Prop   | Mô tả | Kiểu         | Bắt buộc | Giá trị mặc định |
| ------ | ----- | ------------ | -------- | ---------------- |
| `type` |       | `body`,`map` | `false`  | `body`           |

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, FullScreenControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <FullScreenControl />
  </Map>
</template>
```

### React

```tsx
import { Map, FullScreenControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <FullScreenControl />
</Map>;
```
