---
category: Component
---

# DraggableItemModal

## Tổng quan

`DraggableItemModal` là một hộp thoại căn giữa đi kèm lớp phủ nền (mask overlay) tùy chọn. Hộp thoại có thể kéo và thay đổi kích thước bên trong container và luôn nằm trên các draggable item khác (bao gồm cả các drawer layout layer). Khi nhiều modal cùng mở, **modal mở sau sẽ xếp chồng lên trên modal mở trước**.

## Props

| Prop             | Mô tả                                               | Kiểu      | Bắt buộc | Giá trị mặc định |
| ---------------- | --------------------------------------------------- | --------- | -------- | ---------------- |
| `id`             | `id` ổn định của item cho store commands / remount. | `string`  | false    | UUID tự động     |
| `title`          | Tiêu đề hiển thị trên header của modal.             | `string`  | false    | -                |
| `show`           | Điều khiển trạng thái hiển thị của modal.           | `boolean` | false    | false            |
| `width`          | Chiều rộng của modal.                               | `number`  | false    | 480              |
| `height`         | Chiều cao của modal.                                | `number`  | false    | 320              |
| `top`            | Khoảng cách từ cạnh trên của container.             | `number`  | false    | -                |
| `left`           | Khoảng cách từ cạnh trái của container.             | `number`  | false    | -                |
| `bottom`         | Khoảng cách từ cạnh dưới của container.             | `number`  | false    | -                |
| `right`          | Khoảng cách từ cạnh phải của container.             | `number`  | false    | -                |
| `center`         | Căn giữa modal theo cả chiều ngang và chiều dọc.    | `boolean` | false    | true             |
| `centerX`        | Căn giữa modal theo chiều ngang.                    | `boolean` | false    | true             |
| `centerY`        | Căn giữa modal theo chiều dọc.                      | `boolean` | false    | true             |
| `mask`           | Hiển thị lớp phủ tối màu phía sau modal.            | `boolean` | false    | true             |
| `maskClosable`   | Đóng modal khi click vào lớp phủ nền.               | `boolean` | false    | true             |
| `draggable`      | Cho phép kéo modal bằng thanh header.               | `boolean` | false    | true             |
| `resizable`      | Cho phép thay đổi kích thước modal.                 | `boolean` | false    | true             |
| `disabledHeader` | Ẩn phần header.                                     | `boolean` | false    | false            |
| `disabledClose`  | Ẩn nút đóng.                                        | `boolean` | false    | false            |
| `highlightMs`    | Thời gian duy trì hiệu ứng highlight (ms).          | `number`  | false    | `5000`           |
| `containerId`    | ID của container cha (dùng khi teleport).           | `string`  | false    | -                |

## Sự kiện (Events)

| Tên             | Mô tả                                                                   |
| --------------- | ----------------------------------------------------------------------- |
| `close`         | Phát ra khi modal bị đóng. Payload: `()`                                |
| `update:show`   | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)`    |
| `update:bounds` | Phát ra khi dừng kéo/thay đổi kích thước. Payload: `{x,y,width,height}` |

React: sử dụng `onUpdateShow` / `onClose` / `onBoundsChange` thay cho các sự kiện `update:*` / `close` của Vue.

A11y: phần tử gốc dùng `role="dialog"`, `aria-modal`, Esc để đóng, focus di chuyển vào bên trong hộp thoại và Tab bị giữ bên trong.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue           | React        | Mô tả                                                                  |
| ------------- | ------------ | ---------------------------------------------------------------------- |
| `default`     | `children`   | Nội dung của modal.                                                    |
| `pre-title`   | `preTitle`   | Phía trước nhóm tiêu đề.                                               |
| `title`       | `title`      | Văn bản tiêu đề hoặc node tiêu đề tùy chỉnh (`ReactNode` \| `string`). |
| `after-title` | `afterTitle` | Ngay sau tiêu đề (trước spacer).                                       |
| `extra-btn`   | `extraBtn`   | Các nút thao tác cuối header sau spacer.                               |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemModal } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemModal
      title="Confirm"
      show
      :width="480"
      :height="280"
    >
      <div style="padding: 12px">Modal content</div>
    </DraggableItemModal>
  </DraggableContainer>
</template>
```

### React

```tsx
import { useState } from 'react';
import { DraggableContainer, DraggableItemModal } from '@hungpvq/react-draggable';

export function Example() {
  const [show, setShow] = useState(true);
  return (
    <DraggableContainer>
      <DraggableItemModal
        title="Confirm"
        show={show}
        onUpdateShow={setShow}
        width={480}
        height={280}
      >
        <div style={{ padding: 12 }}>Modal content</div>
      </DraggableItemModal>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

Modal dialog: `aria-modal`, Tab trap, Escape, khôi phục focus, đặt `inert` cho các phần tử anh em. Xem [a11y.md](./a11y.md).
