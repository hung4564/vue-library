# History Manager

Operational undo/redo stack, dirty state tracking, and transaction management via **`@hungpvq/map-dataset`**.

Dataset parts hold history manager configurations and mutation stacks. Attaching a history part to a dataset enables transactional editing for GIS and attribute workflows: users can revert accidental edits, re-apply changes, inspect uncommitted mutations, rollback to original states, or commit changes permanently.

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

## Attach a Part

To attach a history manager part to a dataset tree:

```ts
import { createRootDataset } from '@hungpvq/map-dataset';
import {
  createDatasetPartHistoryManager,
  HistoryManager,
} from '@hungpvq/map-dataset/history';

// 1. Create dataset tree
const dataset = createRootDataset('Parcels Dataset');

// 2. Attach history part with options
dataset.add(
  createDatasetPartHistoryManager('parcels-history', {
    maxHistory: 50, // Keep at most 50 steps
  }),
);
```

### Factory Helper

| Factory                                        | Role                                                                        |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| `createDatasetPartHistoryManager(name, options?)` | Creates an `IDataset` leaf component (`type: 'history-manager'`).            |
| `isHistoryManagerPart(dataset)`                | Type guard checking if an unknown dataset node is an active history part.    |

---

## Architecture & Lifecycle

The `HistoryManager` (`type: 'history-manager'`) records atomic mutation entries for creations, updates, deletions, and batch operations.

In the **Composite Dataset** architecture, history operations (`undo`, `redo`, `rollbackToCheckpoint`, `createCheckpoint`) are managed in **`DataManagementComponent`**, which discovers `history-manager` via `findSiblingOrNearestLeaf`. The facade **`DataManagementComponent`** exposes matching helper methods (`dm.undo()`, `dm.redo()`, `dm.commit()`, `dm.discard()`) and emits `history:changed` events whenever the stack updates.

```mermaid
flowchart TD
    Mutation["Data Mutation (Create / Update / Delete / Batch)"] --> Record["Record Operation to HistoryEntry<br/>{ id, action, before, after, timestamp }"]
    Record --> UndoStack["Push to Undo Stack"]
    UndoStack --> ClearRedo["Clear Redo Stack"]
    UndoStack --> Dirty["Mark State as Dirty (hasUnsavedChanges = true)"]

    subgraph UserControls ["History Operations via DataManagement"]
        UndoBtn["Undo Action (store.undo / dm.undo)"] --> PopUndo["Pop from Undo Stack"]
        PopUndo --> ApplyBefore["Revert to 'before' State via StorageAdapter"]
        ApplyBefore --> PushRedo["Push to Redo Stack"]

        RedoBtn["Redo Action (store.redo / dm.redo)"] --> PopRedo["Pop from Redo Stack"]
        PopRedo --> ApplyAfter["Re-apply 'after' State via StorageAdapter"]
        ApplyAfter --> PushUndoAgain["Push back to Undo Stack"]

        RollbackBtn["Rollback (store.rollbackToCheckpoint)"] --> RevertAll["Revert all entries up to checkpoint"]
        RevertAll --> ResetClean["Reset Dirty Flag"]

        CommitBtn["Commit (store.commit / dm.commit)"] --> ClearStack["Clear Undo/Redo Stacks"]
        ClearStack --> SetClean["Mark Clean (Flushed to Persistence Adapter)"]
    end
```

---

## HistoryEntry Structure

Each mutation recorded in history preserves full snapshots of states before and after the action:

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
  /** State before action (null for new creations) */
  before: Partial<T> | null;
  /** State after action (null for deletions) */
  after: Partial<T> | null;
  /** Individual record diffs for batch operations */
  batchItems?: HistoryBatchItem<T>[];
}
```

---

## HistoryManager API

Access the `HistoryManager` instance directly via `part.historyManager`:

```ts
const history = historyPart.historyManager;
```

### Methods

| Method                                      | Return Type             | Description                                                                     |
| ------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `canUndo()`                                 | `boolean`               | Returns `true` if there are operations available to undo.                       |
| `canRedo()`                                 | `boolean`               | Returns `true` if there are operations available to redo.                       |
| `isDirty()`                                 | `boolean`               | Returns `true` if there are uncommitted changes since initialization/commit.   |
| `undo(applyFn?: (entry) => void)`           | `HistoryEntry<T> \| null`| Pops the latest operation, pushes to redo, and reverts the state.              |
| `redo(applyFn?: (entry) => void)`           | `HistoryEntry<T> \| null`| Pops the latest redo operation and re-applies changes.                          |
| `record(entry: HistoryEntry<T>)`            | `void`                  | Records a new mutation into the undo stack and clears redo stack.               |
| `rollback(applyFn?: (entry) => void)`       | `void`                  | Undoes all uncommitted operations back to the last clean checkpoint.            |
| `commit()`                                  | `void`                  | Commits current state: marks dirty as `false` and resets history checkpoint.    |
| `createCheckpoint(name: string)`            | `HistoryCheckpoint`     | Creates a named milestone to which users can selectively rollback later.        |
| `getEntries()`                              | `HistoryEntry<T>[]`     | Returns a copy of all current undo entries.                                     |
| `clear()`                                   | `void`                  | Clears both undo and redo stacks completely.                                    |

---

## Integration with DataManagementComponent

When you attach `createDatasetPartHistoryManager` alongside a `createDatasetPartDataManagement` in the same dataset tree, `DataManagementComponent` auto-binds to the history manager:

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

// Now all CRUD operations automatically record to history:
await dataManagement.create({ name: 'Parcel A', area: 120 });
console.log(dataManagement.canUndo()); // true

// Trigger Undo
await dataManagement.undo();
console.log(dataManagement.canUndo()); // false
console.log(dataManagement.canRedo()); // true
```

---

## UI Toolbar Implementation Example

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
> The `DataManagementComponent` emits standard update events whenever an undo or redo occurs, keeping sibling GeoJSON map sources and attribute tables automatically synchronized.
