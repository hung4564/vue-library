# Draggable

## Giới thiệu

`@hungpvq/draggable` là phần lõi dùng chung (CSS, types, store và utils) cho các framework wrapper:

- `@hungpvq/vue-draggable` — Các component và hook cho Vue
- `@hungpvq/react-draggable` — Các component và hook cho React

Hãy sử dụng wrapper tương ứng với framework của bạn; cả hai đều nạp style dùng chung thông qua `@hungpvq/draggable`.

## Cài đặt

### Vue

```
npm i @hungpvq/vue-draggable
```

```
yarn add @hungpvq/vue-draggable
```

### React

```
npm i @hungpvq/react-draggable
```

```
yarn add @hungpvq/react-draggable
```

Peer dependencies: `@hungpvq/draggable` và `@hungpvq/shared-store` (được kéo vào tự động bởi các wrapper).

## Styles

Import CSS một lần tại entry của ứng dụng (ví dụ `main.ts` / `main.tsx`):

### Vue

```ts
import '@hungpvq/vue-draggable/style.css';
```

### React

```ts
import '@hungpvq/react-draggable/style.css';
```

Hoặc import trực tiếp style lõi dùng chung:

```ts
import '@hungpvq/draggable/style.css';
```

Bạn chỉ cần một trong các cách trên. Nên ưu tiên gói theo framework (`vue-draggable` / `react-draggable`) để bao gồm cả CSS riêng của wrapper (ví dụ Vue Draggable Resizable).

## Demo trực tuyến

