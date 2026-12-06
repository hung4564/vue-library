# Data helper

Payload lưu trong bộ nhớ trên một node (`getData` / `setData`). Được dùng bởi các factory source, layer, highlight, bound và menu.

**Sự kiện:** không có.

```ts
import { createWithDataHelper, createDatasetLeaf } from '@hungpvq/map-dataset';

const data = createWithDataHelper({ count: 0 });

const leaf = {
  ...createDatasetLeaf('counter'),
  type: 'counter',
  ...data,
};

leaf.getData(); // { count: 0 }
leaf.setData({ count: 1 });
```

GeoJSON source bọc helper này: `source.getData()` trả về FeatureCollection; `source.updateData(map, next)` đồng thời cập nhật MapLibre source.

## Bound (`createDatasetPartBoundComponent`)

Lưu trực tiếp một `BBox` trong data. BBox không hợp lệ sẽ ném lỗi.

```ts
import { createDatasetPartBoundComponent, createRootDataset, createDatasetPartListViewUiComponent } from '@hungpvq/map-dataset';
import { createMenuItemToBoundActionForList } from '@hungpvq/map-dataset/menu';

const dataset = createRootDataset('Cities');
const bound = createDatasetPartBoundComponent('Cities', [105.83, 21.02, 105.85, 21.04]);
const list = createDatasetPartListViewUiComponent('Cities');

// Không truyền `bbox` vào menu — Fill bound sẽ đọc từ bound part tại thời điểm click
list.addMenus([createMenuItemToBoundActionForList()]);

dataset.add(bound);
dataset.add(list);

// Sau này (từ nút ngoài, sau khi tải lại dữ liệu, …): cập nhật bbox
bound.setData([105.5, 20.5, 106.5, 21.5]);
// Lần click Fill bound tiếp theo sẽ dùng giá trị mới qua bound.getData()
```

Thứ tự phân giải của `createMenuItemToBoundActionForList`:

1. Tham số `bbox` (nếu truyền vào — cố định giá trị tại thời điểm tạo menu)
2. `bound` part gần nhất (`getData()`)
3. `metadata` part gần nhất (`metadata.bbox`)
4. `info.metadata.bbox` trên node danh sách

## Menu (`createDatasetPartMenuComponent`)

Lưu các menu mặc định dùng chung cho list, identify và attribute table. Dữ liệu có dạng `{ for, key, menu, byControl? }[]`. `key` khớp với `menu.id` (menu cục bộ cùng id sẽ ghi đè). Nên ưu tiên dùng builder.

- `for: 'layer'` — Dòng trong LayerControl (gộp với menu riêng của list / list-item đó)
- `for: 'item'` — Dòng kết quả identify và dòng trong bảng thuộc tính (gộp với menu của node identify)
- `byControl` (tùy chọn) — vị trí hiển thị theo từng host (`location` / `hidden`) đánh khóa theo `MENU_CONTROL_ID` (`layer-control`, `layer-detail`, `identify`, `attribute-table`). Các host tự truyền `context.control`; `partitionMenuActions` / `DatasetMenus` áp dụng ghi đè khi render. Trường tương tự cũng có thể đặt trực tiếp trên `menu` (`setByControl`).

Thêm menu part vào cùng cây dataset. List, identify và bảng sẽ tìm nó bằng `findPartByType(..., 'menu')`.

```ts
import { createRootDataset, createDatasetPartListViewUiComponentBuilder } from '@hungpvq/map-dataset';
import { createDatasetPartMenuComponent, createDatasetPartMenuComponentBuilder, createMenuItemShowDetailInfoSource, createMenuItemShowDetailForItem, createMenuItemToBoundActionForItem, LIST_VIEW_MENU_ID } from '@hungpvq/map-dataset/menu';
import { createDatasetPartIdentifyComponentBuilder } from '@hungpvq/map-dataset/identify';

const dataset = createRootDataset('Cities');

// Cách nhanh
const simple = createDatasetPartMenuComponent('default menus', [
  {
    for: 'layer',
    key: LIST_VIEW_MENU_ID.layer.info,
    menu: createMenuItemShowDetailInfoSource(),
  },
]);

const menus = createDatasetPartMenuComponentBuilder('default menus')
  .addLayerMenu(createMenuItemShowDetailInfoSource(), LIST_VIEW_MENU_ID.layer.info)
  .addItemMenu(createMenuItemShowDetailForItem([{ text: 'Name', value: 'name' }]), LIST_VIEW_MENU_ID.item.showDetail)
  .addItemMenu(createMenuItemToBoundActionForItem(), LIST_VIEW_MENU_ID.item.flyTo)
  .build();

const list = createDatasetPartListViewUiComponentBuilder('Cities').build();
const identify = createDatasetPartIdentifyComponentBuilder('Cities').build();

dataset.add(menus);
dataset.add(list);
dataset.add(identify);

// Sau này: thay thế mặc định
menus.setData([
  ...menus.getData().filter((entry) => entry.for !== 'layer'),
  {
    for: 'layer',
    key: LIST_VIEW_MENU_ID.layer.info,
    menu: createMenuItemShowDetailInfoSource(),
  },
]);
```

