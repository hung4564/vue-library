# Quản lý dữ liệu (Data Management)

Quản lý CRUD và trạng thái cho các bản ghi dataset sử dụng kiến trúc **Composite IDataset**, các **Store** có thể cắm rời (Local, HTTP, Remote-First, Optimistic), **Workflow** với hộp thoại modal nhập liệu, bộ đệm **Draft Mode**, **History Rollback** (Undo, Redo, Checkpoints), **Source Sync Adapters** (GeoJSON & Vector Tiles), **mitt Event Helper** chuẩn hóa, thay đổi hàng loạt (batch mutations) kèm undo nguyên tử, và **Chỉnh sửa bản đồ tương tác** với các draw adapter có thể cắm rời.

Import toàn bộ API từ `@hungpvq/map-dataset/data-management`.

---

## Tài liệu chuyên sâu theo phân hệ

Để xem API chi tiết, các tùy chọn cấu hình và ví dụ mã nguồn tập trung cho từng loại part riêng lẻ, hãy xem các tài liệu chuyên biệt sau:

| Phân hệ | Phạm vi & Vai trò | Tài liệu hướng dẫn |
| --- | --- | --- |
| **Workflow** | Thực thi pipeline từng bước có thể kết hợp, định tuyến kịch bản, validator và modal nhập liệu | [Hướng dẫn Workflow](./workflow.md) |
| **History Manager** | Ngăn xếp undo/redo theo thao tác, phát hiện trạng thái thay đổi (dirty state), rollback chưa commit và commit transaction | [Hướng dẫn History Manager](./history.md) |
| **Data Store** | Lưu trữ cục bộ trong bộ nhớ, RESTful HTTP, cập nhật UI optimistic và đồng bộ remote-first | [Hướng dẫn Data Store](./store.md) |
| **Draw Bridge** | Cầu nối không gian kết nối các công cụ vẽ `@hungpvq/map-draw` trực tiếp với pipeline CRUD | [Hướng dẫn Draw Bridge](./draw-bridge.md) |

---

## Kiến trúc & Các tầng xử lý

Kiến trúc quản lý dữ liệu được thiết kế như một hệ thống phân tầng tách biệt, xoay quanh mẫu **Composite IDataset**. Mỗi trách nhiệm (lưu trữ, kiểm tra hợp lệ workflow, bộ đệm draft, đồng bộ bản đồ, tương tác bản đồ, lịch sử) được đóng gói trong một node part độc lập.

```mermaid
flowchart TD
  subgraph Presentation ["Tầng Trình diễn & UI"]
    UI["DatasetDataManagementViewer (Vue / React)"]
    Menu["attachDataManagementMenuToLists (Menu Layer)"]
    Registry["UniversalRegistry & ComponentManagementControl"]
  end

  subgraph Composite ["Tầng DataManagement Composite"]
    DM["DataManagementComponent (type: 'data-management')"]
    Events["createWithEventHelper (mitt event emitter)"]
  end

  subgraph Workflow ["Tầng Workflow & Kiểm tra hợp lệ"]
    WF["DataWorkflow (type: 'data-workflow')"]
  end

  subgraph AdapterTier ["Tầng Lưu trữ StorageAdapter"]
    Adapter["StorageAdapterPart (type: 'storage-adapter')"]
    Local["LocalStorageAdapter (In-Memory / LocalStorage)"]
    HTTP["HttpStorageAdapter (RESTful API / Custom Endpoints)"]
    Adapter --> Local
    Adapter --> HTTP
  end

  subgraph HistoryTier ["Tầng Ngăn xếp Lịch sử"]
    HM["HistoryManager (type: 'history-manager')"]
  end

  subgraph MapSync ["Đồng bộ Bản đồ Trực tiếp"]
    SiblingSource["Sibling GeoJSON Source (cập nhật bản đồ trực tiếp)"]
  end

  UI --> DM
  DM --> Events
  Menu --> Registry
  Registry --> UI

  DM -->|findSiblingOrNearestLeaf| WF
  DM -->|findSiblingOrNearestLeaf| Adapter
  DM -->|findSiblingOrNearestLeaf| HM
  DM -->|findSiblingOrNearestLeaf| SiblingSource
  SiblingSource --> MapLibre["MapLibre GL Source (type: geojson)"]
```

### Trách nhiệm các tầng & Nguyên tắc chính

