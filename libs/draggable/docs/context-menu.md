---
category: Component
---

# ContextMenu / ContextMenuItem

**Experimental** (xem [stable-api.md](./stable-api.md)). Nên ưu tiên dùng các helper này cho menu chuyển đổi và thành phần điều khiển ứng dụng. Bàn phím/a11y: Esc, Tab trap, phím mũi tên, Home/End, Enter/Space, **typeahead**, khôi phục focus khi đóng. Chưa phải là WAI-ARIA menu đầy đủ (chưa có submenu). Xem [a11y.md](./a11y.md).

Import từ root của package (1.x) hoặc coi là chưa ổn định (unstable):

```ts
import { ContextMenu, ContextMenuItem } from '@hungpvq/vue-draggable'; // or react-draggable
```

## Props

| Prop / event | Vue                       | React                     | Ghi chú                                            |
| ------------ | ------------------------- | ------------------------- | -------------------------------------------------- |
| `zIndex`     | có                        | có                        | mặc định `10000`                                   |
| `ariaLabel`  | có                        | có                        | `aria-label` của menu (mặc định `"Context menu"`)  |
| Đổi mở/đóng  | `@update:open`            | `onOpenChange(open)`      | dùng cho `aria-expanded` trên nút kích hoạt        |
| Ref API      | `open(event)` / `close()` | tương tự qua `ContextMenuRef` |                                                |

`ContextMenuItem`: `active`, `disabled`; tự đặt `aria-current` / `aria-disabled`.

## Mẫu sử dụng

1. Giữ một ref tới `ContextMenu`.
2. Gọi `ref.open(mouseEvent)` từ sự kiện click nút hoặc `contextmenu`.
3. Đặt các mục bên trong `<ul class="context-menu" role="presentation">` sử dụng `ContextMenuItem` (`role="menuitem"`).
4. Tùy chọn bind trạng thái mở vào `aria-expanded` của nút kích hoạt.

### Các trường hợp

| Trường hợp         | Cách thực hiện                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Chuột phải         | `@contextmenu` / `onContextMenu` → `open(e)` (+ `preventDefault`)                                                                 |
| Mở bằng nút        | tương tự `open(e)` với sự kiện click (định vị gần con trỏ)                                                                        |
| Dòng đang chọn     | `active` trên `ContextMenuItem`                                                                                                   |
| Dòng bị vô hiệu    | `disabled` — được bỏ qua khi điều hướng bằng phím mũi tên / typeahead                                                             |
| Bàn phím           | Esc để đóng (+ khôi phục focus); Tab giữ trong menu; Mũi tên Lên/Xuống/Trái/Phải, Home/End; Enter/Space kích hoạt; typeahead theo nhãn |
| Đóng sau khi chọn  | gọi `ref.close()` trong hàm xử lý click của mục                                                                                   |

## Demo

Vue / React demo-draggable: mục điều hướng **Menu** (`#/menu`) — chuột phải trên canvas, mở bằng nút, mục active/disabled, nhật ký thao tác gần nhất.

## Phác thảo Vue

```vue
<ContextMenu ref="menuRef" aria-label="Actions" @update:open="menuOpen = $event">
  <ul class="context-menu" role="presentation">
    <ContextMenuItem :active="id === 'a'" @click="onPick('a')">A</ContextMenuItem>
    <ContextMenuItem disabled>Off</ContextMenuItem>
  </ul>
</ContextMenu>
```

## Phác thảo React

```tsx
<ContextMenu
  ref={menuRef}
  ariaLabel="Actions"
  onOpenChange={setMenuOpen}
>
  <ul
    className="context-menu"
    role="presentation"
  >
    <ContextMenuItem
      active={id === 'a'}
      onClick={() => onPick('a')}
    >
      A
    </ContextMenuItem>
    <ContextMenuItem disabled>Off</ContextMenuItem>
  </ul>
</ContextMenu>
```
