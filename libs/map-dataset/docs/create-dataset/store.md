# Storage Adapters

Persistence driver abstractions and dataset components for records via **`@hungpvq/map-dataset`**.

The storage subsystem uses a decoupled architecture:
1. **`DataManagementComponent` (`type: 'data-management'`)**: Stateful coordinator component holding in-memory draft staging (`isDraft`, `commit`, `discard`, `getDraftItems`), optimistic mode (`isOptimistic`), and coordinating undo/redo history and checkpoints with `HistoryManager`.
2. **`StorageAdapter` (`type: 'storage-adapter'`)**: Raw persistence driver responsible purely for CRUD operations against a target backend (In-Memory / LocalStorage, REST HTTP).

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

## Architecture

```mermaid
flowchart TD
  subgraph DataManagement ["DataManagement Component"]
    DMC["DataManagementComponent (type: 'data-management')"]
    DraftBuffer["Draft Buffer Staging (uncommitted items)"]
    OptimisticMode["Optimistic UI Mode (instant return + auto-rollback on adapter failure)"]
    HistoryCoord["History & Checkpoints Coordination"]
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

## Storage Adapters

### 1. Local Storage Adapter (`createLocalStorageAdapter`)

Provides in-memory caching and optional `localStorage` persistence.

```ts
import { createLocalStorageAdapter } from '@hungpvq/map-dataset';

const adapter = createLocalStorageAdapter({
  persistKey: 'my-parcels-key', // Persists to window.localStorage
  format: 'list',                // 'auto' | 'list' | 'feature-collection'
  idField: 'id',
  initData: [
    { id: '1', name: 'Parcel A', geometry: { type: 'Point', coordinates: [105.85, 21.03] } },
  ],
});
```

### 2. HTTP Storage Adapter (`createHttpStorageAdapter`)

Communicates with REST APIs.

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

### 3. StorageAdapterPart Component

Wraps any `StorageAdapter` as a dataset leaf node (`type: 'storage-adapter'`).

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