1. **Kiến trúc tách biệt (`DataManagementComponent` + `StorageAdapter`)**:
   - **`StorageAdapterPart` (`type: 'storage-adapter'`)**: Trình điều khiển lưu trữ thô chỉ chịu trách nhiệm cho các thao tác CRUD (`list`, `get`, `create`, `update`, `delete`, thao tác hàng loạt). Các backend có thể cắm rời: Local, HTTP.
   - **`DataManagementComponent` (`type: 'data-management'`)**: Node tổng hợp điều phối `storage-adapter`, `data-workflow`, `history-manager`, vùng đệm draft, cập nhật optimistic và phát ra các sự kiện chuẩn (`record:*`, `batch:*`, `draft:*`, `history:*`).

2. **Tự động phân giải cây Dataset (`findSiblingOrNearestLeaf`)**:
   Các part tham gia vào Cây Dataset như các node `IDataset` hạng nhất. Mọi phân giải giữa các component được thực hiện nghiêm ngặt bằng `findSiblingOrNearestLeaf` (tìm theo BFS các node con cục bộ trước, sau đó leo lên các node anh em của node cha khi cần). Không dùng truy vấn cây tùy tiện (`findAllComponentsByType` đã bị loại bỏ).

3. **Hệ thống sự kiện chuẩn hóa (`createWithEventHelper` / `mitt`)**:
   Thay thế các event emitter tùy chỉnh bằng wrapper `mitt` chuẩn hóa. Các component đăng ký lắng nghe qua `dm.on(event, handler)` và `dm.off(event, handler)`.
   - Thay đổi bản ghi: `record:created`, `record:updated`, `record:deleted`.
   - Thay đổi hàng loạt: `batch:created`, `batch:updated`, `batch:deleted`.
   - Vòng đời Draft: `draft:changed`, `draft:committed`, `draft:discarded`.
   - Trạng thái & Lịch sử: `history:changed`, `error`.

4. **Thao tác hàng loạt & Undo nguyên tử**:
   Các Store và `DataManagementComponent` hỗ trợ `batchCreate`, `batchUpdate` và `batchDelete`. `HistoryManager` ghi lại các thao tác hàng loạt như các mục lịch sử nguyên tử, đảm bảo khi gọi `undo()` sẽ hoàn tác toàn bộ lô chỉ trong một bước duy nhất.

---

## Vòng đời thao tác & Biểu đồ tuần tự

### 1. Luồng thay đổi trực tiếp (Create / Update / Delete)

Ở chế độ trực tiếp (mặc định), các hành động của người dùng hoặc UI đi qua bước kiểm tra hợp lệ, cập nhật store, ghi lại lịch sử và đẩy dữ liệu trực tiếp lên bản đồ:

```mermaid
sequenceDiagram
  autonumber
  actor User as Người dùng
  participant UI as DatasetDataManagementViewer
  participant DM as DataManagementComponent
  participant WF as DataWorkflow
  participant Store as DataStore (Local / HTTP)
  participant HM as HistoryManager
  participant Sibling as Sibling GeoJSON Source
  participant Map as MapLibre GL Source

  User->>UI: Gửi Form / Click Bản đồ ở chế độ Thêm
  UI->>DM: dm.create(record, map)
  DM->>WF: execute(action, record)
  WF->>WF: Chạy validators & modal onPrompt
  WF-->>DM: Payload bản ghi đã hợp lệ
  DM->>Store: store.create(record)
  Store-->>DM: Bản ghi đã tạo kèm ID
  DM->>HM: recordMutation({ action, record, prevRecord })
  DM->>Sibling: syncToSiblingSource(map)
  Sibling->>Map: source.updateData(map, featureCollection)
  DM-->>UI: Danh sách bản ghi cập nhật & bản đồ được làm mới
```

### 2. Vòng đời chế độ Draft (`withDraft(true)`)

Khi bật chế độ draft, các thay đổi được cô lập trong bộ đệm tạm (staging buffer) cho đến khi người dùng quyết định lưu hoặc hủy bỏ chúng:

