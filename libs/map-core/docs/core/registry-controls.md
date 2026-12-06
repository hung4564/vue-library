# UniversalRegistry — map controls

Các control dùng ModuleContainer đã được mount (popup, sidebar, float và dạng chỉ nút) đều tự đăng ký thông qua `UniversalRegistry.registerControl`. Lớp này nằm trong `@hungpvq/map-core` (lưu trữ trên `@hungpvq/shared-store`); các adapter Vue / React chỉ **kế thừa** để bổ sung việc đăng ký component có định kiểu. Các phương thức, bộ xử lý menu, component và control handle dùng chung **một store và một đường dẫn phân giải duy nhất** (bao gồm cả `runMapControlAction`).

Các khóa phương thức toàn cục dành riêng `MAP_PLATFORM_REGISTRY_METHOD.*` (`__platform.getMap`, `__platform.subscribeMapReady`, `__platform.registerStoreCleanup`) dùng để kết nối các map accessor — chúng **không** phải control của ứng dụng và vẫn tồn tại qua `clearMap`.

Các component menu / UI (`registerComponent` / `registerComponentForMap`): [UniversalRegistry components](./registry-components.md).

```ts
import { UniversalRegistry, runMapControlAction } from '@hungpvq/map-core';
// hoặc `@hungpvq/vue-map-core` / `@hungpvq/react-map-core`

UniversalRegistry.openControl(mapId, 'mapLayerControl');
runMapControlAction(mapId, 'mapHomeControl');
```

## Liệt kê & kiểm tra

```ts
import { UniversalRegistry } from '@hungpvq/vue-map-core';
// hoặc `@hungpvq/react-map-core`

const controls = UniversalRegistry.listControls(mapId);
// [{ id, panelKind, title, props, actions, open, close, runAction, ... }]

UniversalRegistry.getControl('mapLayerControl', mapId)?.props;
UniversalRegistry.getKeysForMap(mapId, 'control');
```

## Mở / đóng / di chuyển panel / bố cục nút

```ts
UniversalRegistry.openControl(mapId, 'mapLayerControl');
UniversalRegistry.closeControl(mapId, 'mapGotoControl');

// Tọa độ offset của panel / neo sidebar (không phải góc nút)
UniversalRegistry.setControlPosition(mapId, 'mapGotoControl', {
  top: 80,
  right: 60,
  width: 360,
  height: 420,
});
UniversalRegistry.setControlPosition(mapId, 'mapLayerControl', {
  location: 'right',
});

// Nguồn chân lý (SoT) cho bố cục nút (visible, góc đặt nút, order, controlLayout, buttonInMobile)
UniversalRegistry.setControlLayout(mapId, 'mapHomeControl', {
  visible: false,
  position: 'top-left',
  order: 20,
  controlLayout: 'toolbar',
  buttonInMobile: 'button', // ghi đè tùy chọn theo từng control; bỏ qua/undefined = kế thừa từ Map
});
UniversalRegistry.getControlLayout(mapId, 'mapHomeControl');
// runAction vẫn hoạt động ngay cả khi visible:false
UniversalRegistry.runControlAction(mapId, 'mapHomeControl');
```

`setControlPosition` = vị trí/neo của **panel**. `setControlLayout.position` = **góc đặt nút**.

## Giá trị mặc định cho popup panel (Map + control)

Giá trị khởi tạo khi mount cho các panel dạng popup/float (sidebar chỉ giữ `{ location }`):

1. Mức cơ sở theo góc của gói (`top`/`bottom` `50`, `left`/`right` `18+btnWidth`) — xem `DEFAULT_POPUP_POSITION_DEFAULTS` / `buildPopupPropsForPosition` (khung nút vẫn dùng `top`/`bottom` `10` qua `buildModuleBindPosition`)
2. `popupPositionDefaults[position]` trên Map (chỉ định từng cạnh; các cạnh thiếu giữ nguyên mức cơ sở của gói)
3. `popupProps` trên Control (ưu tiên cao nhất)

```vue
<Map>
  <GotoControl position="top-right" />
  <!-- popup mở tại top: 50, right: 18+btnWidth -->
  <SettingControl position="bottom-left" />
  <!-- popup mở tại bottom: 50, left: 18+btnWidth -->
  <GotoControl position="top-right" :popup-props="{ top: 80 }" />
  <!-- cái này top: 80 -->
</Map>
```

