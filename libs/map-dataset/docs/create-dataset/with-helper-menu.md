# Menus

Các node List UI và Identify hỗ trợ đặt hành động ở năm vị trí. Tạo item bằng `createMenuBuilder()`. Hàm xử lý click nhận `{ layer, mapId, value, event, meta, context }` — không phải `(layer, mapId)`.

| `location`  | Vị trí hiển thị                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `extra`     | Các nút icon trên dòng tiêu đề layer                                                                                         |
| `title`     | Slot **`after-title` / `afterTitle`** trên header của panel (ngay sau chữ tiêu đề — **không** nằm ở cụm nút `extra-btn` cuối) |
| `prebottom` | Bên trái dòng dưới cùng (mặc định đặt thanh trượt độ mờ ở đây)                                                               |
| `bottom`    | Bên phải dòng dưới cùng                                                                                                      |
| `menu`      | Menu ngữ cảnh (⋮) trên cùng dòng                                                                                             |

Các adapter UI render chúng thông qua **`DatasetMenus`** (`@hungpvq/vue-map-dataset` / `@hungpvq/react-map-dataset`): truyền `menus`, `data`, tùy chọn `value` / `mapId`, và `locations` (vd: `['extra','menu']` cho một dòng, `['title']` cho thanh tiêu đề panel). Component sẽ phân nhóm bằng `partitionMenuActions` và gọi `handleMenuAction` khi click.

### Đặt vị trí theo từng control (`byControl`)

