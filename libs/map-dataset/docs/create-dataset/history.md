# Trình quản lý Lịch sử (History Manager)

Ngăn xếp undo/redo theo thao tác, theo dõi trạng thái thay đổi (dirty state tracking) và quản lý transaction thông qua **`@hungpvq/map-dataset`**.

Các dataset part giữ cấu hình trình quản lý lịch sử và các ngăn xếp thay đổi. Gắn một history part vào dataset cho phép chỉnh sửa dạng giao dịch (transactional) cho các luồng GIS và thuộc tính: người dùng có thể hoàn tác các chỉnh sửa nhầm, áp dụng lại thay đổi, kiểm tra các thay đổi chưa commit, rollback về trạng thái gốc, hoặc commit vĩnh viễn các thay đổi.

**Import:**
```ts
import {
  createDatasetPartHistoryManager,
  HistoryManager,
  isHistoryManagerPart,
  type HistoryManagerPart,
  type HistoryEntry,
  type HistoryActionType,
  type HistoryCheckpoint,
  type HistoryManagerOptions,
} from '@hungpvq/map-dataset/history';
```

---

## Gắn một Part

Để gắn một history manager part vào cây dataset:

```ts
import { createRootDataset } from '@hungpvq/map-dataset';
import {
  createDatasetPartHistoryManager,
  HistoryManager,
} from '@hungpvq/map-dataset/history';

// 1. Tạo cây dataset
const dataset = createRootDataset('Parcels Dataset');

// 2. Gắn history part kèm tùy chọn
dataset.add(
  createDatasetPartHistoryManager('parcels-history', {
    maxHistory: 50, // Giữ tối đa 50 bước
  }),
);
```

### Factory Helper

| Factory                                          | Vai trò                                                                            |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `createDatasetPartHistoryManager(name, options?)`| Tạo một thành phần leaf `IDataset` (`type: 'history-manager'`).                    |
| `isHistoryManagerPart(dataset)`                  | Type guard kiểm tra xem một node dataset chưa biết có phải là history part đang hoạt động không. |

---

## Kiến trúc & Vòng đời

`HistoryManager` (`type: 'history-manager'`) ghi lại các mục thay đổi nguyên tử cho các thao tác tạo, cập nhật, xóa và thao tác hàng loạt.

Trong kiến trúc **Composite Dataset**, các thao tác lịch sử (`undo`, `redo`, `rollbackToCheckpoint`, `createCheckpoint`) được quản lý trong **`DataManagementComponent`**, nơi tìm kiếm `history-manager` thông qua `findSiblingOrNearestLeaf`. Facade **`DataManagementComponent`** cung cấp các phương thức helper tương ứng (`dm.undo()`, `dm.redo()`, `dm.commit()`, `dm.discard()`) và phát ra sự kiện `history:changed` bất cứ khi nào ngăn xếp được cập nhật.

```mermaid
flowchart TD
    Mutation["Thay đổi Dữ liệu (Create / Update / Delete / Batch)"] --> Record["Ghi thao tác vào HistoryEntry<br/>{ id, action, before, after, timestamp }"]
    Record --> UndoStack["Đẩy vào Ngăn xếp Undo"]
    UndoStack --> ClearRedo["Xóa Ngăn xếp Redo"]
    UndoStack --> Dirty["Đánh dấu Trạng thái Dirty (hasUnsavedChanges = true)"]

    subgraph UserControls ["Thao tác Lịch sử qua DataManagement"]
        UndoBtn["Thao tác Undo (store.undo / dm.undo)"] --> PopUndo["Lấy ra từ Ngăn xếp Undo"]
        PopUndo --> ApplyBefore["Hoàn tác về trạng thái 'before' qua StorageAdapter"]
        ApplyBefore --> PushRedo["Đẩy vào Ngăn xếp Redo"]

        RedoBtn["Thao tác Redo (store.redo / dm.redo)"] --> PopRedo["Lấy ra từ Ngăn xếp Redo"]
        PopRedo --> ApplyAfter["Áp dụng lại trạng thái 'after' qua StorageAdapter"]
        ApplyAfter --> PushUndoAgain["Đẩy ngược lại vào Ngăn xếp Undo"]

        RollbackBtn["Rollback (store.rollbackToCheckpoint)"] --> RevertAll["Hoàn tác mọi mục cho đến checkpoint"]
        RevertAll --> ResetClean["Đặt lại Cờ Dirty"]

        CommitBtn["Commit (store.commit / dm.commit)"] --> ClearStack["Xóa các ngăn xếp Undo/Redo"]
        ClearStack --> SetClean["Đánh dấu Sạch (Đã đẩy xuống Persistence Adapter)"]
    end
```

---

## Cấu trúc HistoryEntry

Mỗi thay đổi được ghi trong lịch sử đều lưu giữ ảnh chụp đầy đủ của trạng thái trước và sau hành động:

```ts
export type HistoryActionType =
  | 'create'
  | 'update'
  | 'delete'
  | 'batchCreate'
  | 'batchUpdate'
  | 'batchDelete';

export interface HistoryEntry<T extends DataRecord = DataRecord> {
  id: string;
  action: HistoryActionType;
  timestamp: number;
  description?: string;
  /** Trạng thái trước hành động (null đối với tạo mới) */
  before: Partial<T> | null;
  /** Trạng thái sau hành động (null đối với xóa) */
  after: Partial<T> | null;
  /** Khác biệt từng bản ghi cho thao tác hàng loạt */
  batchItems?: HistoryBatchItem<T>[];
}
```

