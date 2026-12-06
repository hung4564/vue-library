import { getMap, type MapSimple } from '@hungpvq/map-core';
import { getUUIDv4 } from '@hungpvq/shared';

import { createWithEventHelper } from '../extra/event/model';
import { createNamedComponent } from '../model/base';
import {
  addDatasetWithChildren,
  createDatasetComponent,
} from '../model/dataset.base.function';
import { findSiblingOrNearestLeaf } from '../model/visitors/helpers';
import { isDatasetSourceMap } from '../utils/check';
import { toFeatureCollection } from '../utils/feature-collection';
import { isStorageAdapterPart, StagingStorageAdapter } from '../adapters';
import {
  isHistoryManagerPart,
  type HistoryCheckpoint,
  type HistoryEntry,
  type HistoryManagerPart,
} from '../history';
import {
  DataWorkflow,
  defaultWorkflow,
  isWorkflowPart,
  type DataWorkflowPart,
} from '../workflow';
import type {
  DataManagementComponent,
  DataManagementEvents,
  DataManagementOptions,
  DataManagementPart,
  DataOperationOptions,
  DataRecord,
  DraftRecord,
  ID,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapterPart,
} from './types';

function resolveId(input: ID | RecordId | Partial<DataRecord>): ID {
  if (typeof input === 'string' || typeof input === 'number') return input;
  if (input && typeof input === 'object' && input.id != null) {
    return input.id as ID;
  }
  throw new Error('delete requires an id');
}

/**
 * Creates a DataManagement composite component (IDataset & WithChildren).
 * Child leaf datasets (storage-adapter, workflow, history-manager) are
 * resolved using findSiblingOrNearestLeaf.
 */
export function createDatasetPartDataManagement<
  T extends DataRecord = DataRecord,
