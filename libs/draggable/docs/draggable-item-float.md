---
category: Component
---

# DraggableItemFloat

## Tổng quan

`DraggableItemFloat` cung cấp một panel nổi có thể kéo (draggable) và đặt ở bất kỳ đâu trong container. Component này lý tưởng cho bảng công cụ, các điều khiển nổi, hoặc bất kỳ thành phần UI nào cần di chuyển tự do và tùy chọn neo vào cạnh hoặc góc.

## Props

| Prop             | Mô tả                                               | Kiểu      | Bắt buộc | Giá trị mặc định |
| ---------------- | --------------------------------------------------- | --------- | -------- | ---------------- |
| `id`             | `id` ổn định của item cho store commands / remount. | `string`  | false    | UUID tự động     |
| `title`          | Tiêu đề hiển thị trên header của float panel.       | `string`  | false    | -                |
| `disabledExpand` | Vô hiệu hóa tính năng mở rộng/thu gọn.              | `boolean` | false    | false            |
| `disabledHeader` | Ẩn phần header.                                     | `boolean` | false    | false            |
| `disabledClose`  | Ẩn nút đóng.                                        | `boolean` | false    | false            |
| `disabledOrder`  | Vô hiệu hóa sắp xếp thứ tự kéo với các item khác.   | `boolean` | false    | false            |
| `containerId`    | ID của container cha (dùng khi teleport).           | `string`  | false    | -                |
| `show`           | Điều khiển trạng thái hiển thị của float panel.     | `boolean` | false    | false            |
| `expand`         | Trạng thái mở rộng của float panel.                 | `boolean` | false    | false            |
| `width`          | Chiều rộng của float panel.                         | `number`  | false    | 200              |
| `height`         | Chiều cao của float panel.                          | `number`  | false    | 200              |
| `top`            | Khoảng cách từ cạnh trên của container.             | `number`  | false    | -                |
| `left`           | Khoảng cách từ cạnh trái của container.             | `number`  | false    | -                |
| `bottom`         | Khoảng cách từ cạnh dưới của container.             | `number`  | false    | -                |
| `right`          | Khoảng cách từ cạnh phải của container.             | `number`  | false    | -                |
| `maxHeight`      | Chiều cao tối đa của float panel.                   | `number`  | false    | 500              |
| `headerLocation` | Vị trí của header: `'top'` hoặc `'bottom'`.         | `string`  | false    | 'top'            |

## Sự kiện (Events)

| Tên             | Mô tả                                                                |
| --------------- | -------------------------------------------------------------------- |
| `update:expand` | Phát ra khi trạng thái mở rộng thay đổi. Payload: `(value:boolean)`  |
| `close`         | Phát ra khi float panel bị đóng. Payload: `()`                       |
| `update:show`   | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)` |

React: sử dụng `onUpdateShow` / `onUpdateExpand` / `onClose`.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue           | React        | Mô tả                                                                  |
| ------------- | ------------ | ---------------------------------------------------------------------- |
| `default`     | `children`   | Nội dung của float panel.                                              |
| `title`       | `title`      | Văn bản tiêu đề hoặc node tiêu đề tùy chỉnh (`ReactNode` \| `string`). |
| `after-title` | `afterTitle` | Ngay sau tiêu đề (trước spacer).                                       |
| `extra-btn`   | `extraBtn`   | Các nút thao tác cuối header sau spacer.                               |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemFloat } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemFloat
      title="Title"
      show
      :right="10"
      :bottom="10"
      :width="400"
      headerLocation="bottom"
    >
      <div style="height: 100vh"></div>
    </DraggableItemFloat>
  </DraggableContainer>
</template>
```

### React

```tsx
import { DraggableContainer, DraggableItemFloat } from '@hungpvq/react-draggable';

export function Example() {
  return (
    <DraggableContainer>
      <DraggableItemFloat
        title="Title"
        show
        right={10}
        bottom={10}
        width={400}
        headerLocation="bottom"
      >
        <div style={{ height: '100vh' }} />
      </DraggableItemFloat>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

Cùng mẫu non-modal dialog như popup (Escape, khôi phục focus, chrome có nhãn). Kéo/thay đổi kích thước bằng bàn phím nằm ngoài phạm vi hỗ trợ. Xem [a11y.md](./a11y.md).
