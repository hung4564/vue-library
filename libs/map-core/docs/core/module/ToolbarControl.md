# ToolbarControl

## Mục đích sử dụng

- Chứa các nút control chọn dùng `controlLayout="toolbar"`.
- Trên di động (`≤640px`), điều khiển các chế độ `buttonInMobile` của `Map` là `toolbar` và `menu` (xòe theo góc + xử lý tràn).

Hãy mount **một** `<ToolbarControl />` trong slot của bản đồ bất cứ khi nào bạn dùng `buttonInMobile="toolbar"` hoặc `"menu"`, hoặc khi có bất kỳ control nào đặt `controlLayout="toolbar"`.

## Props

<!--@include: ./props.md-->

và

| Prop         | Mô tả                                           | Kiểu     | Bắt buộc | Mặc định |
| ------------ | ----------------------------------------------- | -------- | -------- | -------- |
| `maxVisible` | Ghi đè số lượng dải hiển thị tự động (nâng cao) | `number` | `false`  | tự động  |

Bản thân `ToolbarControl` sử dụng `controlLayout="button"` nên nó không bao giờ bị ẩn bởi cơ chế nâng cấp trên thiết bị di động.

## Chế độ di động `buttonInMobile`

Thiết lập trên `<Map>` (xem [props](./props.md)):

| Giá trị   | Hành vi                                                                               |
| --------- | ------------------------------------------------------------------------------------- |
| `button`  | Giữ nguyên `#btn` ở góc (mặc định)                                                    |
| `toolbar` | Chuyển các control đủ điều kiện vào một host thanh công cụ ngang duy nhất             |
| `menu`    | Ẩn `#btn` ở góc của từng control; xòe các cụm theo `position` vào bốn ngăn xếp ở góc |

### Chi tiết chế độ Menu

- Giữ nguyên cụm của từng control (`row` / `column`); xử lý tràn **từ ngoài vào trong** theo từng góc.
- Ngân sách chiều dọc theo cạnh chia sẻ phần không gian một nửa chưa sử dụng với ngăn xếp đối diện; chừa chỗ cho khung `controlLayout="button"` trên cùng cạnh (ví dụ MouseCoordinates).
- Nút More ở góc tái sử dụng `.map-toolbar-overflow` (neo vào phía trong của cột nút).

Demo: `/#/mobile-menu` (`button` / `toolbar` / `menu`); bật toolbar thủ công: `/#/toolbar`.

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, ToolbarControl, ZoomControl, HomeControl, MouseCoordinatesControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map button-in-mobile="menu">
    <ToolbarControl />
    <ZoomControl position="bottom-right" />
    <HomeControl position="bottom-right" />
    <MouseCoordinatesControl />
  </Map>
</template>
```

### React

```tsx
import { Map, ToolbarControl, ZoomControl, HomeControl, MouseCoordinatesControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map buttonInMobile="menu">
  <ToolbarControl />
  <ZoomControl position="bottom-right" />
  <HomeControl position="bottom-right" />
  <MouseCoordinatesControl />
</Map>;
```
