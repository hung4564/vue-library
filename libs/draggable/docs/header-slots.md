# Header slots

Bố cục header chrome ổn định cho các draggable item shell (popup, modal, drawer, float, sidebar, bottom). Tên các slot / prop đã tài liệu hóa là **Stable** — việc đổi tên chúng là một thay đổi **major**.

Liên quan: [Stable API](./stable-api.md) · [Trung tâm tài liệu](./index.md)

## Bố cục

```
[ pre-title ] [ title | after-title ] …… spacer …… [ extra-btn ]
```

- **pre-title** — bên trái nhóm tiêu đề (ví dụ nút quay lại / phần tử kéo).
- **title** — chuỗi thuần cho bộ chuyển đổi/store (prop `title`) và/hoặc node tùy chỉnh (`#title` / `titleNode` trên sidebar).
- **after-title** — ngay bên **phải** của tiêu đề (cùng nhóm tiêu đề), trước spacer.
- **extra-btn** — các nút thao tác ở cuối sau spacer (đóng / mở rộng / nút tùy chỉnh).

`DragHeader` (nội bộ) triển khai bố cục này; các item component công khai chuyển tiếp cùng các tên này.

## Tên gọi Vue ↔ React

| Vue slot       | React prop / node | Vai trò                                                            |
| -------------- | ----------------- | ------------------------------------------------------------------ |
| `pre-title`    | `preTitle`        | Phía trước nhóm tiêu đề                                            |
| `title` (prop) | `title`           | Chuỗi thuần (menu chuyển đổi + header mặc định)                    |
| `title` (slot) | `titleNode`       | Node tiêu đề header tùy chỉnh (sidebar); dự phòng bằng `title`     |
| `after-title`  | `afterTitle`      | Ngay sau tiêu đề, trước spacer                                     |
| `extra-btn`    | `extraBtn`        | Các nút thao tác cuối header sau spacer                            |
| `default`      | `children`        | Phần thân panel (không thuộc hàng header)                          |

## Quy tắc

1. Các host đặt thao tác “trong tiêu đề” (ví dụ menu `location: 'title'`) phải ánh xạ chúng vào slot **`after-title` / `afterTitle`** — **không** đặt vào `extra-btn`.
2. React sidebar: dùng **`title`** (string) cho nhãn của switcher store; dùng **`titleNode`** cho node header tùy chỉnh (slot `#title` của Vue). Các shell khác vẫn có thể truyền node hiển thị `title` ở những nơi được ghi chú.
3. Khi header hiển thị khác với nhãn của bộ chuyển đổi, hãy đặt cả chuỗi `title` thuần và `#title` / `titleNode` có định dạng riêng.
4. Không đặt các nút điều khiển cuối hàng (đóng, mở rộng, chuyển đổi) vào `after-title`; chúng thuộc về `extra-btn` / các nút thao tác tích hợp sẵn của header.
5. Không phải shell nào cũng mở tất cả slot (ví dụ một số bỏ qua `pre-title`). Những tên _đã_ được tài liệu hóa trên một component vẫn là Stable cho bề mặt đó.

## Tài liệu các component

| Component | Tài liệu                                                 |
| --------- | -------------------------------------------------------- |
| Popup     | [draggable-item-popup.md](./draggable-item-popup.md)     |
| Modal     | [draggable-modal.md](./draggable-modal.md)               |
| Drawer    | [draggable-drawer.md](./draggable-drawer.md)             |
| Float     | [draggable-item-float.md](./draggable-item-float.md)     |
| Sidebar   | [draggable-item-sidebar.md](./draggable-item-sidebar.md) |
| Bottom    | [draggable-item-bottom.md](./draggable-item-bottom.md)   |
