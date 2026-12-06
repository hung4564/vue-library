---
category: Component
---

# DraggableItemBottom

## Tổng quan

`DraggableItemBottom` đăng ký một panel dạng bottom-sheet và portal tiêu đề/nội dung của nó vào một **`BottomContainer`** dùng chung (header, mở rộng, đóng, menu chuyển đổi) được mount bởi `DraggableContainer`.

Chỉ **một** bottom hiển thị tại một thời điểm (`ContainerStore.bottom.show` là một id đơn). Khi có nhiều `DraggableItemBottom` được đăng ký, panel đang hoạt động sẽ hiển thị một **nút menu** để chuyển đổi giữa chúng (cùng mẫu với sidebar/drawer).

## Props

| Prop                  | Mô tả                                                                                                           | Kiểu      | Bắt buộc | Giá trị mặc định |
| --------------------- | --------------------------------------------------------------------------------------------------------------- | --------- | -------- | ---------------- |
| `id`                  | `id` ổn định của item cho store commands / remount.                                                             | `string`  | false    | UUID tự động     |
| `title`               | Tiêu đề hiển thị trên header panel dưới / menu chuyển đổi.                                                      | `string`  | false    | -                |
| `containerId`         | ID của container cha (dùng khi teleport).                                                                       | `string`  | false    | -                |
| `show`                | Điều khiển xem bottom này có phải là sheet đang hoạt động hay không.                                            | `boolean` | false    | false            |
| `componentCard`       | Ghi đè card chrome cục bộ cho bottom shell dùng chung (ưu tiên hơn global store khi item này đang hoạt động).  | component | false    | -                |
| `componentCardHeader` | Ghi đè header chrome cục bộ (cùng phạm vi với `componentCard`).                                                 | component | false    | -                |

Các cờ chrome cũ (`disabledExpand`, `disabledHeader`, `disabledClose`, `expand`, …) vẫn có thể xuất hiện trên API component để giữ tương thích; nút mở rộng/đóng nằm trên shell dùng chung.

## Sự kiện (Events)

| Tên           | Mô tả                                                                |
| ------------- | -------------------------------------------------------------------- |
| `close`       | Phát ra khi bottom panel bị đóng. Payload: `()`                      |
| `update:show` | Phát ra khi trạng thái hiển thị thay đổi. Payload: `(value:boolean)` |

React: sử dụng `onUpdateShow` / `onClose`.

## Slots

Bố cục header: `[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]`. Đặc tả đầy đủ: [header-slots.md](./header-slots.md).

| Vue           | React        | Mô tả                                                                  |
| ------------- | ------------ | ---------------------------------------------------------------------- |
| `default`     | `children`   | Nội dung của bottom panel.                                             |
| `title`       | `title`      | Văn bản tiêu đề hoặc node tiêu đề tùy chỉnh (`ReactNode` \| `string`). |
| `after-title` | `afterTitle` | Ngay sau tiêu đề (trước spacer).                                       |

## Store

- `bottom.items: string[]` — danh sách id bottom đã đăng ký
- `bottom.show?: string` — id đang hoạt động **độc quyền** (breaking so với `show: string[]` cũ)
- Sử dụng `useBottomItem(containerId)` (`registerBottom` / `registerBottomShow` / …); không đăng ký bottom qua `useDragItem.registerItem(..., 'item-bottom')`

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemBottom } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemBottom
      title="Panel A"
      show
    >
      <div>First bottom</div>
    </DraggableItemBottom>
    <DraggableItemBottom
      title="Panel B"
      :show="false"
    >
      <div>Second bottom — switch via header menu</div>
    </DraggableItemBottom>
  </DraggableContainer>
</template>
```

### React

```tsx
import { DraggableContainer, DraggableItemBottom } from '@hungpvq/react-draggable';

export function Example() {
  return (
    <DraggableContainer>
      <DraggableItemBottom
        title="Panel A"
        show
      >
        <div>First bottom</div>
      </DraggableItemBottom>
      <DraggableItemBottom
        title="Panel B"
        show={false}
      >
        <div>Second bottom — switch via header menu</div>
      </DraggableItemBottom>
    </DraggableContainer>
  );
}
```

## Khả năng truy cập (Accessibility)

`role="region"` + phần tử tiêu đề được gắn nhãn; `aria-hidden` khi đóng; nút mở rộng có `aria-controls` / `aria-expanded`; Escape + khôi phục focus. Xem [a11y.md](./a11y.md).