>(
  name: string,
  options: DataManagementOptions = {},
): DataManagementComponent<T> {
  const base = createDatasetComponent(name);
  const composite = addDatasetWithChildren(base);
  const eventHelper = createWithEventHelper<DataManagementEvents<T>>();

  let isDraftEnabled = options.draft ?? false;
  let isOptimistic = options.optimistic ?? false;

  const staging = new StagingStorageAdapter<T>();

  function resolveAdapter(
    nameOrId?: string,
  ): StorageAdapterPart<T> | undefined {
    return findSiblingOrNearestLeaf<StorageAdapterPart<T>>(
      composite,
      (p) =>
        p.type === 'storage-adapter' &&
        (!nameOrId || p.id === nameOrId || p.getName() === nameOrId) &&
        isStorageAdapterPart(p),
    );
  }

  function resolveWorkflow(
    nameOrId?: string,
  ): DataWorkflowPart<T> | undefined {
    return findSiblingOrNearestLeaf<DataWorkflowPart<T>>(
      composite,
      (p) =>
        p.type === 'data-workflow' &&
        (!nameOrId || p.id === nameOrId || p.getName() === nameOrId) &&
        isWorkflowPart(p),
    );
  }

  function resolveHistory(
    nameOrId?: string,
  ): HistoryManagerPart<T> | undefined {
    return findSiblingOrNearestLeaf<HistoryManagerPart<T>>(
      composite,
      (p) =>
        p.type === 'history-manager' &&
        (!nameOrId || p.id === nameOrId || p.getName() === nameOrId) &&
        isHistoryManagerPart(p),
    );
  }

  function emitHistoryChanged() {
    const history = resolveHistory();
    eventHelper.emit('history:changed', {
      canUndo: history?.canUndo() ?? false,
      canRedo: history?.canRedo() ?? false,
      undoCount: history?.getPast().length ?? 0,
      redoCount: history?.getFuture().length ?? 0,
    });
  }

  function emitDraftChanged() {
    eventHelper.emit('draft:changed', {
      count: staging.getDraftCount(),
      items: staging.getDraftItems(),
    });
  }

  function buildWorkflowContext(operationOptions?: DataOperationOptions) {
    return {
      source: operationOptions?.source,
      datasetName: composite.getName(),
      ...operationOptions,
    };
  }

  function ensureDraftUnderlying(adapter: StorageAdapterPart<T> | undefined) {
    staging.setUnderlyingAdapter(adapter);
  }

  async function runBatch<I>(
    items: I[],
    batchFn: ((items: I[]) => Promise<unknown> | unknown) | undefined,
    singleFn: (item: I) => Promise<unknown> | unknown,
  ) {
    if (batchFn) {
      await batchFn(items);
    } else {
      for (const item of items) {
        await singleFn(item);
      }
    }
  }

  async function applyUndo(
    entry: HistoryEntry<T>,
    adapter: StorageAdapterPart<T>,
  ) {
    if (entry.action === 'create' && entry.after?.id != null) {
      await adapter.delete(entry.after.id);
    } else if (entry.action === 'update' && entry.before) {
      await adapter.update(entry.before as T & RecordId);
    } else if (entry.action === 'delete' && entry.before) {
      await adapter.create(entry.before);
    } else if (entry.action === 'batchCreate' && entry.batchItems) {
      const idsToDelete = entry.batchItems
        .map((i) => i.after?.id)
        .filter((id): id is ID => id != null);
      await runBatch(
        idsToDelete,
        adapter.batchDelete?.bind(adapter),
        (id) => adapter.delete(id),
      );
    } else if (entry.action === 'batchUpdate' && entry.batchItems) {
      const itemsToRestore = entry.batchItems
        .map((i) => i.before)
        .filter((b): b is T & RecordId => b?.id != null);
      await runBatch(
        itemsToRestore,
        adapter.batchUpdate?.bind(adapter),
        (item) => adapter.update(item),
      );
    } else if (entry.action === 'batchDelete' && entry.batchItems) {
      const itemsToRestore = entry.batchItems
        .map((i) => i.before)
        .filter((b): b is T => b != null);
      await runBatch(
        itemsToRestore,
        adapter.batchCreate?.bind(adapter),
        (item) => adapter.create(item),
      );
    }
  }

  async function applyRedo(
    entry: HistoryEntry<T>,
    adapter: StorageAdapterPart<T>,
  ) {
    if (entry.action === 'create' && entry.after) {
      await adapter.create(entry.after);
    } else if (entry.action === 'update' && entry.after) {
      await adapter.update(entry.after as T & RecordId);
    } else if (
      entry.action === 'delete' &&
      (entry.before?.id ?? entry.after?.id) != null
    ) {
      await adapter.delete((entry.before?.id ?? entry.after?.id)!);
    } else if (entry.action === 'batchCreate' && entry.batchItems) {
      const itemsToCreate = entry.batchItems
        .map((i) => i.after)
        .filter((a): a is T => a != null);
      await runBatch(
        itemsToCreate,
        adapter.batchCreate?.bind(adapter),
        (item) => adapter.create(item),
      );
    } else if (entry.action === 'batchUpdate' && entry.batchItems) {
      const itemsToUpdate = entry.batchItems
        .map((i) => i.after)
        .filter((a): a is T & RecordId => a?.id != null);
      await runBatch(
        itemsToUpdate,
        adapter.batchUpdate?.bind(adapter),
        (item) => adapter.update(item),
      );
    } else if (entry.action === 'batchDelete' && entry.batchItems) {
      const idsToDelete = entry.batchItems
        .map((i) => i.before?.id ?? i.after?.id)
        .filter((id): id is ID => id != null);
      await runBatch(
        idsToDelete,
        adapter.batchDelete?.bind(adapter),
        (id) => adapter.delete(id),
      );
    }
  }

  const component = createNamedComponent<any>('DataManagementComponent', {
    ...composite,
    get type(): 'data-management' {
      return 'data-management';
    },

    // WithEventHelper methods
    on: eventHelper.on.bind(eventHelper),
    off: eventHelper.off.bind(eventHelper),
    emit: eventHelper.emit.bind(eventHelper),

    // Resolvers
    getAdapter: resolveAdapter,
    getWorkflow: resolveWorkflow,
    getHistoryManager: resolveHistory,

    getDraftItems(): DraftRecord<T>[] {
      return staging.getDraftItems();
    },

    async list(query?: PageQuery): Promise<PageResult<T>> {
      const adapter = resolveAdapter();
      if (isDraftEnabled) {
        staging.setUnderlyingAdapter(adapter);
        return await staging.list(query);
      }
      return adapter
        ? await adapter.list(query)
        : { items: [], total: 0, page: 1, pageSize: 0 };
    },

    async get(id: ID): Promise<T | undefined> {
      const adapter = resolveAdapter();
      if (isDraftEnabled) {
        staging.setUnderlyingAdapter(adapter);
        return await staging.get(id);
      }
      return adapter ? await adapter.get(id) : undefined;
    },

    async create(
      patch: Partial<T>,
      operationOptions?: DataOperationOptions,
    ): Promise<T | void> {
      const workflow = (resolveWorkflow() ?? defaultWorkflow) as unknown as DataWorkflow<T>;
      const adapter = resolveAdapter();
      if (!isDraftEnabled && !adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }
      const history = resolveHistory();
      const recordToCreate = { ...patch };
      if (recordToCreate.id == null) {
        recordToCreate.id = getUUIDv4() as T['id'];
      }
      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
      }

      const result = await workflow.run<T>({
        action: 'create',
        record: recordToCreate,
        context: buildWorkflowContext(operationOptions),
        execute: (p) =>
          isDraftEnabled ? staging.create(p) : adapter!.create(p),
        history: isDraftEnabled ? undefined : history,
        optimistic: isDraftEnabled ? false : isOptimistic,
      });

      if (!isDraftEnabled) {
        emitHistoryChanged();
      }
      if (result) {
        eventHelper.emit('record:created', {
          record: result,
          isDraft: isDraftEnabled,
        });
        if (isDraftEnabled) {
          emitDraftChanged();
        }
      }
      return result;
    },

    async update(
      patch: Partial<T> & RecordId,
      operationOptions?: DataOperationOptions,
    ): Promise<T | void> {
      const workflow = (resolveWorkflow() ?? defaultWorkflow) as unknown as DataWorkflow<T>;
      const adapter = resolveAdapter();
      if (!isDraftEnabled && !adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }
      const history = resolveHistory();
      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
      }

      const prevRecord = isDraftEnabled
        ? await staging.get(patch.id)
        : adapter
          ? await adapter.get(patch.id)
          : undefined;
      const result = await workflow.run<T>({
        action: 'update',
        record: patch,
        before: prevRecord ?? null,
        context: buildWorkflowContext(operationOptions),
        execute: (p) =>
          isDraftEnabled
            ? staging.update(p as Partial<T> & RecordId)
            : adapter!.update(p as Partial<T> & RecordId),
        history: isDraftEnabled ? undefined : history,
        optimistic: isDraftEnabled ? false : isOptimistic,
      });

      if (!isDraftEnabled) {
        emitHistoryChanged();
      }
      if (result) {
        eventHelper.emit('record:updated', {
          record: result,
          prevRecord,
          isDraft: isDraftEnabled,
        });
        if (isDraftEnabled) {
          emitDraftChanged();
        }
      }
      return result;
    },

    async delete(
      idOrRecord: ID | RecordId | Partial<T>,
      operationOptions?: DataOperationOptions,
    ): Promise<void> {
      const id = resolveId(idOrRecord);
      const workflow = (resolveWorkflow() ?? defaultWorkflow) as unknown as DataWorkflow<T>;
      const adapter = resolveAdapter();
      if (!isDraftEnabled && !adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }
      const history = resolveHistory();
      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
      }

      const existing = isDraftEnabled
        ? await staging.get(id)
        : adapter
          ? await adapter.get(id)
          : undefined;

      let executed = false;
      await workflow.run({
        action: 'delete',
        record: (existing ?? { id }) as Partial<T>,
        before: existing ?? null,
        context: buildWorkflowContext(operationOptions),
        execute: async () => {
          executed = true;
          if (isDraftEnabled) {
            await staging.delete(id);
          } else {
            await adapter!.delete(id);
          }
        },
        history: isDraftEnabled ? undefined : history,
        optimistic: isDraftEnabled ? false : isOptimistic,
      });

      if (!executed) return;

      if (!isDraftEnabled) {
        emitHistoryChanged();
      }
      eventHelper.emit('record:deleted', {
        id,
        record: existing,
        isDraft: isDraftEnabled,
      });
      if (isDraftEnabled) {
        emitDraftChanged();
      }
    },

    async batchCreate(
      records: Partial<T>[],
      operationOptions?: DataOperationOptions,
    ): Promise<T[]> {
      const workflow = (resolveWorkflow() ?? defaultWorkflow) as unknown as DataWorkflow<T>;
      const adapter = resolveAdapter();
      const history = resolveHistory();
      const ctx = buildWorkflowContext(operationOptions);

      const preparedRecords: Partial<T>[] = [];
      for (const r of records) {
        const prepared = await workflow.processInput('create', r, ctx);
        if (prepared !== null) {
          preparedRecords.push(prepared);
        }
      }

      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
        const created = await staging.batchCreate(preparedRecords);
        for (const item of created) {
          await workflow.executeSuccess('create', item, ctx);
        }
        eventHelper.emit('batch:created', {
          records: created,
          isDraft: true,
        });
        emitDraftChanged();
        return created;
      }

      if (!adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }

      const created: T[] = [];
      if (adapter.batchCreate) {
        const res = await adapter.batchCreate(preparedRecords);
        created.push(...res);
      } else {
        for (const r of preparedRecords) {
          const res = await adapter.create(r);
          created.push(res);
        }
      }

      for (const item of created) {
        await workflow.executeSuccess('create', item, ctx);
      }

      if (history) {
        history.record({
          action: 'batchCreate',
          before: null,
          after: null,
          batchItems: created.map((item) => ({ before: null, after: item })),
        });
        emitHistoryChanged();
      }

      eventHelper.emit('batch:created', {
        records: created,
        isDraft: false,
      });
      return created;
    },

    async batchUpdate(records: (Partial<T> & RecordId)[]): Promise<T[]> {
      const adapter = resolveAdapter();
      const history = resolveHistory();

      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
        const updated = await staging.batchUpdate(records);
        eventHelper.emit('batch:updated', {
          records: updated,
          isDraft: true,
        });
        emitDraftChanged();
        return updated;
      }

      if (!adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }

      const prevItems: (T | undefined)[] = [];
      if (history) {
        for (const r of records) {
          prevItems.push(await adapter.get(r.id));
        }
      }

      const updated: T[] = [];
      if (adapter.batchUpdate) {
        const res = await adapter.batchUpdate(records);
        updated.push(...res);
      } else {
        for (const r of records) {
          const res = await adapter.update(r);
          updated.push(res);
        }
      }

      if (history) {
        history.record({
          action: 'batchUpdate',
          before: null,
          after: null,
          batchItems: updated.map((item, idx) => ({
            before: prevItems[idx] ?? null,
            after: item,
          })),
        });
        emitHistoryChanged();
      }

      eventHelper.emit('batch:updated', {
        records: updated,
        isDraft: false,
      });
      return updated;
    },

    async batchDelete(ids: ID[]): Promise<void> {
      const adapter = resolveAdapter();
      const history = resolveHistory();

      if (isDraftEnabled) {
        ensureDraftUnderlying(adapter);
        await staging.batchDelete(ids);
        eventHelper.emit('batch:deleted', {
          ids,
          isDraft: true,
        });
        emitDraftChanged();
        return;
      }

      if (!adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }

      const existingItems: (T | undefined)[] = [];
      if (history) {
        for (const id of ids) {
          existingItems.push(await adapter.get(id));
        }
      }

      if (adapter.batchDelete) {
        await adapter.batchDelete(ids);
      } else {
        for (const id of ids) {
          await adapter.delete(id);
        }
      }

      if (history) {
        history.record({
          action: 'batchDelete',
          before: null,
          after: null,
          batchItems: existingItems
            .filter((i): i is T => i !== undefined)
            .map((item) => ({
              before: item,
              after: null,
            })),
        });
        emitHistoryChanged();
      }

      eventHelper.emit('batch:deleted', {
        ids,
        isDraft: false,
      });
    },

    async commit(): Promise<void> {
      if (!isDraftEnabled) return;
      const adapter = resolveAdapter();
      if (!adapter) {
        throw new Error('No storage adapter configured in DataManagement');
      }

      const count = staging.getDraftCount();
      await staging.commit(adapter);
      eventHelper.emit('draft:committed', { count });
      eventHelper.emit('draft:changed', { count: 0, items: [] });
    },

    async discard(id?: ID): Promise<void> {
      if (!isDraftEnabled) return;
      const count = staging.discard(id);
      eventHelper.emit('draft:discarded', { count });
      eventHelper.emit('draft:changed', {
        count: staging.getDraftCount(),
        items: staging.getDraftItems(),
      });
    },

    canUndo(): boolean {
      return resolveHistory()?.canUndo() ?? false;
    },

    canRedo(): boolean {
      return resolveHistory()?.canRedo() ?? false;
    },

    async undo(): Promise<HistoryEntry<T> | null> {
      const history = resolveHistory();
      if (!history || !history.canUndo()) return null;
      const entry = history.undo();
      if (!entry) return null;
      const adapter = resolveAdapter();
      if (adapter) {
        await applyUndo(entry, adapter);
      }
      emitHistoryChanged();
      return entry;
    },

    async redo(): Promise<HistoryEntry<T> | null> {
      const history = resolveHistory();
      if (!history || !history.canRedo()) return null;
      const entry = history.redo();
      if (!entry) return null;
      const adapter = resolveAdapter();
      if (adapter) {
        await applyRedo(entry, adapter);
      }
      emitHistoryChanged();
      return entry;
    },

    createCheckpoint(name: string): HistoryCheckpoint | undefined {
      return resolveHistory()?.createCheckpoint(name);
    },

    async rollbackToCheckpoint(nameOrId: string): Promise<HistoryEntry<T>[]> {
      const history = resolveHistory();
      if (!history) return [];
      const entries = history.rollbackToCheckpoint(nameOrId);
      const adapter = resolveAdapter();
      if (adapter) {
        for (const entry of entries) {
          await applyUndo(entry, adapter);
        }
      }
      emitHistoryChanged();
      return entries;
    },

    async cancel(_item?: Partial<T>): Promise<void> {
      // No-op
    },

    async addToMap(map: unknown) {
      const { items } = await component.list({ pageSize: 'all' });
      const source = findSiblingOrNearestLeaf(
        component,
        (d) => d.type === 'source',
      );
      if (source && isDatasetSourceMap(source) && map) {
        source.updateData?.(map as MapSimple, toFeatureCollection(items));
        component.addDependsOn(source);
      }
    },

    redraw(mapId: string) {
      getMap(mapId, (map) => {
        void component.addToMap(map);
      });
    },
  }) as DataManagementComponent<T>;

  Object.defineProperty(component, 'isDraft', {
    get() {
      return isDraftEnabled;
    },
    set(val: boolean) {
      isDraftEnabled = val;
    },
    configurable: true,
    enumerable: true,
  });

  Object.defineProperty(component, 'isOptimistic', {
    get() {
      return isOptimistic;
    },
    set(val: boolean) {
      isOptimistic = val;
    },
    configurable: true,
    enumerable: true,
  });

  return component;
}