Các host tự truyền `context.control` (`MENU_CONTROL_ID.layerControl` | `layerDetail` | `identify` | `attributeTable`). Định nghĩa một lần, ghi đè theo từng host. Xem ví dụ cây đầy đủ (menu part + list + identify) tại [`with-helper-data.md` — Menu / byControl](./with-helper-data.md#vi-du-bycontrol-layerdetail-so-voi-list--identify).

```ts
import { MENU_CONTROL_ID, createMenuBuilder, createDatasetPartMenuComponentBuilder, createMenuItemToBoundActionForItem, createMenuItemShowDetailForItem, LIST_VIEW_MENU_ID } from '@hungpvq/map-dataset/menu';
import { mdiCrosshairsGps } from '@mdi/js';

// 1) Đặt trên menu (khuyến khích cho custom item)
const flyTo = createMenuBuilder()
  .item()
  .setId('fly-to')
  .setLocation('extra') // LayerControl / Identify / AttributeTable
  .setByControl({
    [MENU_CONTROL_ID.layerDetail]: { location: 'title' }, // after-title trên popup detail
  })
  .setName('Fly to')
  .setIcon(mdiCrosshairsGps)
  .setClick(/* ... */)
  .build();

const showDetail = createMenuBuilder()
  .item()
  .setId('show-detail')
  .setLocation('menu')
  .setByControl({
    [MENU_CONTROL_ID.layerDetail]: { hidden: true }, // đang ở ngay trên panel detail rồi
  })
  .setName('Detail')
  .setClick(/* ... */)
  .build();

// 2) Đặt trên entry của menu-part (được gộp vào menu.byControl)
createDatasetPartMenuComponentBuilder('defaults')
  .addItemMenu(createMenuItemToBoundActionForItem(), LIST_VIEW_MENU_ID.item.flyTo)
  .addItemMenu(createMenuItemShowDetailForItem([{ text: 'Name', value: 'name' }]), LIST_VIEW_MENU_ID.item.showDetail)
  .addMenu({
    for: 'item',
    key: 'fly-to-custom',
    menu: flyTo,
    byControl: { [MENU_CONTROL_ID.layerDetail]: { location: 'title' } },
  })
  .build();
```

Mặc định có sẵn: Fly to / Fill bound ở `extra` (chuyển thành `title` trên LayerDetail); Detail / Info bị ẩn trên LayerDetail.

Các menu mặc định dùng chung (cho tất cả list, identify, attribute table) nằm trên một [`menu` dataset part](./with-helper-data.md#menu-createdatasetpartmenucomponent) trong cùng cây (`findPartByType`). Các dòng list gộp `for: 'layer'`; identify và bảng thuộc tính gộp `for: 'item'`.

---

## Toàn trình: điều kiện từ trạng thái ứng dụng

Định nghĩa menu một lần trên dataset. Đánh giá `hidden` / `disabled` lúc **render** bằng `menuContext` (Pinia, React state, …).

### 1. Menu trên list

```ts
import { createRootDataset, createDatasetPartListViewUiComponentBuilder } from '@hungpvq/map-dataset';
import { createMenuBuilder } from '@hungpvq/map-dataset/menu';
import { mdiPen, mdiStar } from '@mdi/js';

function createLayerWithMenus() {
  const dataset = createRootDataset('Menu conditions');
  const list = createDatasetPartListViewUiComponentBuilder('My layer')
    .addMenus([
      createMenuBuilder()
        .item()
        .setId('admin-only')
        .setLocation('menu')
        .setName('Admin only')
        .setIcon(mdiStar)
        .setHidden(({ context }) => context?.role !== 'admin')
        .setClick(({ layer }) => {
          console.info('admin action', layer.getName());
        })
        .build(),
      createMenuBuilder()
        .item()
        .setId('pen')
        .setLocation('extra')
        .setName('Pen')
        .setIcon(mdiPen)
        .setDisabled(({ context }) => !context?.canUsePen)
        .setClick(({ layer, mapId }) => {
          console.info('pen', layer.id, mapId);
        })
        .build(),
    ])
    .build();
  dataset.add(list);
  return dataset;
}
```

`setHidden` / `setDisabled` nhận `boolean` hoặc `(ctx) => boolean`.

```ts
type MenuConditionContext = {
  layer: IDataset;
  mapId?: string;
  context?: Record<string, any>; // menuContext + các cờ của list
};
```

### 2. Vue — truyền Pinia / reactive state

```vue
<script setup lang="ts">
import { reactive } from 'vue';
import { Map } from '@hungpvq/vue-map-core';
import { LayerControl, useMapDataset } from '@hungpvq/vue-map-dataset';
import type { MapSimple } from '@hungpvq/map-core';

const menuUi = reactive({
  role: 'admin' as 'admin' | 'viewer',
  canUsePen: true,
});

function onMapLoaded(map: MapSimple) {
  useMapDataset(map.id).addDataset(createLayerWithMenus());
}
</script>

<template>
  <Map @mapLoaded="onMapLoaded">
    <LayerControl
      position="top-left"
      show
      :menu-context="menuUi"
    >
      <template #titleList>
        <label>
          <input
            type="checkbox"
            :checked="menuUi.role === 'admin'"
            @change="menuUi.role = ($event.target as HTMLInputElement).checked ? 'admin' : 'viewer'"
          />
          admin
        </label>
        <label>
          <input
            type="checkbox"
            v-model="menuUi.canUsePen"
          />
          pen
        </label>
      </template>
    </LayerControl>
  </Map>
</template>
```

Dùng getter để các field lồng nhau trong store luôn cập nhật live:

```vue
<LayerControl :menu-context="() => ({ role: user.role, canUsePen: user.canUsePen })" />
```

Dùng Pinia từ component cha bất kỳ (không cần truyền prop):

```ts
import { provideMenuConditionContext } from '@hungpvq/vue-map-dataset';
import { useUserStore } from './stores/user';

provideMenuConditionContext(() => {
  const user = useUserStore();
  return { role: user.role, canUsePen: user.canUsePen };
});
```

### 3. React — truyền hook state

```tsx
import { useState } from 'react';
import { Map } from '@hungpvq/react-map-core';
import { LayerControl, useMapDataset } from '@hungpvq/react-map-dataset';
import type { MapSimple } from '@hungpvq/map-core';

function Page() {
  const [menuUi, setMenuUi] = useState({
    role: 'admin' as 'admin' | 'viewer',
    canUsePen: true,
  });

  function onMapLoaded(map: MapSimple) {
    useMapDataset(map.id).addDataset(createLayerWithMenus());
  }

  return (
    <Map onMapLoaded={onMapLoaded}>
      <LayerControl
        position="top-left"
        show
        menuContext={menuUi}
        titleList={
          <>
            <label>
              <input
                type="checkbox"
                checked={menuUi.role === 'admin'}
                onChange={(e) =>
                  setMenuUi((s) => ({
                    ...s,
                    role: e.target.checked ? 'admin' : 'viewer',
                  }))
                }
              />
              admin
            </label>
            <label>
              <input
                type="checkbox"
                checked={menuUi.canUsePen}
                onChange={(e) => setMenuUi((s) => ({ ...s, canUsePen: e.target.checked }))}
              />
              pen
            </label>
          </>
        }
      />
    </Map>
  );
}
```

Hoặc bọc Provider (tự gộp với cha):

```tsx
import { MenuConditionProvider } from '@hungpvq/react-map-dataset';

<MenuConditionProvider value={() => ({ role: user.role })}>
  <LayerControl />
</MenuConditionProvider>;
```

List UI cũng tự truyền `readonly`, `disabledMove`, `disabledCreateGroup`. Không nên đặt trùng các khóa này trừ khi bạn muốn ghi đè chúng.

---

## `createMenuBuilder()`

```ts
import { createMenuBuilder } from '@hungpvq/map-dataset/menu';

const item = createMenuBuilder()
  .item() /* .set… */
  .build();
const divider = createMenuBuilder().divider().setLocation('menu').build();
```

### `.item()`

| Phương thức           | Chữ ký                                                    | Vai trò                                                |
| --------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `setId`               | `(id: string)`                                            | Cần thiết cho `updateMenu` / `removeMenu`              |
| `setName`             | `(name: string)`                                          | Nhãn hiển thị                                          |
| `setIcon`             | `(mdiPath: string)`                                       | Icon                                                   |
| `setLocation`         | `'extra' \| 'title' \| 'bottom' \| 'prebottom' \| 'menu'` | Vị trí (`title` → sau tiêu đề trên header panel)       |
| `setClick`            | `fn \| string \| createMenuClickBuilder()`                | Hành động khi click                                    |
| `setHidden`           | `boolean \| (ctx) => boolean`                             | Bỏ qua không render khi `true`                         |
| `setDisabled`         | `boolean \| (ctx) => boolean`                             | Hiển thị nhưng không click được                        |
| `setComponentKey`     | `(key: string)`                                           | **Nút** tùy chỉnh (`extra` / `bottom` / `prebottom`)   |
| `setComponentMenuKey` | `(key: string)`                                           | **Dòng context-menu** tùy chỉnh (`location: 'menu'`)   |
| `setAdditional`       | `(obj)`                                                   | Các trường bổ sung, vd: `{ order: 10 }`                |
| `build`               | `()`                                                      | `MenuAction`                                           |

### `.divider()`

`setLocation`, `setHidden`, `setDisabled`, `build`.

```ts
list.addMenus([
  createMenuBuilder()
    .item()
    .setLocation('menu')
    .setName('Export')
    .setIcon(mdiDownload)
    .setClick(({ layer }) => exportLayer(layer))
    .build(),
  createMenuBuilder().divider().setLocation('menu').build(),
  createMenuBuilder()
    .item()
    .setLocation('menu')
    .setName('Delete extra')
    .setHidden(true) // không bao giờ hiển thị
    .setClick(() => {})
    .build(),
]);
```

Nối chuỗi trên list builder trước khi gọi `.build()`:

```ts
createDatasetPartListViewUiComponentBuilder('Layer').addMenu(item).addMenus([a, b]).build();
```

---

## `createMenuClickBuilder()`

Kết hợp một hoặc nhiều hành động cho `setClick`.

```ts
import { createMenuClickBuilder } from '@hungpvq/map-dataset/menu';

createMenuBuilder()
  .item()
  .setLocation('extra')
  .setName('Fly')
  .setClick(
    createMenuClickBuilder()
      .addCommand(({ layer, mapId }) => {
        console.info(layer.id, mapId);
      })
      .addTupleStatic('fitBounds', {
        value: [105.8, 21.0, 105.9, 21.1],
      })
      .build(),
  )
  .build();
```

| Phương thức                                | Công dụng                                                           |
| ------------------------------------------ | ------------------------------------------------------------------- |
| `addCommand(name)`                         | Handler trong registry: `UniversalRegistry.registerMenuHandler(name, fn)` |
| `addCommand(fn)`                           | `({ layer, mapId, value, event, meta, context }) => void`           |
| `addCommand({ execute })`                  | Object handler                                                      |
| `addCommands([...])`                       | Nhiều lệnh trên                                                     |
| `addTupleStatic(key, props)`               | Gửi `key` kèm props tĩnh                                            |
| `addTupleDynamic(key, (props) => partial)` | Tính toán props động rồi gửi                                        |
| `build()`                                  | Trả về 1 action, hoặc mảng nếu có nhiều                            |

Các khóa click-handler dựng sẵn: `LIST_VIEW_MENU_ID.addComponent`, `.fitBounds`, `.highlight`. Các id menu được lồng dưới `LIST_VIEW_MENU_ID.layer` (dòng list) và `LIST_VIEW_MENU_ID.item` (dòng identify / attribute-table).

```ts
createMenuClickBuilder()
  .addTupleDynamic('addComponent', ({ layer }) => ({
    value: createMenuClickAddComponentBuilder().setComponentKey('style-control').setAttr({ item: layer }).build(),
  }))
  .build();
```

`createMenuClickHighlightBuilder().setDetail(feature).setKey('identify').build()`  
`createMenuClickAddComponentBuilder().setComponentKey(key).setAttr({}).setCheck('detail').build()`

---

## Các factory item dựng sẵn

Tất cả đều trả về `MenuAction`. Đa số nhận tham số cuối tùy chọn để ghi đè các trường (`order`, `name`, `hidden`, …) qua `setAdditional`.

```ts
import { createMenuItemToggleShow, createMenuItemSetOpacity, createMenuItemStyleEdit, createMenuItemShowDetailInfoSource, createMenuItemToBoundActionForList, createMenuItemIdentifyForList, createMenuItemShowDetailForItem, createMenuItemToBoundActionForItem, createMenuItemMoveUp, createMenuItemMoveDown, createMenuItemAddToGroup } from '@hungpvq/map-dataset/menu';
import { createMenuItemExportGeo } from '@hungpvq/map-dataset/geo-export';
import { createMenuItemAttributeTable } from '@hungpvq/map-dataset/attribute-table';

list.addMenus([createMenuItemToggleShow(), createMenuItemIdentifyForList(), createMenuItemIdentifyForList({ location: 'menu' }), createMenuItemStyleEdit(), createMenuItemShowDetailInfoSource(), createMenuItemToBoundActionForList()]);

identify.addMenus([
  createMenuItemToBoundActionForItem(),
  createMenuItemShowDetailForItem([
    { text: 'Id', value: 'id' },
    { text: 'Name', value: 'name' },
  ]),
]);
```

| Hàm                                                                                                                                   | `for`   | Vị trí mặc định           | `id`                                                 | Tự động thêm                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [`createMenuItemToggleShow`](#createmenuitemtoggleshow)                                                                               | `layer` | `extra`                   | `LIST_VIEW_MENU_ID.layer.toggleShow`                 | — (tự thêm)                                                                                                                             |
| [`createMenuItemSetOpacity`](#createmenuitemsetopacity)                                                                               | `layer` | `prebottom`               | `LIST_VIEW_MENU_ID.layer.setOpacity`                 | List UI trừ khi `configDisabledOpacity()`                                                                                               |
| [`createMenuItemStyleEdit`](#createmenuitemstyleedit)                                                                                 | `layer` | `extra` (chưa đặt → mặc định) | `LIST_VIEW_MENU_ID.layer.styleEdit`              | —                                                                                                                                       |
| [`createMenuItemShowDetailInfoSource`](#createmenuitemshowdetailinfosource)                                                           | `layer` | chưa đặt                  | `LIST_VIEW_MENU_ID.layer.info`                       | —                                                                                                                                       |
| [`createMenuItemToBoundActionForList`](#createmenuitemtoboundactionforlist)                                                           | `layer` | `extra`                   | `LIST_VIEW_MENU_ID.layer.fillBound`                  | [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md) / raster helper                                                             |
| [`createMenuItemIdentifyForList`](#createmenuitemidentifyforlist)                                                                     | `layer` | `extra` (hoặc `menu`)     | `LIST_VIEW_MENU_ID.layer.identify` / `.identifyMenu` | [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md) (extra); ẩn nếu thiếu identify sibling hoặc chưa gắn IdentifyControl         |
| [`createMenuItemMoveUp`](#createmenuitemmoveup--createmenuitemmovedown) / [`MoveDown`](#createmenuitemmoveup--createmenuitemmovedown) | `layer` | `menu`                    | `LIST_VIEW_MENU_ID.layer.moveUp` / `.moveDown`       | List UI trừ khi `configDisabledMove()`                                                                                                  |
| [`createMenuItemAddToGroup`](#createmenuitemaddtogroup)                                                                               | `layer` | `menu`                    | `LIST_VIEW_MENU_ID.layer.addToGroup`                 | List UI trừ khi `configDisabledAddToGroup()`                                                                                            |
| [`createMenuItemExportGeo`](#createmenuitemexportgeo)                                                                                 | `layer` | `menu`                    | `LIST_VIEW_MENU_ID.layer.exportGeo`                  | Tự thêm qua `addMenu`; [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md)                                                      |
| [`createMenuItemAttributeTable`](#createmenuitemattributetable)                                                                       | `layer` | `menu`                    | `LIST_VIEW_MENU_ID.layer.attributeTable`             | Tự thêm qua `addMenu`; [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md)                                                      |
| [`createMenuItemShowDetailForItem`](#createmenuitemshowdetailforitem)                                                                 | `item`  | `menu`                    | `LIST_VIEW_MENU_ID.item.showDetail`                  | Các Identify builder                                                                                                                    |
| [`createMenuItemToBoundActionForItem`](#createmenuitemtoboundactionforitem)                                                           | `item`  | `menu`                    | `LIST_VIEW_MENU_ID.item.flyTo`                       | Các Identify builder                                                                                                                    |

---

### `createMenuItemToggleShow`

Nút bật/tắt hiển thị trên dòng tiêu đề layer. Render component registry `layer-action-toggle-show` (`LIST_VIEW_MENU_COMPONENT_KEY.toggleShow`), không phải click handler thuần.

|               |                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------- |
| **Chữ ký**    | `(menu?: Partial<Omit<MenuItemCustomComponentBottomOrExtra, 'type' \| 'click'>>) => MenuAction` |
| **Vị trí**    | `extra`                                                                                         |
| **Id**        | `LIST_VIEW_MENU_ID.layer.toggleShow` (`toggle-show`)                                            |
| **Cần có**    | Node list có `WithToggleShow` (`show` / `toggleShow`)                                           |

```ts
list.addMenus([createMenuItemToggleShow(), createMenuItemToggleShow({ order: 1, name: 'Visibility' })]);
```

### Tùy chỉnh giao diện nút toggle

Hai khóa registry:

| Khóa                              | Hằng số            | Vai trò                                                              |
| --------------------------------- | ------------------ | -------------------------------------------------------------------- |
| `layer-action-toggle-show`        | `toggleShow`       | Đầy đủ logic + nút mặc định (hoặc tùy chỉnh qua menu `componentKey`) |
| `layer-action-toggle-show-button` | `toggleShowButton` | Chỉ giao diện nút (dùng cho mặc định từng layer và “hiện tất cả”)    |

**Nút toàn bản đồ** (mọi layer dùng nút toggle mặc định, cộng nút hiện tất cả): ghi đè `toggleShowButton` bằng `registerComponentForMap`.

**Một layer cụ thể:** truyền `componentKey` tùy chỉnh trên menu item và đăng ký component bọc `ToggleShow` (tái sử dụng logic; tùy biến UI qua slot / `renderButton`).

```ts
import { LIST_VIEW_MENU_COMPONENT_KEY, createMenuItemToggleShow } from '@hungpvq/map-dataset/menu';
import { UniversalRegistry } from '@hungpvq/vue-map-core'; // hoặc react-map-core

createMenuItemToggleShow({
  componentKey: 'demo-layer-toggle-show',
});

function onMapLoaded(map: MapSimple) {
  UniversalRegistry.registerComponentForMap(map.id, LIST_VIEW_MENU_COMPONENT_KEY.toggleShowButton, SampleToggleShowButton);
  UniversalRegistry.registerComponentForMap(map.id, 'demo-layer-toggle-show', SampleLayerToggleShow);
}
```

Đăng ký trong `onMapLoaded` để các entry theo bản đồ không bị mất khi remount — xem [UniversalRegistry components](/map/core/registry-components).

Demo: Vue / React `#/dataset-menu` — mục **Demo guide** (liệt kê từng layer). Layer **byControl · LayerDetail title**: Fill bound / ★ Favorite → nằm ở header của Detail; Detail / List bị ẩn ở đó.

---

### `createMenuItemSetOpacity`

Thanh trượt độ mờ ở góc dưới bên trái dòng list (`prebottom`). Khóa registry: `layer-action-set-opacity`.

|               |                                                                        |
| ------------- | ---------------------------------------------------------------------- |
| **Chữ ký**    | `(menu?: Partial<Omit<MenuItemBottomOrExtra, 'click'>>) => MenuAction` |
| **Vị trí**    | `prebottom`                                                            |
| **Id**        | `LIST_VIEW_MENU_ID.layer.setOpacity` (`set-opacity`)                   |
| **Tự động**   | List UI trừ khi gọi `.configDisabledOpacity()`                         |
| **Cần có**    | Node list có các helper độ mờ                                          |

```ts
list.addMenus([createMenuItemSetOpacity({ order: 0 })]);
// hoặc tắt mặc định:
createDatasetPartListViewUiComponentBuilder('Layer').configDisabledOpacity().build();
```

---

### `createMenuItemStyleEdit`

Mở trình chỉnh style (`style-control`) qua `addComponent` cho layer hiện tại.

|                  |                                                                        |
| ---------------- | ---------------------------------------------------------------------- |
| **Chữ ký**       | `(menu?: Partial<Omit<MenuItemBottomOrExtra, 'click'>>) => MenuAction` |
| **Id**           | `LIST_VIEW_MENU_ID.layer.styleEdit` (`style-edit`)                     |
| **Tên mặc định** | `Edit style`                                                           |
| **Cần có**       | `ComponentManagementControl` + registry plugin; node mapbox layer anh em |

```ts
list.addMenus([createMenuItemStyleEdit(), createMenuItemStyleEdit({ location: 'menu', name: 'Style…', order: 5 })]);
```

---

### `createMenuItemShowDetailInfoSource`

Mở popup thông tin (`layer-detail`) dựng từ `getDatasetDetailInfo(layer)` (các trường của list + source + layer). Nếu không có trường nào, click sẽ không làm gì.

|                  |                                                                        |
| ---------------- | ---------------------------------------------------------------------- |
| **Chữ ký**       | `(menu?: Partial<Omit<MenuItemBottomOrExtra, 'click'>>) => MenuAction` |
| **Id**           | `LIST_VIEW_MENU_ID.layer.info` (`info`)                                |
| **Tên mặc định** | `Info`                                                                 |
| **Cần có**       | `ComponentManagementControl`                                           |

```ts
list.addMenus([createMenuItemShowDetailInfoSource(), createMenuItemShowDetailInfoSource({ location: 'extra', order: 2 })]);
```

---

### `createMenuItemToBoundActionForList`

Phóng to bản đồ vừa với bbox của layer (`fitBounds`). Phân giải bbox **tại thời điểm click**:

1. `props.bbox` (nếu truyền vào — cố định lúc tạo menu)
2. `bound` part gần nhất — `getData()` ([Data helper](./with-helper-data.md#bound-createdatasetpartboundcomponent))
3. `metadata` part gần nhất — `metadata.bbox`
4. `layer.info.metadata.bbox` (nếu có)

|                  |                                                                       |
| ---------------- | --------------------------------------------------------------------- |
| **Chữ ký**       | `(props?: { bbox?: BBox; name?: string }) => MenuAction`              |
| **Vị trí**       | `extra`                                                               |
| **Id**           | `LIST_VIEW_MENU_ID.layer.fillBound` (`fill-bound`)                    |
| **Tên mặc định** | `Fill bound`                                                          |
| **Tự động**      | `createGeoJsonDataset` / `createRasterUrlDataset` (kèm bound part)    |

```ts
// Bbox tĩnh (không đổi trừ khi thay thế menu)
list.addMenus([
  createMenuItemToBoundActionForList({
    bbox: [105.83, 21.02, 105.85, 21.04],
    name: 'Zoom to layer',
  }),
]);

// Bbox động: bỏ qua bbox, giữ bound part, cập nhật sau
import { createDatasetPartBoundComponent } from '@hungpvq/map-dataset';

const bound = createDatasetPartBoundComponent('Cities', [105.83, 21.02, 105.85, 21.04]);
dataset.add(bound);
list.addMenus([createMenuItemToBoundActionForList()]);

// Nút bên ngoài / sau khi tải lại dữ liệu
bound.setData([105.5, 20.5, 106.5, 21.5]);
```

---

### `createMenuItemIdentifyForList`

Nút bật/tắt Identify theo từng layer (cùng chế độ click như [`IdentifyControl`](../module/IdentifyControl.md), nhưng giới hạn trong identify sibling của layer này).

|                      |                                                                                                                        |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Chữ ký**           | `(options?: IdentifyForListMenuOptions) => MenuAction`                                                                 |
| **Vị trí mặc định**  | `extra`                                                                                                                |
| **Id**               | `LIST_VIEW_MENU_ID.layer.identify` (`identify-layer`) / `LIST_VIEW_MENU_ID.layer.identifyMenu` (`identify-layer-menu`) |
| **Component**        | `layer-action-identify` (dùng chung cho `componentKey` và `componentMenuKey`; giao diện rẽ nhánh theo `location`)      |
| **Cần có**           | Đã gắn `IdentifyControl`; có sibling gần nhất `type === 'identify'`                                                    |
| **Tự động**          | `createGeoJsonDataset` (dạng `extra`)                                                                                  |

**Tùy chọn:** `location?: MenuActionLocation` (`'extra' \| 'title' \| 'menu' \| 'bottom' \| 'prebottom'`), `name`, `icon`, `hidden`, `disabled`, `order`.

**Ẩn** khi `isIdentifyForListMenuHidden(ctx)` đúng (không có identify sibling, thiếu `mapId`, hoặc chưa đăng ký `IdentifyControl` trên map đó). `options.hidden` bổ sung được kết hợp sau kiểm tra này.

**Trạng thái kích hoạt (primary):** khi phạm vi identify của list này đang bật, nút/dòng dùng class `_active` / màu chính. Chỉ một layer được kích hoạt tại một thời điểm.

```ts
list.addMenus([
  createMenuItemIdentifyForList(), // icon trên dòng tiêu đề (`extra`)
  createMenuItemIdentifyForList({ location: 'menu' }), // dòng trong menu ⋮
  createMenuItemIdentifyForList({ location: 'bottom' }), // icon ở dòng dưới
  createMenuItemIdentifyForList({ location: 'prebottom' }), // icon ở prebottom
]);
```

Bật → mở IdentifyControl, bắt đầu click bản đồ, chỉ truy vấn identify đó. Tắt → xóa phạm vi và dừng chế độ click. Thanh IdentifyControl toàn cục sẽ xóa phạm vi (quay lại truy vấn tất cả các layer identify).

---

### `createMenuItemToBoundActionForItem`

Hành động cho dòng kết quả Identify / feature: di chuyển camera tới geometry của feature (**không tô highlight** — UX D). Geometry từ `value.geometry` của Detail/Identify có thể do MapLibre truy vấn và bị lệch theo mức zoom; tô highlight nó có thể gây lệch hình.

|                  |                                                                |
| ---------------- | -------------------------------------------------------------- |
| **Chữ ký**       | `() => MenuAction`                                             |
| **Vị trí**       | `menu` (mặc định — hiện dưới menu ⋮ của dòng qua `DatasetMenus`) |
| **Id**           | `LIST_VIEW_MENU_ID.item.flyTo` (`fly-to`)                      |
| **Tên mặc định** | `Fly to`                                                       |
| **Click**        | Chỉ gọi `fitBounds` lên `value` / `value.geometry`             |
| **Cần có**       | `value` có dạng Feature (hoặc `{ detail: Feature }`)           |

```ts
identify.addMenus([createMenuItemToBoundActionForItem()]);
```

---

### `createMenuItemShowDetailForItem`

Dòng kết quả Identify / feature: mở panel chi tiết và tô highlight feature.

|                  |                                                                        |
| ---------------- | ---------------------------------------------------------------------- |
| **Chữ ký**       | `(fields: FieldFeaturesDef) => MenuAction`                             |
| **Vị trí**       | `menu` (mặc định — hiện dưới menu ⋮ của dòng qua `DatasetMenus`)       |
| **Id**           | `LIST_VIEW_MENU_ID.item.showDetail` (`show-detail`)                    |
| **Tên mặc định** | `Detail`                                                               |
| **Click**        | `addComponent` → `layer-detail` + `highlight` (`key: 'detail'`)        |
| **Cần có**       | `ComponentManagementControl`; `fields` định nghĩa nhãn/khóa cho `value` |

Popup Layer Detail render các menu `location: 'title'` của layer, rồi đến các item menu giống Identify / Attribute Table trong `#after-title` / `afterTitle`, nhưng **bỏ qua** `show-detail` (chính là popup hiện tại).

```ts
identify.addMenus([
  createMenuItemShowDetailForItem([
    { text: 'Id', value: 'id' },
    { text: 'Name', value: 'name' },
    { trans: 'map.layer-control.field.geometry', value: 'geometry' },
  ]),
]);
```

Các phần tử của `FieldFeaturesDef`: `{ text? | trans?, value: string, inline? }`.

---

### `createMenuItemMoveUp` / `createMenuItemMoveDown`

Sắp xếp lại thứ tự dòng list trong các anh em cùng cấp. Khi click sẽ phát `LIST_VIEW_MENU_ID.layer.moveUp` / `LIST_VIEW_MENU_ID.layer.moveDown` (do LayerControl xử lý).

|              | Move up                          | Move down                          |
| ------------ | -------------------------------- | ---------------------------------- |
| **Id**       | `LIST_VIEW_MENU_ID.layer.moveUp` | `LIST_VIEW_MENU_ID.layer.moveDown` |
| **Order**    | `20`                             | `21`                               |
| **Vị trí**   | `menu`                           | `menu`                             |

**Ẩn khi** (`isListViewReorderMenuHidden`):

- `menuContext.readonly` hoặc `disabledMove`
- `layer.config.disabled_move` (`.configDisabledMove()`)

```ts
list.addMenus([createMenuItemMoveUp(), createMenuItemMoveDown({ name: 'Down' })]);
```

Tự động được thêm bởi list builder trừ khi gọi `.configDisabledMove()`.

---

### `createMenuItemAddToGroup`

Dòng context-menu có submenu tùy chỉnh (`layer-action-add-to-group`): **New group** + các nhóm hiện có.

|               |                                                                        |
| ------------- | ---------------------------------------------------------------------- |
| **Chữ ký**    | `(menu?: Partial<Omit<MenuItemBottomOrExtra, 'click'>>) => MenuAction` |
| **Vị trí**    | `menu`                                                                 |
| **Id**        | `LIST_VIEW_MENU_ID.layer.addToGroup` (`add-to-group`)                  |
| **Order**     | `22`                                                                   |
| **Cần có**    | Registry plugin cho component submenu                                  |

**Ẩn khi**: `readonly`, `disabledCreateGroup`, hoặc `.configDisabledAddToGroup()`.

Tự dựng danh sách submenu bằng:

```ts
import { createAddToGroupSubmenu, LIST_VIEW_MENU_ID } from '@hungpvq/map-dataset/menu';

const items = createAddToGroupSubmenu(
  [
    { id: 'g1', name: 'Group A' },
    { id: 'g2', name: 'Group B' },
  ],
  currentGroupId, // loại trừ khỏi danh sách
);
// → "New group" + đường phân cách + các nhóm khác
```

---

### `createMenuItemExportGeo`

Xuất GeoJSON / KML / CSV / Shapefile từ menu ⋮. Mở vỏ modal `ExportGeo` **DraggableItemModal** qua `addComponent` (cùng mẫu với Attribute table). Hướng dẫn đầy đủ: [Export](./export.md).

|                   |                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| **Chữ ký**        | `(menu?: ExportGeoMenuOptions) => MenuAction`                                                               |
| **Vị trí**        | `menu`                                                                                                      |
| **Id**            | `LIST_VIEW_MENU_ID.layer.exportGeo` (`export-geo`)                                                          |
| **Order**         | `23`                                                                                                        |
| **Cần có**        | Registry + `ComponentManagementControl`; dữ liệu GeoJSON / data-management                                  |
| **Component key** | `GEO_EXPORT_COMPONENT_KEY.root` (`layer-action-export-geo`; alias `LIST_VIEW_MENU_COMPONENT_KEY.exportGeo`) |

**Tùy chọn**

| Trường                                            | Vai trò                                                                      |
| ------------------------------------------------- | ---------------------------------------------------------------------------- |
| `formats`                                         | Tập con của `'geojson' \| 'kml' \| 'csv' \| 'shapefile'`                    |
| `filename`                                        | `string` hoặc `(layer) => string`                                            |
| `getCollection`                                   | FeatureCollection tùy chỉnh (đồng bộ/bất đồng bộ)                            |
| `sourceCrs` / `targetCrs`                         | Mã EPSG của dữ liệu / CRS ban đầu trên giao diện (mặc định `4326`)           |
| `hidden` / `disabled` / `order` / `name` / `icon` | Ghi đè                                                                       |

**Ẩn khi**: `menuContext.disabledExport`, hoặc layer không có dữ liệu GeoJSON / data-management để xuất.

```ts
list.addMenu(
  createMenuItemExportGeo({
    formats: ['geojson', 'kml'],
    filename: (layer) => layer.getName(),
  }),
);
```

---

### `createMenuItemAttributeTable`

Mở hộp thoại bảng thuộc tính. Hướng dẫn đầy đủ: [Attribute table](./attribute-table.md).

|               |                                                                         |
| ------------- | ----------------------------------------------------------------------- |
| **Chữ ký**    | `(menu?: AttributeTableMenuOptions) => MenuAction`                      |
| **Vị trí**    | `menu`                                                                  |
| **Id**        | `LIST_VIEW_MENU_ID.layer.attributeTable` (`attribute-table`)            |
| **Order**     | `24`                                                                    |
| **Cần có**    | Registry + `ComponentManagementControl`; dữ liệu GeoJSON / data-management |

**Tùy chọn**: các trường ghi đè giống những mục khác, cộng thêm `columns` để giới hạn / đổi nhãn cột (mảng `{ key, label }` / `'__geometry'`, hoặc `Record<key, label>`).

**Ẩn khi**: `menuContext.disabledAttributeTable`, hoặc không có dữ liệu GeoJSON có thể xuất.

```ts
list.addMenu(
  createMenuItemAttributeTable({
    columns: [{ key: 'name', label: 'Name' }, { key: 'pop', label: 'Population' }, '__geometry'],
  }),
);
```

---

### Hằng số

Dùng `LIST_VIEW_MENU_ID.layer.*` cho menu dòng list (`for: 'layer'`) và `LIST_VIEW_MENU_ID.item.*` cho menu dòng identify / bảng thuộc tính (`for: 'item'`). Các khóa cấp cao nhất (`addComponent`, `fitBounds`, `highlight`) là tên click-handler, không phải id menu.

```ts
LIST_VIEW_MENU_ID = {
  layer: {
    toggleShow: 'toggle-show',
    info: 'info',
    fillBound: 'fill-bound',
    styleEdit: 'style-edit',
    setOpacity: 'set-opacity',
    identify: 'identify-layer',
    identifyMenu: 'identify-layer-menu',
    moveUp: 'move-up',
    moveDown: 'move-down',
    addToGroup: 'add-to-group',
    addToExistingGroup: 'add-to-existing-group',
    exportGeo: 'export-geo',
    attributeTable: 'attribute-table',
  },
  item: {
    showDetail: 'show-detail',
    flyTo: 'fly-to',
  },
  addComponent: 'addComponent',
  fitBounds: 'fitBounds',
  highlight: 'highlight',
};

LIST_VIEW_MENU_COMPONENT_KEY = {
  addToGroup: 'layer-action-add-to-group',
  exportGeo: 'layer-action-export-geo',
  identify: 'layer-action-identify',
  toggleShow: 'layer-action-toggle-show',
  toggleShowButton: 'layer-action-toggle-show-button',
  setOpacity: 'layer-action-set-opacity',
  // … layerDetail, styleControl, legends, …
};
```

Move / add-to-group cũng tự ẩn khi list đặt `readonly` hoặc LayerControl bật `disabledMove` / `disabledCreateGroup`.

---

## Các helper điều kiện

Được LayerControl dùng nội bộ. Chỉ cần gọi nếu bạn tự render menu.

### `resolveMenuContextSource(source)`

`source` có kiểu `Record<string, any> | (() => Record | undefined) | undefined`. Các hàm lồng nhau sẽ được giải nén.

```ts
resolveMenuContextSource(() => ({ role: 'admin' })); // { role: 'admin' }
resolveMenuContextSource(undefined); // {}
```

### `createMenuConditionContext(layer, { mapId, context })`

`context` là mảng các nguồn, được gộp từ trái → phải. `ctx.context` là một getter (tươi mới ở mỗi lần đọc).

```ts
import { createMenuConditionContext, isMenuItemHidden, isMenuItemDisabled, resolveMenuCondition } from '@hungpvq/map-dataset/menu';

const ctx = createMenuConditionContext(layer, {
  mapId,
  context: [{ readonly: false, disabledMove: false }, () => ({ role: store.role })],
});

menus.filter((m) => !isMenuItemHidden(m, ctx));
if (isMenuItemDisabled(menu, ctx)) return;

resolveMenuCondition(menu.hidden, ctx); // boolean
```

### Vue

| Hàm                                   | Vai trò                               |
| ------------------------------------- | ------------------------------------- |
| `provideMenuConditionContext(source)` | Gộp với inject từ component cha       |
| `useMenuConditionSource()`            | Nguồn thô (object hoặc getter)        |
| `useMenuConditionContext()`           | `Record<string, any>` đã phân giải    |

### React

| API                                      | Vai trò                   |
| ---------------------------------------- | ------------------------- |
| `<MenuConditionProvider value={source}>` | Gộp với provider cha      |
| `useMenuConditionContext()`              | Object đã phân giải       |

### `isListViewReorderMenuHidden(menuId, ctx)`

```ts
isListViewReorderMenuHidden(LIST_VIEW_MENU_ID.layer.moveUp, ctx);
isListViewReorderMenuHidden(LIST_VIEW_MENU_ID.layer.addToGroup, ctx);
```

Trả về `true` khi `context.readonly`, `disabledMove` / `disabledCreateGroup`, hoặc `layer.config.disabled_move` / `disabled_add_to_group`.

---

## Component context-menu tùy chỉnh

`setComponentMenuKey` render component registry của bạn thay cho một nhãn chữ. Component tự quản lý việc đóng/mở submenu.

```ts
createMenuBuilder().item().setLocation('menu').setName('Sample').setIcon(mdiStar).setComponentMenuKey('sample-layer-menu').build();
```

Đăng ký một lần (giống cách `createDatasetRegistryPlugin()` làm cho add-to-group). Ưu tiên `registerComponentForMap` + `onMapLoaded` khi chỉ muốn ghi đè theo trang — xem [UniversalRegistry components](/map/core/registry-components).

```ts
import { UniversalRegistry } from '@hungpvq/vue-map-core';
import SampleCustomMenu from './sample-custom-menu.vue';

UniversalRegistry.registerComponent('sample-layer-menu', SampleCustomMenu);
// hoặc theo từng map:
// UniversalRegistry.registerComponentForMap(mapId, 'sample-layer-menu', SampleCustomMenu);
```

**Vue component**

```vue
<script setup lang="ts">
import type { IListViewUI } from '@hungpvq/map-dataset';
import type { MenuAction } from '@hungpvq/map-dataset/menu';
import { ref } from 'vue';

const props = defineProps<{
  item: MenuAction<IListViewUI>;
  data?: IListViewUI;
  mapId?: string;
}>();
const emit = defineEmits<{ close: [] }>();
const open = ref(false);

function onDone() {
  emit('close');
}
</script>

<template>
  <li
    class="layer-context-menu__item"
    @click.stop="open = !open"
  >
    <span>{{ 'name' in item ? item.name : '' }}</span>
    <ul
      v-if="open"
      class="layer-context-menu layer-context-menu--submenu"
    >
      <li
        class="layer-context-menu__item"
        @click.stop="onDone"
      >
        Done
      </li>
    </ul>
  </li>
</template>
```

**React:** cùng các prop trên và dùng `onClose?: () => void` thay cho `emit('close')`.

| Prop            | Vue             | React       |
| --------------- | --------------- | ----------- |
| Định nghĩa menu | `item`          | `item`      |
| Layer           | `data`          | `data`      |
| Map id          | `mapId`         | `mapId`     |
| Nhóm            | `getGroups`     | `getGroups` |
| Đóng popup      | `emit('close')` | `onClose()` |

Click vào dòng cha chỉ nên bật/tắt submenu, không đóng popup. Chỉ gọi đóng sau khi thực hiện một hành động thực sự.

`isMenuItemCustomComponent(menu)` — trả về `true` khi `componentMenuKey` được thiết lập.

Add-to-group dựng sẵn: `LIST_VIEW_MENU_COMPONENT_KEY.addToGroup` (`'layer-action-add-to-group'`).

```ts
import { createAddToGroupSubmenu, LIST_VIEW_MENU_ID } from '@hungpvq/map-dataset/menu';

const items = createAddToGroupSubmenu(
  [
    { id: 'g1', name: 'Group A' },
    { id: 'g2', name: 'Group B' },
  ],
  currentGroupId, // loại trừ
);
// → "New group" + đường phân cách + các nhóm hiện có
```

---

## API Runtime trên dataset có menu

Từ `createWithMenuHelper()` (đã tích hợp sẵn trong các builder list / identify):

```ts
list.addMenu(menu);
list.addMenus([a, b]);
list.getMenus();
list.getMenu('admin-only');
list.hasMenu('admin-only');
list.updateMenu('admin-only', (m) => ({ ...m, name: 'Admins' }));
list.removeMenu('admin-only');
```

Id trùng sẽ bị bỏ qua khi thêm.

`createMenuItem(object)` chỉ bọc một item `extra`/`bottom` thô. Nên ưu tiên `createMenuBuilder()`.

---

## `handleMenuAction`

LayerControl đã tự chạy hàm này khi click. Chỉ cần gọi nếu bạn tự render danh sách tùy chỉnh:

```ts
import { handleMenuAction } from '@hungpvq/map-dataset/menu';

handleMenuAction(action, {
  layer: item,
  mapId,
  value: item,
  event,
});
```

Các item đang bị disable không nên gọi hàm này (UI mặc định đã tự bỏ qua).
