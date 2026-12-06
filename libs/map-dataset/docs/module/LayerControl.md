# Layer Control

Danh sách layer có thể chỉnh sửa: tạo, nhóm, sắp xếp lại, xóa, chạy menu. Nhấp vào tên nhóm (hoặc biểu tượng cây bút) để đổi tên nhóm.

## Props

<!--@include: ../../core/module/props.md-->

| Prop                   | Kiểu                       | Mặc định  | Tác dụng                                             |
| ---------------------- | -------------------------- | --------- | ---------------------------------------------------- |
| `show`                 | `boolean`                  | —         | Mở panel                                             |
| `disabledCreate`       | `boolean`                  | `false`   | Ẩn nút tạo layer (create-layer)                      |
| `disabledCreateGroup`  | `boolean`                  | `false`   | Ẩn tạo nhóm **và** ẩn Add to group trong ⋮           |
| `disabledDeleteAll`    | `boolean`                  | `false`   | Ẩn nút xóa tất cả (delete-all)                       |
| `disabledMove`         | `boolean`                  | `false`   | Ẩn Move up/down trong ⋮                              |
| `menuContext`          | `object \| (() => object)` | —         | Đối tượng dữ liệu cho `setHidden` / `setDisabled`    |
| `globalVisibilityMode` | `'override' \| 'sync'`     | `'sync'`  | Con mắt ở header: chỉ che trên bản đồ hay đồng bộ `show` của mọi layer |
| `createLayerTypes`     | `LayerType[]`              | mọi loại  | Danh sách cho phép cho ô chọn loại của CreateControl lồng bên trong |

`menuContext` được gộp với `readonly`, `disabledMove`, `disabledCreateGroup` và bất kỳ `provideMenuConditionContext` / `MenuConditionProvider` cha nào. Xem [Menus](../create-dataset/with-helper-menu.md).

`globalVisibilityMode`:

- `sync` (mặc định) — con mắt ở header đặt `show` của mọi mục danh sách thành giá trị của nút tất cả và áp dụng lên bản đồ.
- `override` — con mắt ở header chỉ ẩn/hiện các layer trên bản đồ; giá trị `show` dự kiến của từng dòng không thay đổi.

`createLayerTypes` được chuyển tiếp xuống [`CreateControl`](./CreateControl.md) lồng bên trong (với `controlVisible={false}` để nút chrome riêng của CreateControl vẫn ẩn). Bỏ qua nếu muốn dùng tất cả `LAYER_TYPES`.

CreateControl lồng bên trong luôn sử dụng `controlVisible={false}`; hãy mở hộp thoại tạo qua nút **+** của LayerControl. Mount `CreateControl` riêng lẻ khi bạn muốn dùng nút chrome trên bản đồ của nó.
**Events:** không có. Việc ẩn/hiện / độ mờ phát ra trên list node (`toggleShow`, `changeOpacity`) — xem [Events](../create-dataset/with-helper-event.md). Các hộp thoại từ menu ⋮ cần [`ComponentManagementControl`](./ComponentManagementControl.md). Tạo layer sử dụng [`CreateControl`](./CreateControl.md) ở bên trong.

Phím tắt: `/` focus vào ô tìm kiếm layer cho bản đồ **đó** (`[data-map-layer-search][data-map-id="<mapId>"]`, thử lại bằng rAF cho đến khi được mount). `Esc` đóng control đang mở trên cùng và chỉ blur ô tìm kiếm nếu ô tìm kiếm của bản đồ đó đang được focus.

### Header của thanh bên (Vue ↔ React)

`LayerControl` mount một panel thanh bên. Hãy truyền một **chuỗi `title` thuần** cho menu chuyển đổi panel; chỉ dùng `#title` của Vue / `titleNode` của React cho văn bản header có style. Bố cục header: `[ title | after-title ] …… [ extra-btn ]` — các menu có `location: 'title'` được render trong **`after-title` / `afterTitle`**, không phải ở phần chrome cuối.

|                    | Vue                                         | React                                      |
| ------------------ | ------------------------------------------- | ------------------------------------------ |
| Store / chuyển đổi | `:title="trans('map.layer-control.title')"` | `title={trans('map.layer-control.title')}` |
| Header có style    | slot `#title`                               | `titleNode={<span className="…">…</span>}` |
| Menu trong header  | `#after-title`                              | `afterTitle`                               |

**Không** truyền một ReactNode làm `title` của React — switcher store ép kiểu các giá trị không phải chuỗi thành `''` và nhãn menu bị trống sẽ xuất hiện.

### Thin host / các helper của core

LayerControl đóng vai trò là một UI host. Phần điều phối dùng chung nằm trong `@hungpvq/map-dataset`:

