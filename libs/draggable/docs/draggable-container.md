---
category: Component
---

# DraggableContainer

## Tổng quan

`DraggableContainer` là component gốc quản lý context cho tất cả các draggable item. Nó cung cấp ranh giới (boundaries) và điều phối sự kiện cho các component con, đảm bảo các draggable item hoạt động nhất quán và không vượt ra ngoài vùng quy định.

## Props

| Prop               | Mô tả                                                                                              | Kiểu                   | Bắt buộc | Giá trị mặc định |
| ------------------ | -------------------------------------------------------------------------------------------------- | ---------------------- | -------- | ---------------- |
| `containerId`      | Định danh duy nhất cho container. Hữu ích khi teleport các item ra bên ngoài container.            | `string`               | false    | -                |
| `mobileBreakpoint` | Chiều rộng gốc (px) mà dưới mức đó `WithMobileHandle` chuyển các item sang dạng bottom sheet.       | `number`               | false    | `600`            |
| `variant`          | `plain` bỏ giao diện card kiểu GIS (trong suốt/kế thừa). Thêm class `draggable-variant-plain`.     | `'default' \| 'plain'` | false    | `'default'`      |

## Sự kiện (Events)

| Tên          | Mô tả                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------- |
| `init`       | Phát ra khi container được khởi tạo. Payload: `{id: string}`                              |
| `destroy`    | Phát ra khi container bị hủy. Payload: `{id: string}`                                     |
| `changeShow` | Phát ra khi trạng thái hiển thị của các item thay đổi. Payload: `{show: ResultShow; idsShow: string[]}` |

React: sử dụng `onInit` / `onDestroy` / `onChangeShow` thay cho các sự kiện Vue.

## Slots

| Tên       | Mô tả                              |
| --------- | ---------------------------------- |
| `default` | Slot chứa các draggable item.      |

## Thực hành tốt nhất (Best Practices)

- Luôn bọc các draggable item bên trong `DraggableContainer` để đảm bảo xử lý sự kiện và quản lý ranh giới chính xác.
- Sử dụng các giá trị `containerId` duy nhất nếu bạn có nhiều container trên cùng một trang.
- Lắng nghe các sự kiện `init` và `destroy` để quản lý vòng đời container nếu bạn cần kiểm soát nâng cao.

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { DraggableContainer, DraggableItemPopup, DraggableItemSideBar } from '@hungpvq/vue-draggable';
import { ref } from 'vue';
const containerId = ref('');
function init(id: string) {
  containerId.value = id;
}
</script>

<template>
  <DraggableContainer
    containerId="test"
    @init="init"
  >
    <DraggableItemSideBar
      show
      title="sidebar 1"
    >
      <div style="height: 100vh"></div>
    </DraggableItemSideBar>
  </DraggableContainer>
  <Teleport
    :to="`#${containerId}`"
    v-if="containerId"
  >
    <DraggableItemPopup
      show
      title="Popup 2 is outside the container"
      :top="10"
      :left="410"
      :containerId="containerId"
    >
      <div style="height: 100vh"></div>
    </DraggableItemPopup>
  </Teleport>
</template>
```

### React

```tsx
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { DraggableContainer, DraggableItemPopup, DraggableItemSideBar } from '@hungpvq/react-draggable';

export function Example() {
  const [containerId, setContainerId] = useState('');
  return (
    <>
      <DraggableContainer
        containerId="test"
        onInit={setContainerId}
      >
        <DraggableItemSideBar
          show
          title="sidebar 1"
        >
          <div style={{ height: '100vh' }} />
        </DraggableItemSideBar>
      </DraggableContainer>
      {containerId &&
        createPortal(
          <DraggableItemPopup
            show
            title="Popup 2 is outside the container"
            top={10}
            left={410}
            containerId={containerId}
          >
            <div style={{ height: '100vh' }} />
          </DraggableItemPopup>,
          document.getElementById(containerId)!,
        )}
    </>
  );
}
```
