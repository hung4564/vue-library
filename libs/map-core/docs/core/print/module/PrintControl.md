# PrintControl

## Trường hợp sử dụng

- Xuất khung nhìn bản đồ hiện tại để lập báo cáo hoặc chia sẻ.
- Cung cấp chức năng in/xuất chỉ với một lần nhấp trong các trang quản trị (dashboard).

## Props

<!--@include: ../../module/props.md-->

và

| Prop       | Mô tả                    | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định |
| ---------- | ------------------------ | ------------ | -------- | ---------------- |
| `fileName` | Tên của tệp được xuất    | `string`     | Không    | `map`            |

## Hành vi khi chạy (Runtime behavior)

- Quá trình xuất chờ bản đồ tải xong + các tile sẵn sàng (`waitMapIdleAndTiles`) trước khi chụp.
- `exportMapbox` hỗ trợ văn bản watermark tùy chọn (`{ watermark: '...' }`).

## Slots

| Tên       | Mô tả                     |
| --------- | ------------------------- |
| `default` | Slot cho nội dung tùy chỉnh |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { PrintControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <PrintControl fileName="custom-map" />
  </Map>
</template>
```

### React

```tsx
import { Map, PrintControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <PrintControl fileName="custom-map" />
</Map>;
```
