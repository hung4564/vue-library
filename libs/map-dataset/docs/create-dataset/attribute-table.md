# Bảng thuộc tính (Attribute table)

Import toàn bộ API từ `@hungpvq/map-dataset/attribute-table`.

Chế độ xem dạng bảng cho các thuộc tính của feature GeoJSON. Mục **Attribute table** **không** được tự động thêm bởi trình tạo list UI. Hãy gắn nó bằng `list.addMenu(createMenuItemAttributeTable())`, hoặc sử dụng [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md). Mục này sẽ tự ẩn khi layer không có GeoJSON source / data-management sibling.

**Kiến trúc:** Các shell Vue/React chỉ gọi `createAttributeTableController`. Việc lấy dữ liệu và phân giải vùng chọn đều đi qua **`AttributeTableStore.list`** với tham số `intent` rõ ràng:

| Intent     | Khi nào                                              | Gợi ý cache                                |
| ---------- | ---------------------------------------------------- | ------------------------------------------ |
| `'page'`   | Duyệt / phân trang / tìm kiếm / sắp xếp              | page + search + sort                       |
| `'select'` | Vùng chọn highlight bị thiếu trên trang hiện tại     | các `ids` đã sắp xếp (tách biệt page cache) |

Store mặc định: DM sibling → bọc `part.list`; ngược lại dùng GeoJSON cục bộ; hoặc truyền `store` tùy chỉnh.

Chọn các dòng để tô sáng (highlight). Dùng **Zoom to selection** để thu phóng bản đồ vừa khít với (các) dòng đang chọn.

Đóng bảng (X / Escape) sẽ **xóa** bảng khỏi ComponentManagement (tương tự LayerDetail). Mở lại từ menu của layer hoặc Identify. Mỗi bảng đang mở được đăng ký dưới dạng `mapAttributeTable:<layerId>` để `queueAttributeTableSelectRows(mapId, ids, layerId)` nhắm đúng instance.

**Export** nằm trong [`@hungpvq/map-dataset/geo-export`](./export.md). Nút **Export** trên thanh công cụ Attribute Table (`ui.export`, mặc định `true`) mở cùng controller / `onExport` / các phạm vi (scopes). Khi bảng đang mở, việc xuất dữ liệu đã lọc/đang chọn sẽ tái sử dụng AT store thông qua cầu nối active-source của geo-export.

Cần `installMapApp` (hoặc `createDatasetRegistryPlugin`) và `ComponentManagementControl`. Việc chọn dòng sẽ tô sáng thông qua highlight controller (`source: 'attribute-table'`). Đóng bảng (X / Escape) sẽ phát sự kiện mitt `ATTRIBUTE_TABLE_CLOSE` qua `emitHighlightAttributeTableClose` — không gọi `hideIfSource('attribute-table')` từ phía host. Import các part / controller từ `@hungpvq/map-dataset/highlight` — không cần mount `LayerHighlight`.

## Identify → khóa chọn dòng

Hộp Identify / thao tác click sẽ mở bảng với `queueAttributeTableSelectRows` sử dụng **`attributeTableIdentifyRowSelectKey`**. Các khóa chỉ sử dụng ID ổn định:

| Độ ưu tiên | Nguồn                                                    |
| ---------- | -------------------------------------------------------- |
| 1          | `properties._id` (`GEOJSON_FEATURE_ID_KEY`)              |
| 2          | `properties.id` (ID nghiệp vụ không phải dạng số)        |
| 3          | `feature.id` dạng chuỗi (vd: sau khi `promoteId: '_id'`) |