```mermaid
sequenceDiagram
  autonumber
  actor User as Người dùng
  participant UI as Viewer (Bộ đệm Draft)
  participant DM as DataManagementComponent
  participant Draft as DraftStore
  participant Store as Persistent Store
  participant Sibling as Sibling GeoJSON Source
  participant Map as MapLibre GL Source

  User->>UI: Thêm / Sửa / Xóa các mục
  UI->>DM: dm.create(record)
  DM->>Draft: draft.create(record) (lưu tạm trong bộ nhớ)
  Draft-->>UI: draftCount tăng lên (vd: 2 đang chờ)
  Note over UI,Draft: Thay đổi CHƯA được ghi vào Persistent Store

  alt Commit Draft
    User->>UI: Click "Commit Draft"
    UI->>DM: dm.commit(map)
    DM->>Store: Đẩy toàn bộ các thao tác tạo/sửa/xóa đang tạm giữ
    Store-->>DM: Đã lưu trữ
    DM->>Draft: Xóa bộ đệm draft
    DM->>Sibling: syncToSiblingSource(map)
    Sibling->>Map: Cập nhật source bản đồ & bounds
  else Discard Draft
    User->>UI: Click "Discard"
    UI->>DM: dm.discard(map)
    DM->>Draft: Xóa bộ đệm draft
    DM->>Sibling: syncToSiblingSource(map)
    Sibling->>Map: Đặt lại bản đồ về trạng thái persistent store
  end
```

---

## Thao tác hàng loạt & Undo nguyên tử

```ts
// 1. Tạo hàng loạt (Batch Create)
const newPoints = [
  { name: 'Point A', geometry: { type: 'Point', coordinates: [105.81, 21.01] } },
  { name: 'Point B', geometry: { type: 'Point', coordinates: [105.82, 21.02] } },
];
await dm.batchCreate(newPoints, map);

// 2. Cập nhật hàng loạt (Batch Update)
await dm.batchUpdate([
  { id: '1', name: 'Updated A' },
  { id: '2', name: 'Updated B' },
], map);

// 3. Xóa hàng loạt (Batch Delete)
await dm.batchDelete(['1', '2'], map);

// 4. Undo nguyên tử (Atomic Undo)
// Hoàn tác đồng thời tất cả các mục trong lô chỉ trong một bước!
await dm.undo(map);
```

---

## 4 Mẫu Dataset cụ thể

Kiến trúc quản lý dữ liệu hỗ trợ 4 mẫu dataset chính minh họa các luồng chỉnh sửa GIS cốt lõi:

| Mẫu | Hàm Factory | Store Backend | Chế độ Draft | Màu phủ (Overlay) | Mô tả |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Display-Only** | `createDemoDisplayOnlyPlacesDataset` | Không (Tĩnh) | Không | `#0d9488` (Teal) | Các điểm GeoJSON chỉ đọc thuần túy. Không có chi phí DataManagement hay menu chỉnh sửa. |
| **2. Direct Edit** | `createDemoDirectEditPlacesDataset` | `LocalStore` | Không | `#2563eb` (Royal Blue) | Chỉnh sửa cục bộ tức thì với tự động lưu `localStorage` và đồng bộ bản đồ. |
| **3. Draft-Managed** | `createDemoDraftManagedPlacesDataset` | `LocalStore` | **Có** | `#d97706` (Amber) | Các thay đổi được giữ trong bộ đệm draft; yêu cầu commit hoặc discard tường minh. |
| **4. API-Managed** | `createDemoApiManagedPlacesDataset` | `HttpStore` | Không | `#7c3aed` (Violet) | Lưu trữ REST API bất đồng bộ đầy đủ với endpoint giả lập/thực tế và phân trang. |

> [!NOTE]
> **Mẫu 5 (Delta Overlay)** dùng cho việc che phủ feature-state của vector-tile tạm thời được gác lại để tập trung vào 4 mẫu chỉnh sửa chính.

### Mẫu 1: Dataset Chỉ hiển thị (Chỉ đọc)

Một dataset gọn nhẹ giúp trực quan hóa các feature GeoJSON với khả năng bật/tắt và lấy khung bao (bounding), nhưng lược bỏ các thành phần chỉnh sửa:

