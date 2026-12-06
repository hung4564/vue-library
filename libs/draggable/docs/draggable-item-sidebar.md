---
category: Component
---

# DraggableItemSideBar

## Tổng quan

`DraggableItemSideBar` tạo ra một panel sidebar có thể kéo và mở rộng/thu gọn. Component này lý tưởng cho menu điều hướng hoặc bảng công cụ cần ẩn/hiện linh hoạt và cho phép người dùng thay đổi vị trí.

Chỉ có một sidebar hiển thị trên mỗi cạnh. Nếu nhiều sidebar dùng chung `location`, panel đang hoạt động sẽ hiển thị một **nút menu** để chuyển đổi giữa chúng. Nhãn của bộ chuyển đổi lấy từ **chuỗi `title`** lưu trong drag store — hãy luôn truyền `title` ngay cả khi dùng `#title` / `titleNode` tùy chỉnh cho header.

## Props

| Prop             | Mô tả                                                                             | Kiểu            | Bắt buộc | Giá trị mặc định |
| ---------------- | --------------------------------------------------------------------------------- | --------------- | -------- | ---------------- |
| `id`             | `id` ổn định của item cho store commands / remount.                               | `string`        | false    | UUID tự động     |
| `show`           | Điều khiển trạng thái hiển thị của sidebar.                                       | `boolean`       | false    | false            |
| `expand`         | Trạng thái mở rộng của sidebar.                                                   | `boolean`       | false    | false            |
| `width`          | Chiều rộng của sidebar.                                                           | `number,string` | false    | 'auto'           |
| `location`       | Vị trí sidebar: `'left'`, `'right'`, `'top'`, `'bottom'`.                         | `string`        | false    | 'left'           |
| `title`          | Tiêu đề dạng chuỗi thuần cho switcher store và header mặc định.                   | `string`        | false    | -                |
| `titleNode`      | Chỉ dành cho React: node header tùy chỉnh (slot `#title` của Vue). Dự phòng bằng `title`. | `ReactNode`     | false    | -                |
| `disabledExpand` | Vô hiệu hóa tính năng mở rộng/thu gọn.                                            | `boolean`       | false    | false            |
| `disabledHeader` | Ẩn phần header.                                                                   | `boolean`       | false    | false            |
| `disabledClose`  | Ẩn nút đóng.                                                                      | `boolean`       | false    | false            |
| `containerId`    | ID của container cha (dùng khi teleport).                                         | `string`        | false    | -                |

## Sự kiện (Events)

| Tên             | Mô tả                                                                |
| --------------- | -------------------------------------------------------------------- |
| `update:expand` | Phát ra khi trạng thái mở rộng thay đổi. Payload: `(value:boolean)`  |
| `close`         | Phát ra khi sidebar bị đóng. Payload: `()`                           |
| `update:show`   | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)` |

React: sử dụng `onUpdateShow` / `onUpdateExpand` / `onClose`.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue            | React        | Mô tả                                                               |
| -------------- | ------------ | ------------------------------------------------------------------- |
| `default`      | `children`   | Nội dung của sidebar.                                               |
| `title` (prop) | `title`      | Chuỗi thuần cho menu chuyển đổi và header mặc định.                 |
| `title` (slot) | `titleNode`  | Node tiêu đề header tùy chỉnh; dự phòng bằng `title`.               |
| `after-title`  | `afterTitle` | Ngay sau tiêu đề (trước spacer).                                    |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemSideBar } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemSideBar
      title="Title"
      show
      location="right"
    >
      <div style="height: 100vh"></div>
    </DraggableItemSideBar>
  </DraggableContainer>
</template>
```

### React

```tsx
import { DraggableContainer, DraggableItemSideBar } from '@hungpvq/react-draggable';

export function Example() {
  return (
    <DraggableContainer>
      <DraggableItemSideBar
        title="Title"
        show
        location="right"
      >
        <div style={{ height: '100vh' }} />
      </DraggableItemSideBar>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

`role="complementary"` + `aria-labelledby`; Escape đóng khi focus nằm trong shell; ARIA cho menu chuyển đổi + khôi phục focus. Xem [a11y.md](./a11y.md).