| Helper                                            | Vai trò                                                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `getLayerControlTitleMenuState(roots)`            | Tổng hợp các menu `location: 'title'` qua các list view của dataset cho `#after-title` / `afterTitle` |
| `registerAddGeojsonHereForMap(mapId, addDataset)` | Đăng ký context-menu “Add GeoJSON here” + các mục mặc định; trả về hàm hủy đăng ký khi unmount  |
| `syncListViewLayerOrder(map, views)`              | Áp dụng thứ tự kéo thả / chỉ số lên các layer MapLibre (được dùng bởi `LayerList`)              |
| `applyAllLayerVisibility(items, map, show, mode)` | Con mắt ở header: `override` (che trên bản đồ) hoặc `sync` (`show` dự kiến)                     |
| `syncAllLayerIntendedShow(items, map, show)`      | Đặt `show` cho mọi mục danh sách và áp dụng lên bản đồ                                          |

Các bản fork LayerControl tùy chỉnh nên gọi `registerAddGeojsonHereForMap` khi mount (và hàm dọn dẹp của nó khi unmount) khi bản đồ cũng mount [`MapContextMenuControl`](/map/core/module/MapContextMenuControl).

Các dòng trong danh sách layer tự làm mới khi các dataset được thêm/xóa thông qua `useMapDataset(mapId).datasetVersion` (hãy truyền **ref/computed của mapId**, không truyền `mapId.value` — plain store bag không reactive theo framework) — xem [useMapDataset](../helper/useMapDataset.md).

### Các type của danh sách layer (UI tùy chỉnh)

Các dòng phẳng và cây kéo thả sử dụng các type dùng chung từ `@hungpvq/map-dataset` (không phải các alias cục bộ của adapter):

| Type                 | Vai trò                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `IListViewUI`        | Giao thức danh sách trên một phần của dataset                                                       |
| `LayerListItem`      | Dòng phẳng cho danh sách kéo thả của LayerControl (`IListViewUI` + `Item` của cây, group thu hẹp thành `{ id, name }`) |
| `LayerListTreeNode`  | `TreeItem<LayerListItem>`                                                                           |
| `LayerListGroupTree` | `GroupTree<LayerListItem>`                                                                          |
| `ListViewGroupRef`   | Group `{ id, name }` đã chuẩn hóa trên một dòng phẳng                                               |

Dùng `convertListToTree` / `convertTreeToList` / `mergeEmptyGroups` với `LayerListItem[]`. Xem [List UI](../create-dataset/list.md).

Khi [`MapContextMenuControl`](/map/core/module/MapContextMenuControl) nằm trên cùng bản đồ, Quick analysis bao gồm **Buffer 500 m here**, **Buffer 1 km here**, và **Buffer 5 km here**. Nhấp vào một mục sẽ thêm một layer hình tròn GeoJSON (với nút phụ **Fill bound**).

## Slots / render props

| Tên         | Vue              | React                                   |
| ----------- | ---------------- | --------------------------------------- |
| `titleList` | slot `{ mapId }` | `ReactNode \| ({ mapId }) => ReactNode` |
| `endList`   | slot `{ mapId }` | tương tự                                |
| `default`   | các node con phụ | `children`                              |

## Vue

```vue
<script setup lang="ts">
import { reactive } from 'vue';
import { Map, BaseMapCard } from '@hungpvq/vue-map-core';
import { LayerControl, ComponentManagementControl } from '@hungpvq/vue-map-dataset';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';

const menuUi = reactive({ role: 'admin', canUsePen: true });
</script>

<template>
  <Map>
    <LayerControl
      position="top-left"
      show
      :disabled-create="false"
      :disabled-create-group="false"
      :disabled-delete-all="false"
      :disabled-move="false"
      :menu-context="menuUi"
    >
      <template #titleList="{ mapId }">
        <button type="button">Extra header ({{ mapId }})</button>
      </template>
      <template #endList="{ mapId }">
        <BaseMapCard :mapId="mapId" />
      </template>
    </LayerControl>
    <ComponentManagementControl />
  </Map>
</template>
```

## React

```tsx
<LayerControl
  position="top-left"
  show
  disabledCreateGroup={false}
  disabledMove={false}
  menuContext={{ role: 'admin', canUsePen: true }}
  titleList={<button type="button">Extra header</button>}
  endList={({ mapId }) => <BaseMapCard mapId={mapId} />}
/>
<ComponentManagementControl />
```

## Hành vi tìm kiếm

- Ô nhập tìm kiếm sử dụng `data-map-layer-search` + `data-map-id` và được focus bằng phím tắt `/` (`bindMapKeyboardShortcuts`) chỉ dành cho bản đồ đó.
- Việc lọc được debounce ở phía client (~150ms) và văn bản khớp được làm nổi bật trong tiêu đề dòng.
- Khi truy vấn không có kết quả, panel hiển thị `search-empty` thay cho trạng thái rỗng thông thường.