### Ví dụ: `byControl` (LayerDetail so với list / identify)

Cùng một định nghĩa menu; vị trí thay đổi tùy theo host. Các menu có sẵn đã tuân theo mẫu này — hãy sao chép khi thêm hành động tùy chỉnh.

| Control (`MENU_CONTROL_ID`)                      | Fill bound / Fly to            | Detail / Info            |
| ------------------------------------------------ | ------------------------------ | ------------------------ |
| `layer-control` / `identify` / `attribute-table` | `extra` (mặc định)             | hiển thị (`menu` / `extra`) |
| `layer-detail`                                   | `title` (header `after-title`) | `hidden: true`           |

```ts
import { createRootDataset, createDatasetPartListViewUiComponentBuilder } from '@hungpvq/map-dataset';
import { createDatasetPartIdentifyComponentBuilder } from '@hungpvq/map-dataset/identify';
import { MENU_CONTROL_ID, createDatasetPartMenuComponentBuilder, createMenuBuilder, createMenuItemShowDetailForItem, createMenuItemToBoundActionForItem, createMenuItemToBoundActionForList, LIST_VIEW_MENU_ID } from '@hungpvq/map-dataset/menu';
import { mdiStar } from '@mdi/js';

const dataset = createRootDataset('Places');

// Các menu có sẵn đã thiết lập sẵn byControl cho LayerDetail — chỉ cần thêm vào:
const menus = createDatasetPartMenuComponentBuilder('shared menus')
  .addLayerMenu(
    createMenuItemToBoundActionForList(), // extra → title trên layer-detail
    LIST_VIEW_MENU_ID.layer.fillBound,
  )
  .addItemMenu(
    createMenuItemToBoundActionForItem(), // extra → title trên layer-detail
    LIST_VIEW_MENU_ID.item.flyTo,
  )
  .addItemMenu(
    createMenuItemShowDetailForItem([{ text: 'Name', value: 'name' }]), // ẩn trên layer-detail
    LIST_VIEW_MENU_ID.item.showDetail,
  )
  // Tùy chỉnh: ghim trên tiêu đề LayerDetail; hiện icon trên dòng LayerControl / Identify
  .addMenu({
    for: 'layer',
    key: 'favorite',
    menu: createMenuBuilder()
      .item()
      .setId('favorite')
      .setLocation('extra')
      .setName('Favorite')
      .setIcon(mdiStar)
      .setByControl({
        [MENU_CONTROL_ID.layerDetail]: { location: 'title' },
      })
      .setClick(({ layer }) => {
        /* … */
      })
      .build(),
  })
  // Tương đương: đặt byControl trực tiếp trên entry (được gộp vào menu.byControl)
  .addMenu({
    for: 'item',
    key: 'admin-only-on-detail',
    menu: createMenuBuilder()
      .item()
      .setId('admin-only-on-detail')
      .setLocation('menu')
      .setName('Admin')
      .setIcon(mdiStar)
      .setClick(() => undefined)
      .build(),
    byControl: {
      [MENU_CONTROL_ID.layerDetail]: { hidden: true },
    },
  })
  .build();

dataset.add(menus);
dataset.add(createDatasetPartListViewUiComponentBuilder('Places').build());
dataset.add(createDatasetPartIdentifyComponentBuilder('Places').build());
```

Các UI host tự động truyền `context.control` (`LayerControl`, `LayerDetail`, `IdentifyResultControl`, `AttributeTable`). Không cần truyền thêm prop nào để `byControl` hoạt động.

Demo trực tiếp: `#/dataset-menu` → layer **byControl · LayerDetail title**.

### Các phương thức Builder

| Phương thức                      | Ví dụ                                               | Tác dụng                                          |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------- |
| `addMenu`                        | `.addMenu({ for: 'layer', key, menu, byControl? })` | Một mục (tùy chọn `byControl` ở mức entry)        |
| `addMenus`                       | `.addMenus([{ for: 'item', key, menu }])`           | Nhiều mục                                         |
| `addLayerMenu`                   | `.addLayerMenu(menu, LIST_VIEW_MENU_ID.layer.info)` | `for: 'layer'` (`key` mặc định là `menu.id`)      |
| `addItemMenu`                    | `.addItemMenu(menu)`                                | `for: 'item'`                                     |
| `addLayerMenus` / `addItemMenus` | `.addLayerMenus([a, b])`                            | Nhiều menu cho loại `for` tương ứng               |

`getResolvedMenus(dataset, 'layer' | 'item')` là hàm mà UI gọi. Nó tìm `menu` part gần nhất bằng `findPartByType`, và với `item` cũng tìm identify theo cách tương tự. Việc đặt vị trí (`byControl`) được áp dụng khi render bên trong `partitionMenuActions` / `DatasetMenus`.
