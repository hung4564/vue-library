# RegistryControl

Trình kiểm tra các control đã đăng ký trên bản đồ thông qua `UniversalRegistry`. Liệt kê các id, loại panel, trạng thái mở và props; hỗ trợ tìm kiếm; các tab chi tiết cho **Props** (JSON + chạy action), **Layout** (khung nút) và **Panel** (mở/đóng + tọa độ offset).

## Mục đích sử dụng

- Debug xem những control dùng ModuleContainer nào đang được mount.
- Lọc danh sách theo id, tiêu đề, loại panel hoặc loại action.
- Điều khiển `openControl` / `closeControl` / `setControlPosition` / `setControlLayout` / `runControlAction` trực tiếp từ giao diện.

## Props

<!--@include: ./props.md-->

và

| Prop   | Mô tả                    | Kiểu      | Bắt buộc | Giá trị mặc định |
| ------ | ------------------------ | --------- | -------- | ---------------- |
| `show` | Mở sẵn panel lúc ban đầu | `boolean` | `false`  | `false`          |

## Sự kiện

Không có.

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, RegistryControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <RegistryControl position="top-right" />
  </Map>
</template>
```

### React

```tsx
import { Map, RegistryControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <RegistryControl position="top-right" />
</Map>;
```

Chi tiết API: [UniversalRegistry controls](../registry-controls.md).