/**
 * Fluent builder for constructing a DataManagementComponent.
 */
export class DataManagementBuilder<T extends DataRecord = DataRecord> {
  private draftEnabled = false;
  private optimisticEnabled = false;

  constructor(private readonly name: string) {}

  withDraft(enabled = true): this {
    this.draftEnabled = enabled;
    return this;
  }

  withOptimistic(enabled = true): this {
    this.optimisticEnabled = enabled;
    return this;
  }

  build(): DataManagementComponent<T> {
    return createDatasetPartDataManagement<T>(this.name, {
      draft: this.draftEnabled,
      optimistic: this.optimisticEnabled,
    });
  }
}

export function createDataManagementBuilder<T extends DataRecord = DataRecord>(
  name: string,
): DataManagementBuilder<T> {
  return new DataManagementBuilder<T>(name);
}

/**
 * createDataManagement factory.
 */
export function createDataManagement<T extends DataRecord = DataRecord>(
  name: string,
  options: DataManagementOptions = {},
): DataManagementPart<T> {
  return createDatasetPartDataManagement<T>(name, options);
}

export function isDataManagementView(
  dataset: unknown,
): dataset is DataManagementPart {
  return (
    !!dataset &&
    typeof dataset === 'object' &&
    (dataset as { type?: string }).type === 'data-management'
  );
}
