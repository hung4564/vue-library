---
category: Component
---

# DraggableItemPopup

## Tổng quan

`DraggableItemPopup` cung cấp một cửa sổ popup có thể kéo và đặt ở bất kỳ đâu trong container. Component này phù hợp cho các hộp thoại, thông báo, hoặc bất kỳ nội dung nổi nào cần người dùng di chuyển.

## Props

| Prop             | Mô tả                                               | Kiểu      | Bắt buộc | Giá trị mặc định |
| ---------------- | --------------------------------------------------- | --------- | -------- | ---------------- |
| `id`             | `id` ổn định của item cho store commands / remount. | `string`  | false    | UUID tự động     |
| `title`          | Tiêu đề hiển thị trên header của popup.             | `string`  | false    | -                |
| `disabledExpand` | Vô hiệu hóa tính năng mở rộng/thu gọn.              | `boolean` | false    | false            |
| `disabledHeader` | Ẩn phần header.                                     | `boolean` | false    | false            |
| `disabledClose`  | Ẩn nút đóng.                                        | `boolean` | false    | false            |
| `disabledOrder`  | Vô hiệu hóa sắp xếp thứ tự kéo với các item khác.   | `boolean` | false    | false            |
| `highlightMs`    | Thời gian duy trì hiệu ứng highlight (ms).          | `number`  | false    | `5000`           |
| `containerId`    | ID của container cha (dùng khi teleport).           | `string`  | false    | -                |
| `show`           | Điều khiển trạng thái hiển thị của popup.           | `boolean` | false    | false            |
| `expand`         | Trạng thái mở rộng của popup.                       | `boolean` | false    | false            |
| `width`          | Chiều rộng của popup.                               | `number`  | false    | 200              |
| `height`         | Chiều cao của popup.                                | `number`  | false    | 200              |
| `top`            | Khoảng cách từ cạnh trên của container.             | `number`  | false    | -                |
| `left`           | Khoảng cách từ cạnh trái của container.             | `number`  | false    | -                |
| `bottom`         | Khoảng cách từ cạnh dưới của container.             | `number`  | false    | -                |
| `right`          | Khoảng cách từ cạnh phải của container.             | `number`  | false    | -                |
| `centerX`        | Căn giữa popup theo chiều ngang.                    | `boolean` | false    | false            |
| `centerY`        | Căn giữa popup theo chiều dọc.                      | `boolean` | false    | false            |
| `center`         | Căn giữa popup theo cả chiều ngang và chiều dọc.    | `boolean` | false    | false            |

## Sự kiện (Events)

| Tên             | Mô tả                                                                   |
| --------------- | ----------------------------------------------------------------------- |
| `update:expand` | Phát ra khi trạng thái mở rộng thay đổi. Payload: `(value:boolean)`     |
| `close`         | Phát ra khi popup bị đóng. Payload: `()`                                |
| `update:show`   | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)`    |
| `update:bounds` | Phát ra khi dừng kéo/thay đổi kích thước. Payload: `{x,y,width,height}` |

React: sử dụng `onUpdateShow` / `onUpdateExpand` / `onClose` / `onBoundsChange`.

Nên ưu tiên `v-model:show` (Vue) hoặc `show` dạng controlled + `onUpdateShow` (React) để việc đóng/mở từ store luôn đồng bộ.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue           | React        | Mô tả                                                                  |
| ------------- | ------------ | ---------------------------------------------------------------------- |
| `default`     | `children`   | Nội dung của popup.                                                    |
| `pre-title`   | `preTitle`   | Phía trước nhóm tiêu đề.                                               |
| `title`       | `title`      | Văn bản tiêu đề hoặc node tiêu đề tùy chỉnh (`ReactNode` \| `string`). |
| `after-title` | `afterTitle` | Ngay sau tiêu đề (trước spacer).                                       |
| `extra-btn`   | `extraBtn`   | Các nút thao tác cuối header sau spacer.                               |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemPopup } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemPopup
      title="Title"
      show
      :top="10"
      :left="410"
      :width="300"
      :height="400"
    >
      <div style="height: 100vh"></div>
    </DraggableItemPopup>
  </DraggableContainer>
</template>
```

### React

```tsx
import { DraggableContainer, DraggableItemPopup } from '@hungpvq/react-draggable';

export function Example() {
  return (
    <DraggableContainer>
      <DraggableItemPopup
        title="Title"
        show
        top={10}
        left={410}
        width={300}
        height={400}
      >
        <div style={{ height: '100vh' }} />
      </DraggableItemPopup>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

Non-modal `role="dialog"` + `aria-labelledby`; Escape đóng khi focus nằm bên trong panel; nút mở rộng dùng `aria-expanded`. Các nút chỉ có biểu tượng đều có nhãn. Kéo/thay đổi kích thước bằng bàn phím nằm ngoài phạm vi hỗ trợ. Xem [a11y.md](./a11y.md).