---

## API HistoryManager

Truy cập trực tiếp instance `HistoryManager` thông qua `part.historyManager`:

```ts
const history = historyPart.historyManager;
```

### Các phương thức

| Phương thức                                | Kiểu trả về              | Mô tả                                                                             |
| ------------------------------------------ | ------------------------ | --------------------------------------------------------------------------------- |
| `canUndo()`                                | `boolean`                | Trả về `true` nếu có thao tác khả dụng để undo.                                   |
| `canRedo()`                                | `boolean`                | Trả về `true` nếu có thao tác khả dụng để redo.                                   |
| `isDirty()`                                | `boolean`                | Trả về `true` nếu có các thay đổi chưa commit kể từ khi khởi tạo/commit.          |
| `undo(applyFn?: (entry) => void)`          | `HistoryEntry<T> \| null`| Lấy thao tác mới nhất ra, đẩy sang redo và hoàn tác trạng thái.                   |
| `redo(applyFn?: (entry) => void)`          | `HistoryEntry<T> \| null`| Lấy thao tác redo mới nhất ra và áp dụng lại các thay đổi.                        |
| `record(entry: HistoryEntry<T>)`           | `void`                   | Ghi một thay đổi mới vào ngăn xếp undo và xóa ngăn xếp redo.                      |
| `rollback(applyFn?: (entry) => void)`      | `void`                   | Undo toàn bộ các thao tác chưa commit quay về checkpoint sạch gần nhất.           |
| `commit()`                                 | `void`                   | Commit trạng thái hiện tại: đặt dirty thành `false` và đặt lại checkpoint lịch sử. |
| `createCheckpoint(name: string)`           | `HistoryCheckpoint`      | Tạo một mốc có tên để người dùng có thể chủ động rollback về sau.                 |
| `getEntries()`                             | `HistoryEntry<T>[]`      | Trả về một bản sao của tất cả các mục undo hiện tại.                              |
| `clear()`                                  | `void`                   | Xóa hoàn toàn cả hai ngăn xếp undo và redo.                                       |

---

## Tích hợp với DataManagementComponent

Khi bạn gắn `createDatasetPartHistoryManager` cùng với `createDatasetPartDataManagement` trong cùng một cây dataset, `DataManagementComponent` sẽ tự động liên kết với history manager:

```ts
import { createRootDataset } from '@hungpvq/map-dataset';
import { createDatasetPartLocalStorageAdapter } from '@hungpvq/map-dataset/adapters';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';

const dataset = createRootDataset('Parcels');

// Store leaf
dataset.add(createDatasetPartLocalStorageAdapter('parcels-store', { initData: [] }));

// History leaf
dataset.add(createDatasetPartHistoryManager('parcels-history', { maxHistory: 30 }));

// DataManagement leaf
const dataManagement = createDatasetPartDataManagement('parcels-dm');
dataset.add(dataManagement);

// Giờ đây mọi thao tác CRUD đều tự động ghi vào lịch sử:
await dataManagement.create({ name: 'Parcel A', area: 120 });
console.log(dataManagement.canUndo()); // true

// Kích hoạt Undo
await dataManagement.undo();
console.log(dataManagement.canUndo()); // false
console.log(dataManagement.canRedo()); // true
```

---

## Ví dụ cài đặt Thanh công cụ UI

### Vue 3 Composition API

```vue
<!-- HistoryToolbar.vue -->
<script setup lang="ts">
import { computed } from 'vue';
import { BaseButton } from '@hungpvq/vue-ui-core';
import type { DataManagementComponent } from '@hungpvq/map-dataset';

const props = defineProps<{
  dm: DataManagementComponent;
}>();

const canUndo = computed(() => props.dm.canUndo());
const canRedo = computed(() => props.dm.canRedo());
const isDirty = computed(() => props.dm.isDirty());

const handleUndo = async () => {
  await props.dm.undo();
};

const handleRedo = async () => {
  await props.dm.redo();
};

const handleRollback = async () => {
  if (window.confirm('Hủy bỏ toàn bộ các thay đổi chưa lưu?')) {
    await props.dm.rollback();
  }
};
</script>

<template>
  <div class="history-toolbar">
    <BaseButton :disabled="!canUndo" @click="handleUndo">
      ↶ Hoàn tác (Undo)
    </BaseButton>
    <BaseButton :disabled="!canRedo" @click="handleRedo">
      ↷ Làm lại (Redo)
    </BaseButton>
    <BaseButton v-if="isDirty" variant="danger" @click="handleRollback">
      ✕ Hủy thay đổi (Rollback)
    </BaseButton>
  </div>
</template>

<style scoped>
.history-toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
```

> [!TIP]
> `DataManagementComponent` phát ra các sự kiện cập nhật chuẩn bất cứ khi nào có undo hoặc redo xảy ra, giúp các GeoJSON map source và bảng thuộc tính cùng cấp luôn được đồng bộ tự động.
