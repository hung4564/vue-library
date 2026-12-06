# UniversalRegistry — components

Đăng ký các component Vue / React cho menu layer, chú giải (legend) và các giao diện khác được phân giải bằng `RegistryItem` / `componentKey`.

Các phương thức, bộ xử lý menu, component và control handle đều nằm trên `UniversalRegistry` trong `@hungpvq/map-core`, được lưu trữ bởi `@hungpvq/shared-store` (các khóa `map:registry:*` trên `globalThis`). Lớp phía Vue / React **kế thừa** host đó và chỉ bổ sung các API component định kiểu sẵn (+ Vue `markRaw`) — nơi lưu trữ và đường dẫn phân giải là giống hệt nhau.

```ts
import { UniversalRegistry } from '@hungpvq/vue-map-core';
// hoặc `@hungpvq/react-map-core`
```

## Toàn cục so với theo từng bản đồ

| API                                         | Phạm vi     | Dùng khi                                                                             |
| ------------------------------------------- | ----------- | ------------------------------------------------------------------------------------ |
| `registerComponent(key, Comp)`              | Mọi bản đồ  | Giá trị mặc định từ `installMapApp` / `createDatasetRegistryPlugin`, ghi đè toàn app |
| `registerComponentForMap(mapId, key, Comp)` | Một `mapId` | Ghi đè cho riêng trang / demo phải ưu tiên hơn toàn cục (và không rò rỉ sang bản đồ khác) |

Thứ tự tra cứu trong `getComponent(key, mapId)`: **theo từng bản đồ trước**, sau đó mới đến toàn cục.

```ts
// Toàn cục (plugin / bootstrap)
UniversalRegistry.registerComponent('layer-action-toggle-show', ToggleShow);

// Theo từng bản đồ — ghi đè bản toàn cục chỉ cho bản đồ đó
UniversalRegistry.registerComponentForMap(mapId, 'layer-action-toggle-show-button', SampleToggleShowButton);
```

## Đăng ký sau khi bản đồ tải xong

Các component / phương thức có phạm vi theo bản đồ nằm tại `map:core[mapId].registry-maps` (`MAP_STORE_KEY.REGISTRY_MAPS`); các control handle nằm tại `map:core[mapId].controls`. Khi bản đồ unmount, `removeMap()` → `UniversalRegistry.clearMap(mapId)` sẽ xóa các mục của bản đồ đó (React StrictMode sẽ remount bản đồ một lần ở môi trường development).

**Ưu tiên đăng ký trong `onMapLoaded` / `@mapLoaded`**, để các mục luôn được ghi lại sau mỗi lần mount:

```ts
function onMapLoaded(map: MapSimple) {
  UniversalRegistry.registerComponentForMap(map.id, 'demo-layer-toggle-show', SampleLayerToggleShow);
  // tải các dataset…
}
```

Việc chỉ đăng ký ở lần render đầu tiên của component cha có thể bị mất sau khi StrictMode remount nếu component cha không chạy lại đoạn mã đó.

`registerComponent` (toàn cục) không bị xóa bởi `removeMap`.

## Bộ xử lý menu (theo từng bản đồ)

Các control đăng ký click handler bằng `registerMenuHandlerForMap` nên gọi `unregisterMenuHandlerForMap` khi unmount để một control được remount không để lại closure cũ trỏ tới host đã bị hủy. `clearMap` / `removeMap` vẫn sẽ dọn sạch toàn bộ túi của bản đồ.

```ts
UniversalRegistry.registerMenuHandlerForMap(mapId, 'fitBounds', onFit);
// …
UniversalRegistry.unregisterMenuHandlerForMap(mapId, 'fitBounds');
```

## Helper plugin cho Dataset

Các framework plugin gọi `registerDatasetRegistryComponents` từ `@hungpvq/map-dataset/menu` với `UniversalRegistry.registerComponent` và một map gồm các slot (`legendLinear`, `toggleShow`, `attributeTable`, … → `LIST_VIEW_MENU_COMPONENT_KEY`). Helper này dùng generic (`NoInfer`) để các component Vue/React khác kiểu nhau vẫn kiểm tra kiểu chặt chẽ với registry. Nên ưu tiên dùng `installMapApp` / `createDatasetRegistryPlugin()` thay vì tự gọi thủ công, trừ khi bạn đang xây dựng một tập tùy biến riêng.

## Liên quan

- Menu layer / `componentKey`: [Menus](/map/dataset/create-dataset/with-helper-menu)
- Các thành phần bảng thuộc tính (`attribute-table`, `attribute-table-view`, `attribute-table-toolbar`, `attribute-table-grid`, `attribute-table-pager`): [Attribute table](/map/dataset/create-dataset/attribute-table)
- Control handle trên bản đồ: [UniversalRegistry controls](./registry-controls.md)