```ts
import {
  createDatasetPartBoundComponent,
  createDatasetPartListViewUiComponentBuilder,
  createMultiMapboxLayerComponent,
  createRootDataset,
  type IDataset,
} from '@hungpvq/map-dataset';
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';
import {
  createMenuItemToggleShow,
  createMenuItemToBoundActionForList,
} from '@hungpvq/map-dataset/menu';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';

export function createDisplayOnlyDataset(): IDataset {
  const root = createRootDataset('Display Only Places');

  const source = createDatasetPartGeojsonSourceComponent('disp-source', {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        id: '1',
        geometry: { type: 'Point', coordinates: [105.85, 21.03] },
        properties: { id: '1', name: 'Hanoi Opera House' },
      },
    ],
  });

  const list = createDatasetPartListViewUiComponentBuilder('Display Only Places').build();
  list.color = '#0d9488';
  list.addMenus([createMenuItemToggleShow(), createMenuItemToBoundActionForList()]);

  const layer = createMultiMapboxLayerComponent('disp-layer', [
    new LayerSimpleMapboxBuild().setStyleType('point').setColor(list.color).build(),
  ]);

  root.add(list);
  root.add(source);
  root.add(layer);
  return root;
}
```

### Mẫu 2: Dataset Chỉnh sửa trực tiếp (Local Store)

Chỉnh sửa trực tiếp với `LocalStore`, nơi mọi thao tác tạo, cập nhật hoặc xóa lập tức thay đổi store và cập nhật bản đồ:

```ts
import { createDatasetPartLocalStorageAdapter } from '@hungpvq/map-dataset/adapters';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';
import {
  createDatasetPartWorkflow,
  DataWorkflow,
} from '@hungpvq/map-dataset/workflow';

const workflow = new DataWorkflow({
  validators: [(rec) => (!rec.name?.trim() ? 'Name is required' : true)],
});

const adapter = createDatasetPartLocalStorageAdapter('places-store', {
  persistKey: 'places-local',
  initData: [{ id: '1', name: 'Hoan Kiem Lake', geometry: { type: 'Point', coordinates: [105.85, 21.02] } }],
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('Direct Edit Places');

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);
attachDataManagementMenuToLists(rootDataset);
```

### Mẫu 3: Dataset Quản lý theo Draft (`withDraft(true)`)

Kích hoạt bộ đệm tạm bằng `{ draft: true }` hoặc `.withDraft(true)`. Các thay đổi vẫn nằm trong draft cho đến khi được commit hoặc discard:

```ts
const adapter = createDatasetPartLocalStorageAdapter('places-store', {
  persistKey: 'places-draft-mode',
  initData: [{ id: '1', name: 'Temple of Literature', geometry: { type: 'Point', coordinates: [105.83, 21.02] } }],
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('Draft Managed Places', { draft: true });

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);

// Người dùng kiểm tra các mục đang lưu tạm
const draftItems = dm.getDraftItems();

// Người dùng commit các thay đổi đang chờ vào store và đồng bộ bản đồ
await dm.commit(map);

// Hoặc hủy bỏ các thay đổi đang chờ
await dm.discard(map);
```

### Mẫu 4: Dataset Quản lý qua API (`HttpStore`)

Tích hợp với RESTful backend API (hoặc `fetch` giả lập) hỗ trợ phân trang đầy đủ và các thay đổi từ xa:

```ts
const adapter = createDatasetPartHttpStorageAdapter('places-http-store', {
  baseUrl: '/api/v1/places',
  geometryField: 'geometry',
  query: { page: 'page', pageSize: 'limit' },
  // Trình xử lý fetch tùy chỉnh (vd: auth tokens, mock fetch)
  fetch: myCustomFetch,
});
const history = createDatasetPartHistoryManager('places-history', { maxHistory: 30 });
const workflowPart = createDatasetPartWorkflow('places-workflow', workflow);
const dm = createDatasetPartDataManagement('API Managed Places');

rootDataset.add(adapter);
rootDataset.add(history);
rootDataset.add(workflowPart);
rootDataset.add(dm);
```

---

## Gắn UI & Menu động (`attachDataManagementMenuToLists`)

### Mục đích

Trong các ứng dụng GIS phức tạp, người dùng tương tác với dataset thông qua danh sách layer (`LayerControl`). Thay vì gắn cứng các nút UI cho từng layer, `attachDataManagementMenuToLists` tự động duyệt cây dataset, phát hiện các layer có khả năng tương tác và nối thêm các thao tác sau vào menu ⋮ của mỗi layer:

1. **Data Management (`createMenuItemDataManagement`)**: Khởi chạy `DatasetDataManagementViewer` bên trong một modal nổi có thể kéo thả (`ComponentManagementControl`).
2. **Fill Bound (`createMenuItemToBoundActionForList`)**: Thu phóng và di chuyển bản đồ vừa khít với khung bao (bounding box) của layer.

