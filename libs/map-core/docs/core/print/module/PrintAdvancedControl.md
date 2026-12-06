# PrintAdvancedControl

## Trường hợp sử dụng

- Cấu hình vùng có thể in và đường dẫn hướng (guides) để xuất bản đồ chất lượng cao.
- Chuẩn bị bản đồ cho bố cục PDF với kích thước và tỷ lệ khung hình cố định.

## Props

<!--@include: ../../module/props.md-->

và

| Prop                    | Mô tả                                       | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định |
| ----------------------- | ------------------------------------------- | ------------ | -------- | ---------------- |
| `disabledCrosshair`     | Vô hiệu hóa lớp phủ tâm chữ thập (crosshair) | `boolean`    | Không    | `false`          |
| `disabledPrintableArea` | Vô hiệu hóa lớp phủ vùng có thể in          | `boolean`    | Không    | `false`          |
| `fileName`              | Tên của tệp được xuất                       | `string`     | Không    | `map`            |

## Hành vi khi chạy (Runtime behavior)

- Quá trình xuất chờ bản đồ tải xong + các tile sẵn sàng (`waitMapIdleAndTiles`) trước khi chụp.
- Chức năng xuất nâng cao hỗ trợ `dpi` và watermark tùy chọn thông qua print utils (`exportMapboxWithOptions`).

## Kiến trúc (host mỏng)

Phần điều phối lớp phủ / khổ giấy / lưu tệp nằm trong **`createPrintAdvancedSession`** ổn định (`@hungpvq/map-core/print`). `PrintAdvancedControl` của Vue và React là các host mỏng: chỉ đảm nhận thanh công cụ, registry, giao diện cài đặt và `saveAs`. Hãy gọi `session.destroy()` khi unmount.

## Slots

| Tên       | Mô tả                     |
| --------- | ------------------------- |
| `default` | Slot cho nội dung tùy chỉnh |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { PrintAdvancedControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <PrintAdvancedControl fileName="custom-map" />
  </Map>
</template>
```

### React

```tsx
import { Map, PrintAdvancedControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <PrintAdvancedControl fileName="custom-map" />
</Map>;
```
