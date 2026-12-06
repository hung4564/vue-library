# DeletePolicy

`DeletePolicy` quy định cách cây dataset và root dataset của nó hoạt động khi một component (như một layer hoặc một mục danh sách trong `LayerControl`) bị xóa khỏi bản đồ và store.

## Định nghĩa Type

```ts
import type { DeletePolicy } from '@hungpvq/map-dataset';

export type DeletePolicy =
  | 'self'
  | 'children'
  | 'subtree'
  | 'root-on-empty'
  | 'cascade'
  | 'root';
```

## Các Policy khả dụng

| Policy | Hành vi | Mặc định cho | Phù hợp nhất cho |
| :--- | :--- | :--- | :--- |
| **`'self'`** | **Chỉ xóa chính nó**: Xóa các layer bản đồ của riêng nó (nếu có) và tách chính nó khỏi node cha. Các component con và root dataset được **giữ nguyên hoàn toàn**. | Các component con tiêu chuẩn (`DatasetComponent`, Table, Highlight, v.v.) | Khi xóa một component cụ thể mà không ảnh hưởng đến các node con của nó hoặc root dataset (các data source nền vẫn ở lại trong `store.datasets` để tái sử dụng). |
| **`'children'`** (hoặc **`'subtree'`**) | **Xóa chính nó và toàn bộ các node con**: Duyệt cây con của component (duyệt RTL), xóa tất cả các layer thuộc về nó và các hậu duệ của nó, và tách khỏi node cha. **Root dataset vẫn được giữ lại**. | Các component nhóm / tổng hợp nội bộ | Khi xóa một nhánh hoặc một nhóm cùng toàn bộ các node con lồng bên trong mà không hủy root dataset. |
| **`'root-on-empty'`** | **Xóa root khi tất cả các component có policy này đều bị xóa**: Xóa component và cây con của nó. Sau đó kiểm tra xem **còn component nào có `deletePolicy === 'root-on-empty'`** (hoặc khớp `config.deleteGroup`) tồn tại trong root dataset không. Nếu tất cả component thuộc policy này đã bị xóa, toàn bộ root dataset sẽ tự động được dọn dẹp khỏi `store.datasets` và toàn bộ MapLibre source/layer nền được giải phóng. Các component anh em dùng policy khác (ví dụ `'self'`) không ngăn cản việc dọn dẹp một khi tất cả component `'root-on-empty'` đã bị xóa. | **Mặc định cho `list` & `list-item`** (Các mục trong danh sách layer) | Ngăn chặn các data source "zombie" tồn đọng trong bộ nhớ sau khi tất cả các mục layer hiển thị của một dataset đã bị xóa trong `LayerControl`. |
| **`'cascade'`** (hoặc **`'root'`**) | **Xóa dataset này là xóa tất cả**: Ngay lập tức xóa toàn bộ root dataset khỏi `store.datasets` và giải phóng tất cả map source/layer liên quan, bất kể các component anh em có còn tồn tại hay không. | **Mặc định cho các Root Dataset** | Dọn dẹp nhanh chóng và triệt để khi xóa một root dataset. |

## Thứ tự phân giải & phân cấp

Khi `removeComponent(component)` được gọi, `deletePolicy` được phân giải theo thứ tự sau:

1. **Component getter**: `component.deletePolicy` (mặc định là `'root-on-empty'` cho các mục list/sublist, `'self'` cho các component con, và `'cascade'` cho các root dataset).
2. **Component config**: `(component as any).config?.deletePolicy` (ghi đè tùy chọn).
3. **Fallback**: Nếu node có cha (`component.getParent()`), mặc định là `'self'`; nếu không có cha (root node), mặc định là `'cascade'`.

---

## Ví dụ sử dụng

### Thiết lập trực tiếp trên Dataset

```ts
import {
  createRootDataset,
  createDatasetPartListViewUiComponentBuilder,
} from '@hungpvq/map-dataset';

// 1. Root dataset mặc định là 'cascade'
const root = createRootDataset('My Dataset');
console.log(root.deletePolicy); // 'cascade'

// 2. Tùy chỉnh root dataset để ngăn việc tự động xóa
root.deletePolicy = 'self';

// 3. Các mục danh sách mặc định là 'root-on-empty'
const listItem = createDatasetPartListViewUiComponentBuilder('Layer 1').build();
console.log(listItem.deletePolicy); // 'root-on-empty'

// 4. Đổi policy của một component sang 'children'
const groupItem = createDatasetPartListViewUiComponentBuilder('Group A').build();
groupItem.deletePolicy = 'children'; // Xóa Group A cũng xóa tất cả các con của nó
```

---

## Dọn dẹp theo phạm vi với `deleteGroup`

Khi nhiều component trong một dataset sử dụng `'root-on-empty'`, theo mặc định chúng dùng chung một phạm vi toàn cục duy nhất: root dataset chỉ bị xóa sau khi **mọi** component có `'root-on-empty'` đều bị xóa.

Tuy nhiên, các dataset phức tạp thường chứa các tính năng phụ hoặc các tập hợp logic riêng biệt (ví dụ *các layer chính* so với *các layer phân tích*). Trong những trường hợp như vậy, bạn có thể cô lập các quy tắc dọn dẹp bằng `deleteGroup`.

### Cách hoạt động

1. Mỗi component có `deletePolicy: 'root-on-empty'` có thể định nghĩa một `deleteGroup` tùy chọn thông qua `config.deleteGroup` (hoặc `.configDeleteGroup('...')` trên builder).
2. Khi `removeComponent(component)` được gọi trên một component thuộc về một `deleteGroup`:
   - Nó tìm kiếm các component còn lại dưới root dataset khớp **cả** `deletePolicy === 'root-on-empty'` **và** `config.deleteGroup === component.config.deleteGroup`.
   - Nếu không còn component nào khác trong nhóm cụ thể đó, root dataset sẽ tự động được dọn dẹp và xóa khỏi `store.datasets`.
3. Các component không có `deleteGroup` (tức `deleteGroup` là `undefined`) chỉ đối chiếu với các component khác cũng có `deleteGroup` là `undefined`.

### Ví dụ

```ts
import {
  createRootDataset,
  createDatasetPartListViewUiComponentBuilder,
} from '@hungpvq/map-dataset';

const root = createRootDataset('Multi-group Dataset');

// Nhóm 1: "main-layers"
const layer1 = createDatasetPartListViewUiComponentBuilder('Roads')
  .configDeleteGroup('main-layers')
  .build();

const layer2 = createDatasetPartListViewUiComponentBuilder('Buildings')
  .configDeleteGroup('main-layers')
  .build();

// Nhóm 2: "extra-layers"
const layer3 = createDatasetPartListViewUiComponentBuilder('Heatmap')
  .configDeleteGroup('extra-layers')
  .build();

root.add(layer1);
root.add(layer2);
root.add(layer3);

// 1. Xóa layer1: layer2 vẫn có deleteGroup: 'main-layers' -> Root vẫn còn
api.removeComponent(layer1);

// 2. Xóa layer2: layer2 là component 'main-layers' cuối cùng!
//    -> Root dataset bị xóa ngay lập tức khỏi store cùng với tất cả các node con khác
api.removeComponent(layer2);
```

### Tùy chọn cấu hình

| Phương thức | Cú pháp |
| :--- | :--- |
| **Builder API** | `.configDeleteGroup('group-name')` |
| **Thuộc tính trực tiếp** | `component.config = { ...component.config, deleteGroup: 'group-name' }` |