```mermaid
flowchart LR
  subgraph DatasetTree ["Cấu trúc phân cấp Dataset"]
    Root["Root Dataset"] --> List1["2. Direct Edit Places (WithList)"]
    Root --> List2["3. Draft Managed Places (WithList)"]
    Root --> List3["5. Delta Overlay (Base) (WithList)"]
    Root --> Delta["Draft Changes (Delta) (WithList)"]
  end

  subgraph AttachmentProcess ["attachDataManagementMenuToLists"]
    Filter{"List có hợp lệ & không phải Draft Overlay?"}
    AttachDM["Thêm Menu 'Data Management'"]
    AttachBound["Thêm Menu 'Fill Bound'"]
  end

  List1 --> Filter
  List2 --> Filter
  List3 --> Filter
  Delta -. Bỏ qua .-> Filter

  Filter -- Có --> AttachDM
  Filter -- Có --> AttachBound
```

### Chi tiết cài đặt

Helper gắn menu sẽ kiểm tra các node con tuân thủ `WithList`. Để tránh đệ quy gây nhầm lẫn, nó bỏ qua các layer phủ delta thứ cấp (tên bắt đầu bằng `'Draft Changes'`):

```ts
import {
  createMenuItemDataManagement,
  attachDataManagementMenuToLists,
} from '@hungpvq/demo-map-datasets';

// Tự động gắn vào tất cả các list đủ điều kiện dưới một root dataset
attachDataManagementMenuToLists(rootDataset);
```

### Đăng ký Component

Để thao tác menu mở được viewer, hãy đăng ký viewer component với `UniversalRegistry`:

```ts
import { UniversalRegistry } from '@hungpvq/vue-map-core'; // hoặc @hungpvq/react-map-core
import { DEMO_DATASET_DATA_MANAGEMENT_KEY } from '@hungpvq/demo-map-datasets';
import DatasetDataManagementViewer from './components/DatasetDataManagementViewer.vue';

UniversalRegistry.registerComponent(
  DEMO_DATASET_DATA_MANAGEMENT_KEY,
  DatasetDataManagementViewer,
);
```

---

## Các Store có thể cắm rời

Bốn cài đặt store riêng biệt được cung cấp để phù hợp với các mô hình lưu trữ khác nhau:

### LocalStore
Lưu trữ trong bộ nhớ hoặc `localStorage`. Hỗ trợ tự động lọc theo khung bao không gian và tìm kiếm.

```ts
import { createDatasetPartLocalStorageAdapter } from '@hungpvq/map-dataset/adapters';

dm.add(createDatasetPartLocalStorageAdapter('local', {
  persistKey: 'places-cache',
  initData: [{ id: '1', name: 'Hanoi', geometry: { type: 'Point', coordinates: [105.85, 21.03] } }],
}));
```

### HttpStore
Store RESTful API hỗ trợ cấu trúc chuẩn `{ data, meta }` hoặc các endpoint phân trang tùy chỉnh thông qua `parseList` / `parseItem` / `serializeBody`.

```ts
import { createDatasetPartHttpStorageAdapter } from '@hungpvq/map-dataset/adapters';

dm.add(createDatasetPartHttpStorageAdapter('http', {
  baseUrl: '/api/v1/places',
  query: { page: 'page', pageSize: 'limit' },
}));
```

### Chế độ Optimistic
Áp dụng các thay đổi vào DataStore có trạng thái ngay lập tức để phản hồi UI tức thì. Lưu xuống storage adapter ở chế độ nền; nếu thao tác thất bại, tự động hoàn tác trạng thái về bản chụp trước đó thông qua `HistoryManager`.

```ts
import { createDatasetPartHttpStorageAdapter } from '@hungpvq/map-dataset/adapters';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';

const adapter = createDatasetPartHttpStorageAdapter('parcels-store', {
  baseUrl: '/api/v1/places',
});
const history = createDatasetPartHistoryManager('parcels-history', { maxHistory: 50 });
const dm = createDatasetPartDataManagement('parcels', { optimistic: true });

root.add(adapter);
root.add(history);
root.add(dm);
```

---

## Workflow, Chuỗi xử lý & Định tuyến kịch bản

Workflow chặn các thao tác dữ liệu (`create`, `update`, `delete`) trước khi chúng chạm tới các store lưu trữ. Chúng hỗ trợ các chuỗi pipeline tuần tự (`WorkflowChain`) và định tuyến kịch bản có điều kiện (`.when(...)`):

