# Storage Adapters

Lớp trừu tượng lưu trữ và các component dataset cho bản ghi thông qua **`@hungpvq/map-dataset`**.

Hệ thống lưu trữ dùng kiến trúc tách lớp:
1. **`DataManagementComponent` (`type: 'data-management'`)**: Component điều phối có trạng thái, giữ bộ đệm nháp trong bộ nhớ (`isDraft`, `commit`, `discard`, `getDraftItems`), chế độ lạc quan (`isOptimistic`), và phối hợp lịch sử undo/redo cùng checkpoint với `HistoryManager`.
2. **`StorageAdapter` (`type: 'storage-adapter'`)**: Driver lưu trữ thuần túy chịu trách nhiệm cho các thao tác CRUD với backend đích (In-Memory / LocalStorage, REST HTTP).

**Import:**
```ts
import {
  // Storage Adapters & Parts
  createDatasetPartStorageAdapter,
  createDatasetPartLocalStorageAdapter,
  createDatasetPartHttpStorageAdapter,
  createLocalStorageAdapter,
  createHttpStorageAdapter,
  isStorageAdapterPart,
  type StorageAdapter,
  type StorageAdapterPart,
  type LocalStoreOptions,
  type HttpStoreOptions,
} from '@hungpvq/map-dataset/adapters';
```

---

## Kiến trúc

```mermaid
flowchart TD
  subgraph DataManagement ["DataManagement Component"]
    DMC["DataManagementComponent (type: 'data-management')"]
    DraftBuffer["Bộ đệm nháp (các mục chưa commit)"]
    OptimisticMode["Optimistic UI Mode (trả về ngay + tự rollback nếu adapter lỗi)"]
    HistoryCoord["Điều phối Lịch sử & Checkpoints"]
    DMC --> DraftBuffer
    DMC --> OptimisticMode
    DMC --> HistoryCoord
  end

  subgraph AdapterTier ["Persistence StorageAdapter"]
    SAP["StorageAdapterPart (type: 'storage-adapter')"]
    Local["LocalStorageAdapter (In-Memory / LocalStorage)"]
    HTTP["HttpStorageAdapter (REST endpoints)"]
    SAP --> Local
    SAP --> HTTP
  end

  DMC -->|"findSiblingOrNearestLeaf"| SAP
```

---

## Các Storage Adapter

### 1. Local Storage Adapter (`createLocalStorageAdapter`)

Cung cấp cache trong bộ nhớ và tùy chọn lưu bền vững vào `localStorage`.

```ts
import { createLocalStorageAdapter } from '@hungpvq/map-dataset';

const adapter = createLocalStorageAdapter({
  persistKey: 'my-parcels-key', // Lưu vào window.localStorage
  format: 'list',                // 'auto' | 'list' | 'feature-collection'
  idField: 'id',
  initData: [
    { id: '1', name: 'Parcel A', geometry: { type: 'Point', coordinates: [105.85, 21.03] } },
  ],
});
```

### 2. HTTP Storage Adapter (`createHttpStorageAdapter`)

Giao tiếp với các REST API.

```ts
import { createHttpStorageAdapter } from '@hungpvq/map-dataset';

const adapter = createHttpStorageAdapter({
  baseUrl: 'https://api.example.com/parcels',
  idField: 'id',
  geometryField: 'geom',
  query: {
    page: 'page',
    pageSize: 'limit',
    search: 'q',
  },
});
```

### 3. Component `StorageAdapterPart`

Bọc bất kỳ `StorageAdapter` nào thành một node lá của dataset (`type: 'storage-adapter'`).

```ts
import {
  createDatasetPartLocalStorageAdapter,
  createDatasetPartHttpStorageAdapter,
  createDatasetPartStorageAdapter,
} from '@hungpvq/map-dataset/adapters';

// Local adapter part
const localPart = createDatasetPartLocalStorageAdapter('local-adapter', {
  persistKey: 'my-key',
});

// HTTP adapter part
const httpPart = createDatasetPartHttpStorageAdapter('http-adapter', {
  baseUrl: '/api/parcels',
});

// Custom adapter part
const customPart = createDatasetPartStorageAdapter('custom-adapter', myCustomAdapter);
```