- [Vue](https://hung4564.github.io/demo-draggable/vue/)
- [React](https://hung4564.github.io/demo-draggable/react/)

## Cách sử dụng

### Vue — ví dụ cơ bản

```vue
<script setup lang="ts">
import '@hungpvq/vue-draggable/style.css';
import { DraggableContainer, DraggableItemSideBar, DraggableItemPopup, DraggableItemFloat, DraggableItemModal, DraggableItemDrawer } from '@hungpvq/vue-draggable';
</script>

<template>
  <DraggableContainer>
    <DraggableItemSideBar
      show
      title="Sidebar 1"
    >
      <div style="height: 100vh">Sidebar Content</div>
    </DraggableItemSideBar>
    <DraggableItemPopup
      show
      title="Popup 1"
      :top="10"
      :right="10"
    >
      <div style="height: 100vh">Popup Content</div>
    </DraggableItemPopup>
    <DraggableItemFloat
      show
      title="Float 1"
      :right="10"
      :bottom="10"
      :width="400"
      headerLocation="bottom"
    >
      <div style="height: 100vh">Float Content</div>
    </DraggableItemFloat>
    <DraggableItemModal
      show
      title="Modal 1"
      :width="480"
      :height="280"
    >
      <div style="padding: 12px">Modal Content</div>
    </DraggableItemModal>
    <DraggableItemDrawer
      show
      title="Drawer 1"
      location="right"
      :size="320"
    >
      <div style="padding: 12px">Drawer Content</div>
    </DraggableItemDrawer>
  </DraggableContainer>
</template>
```

### React — ví dụ cơ bản

```tsx
import '@hungpvq/react-draggable/style.css';
import { DraggableContainer, DraggableItemSideBar, DraggableItemPopup, DraggableItemFloat, DraggableItemModal, DraggableItemDrawer } from '@hungpvq/react-draggable';

export function App() {
  return (
    <DraggableContainer>
      <DraggableItemSideBar
        show
        title="Sidebar 1"
      >
        <div style={{ height: '100vh' }}>Sidebar Content</div>
      </DraggableItemSideBar>
      <DraggableItemPopup
        show
        title="Popup 1"
        top={10}
        right={10}
      >
        <div style={{ height: '100vh' }}>Popup Content</div>
      </DraggableItemPopup>
      <DraggableItemFloat
        show
        title="Float 1"
        right={10}
        bottom={10}
        width={400}
        headerLocation="bottom"
      >
        <div style={{ height: '100vh' }}>Float Content</div>
      </DraggableItemFloat>
      <DraggableItemModal
        show
        title="Modal 1"
        width={480}
        height={280}
      >
        <div style={{ padding: 12 }}>Modal Content</div>
      </DraggableItemModal>
      <DraggableItemDrawer
        show
        title="Drawer 1"
        location="right"
        size={320}
      >
        <div style={{ padding: 12 }}>Drawer Content</div>
      </DraggableItemDrawer>
    </DraggableContainer>
  );
}
```

Cách cập nhật trạng thái hiển thị khác nhau tùy framework: Vue dùng `v-model:show` / `@update:show`; React dùng `show` + `onUpdateShow`. Nên ưu tiên dùng `show` ở dạng controlled để việc đóng/mở từ store (ManagementControl, `useDragCommands`) luôn đồng bộ với component cha.

### Item `id` ổn định + commands

Truyền thêm `id` tùy chọn vào bất kỳ item nào để các lần remount và các imperative API dùng chung một key trong store:

```ts
import { DraggableContainer } from '@hungpvq/vue-draggable'; // configures Vue store
import { useDragCommands } from '@hungpvq/draggable';

const cmds = useDragCommands('my-container');
cmds.open('layers');
cmds.setFront('layers');
cmds.close('layers');
```

Popup / modal phát ra sự kiện `update:bounds` (React: `onBoundsChange`) khi **dừng** kéo/thay đổi kích thước (drag/resize **stop**). Drawer đã có sẵn `update:size`.

Các token giao diện: [css-tokens.md](./css-tokens.md).

## Câu hỏi thường gặp (FAQ)

### Tôi có thể kiểm tra (inspect) các item đã khai báo ở đâu?

Khi import `@hungpvq/vue-draggable` / `@hungpvq/react-draggable` (hoặc mount `DraggableContainer`, hoặc `installDevtools` khi có peer package), một tab **Draggable** sẽ được đăng ký trên debug host dùng chung (`__hungpvqDebug`). Tab này liệt kê các item đã khai báo, bật/tắt `show`, di chuyển vị trí sidebar/drawer, và hiển thị item được tạo từ component hay hàm (`describeDragOrigin`, kèm hook / caller / file nếu biết). Giao thức: `listDragDebugItems` / `applyDragDebugAction` trên `@hungpvq/draggable`. Viewer và `registerDragDebugTab` là các export thử nghiệm (experimental) của adapter.

### Tại sao draggable item của tôi không hiển thị?

- Đảm bảo prop `show` được đặt là `true` (và bind `v-model:show` / `onUpdateShow` nếu có thành phần khác có thể đóng nó).
- Kiểm tra lại `z-index` và thiết lập `overflow` của container và item.

### Làm sao để render bên ngoài cây DOM mặc định?

- Truyền `containerId` và sử dụng `<Teleport>` của Vue hoặc React portals trỏ đến các node container / modal layer.

### Style dùng chung

- Import styles ở root của ứng dụng — xem [Styles](#styles).
- CSS giao diện nằm trong `@hungpvq/draggable`; các gói Vue/React re-export lại thông qua `/style.css`.
- Ghi đè `--draggable-*` (hoặc `--map-*`) — xem [css-tokens.md](./css-tokens.md).

### Tại sao demo React báo thiếu một named export?

Các bản demo trong workspace phân giải package về `libs/**/src`. Nếu `@vitejs/plugin-react` Fast Refresh chạy trên các file đó, trình duyệt có thể báo `does not provide an export named '…'`. Hãy loại trừ `libs/` khỏi React plugin (đã thực hiện sẵn cho `demo-draggable` / `demo-map`). Xem [SemVer §7](../README.md#7-reducing-everything-is-breaking).

## Stable API & SemVer

- [Danh sách Stable API được phép](./stable-api.md) (named exports + khóa `public-api.spec.ts`; hướng dẫn lưu layout)
- [Header slots](./header-slots.md) (`pre-title` / `title` / `after-title` / `extra-btn`; `location: 'title'` → after-title)
- [Khả năng truy cập (Accessibility)](./a11y.md) (focus trap cho modal, typeahead cho menu, các vùng ARIA)
- [CSS tokens](./css-tokens.md) (`variant="plain"`, các token radius/shadow/mask)
- [Kiểm thử (Testing)](./testing.md) (`draggable:test`, các bài test khóa public-api)
- [Danh sách kiểm tra SemVer / breaking](../README.md#checklist-semver--breaking-change)

Dòng hiện tại: **`<!-- docs-ver:draggable.line -->1.x.x<!-- /docs-ver:draggable.line -->`** (nhóm phát hành cố định cho core + Vue + React adapters).

**Bản minor tiếp theo (chuẩn bị):** [releases/v1.2.md](./releases/v1.2.md) — ma trận peer `~1.2.0`, hướng dẫn nâng cấp, danh sách kiểm tra ngày phát hành. Mục lục: [releases/](./releases/).

## Các Component

- [DraggableContainer](./draggable-container.md)
- [DraggableItemBottom](./draggable-item-bottom.md)
- [DraggableItemPopup](./draggable-item-popup.md)
- [DraggableItemSideBar](./draggable-item-sidebar.md)
- [DraggableItemFloat](./draggable-item-float.md)
- [DraggableItemModal](./draggable-modal.md)
- [DraggableItemDrawer](./draggable-drawer.md)
- [ContextMenu / ContextMenuItem](./context-menu.md) (experimental)

## Đóng góp

Mọi đóng góp cho mã nguồn hoặc bất kỳ phần tài liệu nào cũng như mọi ý tưởng và/hoặc đề xuất đều được hoan nghênh.