### Chuỗi Pipeline hướng kịch bản

Một workflow có thể định tuyến các chuỗi thực thi khác nhau tùy thuộc vào hành động (`create`, `update`, `delete`), nguồn kích hoạt (`draw`, `modal`, `batch`), hoặc các hàm điều kiện tùy chỉnh:

```ts
import {
  DataWorkflow,
  createWorkflowChain,
  createDatasetPartWorkflow,
} from '@hungpvq/map-dataset/workflow';

const workflow = new DataWorkflow<PlaceRecord>()
  // 1. Kịch bản: DELETE -> Hộp thoại xác nhận
  .when('delete', (chain) =>
    chain
      .confirm(async (ctx) => {
        // Trả về true để tiếp tục, false/null để hủy
        return await showDeleteConfirmationModal(ctx);
      })
      .tap((rec, ctx) => console.log('Deleted:', rec.id)),
  )

  // 2. Kịch bản: CREATE từ MAP DRAW -> Hỏi các trường còn thiếu, kiểm tra hợp lệ & làm giàu dữ liệu
  .when({ action: 'create', source: 'draw' }, (chain) =>
    chain
      .prompt(async (ctx) => {
        // Mở popup modal cho feature vừa vẽ; trả về null nếu hủy
        return await showPlaceDetailsModal(ctx);
      })
      .validate((rec) => (!rec.name || rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({
        ...rec,
        description: rec.description || `Drawn on map at ${new Date().toLocaleTimeString()}`,
      })),
  )

  // 3. Kịch bản: CREATE từ MODAL -> Đã điền các trường, chạy kiểm tra hợp lệ & làm giàu dữ liệu
  .when({ action: 'create', source: 'modal' }, (chain) =>
    chain
      .validate((rec) => (!rec.name || rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({ ...rec, createdAt: Date.now() })),
  )

  // 4. Kịch bản: UPDATE -> Kiểm tra hợp lệ & cập nhật dấu thời gian kiểm toán
  .when('update', (chain) =>
    chain
      .validate((rec) => (rec.name && rec.name.length < 3 ? 'Name must be at least 3 chars' : true))
      .enrich((rec) => ({ ...rec, updatedAt: Date.now() })),
  )

  // 5. Chuỗi dự phòng mặc định cho import hàng loạt hoặc các nguồn kích hoạt chưa xử lý
  .default((chain) =>
    chain.enrich((rec) => ({ ...rec, batchSource: 'import' })),
  );

dm.add(createDatasetPartWorkflow('main-workflow', workflow));
```

### Các phương thức của WorkflowChain

Một `WorkflowChain` thực thi các bước hàm theo tuần tự. Nếu bất kỳ bước nào trả về `null` hoặc `false`, thao tác sẽ bị hủy bỏ:
- `.pipe(step)`: Bước thô `(record, ctx) => Promise<Partial<T> | boolean | void | null>`.
- `.validate(validator)`: Ném ra `Error` nếu validator trả về `false`, `string`, hoặc `string[]`.
- `.prompt(prompter)`: Hỏi người dùng (hộp thoại modal). Trả về `null` hoặc `false` sẽ hủy bỏ pipeline.
- `.confirm(confirmer)`: Kiểm tra xác nhận boolean (vd: trước khi xóa). Trả về `false` hoặc `null` sẽ hủy bỏ.
- `.enrich(enricher)`: Biến đổi hoặc trộn thêm trường vào bản ghi (timestamps, giá trị mặc định, metadata kiểm toán).
- `.tap(fn)`: Tác vụ phụ không làm thay đổi dữ liệu (logging, telemetry).

### Các Workflow Helper dựng sẵn

- `createPassThroughWorkflowPart(name?)`: Cho đi qua mặc định (không hỏi hay kiểm tra hợp lệ).
- `createSimpleWorkflowPart(name, { validate, validators })`: Cấu hình sẵn các hàm kiểm tra hợp lệ mà không cần modal hỏi.
- `createPromptModalWorkflowPart(name, options)`: Cấu hình sẵn callback modal hỏi và các validator tùy chọn.

---

## Hoàn tác lịch sử (History Rollback) & Checkpoints

Theo dõi các thay đổi (`create`, `update`, `delete`) và cho phép undo, redo và quay lại các checkpoint:

```ts
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';

dm.add(createDatasetPartHistoryManager('history', { maxHistory: 100 }));

// Undo thao tác cuối cùng (hoàn tác store và đồng bộ bản đồ)
const undone = await dm.undo(map);

// Redo thao tác vừa undo cuối cùng
const redone = await dm.redo(map);

// Tạo một checkpoint có tên
const cp = dm.createCheckpoint('initial_import');

// Quay ngược lại tất cả thao tác kể từ checkpoint
const revertedEntries = await dm.rollbackToCheckpoint('initial_import', map);
```

---

## Tách biệt công cụ vẽ bản đồ ngoài & Giao diện người dùng

`@hungpvq/map-dataset` **không** tích hợp sẵn luồng vẽ mặc định, thanh công cụ chỉnh sửa hay bộ chặn click bản đồ. Tương tác bản đồ và UI được tách rời hoàn toàn ra bên ngoài:
- **Vẽ bản đồ & Chỉnh sửa không gian**: Được xử lý bởi các điều khiển vẽ bên ngoài như `@hungpvq/map-draw` (vd: `DrawControl`, `useMapDraw`).
- **Cầu nối tích hợp dữ liệu**: Các hệ thống vẽ tách rời giao tiếp với `DataManagementComponent` thông qua giao diện chuẩn `DataManagementDrawBridge`.
- **Quản lý UI**: Các hộp thoại và popup (vd: `DatasetDataManagementViewer`) cung cấp modal biểu mẫu, lịch sử undo/redo, commit draft và điều khiển hàng loạt mà không bị gắn chặt vào các chế độ trình sửa bản đồ nội bộ.

### Giao diện DataManagementDrawBridge

Để cho phép các công cụ vẽ bản đồ bên ngoài (như `@hungpvq/map-draw`) tương tác mượt mà với bất kỳ `DataManagementComponent` nào mà không bị ràng buộc chặt, `@hungpvq/map-dataset/data-management` định nghĩa hợp đồng `DataManagementDrawBridge` (được cài đặt trong `@hungpvq/demo-map-datasets` qua `createDataManagementDrawBridge`):

```ts
import type { DataManagementDrawBridge } from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';

const drawBridge: DataManagementDrawBridge = createDataManagementDrawBridge(dm, {
  tolerancePx: 12,
});

// 1. Chọn một feature theo tọa độ click (kiểm tra va chạm 2 pha)
const hit = await drawBridge.selectFeature([105.85, 21.03]);
if (hit) {
  console.log('Selected record:', hit.record.id, hit.feature);
}

// 2. Thêm hình học vừa vẽ vào quản lý dữ liệu
await drawBridge.addFeature({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [105.85, 21.03] },
  properties: { name: 'New Drawn Place', category: 'Park' },
});

// 3. Cập nhật feature hiện có
await drawBridge.updateFeature({
  type: 'Feature',
  id: 'hn-1',
  geometry: { type: 'Point', coordinates: [105.86, 21.04] },
  properties: { id: 'hn-1', name: 'Updated Place' },
});

// 4. Xóa feature
await drawBridge.deleteFeature('hn-1');
```

#### Các khả năng chính của DrawBridge:
1. **Kiểm tra va chạm 2 pha (2-Phase Hit Testing)**:
   - *Pha 1 (Trực quan)*: Truy vấn các layer MapLibre đã render tại tọa độ điểm (`map.queryRenderedFeatures`).
   - *Pha 2 (Dự phòng không gian)*: Thực hiện khớp khoảng cách gần điểm và kiểm tra điểm nằm trong đa giác (ray-casting point-in-polygon) khi các layer trực quan không thể truy vấn được.
2. **Nhận biết bộ đệm Draft**: Nếu dataset có `withDraft(true)`, các thay đổi được đưa thẳng vào bộ đệm draft thay vì commit ngay lập tức.
3. **Đồng bộ BBox động**: Tự động giữ cho `BoundPart` cùng cấp luôn được cập nhật qua `resolveDatasetBbox`.

---

## Trình diễn UI & Quốc tế hóa (i18n)

### Chuẩn BaseButton
Bên trong các popup, sidebar, modal và trình xem quản lý của ứng dụng (như `DatasetDataManagementViewer`), các phần tử nút bấm thông thường phải sử dụng **`BaseButton`** từ `@hungpvq/vue-ui-core` / `@hungpvq/react-ui-core`.
> [!IMPORTANT]
> `MapControlButton` được dành riêng nghiêm ngặt cho các nút điều khiển khung bản đồ đặt bên trong slot `#control` của `ModuleContainer`. Mọi form, popup và thao tác thanh công cụ bên trong các hộp thoại có thể kéo thả đều phải dùng `BaseButton` (`filled`, `outlined`, `text`, hoặc `plain`).