```tsx
<Map popupPositionDefaults={{ 'top-right': { top: 80 } }}>
  <GotoControl position="top-right" />
  {/* Bảng của Map ghi đè top của gói: 50 → 80 */}
</Map>
```

`useMapControl` khởi tạo `panelBind` thông qua `buildPopupPropsForPosition` khi `panelKind` là `popup` hoặc `float`. Hãy truyền cấu hình khung thông qua `from: props` để `popupProps` / `btnWidth` / `position` được nhận diện. `UniversalRegistry.setControlPosition` tại runtime vẫn có thể cập nhật lại sau khi mount.

```ts
import {
  buildPopupPropsForPosition,
  type MapPopupPanelPosition,
  type MapPopupPositionDefaults,
  type MapPopupProps,
  type MapSidebarPanelPosition,
  type MapSidebarProps,
} from '@hungpvq/map-core';

// cấu hình khung control popup/float
popupProps?: MapPopupProps; // các cạnh + width/height tùy chọn

// khởi tạo useMapControl cho sidebar
initialPanelPosition?: MapSidebarPanelPosition; // { location: 'left' }
// alias: MapSidebarProps
```

## Chạy hành động của nút

Các control một nút (Home, Fullscreen, Layer toggle, …):

```ts
UniversalRegistry.runControlAction(mapId, 'mapHomeControl');
// hoặc
UniversalRegistry.runControlAction(mapId, 'mapLayerControl', 'mapLayerControl');
```

Các control nhiều nút — truyền `type`, hoặc bỏ qua để dùng `defaultActionType`:

```ts
// Dùng defaultActionType ('distance' / 'mapZoomIn' / 'mapPrintShow')
UniversalRegistry.runControlAction(mapId, 'mapMeasurementControl');
UniversalRegistry.runControlAction(mapId, 'mapNavigationControl');
UniversalRegistry.runControlAction(mapId, 'mapPrintAdvancedControl');

// Hoặc truyền tường minh type
UniversalRegistry.runControlAction(mapId, 'mapNavigationControl', 'mapZoomIn');
UniversalRegistry.runControlAction(mapId, 'mapNavigationControl', 'mapZoomOut');
UniversalRegistry.runControlAction(mapId, 'mapNavigationControl', 'mapCompass');
UniversalRegistry.runControlAction(mapId, 'mapMeasurementControl', 'distance');
UniversalRegistry.runControlAction(mapId, 'mapMeasurementControl', 'setting');
UniversalRegistry.runControlAction(mapId, 'mapPrintAdvancedControl', 'mapPrintShow');
UniversalRegistry.runControlAction(mapId, 'mapPrintAdvancedControl', 'mapPrintSetting');
```

Kiểm tra các action type hiện có:

```ts
const ctrl = UniversalRegistry.getControl('mapNavigationControl', mapId);
ctrl?.actions.map((a) => a.type); // ['mapCompass', 'mapZoomIn', 'mapZoomOut']
```

## Các Control id phổ biến

| id                          | Loại    | Ghi chú                                                                 |
| --------------------------- | ------- | ----------------------------------------------------------------------- |
| `mapLayerControl`           | sidebar |                                                                         |
| `mapDatasetControl`         | sidebar |                                                                         |
| `mapGotoControl`            | popup   |                                                                         |
| `mapSettingControl`         | popup   |                                                                         |
| `mapInfoControl`            | popup   |                                                                         |
| `mapWorkerControl`          | sidebar | Mọi web worker đã đăng ký                                               |
| `mapIdentifyControl`        | popup   |                                                                         |
| `mapCrsControl`             | popup   |                                                                         |
| `mapLegendControl`          | popup   |                                                                         |
| `mapBaseMapControl`         | popup   |                                                                         |
| `mapEventManagementControl` | sidebar |                                                                         |
| `mapHomeControl`            | button  |                                                                         |
| `mapFullscreenControl`      | button  |                                                                         |
| `mapThemeControl`           | button  | Bật/tắt light/dark; hover để mở menu chọn theme                         |
| `mapGeoLocateControl`       | button  |                                                                         |
| `mapGlobeControl`           | button  |                                                                         |
| `mapPrintControl`           | button  |                                                                         |
| `mapNavigationControl`      | button  | đa nút: `mapCompass`, `mapZoomIn`, `mapZoomOut`                         |
| `mapMeasurementControl`     | button  | đa nút: `distance`, `area`, …                                           |
| `mapPrintAdvancedControl`   | button  | đa nút: `mapPrintShow`, `mapPrintSave`, …                               |
| `mapInspectControl`         | button  | Các gói Draw (Vue + React); tài liệu Inspect tại `/map/draw/#inspect`   |
| `mapDrawDraftList`          | popup   | Danh sách bản nháp Draw khi bật chế độ draft                            |
| `mapRegistryControl`        | popup   | Công cụ kiểm tra các control đã đăng ký                                 |

