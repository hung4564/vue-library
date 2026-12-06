# List UI

Cách một dataset hiển thị trong `LayerControl`. Khuyến khích dùng builder.

```ts
import { createMultiLegend } from '@hungpvq/map-dataset/menu';
import { createDatasetPartListViewUiComponent, createDatasetPartListViewUiComponentBuilder } from '@hungpvq/map-dataset';
import { createMenuBuilder, createMenuItemToggleShow } from '@hungpvq/map-dataset/menu';
import { mdiDownload } from '@mdi/js';

// Cách nhanh (mặc định có menu độ mờ, di chuyển lên/xuống, thêm vào nhóm)
const simple = createDatasetPartListViewUiComponent('My Layer');
simple.color = '#ff6b6b';
simple.opacity = 0.8;

const list = createDatasetPartListViewUiComponentBuilder('My Layer')
  .setColor('#4ecdc4')
  .setOpacity(0.9)
  .setIndex(1)
  .setGroup({ id: 'g1', name: 'Group 1' })
  .setLegend(createMultiLegend([{ type: 'color', value: { text: 'Fill', value: '#4ecdc4' } }]))
  .configInitShowLegend()
  .addMenu(createMenuItemToggleShow())
  .addMenus([
    createMenuBuilder()
      .item()
      .setLocation('menu')
      .setName('Download')
      .setIcon(mdiDownload)
      .setHidden(({ context }) => context?.role !== 'admin')
      .setClick(({ layer }) => download(layer))
      .build(),
  ])
  .build();
```

## Các phương thức Builder

| Phương thức                  | Ví dụ                                  | Tác dụng                                    |
| ---------------------------- | -------------------------------------- | ------------------------------------------- |
| `setColor`                   | `.setColor('#4ecdc4')`                 | Ô màu đại diện / màu vẽ mặc định            |
| `setOpacity`                 | `.setOpacity(0.8)`                     | Độ mờ ban đầu                               |
| `setIndex`                   | `.setIndex(2)`                         | Thứ tự sắp xếp trong danh sách              |
| `setGroup`                   | `.setGroup('g1')` hoặc `{ id, name }`  | Nhóm ban đầu                                |
| `setLegend`                  | `.setLegend(createMultiLegend([...]))` | Khối chú giải (legend)                      |
| `configDisabledOpacity()`    |                                        | Tắt điều khiển độ mờ / menu độ mờ tự động   |
| `configDisabledDelete()`     |                                        | Ẩn nút xóa dòng                             |
| `configDisabledMove()`       |                                        | Không thêm nút Di chuyển lên/xuống          |
| `configDisabledAddToGroup()` |                                        | Không thêm nút Thêm vào nhóm                |
| `configInitShowLegend()`     |                                        | Mở sẵn chú giải                             |
| `addMenu` / `addMenus`       | xem [Menus](./with-helper-menu.md)     | Thêm các hành động mở rộng                  |

Mỗi hàm `configDisabled*(true)` mặc định là `true` khi gọi không tham số. Truyền `false` để tắt cờ đó đi.

Các mục danh sách (`type: 'list'`) tự động có **Move up**, **Move down** và **Add to group** trừ khi các cờ trên được bật. Các mục con (`list-item`) thì không có tự động.

### Chính sách xóa (Deletion Policy)

Các mục danh sách hỗ trợ `deletePolicy` (`'self' | 'root-on-empty' | 'cascade' | 'root'`), mặc định là `'root-on-empty'`. Khi người dùng xóa mục cuối cùng còn lại của một dataset, dataset gốc sẽ tự động được dọn dẹp. Xem chi tiết tại [DeletePolicy](../helper/delete-policy.md).

**Export** và **Attribute table** **không** tự động được thêm bởi list builder. Bạn tự thêm hoặc dùng [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md) (đã gắn sẵn cả hai). Xem [Export](./export.md) và [Attribute table](./attribute-table.md).

## Kiểu dữ liệu cho giao diện danh sách / kéo-thả tùy chỉnh

Khi tự xây dựng danh sách layer (hoặc tái sử dụng kéo-thả/nhóm của LayerControl), import các kiểu từ `@hungpvq/map-dataset`:

```ts
import type {
  IListViewUI,
  LayerListItem,
  LayerListTreeNode,
  LayerListGroupTree,
  ListViewGroupRef,
} from '@hungpvq/map-dataset';
import {
  convertListToTree,
  convertTreeToList,
  mergeEmptyGroups,
  isGroupNode,
} from '@hungpvq/map-dataset';

const rows: LayerListItem[] = /* … */;
const tree: LayerListTreeNode[] = convertListToTree(rows);
```

| Kiểu                                       | Công dụng                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| `IListViewUI`                              | Giao thức phần tử danh sách dataset (`group` có thể là `string \| { id, name, children? }`) |
| `LayerListItem`                            | Dòng phẳng trong danh sách kéo-thả: `IListViewUI` ∩ tree `Item` với `group?: ListViewGroupRef` |
| `LayerListTreeNode` / `LayerListGroupTree` | Các node cây sau khi gọi `convertListToTree`                                     |

`IListViewUI.group` có thể là chuỗi đơn thuần; `convertListToTree` kỳ vọng object nhóm có `.id`. Nên ưu tiên `setGroup({ id, name })` hoặc chuẩn hóa trước khi chuyển đổi.

## Danh sách con và danh sách nhóm

```ts
import { createDatasetPartGroupSubListViewUiComponentBuilder, createDatasetPartSubListViewUiComponentBuilder } from '@hungpvq/map-dataset';

const group = createDatasetPartGroupSubListViewUiComponentBuilder('Group').setColor('#00bfff').configInitShowChildren().build();

const child = createDatasetPartSubListViewUiComponentBuilder('Child').setColor('#ffa500').build();

group.add(child);
```

`createDatasetPartGroupSubListViewUiComponent` / `createDatasetPartSubListViewUiComponent` là các hàm rút gọn không dùng builder.

## Sự kiện

Node danh sách (không phải `LayerControl`) phát ra các sự kiện:

| Sự kiện         | Payload                        |
| --------------- | ------------------------------ |
| `toggleShow`    | `{ show: boolean, dataset }`   |
| `changeOpacity` | `{ opacity: number, dataset }` |

```ts
list.on('toggleShow', ({ show }) => console.log(show));
list.on('changeOpacity', ({ opacity }) => console.log(opacity));
```

Xem [Events](./with-helper-event.md). Các helper chú giải: [`createLegend` / `createMultiLegend`](../module/Legend.md).