### Bản địa hóa trong các UI Component

Đối với các UI component (như `DatasetDataManagementViewer` trong ứng dụng demo), các gói ngôn ngữ tiếng Anh và tiếng Việt được đăng ký qua `@hungpvq/demo-map-datasets`:

```ts
import { registerDemoDataManagementLocales } from '@hungpvq/demo-map-datasets';
import { useLang } from '@hungpvq/vue-map-core'; // hoặc @hungpvq/react-map-core

const { registerLocale } = useLang(mapId);
registerDemoDataManagementLocales(mapId, registerLocale);
```

Các khóa có sẵn dưới namespace `map.data-management` trong gói demo:
- `title`: Tiêu đề cửa sổ / popup.
- `section-actions`, `section-history`, `section-draft`, `section-items`: Nhãn tiêu đề các phần (hỗ trợ nội suy `{count}`).
- `action-create`, `action-add`, `action-import`, `action-clear-all`, `action-fill-bound`, `action-zoom`: Văn bản nút thao tác.
- `action-undo`, `action-redo`, `action-save-checkpoint`, `action-rollback`: Các nút điều khiển lịch sử.
- `action-commit`, `action-discard`: Các điều khiển bộ đệm draft.
- `field-name`, `field-name-placeholder`, `field-category`, `field-description`: Nhãn và placeholder cho biểu mẫu modal.

---

## Hướng dẫn tích hợp React

Vì `@hungpvq/map-dataset/data-management` được viết bằng TypeScript thuần không phụ thuộc DOM/framework, nó hoạt động giống hệt trong các ứng dụng **React**:

```tsx
import { useCallback, useRef, useState } from 'react';
import type { MapSimple } from '@hungpvq/map-core';
import {
  createDataManagementBuilder,
  type DataManagementComponent,
} from '@hungpvq/map-dataset/data-management';
import { DataWorkflow } from '@hungpvq/map-dataset/workflow';

export function MyReactMapComponent() {
  const dmRef = useRef<DataManagementComponent | null>(null);
  const promptResolveRef = useRef<((val: any) => void) | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: '' });
  const [canUndo, setCanUndo] = useState(false);

  // Workflow onPrompt mở hộp thoại React
  const openPrompt = useCallback((ctx: any) => {
    return new Promise((resolve) => {
      promptResolveRef.current = resolve;
      setForm({ name: ctx.record.name ?? '', category: ctx.record.category ?? '' });
      setModalOpen(true);
    });
  }, []);

  const handleModalSubmit = () => {
    setModalOpen(false);
    promptResolveRef.current?.(form); // trả về payload cho workflow pipeline
  };

  const handleModalCancel = () => {
    setModalOpen(false);
    promptResolveRef.current?.(false); // hủy tạo/cập nhật
  };

  const onMapLoaded = useCallback(async (map: MapSimple) => {
    const workflow = new DataWorkflow({
      onPrompt: openPrompt,
      validators: [(rec) => (!rec.name ? 'Name is required' : true)],
    });

    const adapter = createDatasetPartLocalStorageAdapter('react-places-store', {
      persistKey: 'react-places',
      initData: [],
    });
    const history = createDatasetPartHistoryManager('react-places-history', { maxHistory: 50 });
    const workflowPart = createDatasetPartWorkflow('react-places-workflow', workflow);
    const dm = createDatasetPartDataManagement('React Places', { draft: true });

    root.add(adapter);
    root.add(history);
    root.add(workflowPart);
    root.add(dm);

    dmRef.current = dm;
  }, [openPrompt]);

  const onAddPoint = async () => {
    if (!dmRef.current) return;
    await dmRef.current.create({
      name: 'New Point',
      geometry: { type: 'Point', coordinates: [105.85, 21.03] },
    });
    setCanUndo(dmRef.current.getHistoryManager()?.canUndo() ?? false);
  };

  return (
    <div>
      <button onClick={onAddPoint}>+ Add Point</button>
      <button onClick={() => dmRef.current?.commit()}>Commit Draft</button>
      <button onClick={() => dmRef.current?.discard()}>Discard</button>
    </div>
  );
}
```