Các id này khớp với id của toolbar / module tương ứng (nếu có).

Các panel động (`mapCreateControl`, `mapAttributeTable`, `mapLayerDetail`, `mapDatasetDetail`, `mapMeasurementSetting`, …) sẽ được đăng ký khi mở thông qua giao diện / `ComponentManagementControl`.

## Demo

Mount [`RegistryControl`](./module/RegistryControl.md) (id `mapRegistryControl`) — hoặc mở `#/registry-control` trong `apps/vue/demo-map` / `apps/react/demo-map`.

Trình kiểm tra này sử dụng `ModuleContainer` + `DraggableItemPopup` + `useMapControl`, giống như các control khác của thư viện. Nó có thể sửa các trường bố cục và chạy action ngay cả khi control đang ẩn.

## Hook (dành cho tác giả thư viện)

Mẫu chuẩn — **chỉ dùng `useMapControl`** (đăng ký handle + layout store + toolbar + nút tự động tùy chọn).

Xem ví dụ copy-paste đầy đủ (`single` / `module` / `module-expandable` / `#btn` tùy chỉnh / popup): [Custom controls](./module/core/custom-controls.md).

Các loại toolbar, hàng mở rộng thứ cấp và các helper xử lý tràn (overflow): [Toolbar](./toolbar.md).

`setShow` **bắt buộc** phải nhận một boolean (`true` / `false`). `openControl` / `closeControl` gọi `setShow(true|false)`; không truyền hàm chỉ có tác dụng đảo trạng thái (toggle-only).

Bỏ qua `#btn` / `btn` để dùng giao diện host tự động — ModuleContainer sẽ tự render `host.button` (`single` | `module` | `module-expandable`). Chỉ dùng `buttonSlot: 'custom'` cho giao diện không theo chuẩn chung (ảnh thu nhỏ BaseMap, thanh công cụ Draw, Devtools, …).

```ts
const [show, setShow] = useShow(props.show);
const { mapId, order } = useMap(props);
const singleButton = {
  kind: 'single' as const,
  getState: () => mdiButtonState(mdiLayers, { title: 'Layers', order: order.value }),
  onClick: () => setShow(!show.value),
};
const { moduleContainerProps, panelBind } = useMapControl(mapId, {
  id: 'mapLayerControl',
  panelKind: 'sidebar',
  title: () => 'Layers',
  from: props,
  order,
  show,
  setShow,
  actions: [{ type: 'mapLayerControl', run: () => setShow(true) }],
  host: { button: singleButton },
  toolbar: singleButton,
});
```

Cách dùng phía ứng dụng (giống nhau cho mọi demo / trang):

```ts
UniversalRegistry.openControl(mapId, 'mapLayerControl');
UniversalRegistry.closeControl(mapId, 'mapLayerControl');
UniversalRegistry.setControlPosition(mapId, 'mapLayerControl', {
  location: 'right',
});
UniversalRegistry.setControlLayout(mapId, 'mapHomeControl', { visible: false });
UniversalRegistry.runControlAction(mapId, 'mapLayerControl');
```

Các panel dạng sidebar đồng bộ trạng thái hiển thị qua draggable store; `setShow(false)` phải xóa mục đó khỏi store (đã được xử lý bên trong `DraggableItemSideBar` / `useInitSidebar`).
