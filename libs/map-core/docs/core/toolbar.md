# Toolbar

Dải nút độc lập với framework dành cho khung giao diện bản đồ khi các control phân giải về bố cục `toolbar` hoặc `menu`. Giao thức thuần nằm trong `@hungpvq/map-core/toolbar`; Vue/React cung cấp `ToolbarControl` và kết nối thông qua `useMapControl`.

Liên quan: [Stable API — bố cục control](./stable-api.md), [UniversalRegistry controls](./registry-controls.md), [Custom controls (`useMapControl`)](./module/core/custom-controls.md), [map store `TOOLBAR`](./map-store.md).

## Mô hình tư duy

```
Tùy chọn từ tác giả (Author options)
  host.button  →  góc màn hình / auto-button (ModuleContainer)
  toolbar      →  dải nút (bố cục toolbar | menu)
        │
        ▼
createHostStrategy (useMapControl)
  standalone | button  →  createLiveToolbarStrategy(noop Toolbar)
  toolbar | menu       →  createLiveToolbarStrategy(MapToolbarStore api)
        │
        ▼
ToolbarControl: planToolbarLayout + planToolbarExpansion + shared click
```

| Thành phần                        | Vai trò                                                              |
| --------------------------------- | -------------------------------------------------------------------- |
| **`host.button`** / **`toolbar`** | Các tùy chọn độc lập cho vị trí góc và dải toolbar                   |
| **`createHostStrategy`**          | Điểm vào adapter: chuyển đổi bố cục + ngữ cảnh mở rộng               |
| **`createLiveToolbarStrategy`**   | Engine duy nhất cho mọi loại (truyền `Toolbar` rỗng nếu chỉ dùng host)|
| **`createToolbarModuleApi`**      | Chỉ đăng ký vào store khi bố cục là `toolbar` \| `menu`              |
| **`ToolbarControl`**              | Render các nút từ store; xử lý tràn (overflow); hàng thứ cấp mở rộng |

Không gộp chung hoặc fallback qua lại giữa `host.button` và `toolbar` (có thể truyền cùng một object cho các nút đơn giản).

```ts
const chrome = {
  kind: 'module-expandable',
  moduleId: 'mapThemeControl',
  expandableButton: ({ active }) => mdiButtonState(icon, { active, title }),
  buttons: themeModeButtons,
};
host: { button: chrome }, // auto: nút mở (launcher); các tùy chọn mở sang trái/phải theo góc
toolbar: chrome,          // dải nút: nút mở + hàng thứ cấp
```

## Các loại (Kinds)

### `single`

```ts
{
  kind: 'single', // mặc định nếu bỏ qua
  id: 'mapHomeControl',
  getState: () => mdiButtonState(path, { title: 'Home' }),
  onClick: (e) => { … },
}
```

### `module`

```ts
{
  kind: 'module',
  moduleId: 'mapZoomControl',
  order: 20,
  orientation: 'column',
  buttons: [
    { id: 'in', getState: () => …, onClick: () => … },
    { id: 'out', getState: () => …, onClick: () => … },
  ],
}
```

Id lưu trong store: `` `${moduleId}:${buttonId}` ``.

### `module-expandable`

Hàng chính hiển thị một **nút mở (launcher)** từ `expandableButton({ active })`. Các tùy chọn nằm trên một hàng **thứ cấp (secondary)** (trên dải toolbar) hoặc nằm cạnh nút mở (ở chế độ host auto, trái/phải tùy góc).

```ts
{
  kind: 'module-expandable',
  moduleId: 'mapThemeControl',
  closeOnOutsideClick: true, // mặc định
  expandableButton: ({ active }) =>
    mdiButtonState(icon, { title: 'Theme', active }),
  orientation: 'row',
  buttons: [
    { id: 'light', getState: () => …, onClick: () => setMode('light') },
    { id: 'dark', getState: () => …, onClick: () => setMode('dark') },
  ],
}
```

| Hành vi           | Chi tiết                                                                               |
| ----------------- | -------------------------------------------------------------------------------------- |
| Launcher `active` | Đồng bộ theo `expandedModuleId === moduleId`                                           |
| Click launcher    | Gọi `toggleExpandedModule(moduleId)` qua `handleToolbarButtonClick` / host strategy    |
| Hàng thứ cấp      | Các nút tùy chọn của module đó (+ nút đóng trong ToolbarControl)                       |
| Host auto         | Các tùy chọn mở sang phải ở `*-left`, sang trái ở `*-right`                            |
| Đóng              | Phím Escape / click ra ngoài khi `closeOnOutsideClick !== false`                       |

Thuộc tính đánh dấu: launcher có `role: 'launcher'`, `expandable: true`; các nút tùy chọn có `role: 'option'`, `expandable: true`.

## Các helper dùng chung

| Helper                                                           | Công dụng                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| `mapToolbarOptions` / `withLayoutToolbarOptions`                 | Ánh xạ trạng thái UI qua toàn bộ các nút               |
| `createHostStrategy` / `createLiveToolbarStrategy`               | Adapter + engine dùng chung                            |
| `planToolbarLayout` / `planToolbarExpansion`                     | Tính toán tràn (overflow) / hàng chính so với thứ cấp  |
| `handleToolbarButtonClick` / `shouldCloseExpandedOnOutsideClick` | Bật/tắt launcher so với `action` của nút tùy chọn      |

Hãy mount `ToolbarControl` khi có bất kỳ control nào sử dụng `controlLayout: 'toolbar'` hoặc `buttonInMobile: 'toolbar' | 'menu'` trên thiết bị di động.
