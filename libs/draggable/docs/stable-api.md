# Stable API (v1)

Danh sách các symbol và giao thức được chúng tôi xem là **Stable** cho SemVer trên dòng **`<!-- docs-ver:draggable.line -->1.x.x<!-- /docs-ver:draggable.line -->`**.

Các barrel gốc chỉ sử dụng **named export tường minh** (không dùng `export *`). Bề mặt runtime được khóa bởi `public-api.spec.ts` trong từng package. Các symbol được liệt kê dưới mục **Experimental** có thể thay đổi trong một bản **minor**.

Liên quan: [Danh sách kiểm tra SemVer](../README.md#checklist-semver--breaking-change) · [Trung tâm tài liệu](./index.md) · [Header slots](./header-slots.md) · [CSS tokens](./css-tokens.md) · [Khả năng truy cập](./a11y.md) · [Kiểm thử](./testing.md)

## Kiến trúc

- **Core:** `@hungpvq/draggable` — types, store (`drag:core`), utils, CSS dùng chung.
- **Adapters:** `@hungpvq/vue-draggable` / `@hungpvq/react-draggable` — components, hooks, kết nối store cho framework (`configureDragStore`).
- Ưu tiên dùng các store API từ `@hungpvq/draggable` trong mã nguồn độc lập với framework; dùng các wrapper package cho UI.
- Ưu tiên import các symbol **Stable** từ root của package. UI thử nghiệm (Experimental) cũng nằm ở root để tương thích 1.x và nằm trong `experimental.ts` (cùng package) để rõ ràng trong mã nguồn.

## `@hungpvq/draggable`

| Nhóm              | Bề mặt Stable                                                                                                                                                                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Types / factories | `ItemGroupKey`, `DraggableItemType`, `LocationSideBar`, `ContainerStore*`, `BottomConfig`, `InitOption`, `Bounds`, `ItemLayoutState`, `PanelSnapshot`, `createEmptyContainer`, `createEmptyDrawer`, `createEmptySideBar`, `createEmptyItemGroup`, `createEmptyBottom`, `itemTypeToGroup` |
| Store             | `configureDragStore`, `useDragStore`, `useDragContainer`, `useDragItem`, `useSidebarItem`, `useDrawerItem`, `useBottomItem`, `useDragComponent`, `useDragIsMobile`, `useDragCommands`, `useDragLayout`                                                                                   |
| Bottom            | `ContainerStore.bottom.show?: string` độc quyền (một panel hoạt động); `BottomContainer` shell dùng chung + menu chuyển đổi ở header                                                                                                                                                    |
| Store key         | `drag:core` (defineStore id / tiền tố đường dẫn thông báo)                                                                                                                                                                                                                               |
| Layout            | `ContainerStore.layouts`, `useDragLayout` → `setItemLayout` / `getItemLayout` / `getLayout` / `applyLayout`                                                                                                                                                                              |
| Utils / a11y      | `checkIsFirst`, `checkIsLast`, `assertDefined`, `clampBounds`, `focusFirst`, `restoreFocus`, `trapTabKey`, `getFocusableElements`, `setModalSiblingsInert`, `getMenuItems`, `handleMenuKeydown`, `clearMenuTypeahead`                                                                    |
| Debug protocol    | `listDragDebugItems`, `listDragDebugContainers`, `applyDragDebugAction`, `registerDragItemOrigin`, `captureDragOrigin`, `describeDragOrigin`, `formatDragOrigin`, `dragOriginKey`, `isInternalDragOriginName` (`DragDebugItem` / `DragItemOrigin`)                                       |
| Package exports   | `.`, `./style.css`                                                                                                                                                                                                                                                                       |

## `@hungpvq/vue-draggable`

| Nhóm            | Bề mặt Stable                                                                                                                                                                                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell           | `DraggableContainer` (`containerId`, `mobileBreakpoint` tùy chọn mặc định `600`, `variant` tùy chọn `'default' \| 'plain'`)                                                                                                                                                                           |
| Items           | `DraggableItemPopup`, `DraggableItemFloat`, `DraggableItemBottom`, `DraggableItemModal`, `DraggableItemSideBar`, `DraggableItemDrawer`                                                                                                                                                                |
| HOC             | `WithMobileHandle`                                                                                                                                                                                                                                                                                    |
| Hooks           | `useInit*`, `useShow` / `useExpand` / `useHighlight`, `useSideBarContainer`, `useBottomContainer`, `useComponent`, `useContainerSize`, `useContainerOrder`, `useManagement`, `useIcon`, `withShow*` / `withExpand*` / `withShare*` helpers                                                            |
| Store           | Việc import adapter sẽ chạy `configureDragStore` của Vue. Các store API (`useDragCommands`, `useDragLayout`, `useDragStore`, …) vẫn nằm trên `@hungpvq/draggable`                                                                                                                                    |
| Props / events  | `id` đã tài liệu hóa (id ổn định của item), `show` / `v-model:show`, `containerId`, `title`, sidebar `titleNode` (React; slot `#title` của Vue), `location`, `highlightMs`, các prop kích thước/vị trí; popup/modal `update:bounds` (cũng ghi vào `layouts`); đồng bộ `left`/`top`/`width`/`height` dạng controlled sau khi mount |
| Package exports | `.`, `./style.css`                                                                                                                                                                                                                                                                                    |

## `@hungpvq/react-draggable`

| Nhóm            | Bề mặt Stable                                                                                                                                                                                |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell / items   | Cùng tên component như Vue (bao gồm `variant` trên `DraggableContainer`)                                                                                                                     |
| HOC             | `WithMobileHandle`                                                                                                                                                                            |
| Hooks           | Cùng tập hook Stable như Vue (thêm module `useContainerSize` của React)                                                                                                                       |
| Chỉ có ở React  | `ContainerProvider` / `useContainerId`, `useStoreReactive`, `useContainerReactive`                                                                                                            |
| Store           | Việc import adapter sẽ chạy `configureDragStore` của React. Các store API (`useDragCommands`, `useDragLayout`, `useDragStore`, …) vẫn nằm trên `@hungpvq/draggable`                         |
| Types           | Import từ `@hungpvq/draggable` (các adapter **không** re-export các type/factory từ core)                                                                                                    |
| Props / events  | `id` đã tài liệu hóa, `show` + `onUpdateShow`, `containerId`, `location`, `mobileBreakpoint`, `highlightMs`, các prop kích thước/vị trí; popup/modal `onBoundsChange`; đồng bộ bounds dạng controlled sau khi mount |
| Package exports | `.`, `./style.css`                                                                                                                                                                            |

## CSS

Style dùng chung qua `@hungpvq/draggable/style.css` hoặc `./style.css` của framework (ưu tiên package theo framework để bao gồm cả CSS riêng của wrapper).

Các token ổn định (xem [css-tokens.md](./css-tokens.md)):

- `--draggable-card-bg`, `--draggable-card-highlight-bg`, `--draggable-card-text`
- `--draggable-font-family`, `--draggable-font-size-xs`, `--draggable-font-size-2xl`, `--draggable-font-weight-medium`, `--draggable-line-height`, `--draggable-padding-header`
- `--draggable-radius`, `--draggable-shadow`, `--draggable-mask-bg`, `--draggable-z-modal`, `--draggable-header-height`

Mỗi token màu/font sẽ dự phòng (fallback) về token `--map-*` tương ứng, sau đó là giá trị mặc định cố định. `variant="plain"` thêm class `draggable-variant-plain` để tạo giao diện trong suốt/kế thừa. Các đường dẫn import đã tài liệu hóa là Stable; các tên class chưa tài liệu hóa vẫn là experimental.

## Hướng dẫn: lưu trữ layout (persist layout)

```ts
import { useDragLayout, type PanelSnapshot } from '@hungpvq/draggable';

const KEY = 'my-app:draggable-layout';
const layout = useDragLayout(containerId);

// Save (e.g. on beforeunload or after drag)
localStorage.setItem(KEY, JSON.stringify(layout.getLayout()));

// Restore after items are mounted / registered
const snapshots = JSON.parse(localStorage.getItem(KEY) || '[]') as PanelSnapshot[];
layout.applyLayout(snapshots);
```

Khi dừng kéo popup/modal sẽ ghi `layouts[id].bounds`; drawer ghi `size` / `location`. Nên ưu tiên prop `id` ổn định để các snapshot tồn tại qua các lần remount.

## Danh sách thử nghiệm tường minh (Explicitly experimental)

Vẫn được export từ barrel **root** để tương thích 1.x; hãy coi là chưa ổn định (có thể thay đổi trong một bản **minor**). Module nguồn: `experimental.ts` trong mỗi adapter.

| Package | Các symbol Experimental                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vue     | `ManagementControl`, `ContextMenu`, `ContextMenuItem`, `DragDebugViewer`, `registerDragDebugTab`                                                                |
| React   | `ManagementControl`, `Item`, `ItemList`, `ShowStatus*`, `ContextMenu`, `ContextMenuItem`, `DragDebugViewer`, `registerDragDebugTab` (+ các props/ref type liên quan) |

Bàn phím/a11y của **ContextMenu**: đóng bằng Esc, Arrow/Home/End, Enter/Space, typeahead, khôi phục focus. Nên ưu tiên dùng `ContextMenuItem` bên trong `<ul class="context-menu">`. Chưa phải là WAI-ARIA menu đầy đủ (chưa có submenu). Xem [context-menu.md](./context-menu.md), [a11y.md](./a11y.md), demo-draggable **Menu** (`#/menu`).

Các tên class CSS / layout token chưa được tài liệu hóa không nằm trong danh sách trên vẫn là experimental.

## Header slots (Stable contract)

Tên slot / prop ở header đã tài liệu hóa là Stable (đổi tên = **major**). Bố cục đầy đủ và ánh xạ Vue ↔ React: [header-slots.md](./header-slots.md).

```
[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]
```

| Vue            | React        | Ghi chú                                                                            |
| -------------- | ------------ | ---------------------------------------------------------------------------------- |
| `pre-title`    | `preTitle`   | Phía trước nhóm tiêu đề                                                            |
| `title` (prop) | `title`      | Chuỗi thuần (switcher store + header mặc định trên sidebar)                        |
| `title` (slot) | `titleNode`  | Node header tùy chỉnh trên `DraggableItemSideBar`; dự phòng bằng `title`           |
| `after-title`  | `afterTitle` | Ngay sau tiêu đề; **`location: 'title'` ánh xạ vào đây**, không phải `extra-btn`   |
| `extra-btn`    | `extraBtn`   | Các nút thao tác cuối hàng sau spacer                                              |

## Thành phần giao diện nội bộ (không công khai)

Các adapter shell kết hợp từ các phần riêng tư: `DragButton`, `DragCard`, `DragHeader`, `DragSidebarToggle`. Đây **không** phải là các root export và không được nhầm lẫn với `MapControlButton` của `@hungpvq/vue-map-core` / `react-map-core`. Chỉ ghi đè nút bật/tắt sidebar thông qua prop `componentSidebarToggle` đã tài liệu hóa / các store card API. Các **tên slot** được chuyển tiếp qua các shell đó (ở trên) vẫn là Stable mặc dù bản thân `DragHeader` là nội bộ.

## Thực thi allowlist

1. Chỉnh sửa `src/index.ts` chỉ với các **named** export (không dùng `export *`). Ưu tiên `import { X } from '…'; export { X }` cho các đồ thị shell nặng (Vite ESM).
2. Đặt UI chưa ổn định vào `experimental.ts` (các adapter) và liệt kê vào bảng Experimental; root có thể re-export để tương thích 1.x.
3. Cập nhật các mảng allowlist trong `public-api.spec.ts` tương ứng (chỉ các runtime symbol).
4. Cập nhật trang này (các bảng Stable vs Experimental) và `a11y.md` khi các helper về focus/ARIA/menu thay đổi.
5. CI / `nx test` sẽ báo lỗi nếu xuất hiện export mới ngoài ý muốn hoặc một symbol Stable bị xóa mà không cập nhật khóa.

## Kết nối React store (adapters)

- Vue: `configureDragStore({ makeReactive: reactive })` trong `libs/draggable/vue/src/store`.
- React: `configureDragStore({ notify })` trong `libs/draggable/react/src/store/index.ts`.
- Kết nối runtime nằm trên `drag:core.__config` (nội bộ; dùng chung qua GlobalStoreService với store).
- `useStoreReactive` / `useContainerReactive` của React nằm trong `store/useStoreReactive.ts` và **không** được re-export từ `store/index.ts` (barrel vòng tròn làm hỏng named export của Vite). Entry gốc import `./store` để chạy side-effect cấu hình, sau đó export các reactive hook từ `useStoreReactive.ts`.

## Vite Fast Refresh + path aliases

Các bản demo React phân giải package về `libs/**/src` phải loại trừ `libs/` khỏi `@vitejs/plugin-react` Fast Refresh — xem [SemVer README §7](../README.md#7-reducing-everything-is-breaking) và skill `draggable-semver-api`.
