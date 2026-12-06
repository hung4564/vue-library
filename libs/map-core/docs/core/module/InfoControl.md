# InfoControl

Trình kiểm tra góc nhìn bản đồ: center, zoom, pitch, bearing, projection và bounds. Bấm vào nút trên toolbar để mở panel.

## Mục đích sử dụng

- Đọc thông số camera hiện tại của bản đồ và sao chép giá trị để debug hoặc chia sẻ.
- Chụp ảnh màn hình PNG của góc nhìn hiện tại (biểu tượng máy ảnh), hoặc **sao chép ảnh** vào clipboard.
- Chuyển đổi giữa **DMS** và thập phân cho dòng tâm bản đồ; **Dán để đi tới** chấp nhận định dạng văn bản tọa độ giống như GotoControl.

## Props

<!--@include: ./props.md-->

và

| Prop       | Mô tả                       | Kiểu      | Bắt buộc | Giá trị mặc định |
| ---------- | --------------------------- | --------- | -------- | ---------------- |
| `show`     | Mở sẵn panel lúc ban đầu    | `boolean` | `false`  | `false`          |
| `fileName` | Tên tệp ảnh chụp màn hình   | `string`  | `false`  | `'map'`          |

## Sự kiện

Không có. Sao chép sử dụng clipboard. Chụp ảnh màn hình sẽ tải xuống một tệp PNG.

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, InfoControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <InfoControl position="top-right" />
  </Map>
</template>
```

### React

```tsx
import { Map, InfoControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <InfoControl position="top-right" />
</Map>;
```