Không bao giờ dùng hash hình học (geometry hash) hoặc ID số được render của MapLibre (chúng thay đổi theo mức zoom). `createGeoJsonDataset` tự động gắn `_id` + thiết lập `promoteId: '_id'` cho source — hãy tạo lại các layer được dựng trước khi có thay đổi này. Các cột được suy luận tự động **bỏ qua** các thuộc tính bắt đầu bằng `_` (`_id` vẫn có thể chọn được nhưng không hiển thị). Xem [Source](./source.md) và [Highlight](./highlight.md#host-lifecycle-via-map-mitt).

## Menu tích hợp sẵn

```ts
import { createMenuItemAttributeTable } from '@hungpvq/map-dataset/attribute-table';

createDatasetPartListViewUiComponentBuilder('Cities').setColor('#ff6b6b').addMenu(createMenuItemAttributeTable()).build();
```

Ẩn tại thời điểm render: `menuContext: { disabledAttributeTable: true }`. Với `createGeoJsonDataset`, bỏ qua menu bằng `attributeTable: false`. Hoặc không gọi `addMenu` / gọi `removeMenu(LIST_VIEW_MENU_ID.layer.attributeTable)`.

## Cột + `ui` + store tùy chỉnh

Định nghĩa cột / UI được phân giải theo thứ tự sau (cái sau ghi đè cái trước):

1. **Tự động (Auto)** — các khóa thuộc tính từ FeatureCollection (chỉ dành cho cột; các khóa bắt đầu bằng `_` như `_id` được bỏ qua khỏi bảng nhưng vẫn điều khiển Identify→chọn dòng)
2. **`createMenuItemAttributeTable({ columns, ui })`** / props của shell
3. **Dataset part** — `createDatasetPartAttributeTable({ columns, ui })` (ưu tiên cao nhất)

Các `columns` khai báo tường minh vẫn có thể bao gồm khóa `_…` nếu bạn muốn hiển thị nó.

```ts
import { createDatasetPartAttributeTable, createMenuItemAttributeTable, createLocalAttributeTableStore } from '@hungpvq/map-dataset/attribute-table';

// Ưu tiên cao nhất: gắn cạnh list / source / data-management
dataset.add(
  createDatasetPartAttributeTable('table', {
    columns: [{ key: 'name', label: 'Name' }, { key: 'id', label: 'ID', sortable: false }, '__geometry'],
    ui: { sort: true },
  }),
);

list.addMenu(
  createMenuItemAttributeTable({
    columns: [
      {
        key: 'name',
        label: 'Name',
        format: (v) => String(v ?? '').toUpperCase(),
      },
      { key: 'pop', label: 'Population', sortable: false },
      {
        key: 'status',
        label: 'Status',
        // string = componentKey trong Registry; hoặc truyền vào một component Vue/React
        cellComponent: 'my-status-cell',
        headerComponent: 'my-status-header',
      },
      '__geometry',
    ],
    ui: {
      search: true,
      pager: true,
      checkbox: true,
      sort: true, // false → vô hiệu hóa sắp xếp tất cả các cột
    },
    // tùy chọn: store: createLocalAttributeTableStore(fc),
  }),
);
```

**`store` tùy chỉnh:** khi bạn truyền `store` vào menu / shell / controller, **các cột của dataset-part sẽ không được áp dụng** — store tự quản lý bố cục cột của nó. `ui` của part vẫn thắng menu/shell thông qua `resolveAttributeTableUiOption`.

Các tùy chọn cột:

| Trường            | Vai trò                                                                        |
| ----------------- | ------------------------------------------------------------------------------ |
| `format`          | `(value, ctx) => string` — tạo `row.cells[key]` (không phụ thuộc framework)    |
| `sortable`        | Mặc định `true`; `false` vô hiệu hóa sắp xếp ở tiêu đề cho cột đó              |
| `cellComponent`   | `componentKey` của Registry (`string`) **hoặc** component Vue/React            |
| `headerComponent` | `componentKey` của Registry (`string`) **hoặc** component Vue/React            |

Props của cell tùy chỉnh: `{ value, raw, row, column }` (`AttributeTableCellProps`).  
Props của header tùy chỉnh: `{ label, column, sortable, sortDir?, sortOrder?, sortCount?, onSort? }` (`AttributeTableHeaderProps`).  
Khi `sortable` bật, gọi `onSort(append?)` từ UI của header (Shift → sắp xếp nhiều cột). Header mặc định (không tùy chỉnh) vẫn sắp xếp khi click vào `<th>`.  
Chu kỳ sắp xếp cho mỗi cột: **none → asc → desc → none**.

Các cờ `ui` chỉ ẩn/hiện các thành phần tích hợp sẵn (`sort` bật/tắt sắp xếp). **Không** truyền prop `components` ở cấp cao nhất — hãy ghi đè giao diện khung (chrome) thông qua Registry (bên dưới). Cell/header của từng cột sử dụng `cellComponent` / `headerComponent` (khóa chuỗi → `UniversalRegistry.registerComponentForMap`).

## Store API

```ts
import { createAttributeTableStoreFromDataset, createLocalAttributeTableStore, type AttributeTableStore } from '@hungpvq/map-dataset/attribute-table';

// Mặc định: DM → part.list; ngược lại dùng GeoJSON cục bộ
const store = createAttributeTableStoreFromDataset(list);

await store.list({ intent: 'page', page: 1, pageSize: 50, search: 'ha' });
await store.list({ intent: 'select', ids: ['1', '2'], pageSize: 'all' });
```

Store tùy chỉnh — luôn rẽ nhánh theo `intent` (không suy luận chỉ từ `ids`):

```ts
const store: AttributeTableStore = {
  async list(query) {
    if (query.intent === 'select') {
      // lấy / lọc theo query.ids — cache riêng biệt
    }
    // duyệt theo trang
  },
  // tùy chọn: invalidate() { /* xóa cache của bạn */ },
};
```

**Độ tươi mới dữ liệu (Freshness):** Các store dùng DM gọi `part.list` mỗi lần (không cache dòng). Store cục bộ từ một `IDataset` đọc lại GeoJSON ở mỗi lần `controller.load` / `list` không ở chế độ quiet. Dữ liệu khởi tạo từ `FeatureCollection` tĩnh được cache cho đến khi gọi `store.invalidate()` (cũng được controller gọi khi tải lại / đổi trang / tải ban đầu).

Quy ước chọn của DM: wrapper ánh xạ `ids` → `PageQuery.filter.ids` (LocalStore tuân thủ điều này).

## Controller (headless)

```ts
import { createAttributeTableController } from '@hungpvq/map-dataset/attribute-table';

const controller = createAttributeTableController(list, {
  columns: [{ key: 'name', label: 'Name' }],
  // store: customStore,
});
await controller.load('initial');
controller.subscribe(() => {
  /* render lại từ controller.getState() */
});
await controller.resolveFeaturesForSelection(['1']); // intent: 'select' nếu cần
controller.dispose();
```

## Ghi đè các phần qua UniversalRegistry

Ưu tiên dùng Registry để hoán đổi component. Props dành cho dữ liệu / công tắc bật tắt (`columns`, `store`, `ui`).

| Khóa                                  | Kiểu Props                                 |
| ------------------------------------- | ------------------------------------------ |
| `attribute-table` / `root`            | `AttributeTableProps`                      |
| `attribute-table-view` / `view`       | `AttributeTableViewProps` — toàn bộ phần thân |
| `attribute-table-toolbar` / `toolbar` | `AttributeTableToolbarProps`               |
| `attribute-table-grid` / `grid`       | `AttributeTableGridProps`                  |
| `attribute-table-pager` / `pager`     | `AttributeTablePagerProps`                 |

```ts
import { ATTRIBUTE_TABLE_COMPONENT_KEY } from '@hungpvq/map-dataset/attribute-table';
import type { AttributeTableViewProps } from '@hungpvq/map-dataset/attribute-table';
import { UniversalRegistry } from '@hungpvq/vue-map-core';

function CustomTable(props: AttributeTableViewProps) {
  const { rows, columns, loading } = props.controller.getState();
  // props.controller.goNext() · props.controller.selectIds(…)
}

UniversalRegistry.registerComponentForMap(mapId, ATTRIBUTE_TABLE_COMPONENT_KEY.view, CustomTable);
```

Demo `/#/dataset-attribute-table`: ghi đè qua registry, `addComponent` (+ columns / ui / cell+header components), store tùy chỉnh qua `store.list`, `queueAttributeTableSelectRows`, `runMapControlAction`.

## Khả năng tiếp cận (Accessibility)

Phần khung panel (dialog role, Escape, giữ/khôi phục focus, nút đóng có tiêu đề) thuộc quyền quản lý của **popup shell**. AttributeTable chỉ quản lý hợp đồng **nội dung** dưới đây.

### Vai trò (Roles) và vùng động (Live regions)

| Bề mặt              | Hợp đồng                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Vùng chọn / tổng số | Live region `role="status"` lịch sự (mẫu locale `selectionStatus` với `{selected}` / `{total}`)                            |
| Thân bảng (Grid)    | `role="region"` + `aria-label` (`gridRegion`); trạng thái đang tải dùng `aria-busy`                                        |
| Đang tải / trống    | `role="status"` + `aria-live="polite"`                                                                                     |
| Bảng (Table)        | Thẻ `<table>` nguyên bản + `aria-label` (tên layer hoặc locale `table`)                                                    |
| Tiêu đề cột         | `scope="col"`; các tiêu đề có thể sắp xếp hiển thị `aria-sort`                                                             |
| Điều khiển sắp xếp  | `<button type="button">` bên trong `<th>` (bàn phím + trình đọc màn hình); Shift+click / Shift+Enter giữ sắp xếp nhiều cột |
| Các dòng            | `aria-selected`; checkbox cho dòng / chọn tất cả được đặt tên rõ ràng                                                      |
| Văn bản phân trang  | `role="status"` + `aria-live="polite"`                                                                                     |
| Tìm kiếm / lọc dòng | `aria-label` rõ ràng (không chỉ dùng placeholder)                                                                          |

**Không** sử dụng `role="grid"` trừ khi bạn chủ đích áp dụng ngữ nghĩa bàn phím của ARIA grid. Các slot header/cell tùy chỉnh trong registry vẫn nên kích hoạt được bằng bàn phím; luồng mặc định đã đạt chuẩn tiếp cận mà không cần ghi đè.

### Bàn phím (nội dung)

| Phím                | Khi focus nằm trong vùng bảng / dòng đang focus                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| ArrowUp / ArrowDown | Di chuyển focus luân phiên (roving focus) giữa các dòng **đang hiển thị** (virtualized)                                     |
| Home / End          | Dòng hiển thị đầu tiên / cuối cùng                                                                                          |
| Space / Enter       | Bật/tắt chọn dòng đang focus (bị bỏ qua khi mục tiêu là button, checkbox, link, hoặc input)                                 |
| Tab                 | Di chuyển qua khung dialog và các điều khiển có thể focus (nút sắp xếp, checkbox, phân trang); không thay thế Tab trap của shell |
| Escape              | Đóng panel thông qua shell có thể kéo thả khi focus nằm bên trong nó                                                        |

### Khóa ngôn ngữ (`map.attribute-table.*`)

Các khóa hướng tới A11y: `table`, `gridRegion`, `selectAll`, `selectRow`, `actionsColumn`, `rowFilter`, `sortedAsc`, `sortedDesc`, `notSorted`, `selectionStatus` (cùng các khóa hiện có như `search`, `loading`, `empty`, nhãn phân trang, …). Helper: `formatAttributeTableSelectionStatus(template, selected, total)`.
