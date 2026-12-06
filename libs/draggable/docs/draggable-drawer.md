---
category: Component
---

# DraggableItemDrawer

## Tổng quan

`DraggableItemDrawer` là một **layout layer** neo vào một cạnh (`left`, `right`, `top`, `bottom`). Khác với lớp phủ sidebar/popup, nó chiếm không gian lưới xung quanh container trung tâm và thu hẹp vùng trung tâm thay vì xếp chồng lên trên.

```
┌────────── top ──────────┐
│ left │  container │ right │
└───────── bottom ────────┘
```

Độ dài của nó (chiều rộng với left/right, chiều cao với top/bottom) có thể thay đổi bằng cách kéo cạnh tự do.

Chỉ có một drawer hiển thị trên mỗi cạnh. Nếu nhiều drawer dùng chung `location`, drawer đang hoạt động sẽ hiển thị một **nút menu** (giống sidebar) để chuyển đổi qua lại — không có nút điều khiển thứ tự z-index đưa lên trước/ra sau.

## Props

| Prop             | Mô tả                                                    | Kiểu      | Bắt buộc | Giá trị mặc định |
| ---------------- | -------------------------------------------------------- | --------- | -------- | ---------------- |
| `id`             | `id` ổn định của item cho store commands / remount.      | `string`  | false    | UUID tự động     |
| `show`           | Điều khiển trạng thái hiển thị của drawer layer.         | `boolean` | false    | false            |
| `location`       | Cạnh của drawer: `left`, `right`, `top`, `bottom`.       | `string`  | false    | `'right'`        |
| `size`           | Độ dài của drawer tính bằng pixel.                       | `number`  | false    | 360              |
| `minSize`        | Độ dài tối thiểu khi thay đổi kích thước.                | `number`  | false    | 200              |
| `maxSize`        | Độ dài tối đa khi thay đổi kích thước.                   | `number`  | false    | -                |
| `resizable`      | Cho phép thay đổi kích thước dọc theo cạnh tự do.        | `boolean` | false    | true             |
| `title`          | Tiêu đề hiển thị trên header drawer / menu chuyển đổi.   | `string`  | false    | -                |
| `disabledHeader` | Ẩn phần header.                                          | `boolean` | false    | false            |
| `disabledClose`  | Ẩn nút đóng.                                             | `boolean` | false    | false            |
| `containerId`    | ID của container cha (dùng khi teleport).                | `string`  | false    | -                |

## Sự kiện (Events)

| Tên           | Mô tả                                                                   |
| ------------- | ----------------------------------------------------------------------- |
| `update:size` | Phát ra khi kích thước drawer thay đổi. Payload: `(value:number)`       |
| `resize`      | Phát ra trong khi đang thay đổi kích thước. Payload: `(value:number)`   |
| `close`       | Phát ra khi drawer bị đóng. Payload: `()`                               |
| `update:show` | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)`    |

React: sử dụng `onUpdateSize` / `onUpdateShow` / `onClose` thay cho các sự kiện `update:*` / `close` của Vue.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue           | React        | Mô tả                                                        |
| ------------- | ------------ | ------------------------------------------------------------ |
| `default`     | `children`   | Nội dung của drawer.                                         |
| `title`       | `title`      | Văn bản tiêu đề hoặc node tiêu đề tùy chỉnh (`ReactNode` \| `string`). |
| `after-title` | `afterTitle` | Ngay sau tiêu đề (trước spacer).                             |
| `extra-btn`   | `extraBtn`   | Các nút thao tác cuối header sau spacer.                     |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { DraggableContainer, DraggableItemDrawer } from '@hungpvq/vue-draggable';
const size = ref(360);
</script>

<template>
  <DraggableContainer>
    <DraggableItemDrawer
      title="Filters"
      show
      location="right"
      v-model:size="size"
      :min-size="240"
      :max-size="640"
    >
      <div style="padding: 12px">Drawer content (size: {{ size }}px)</div>
    </DraggableItemDrawer>
    <DraggableItemDrawer
      title="Layers"
      location="right"
      :show="false"
    >
      <div style="padding: 12px">Switch via the header menu</div>
    </DraggableItemDrawer>
  </DraggableContainer>
</template>
```

### React

```tsx
import { useState } from 'react';
import { DraggableContainer, DraggableItemDrawer } from '@hungpvq/react-draggable';

export function Example() {
  const [size, setSize] = useState(360);
  return (
    <DraggableContainer>
      <DraggableItemDrawer
        title="Filters"
        show
        location="right"
        size={size}
        onUpdateSize={setSize}
        minSize={240}
        maxSize={640}
      >
        <div style={{ padding: 12 }}>Drawer content (size: {size}px)</div>
      </DraggableItemDrawer>
      <DraggableItemDrawer
        title="Layers"
        location="right"
        show={false}
      >
        <div style={{ padding: 12 }}>Switch via the header menu</div>
      </DraggableItemDrawer>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

Non-modal `role="dialog"` + `aria-labelledby`; Escape đóng khi focus nằm bên trong (bỏ qua khi switcher menu đang mở); khôi phục focus khi đóng. Bộ chuyển đổi: `aria-haspopup` / `aria-expanded`. Xem [a11y.md](./a11y.md).
