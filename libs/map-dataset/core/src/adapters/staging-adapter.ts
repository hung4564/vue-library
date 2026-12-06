import { getUUIDv4 } from '@hungpvq/shared';
import type {
  DataRecord,
  DraftRecord,
  ID,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapter,
} from './types';

export interface StagingAdapterOptions<T extends DataRecord = DataRecord> {
  underlyingAdapter?: StorageAdapter<T>;
  idGenerator?: () => ID;
}

/**
 * StorageAdapter decorator that stages all mutations in memory.
 * - Read operations (list, get) overlay staged drafts over the underlying adapter.
 * - Write operations (create, update, delete) only mutate the staging buffer.
 * - `commit()` flushes all staged drafts down to the underlying (or target) adapter.
 * - `discard()` drops staged changes without touching persistent storage.
 */
export class StagingStorageAdapter<T extends DataRecord = DataRecord>
  implements StorageAdapter<T>
{
  private drafts: DraftRecord<T>[] = [];
  private underlyingAdapter?: StorageAdapter<T>;
  private readonly idGenerator: () => ID;

  constructor(
    underlyingAdapterOrOptions?: StorageAdapter<T> | StagingAdapterOptions<T>,
  ) {
    if (
      underlyingAdapterOrOptions &&
      'list' in underlyingAdapterOrOptions &&
      typeof underlyingAdapterOrOptions.list === 'function'
    ) {
      this.underlyingAdapter = underlyingAdapterOrOptions as StorageAdapter<T>;
      this.idGenerator = () => getUUIDv4();
    } else {
      const opts =
        (underlyingAdapterOrOptions as StagingAdapterOptions<T>) ?? {};
      this.underlyingAdapter = opts.underlyingAdapter;
      this.idGenerator = opts.idGenerator ?? (() => getUUIDv4());
    }
  }

  getUnderlyingAdapter(): StorageAdapter<T> | undefined {
    return this.underlyingAdapter;
  }

  setUnderlyingAdapter(adapter: StorageAdapter<T> | undefined): void {
    this.underlyingAdapter = adapter;
  }

  getDraftItems(): DraftRecord<T>[] {
    return [...this.drafts];
  }

  hasDrafts(): boolean {
    return this.drafts.length > 0;
  }

  getDraftCount(): number {
    return this.drafts.length;
  }

  /**
   * Discards staged drafts. If `id` is provided, discards only that record's draft.
   * Returns the number of discarded drafts.
   */
  discard(id?: ID): number {
    const prevCount = this.drafts.length;
    if (id == null) {
      this.drafts = [];
      return prevCount;
    }
    this.drafts = this.drafts.filter((d) => String(d.id) !== String(id));
    return prevCount - this.drafts.length;
  }

  /**
   * Commits all staged drafts down to the underlying adapter (or provided target).
   * Clears the staging buffer and returns the number of committed drafts.
   */
  async commit(targetAdapter?: StorageAdapter<T>): Promise<number> {
    const adapter = targetAdapter ?? this.underlyingAdapter;
    if (!adapter) {
      throw new Error(
        'StagingStorageAdapter: No target adapter provided to commit',
      );
    }

    const count = this.drafts.length;
    for (const d of this.drafts) {
      if (d.status === 'created' && d.modified) {
        await adapter.create(d.modified);
      } else if (d.status === 'updated' && d.modified) {
        await adapter.update(d.modified as T & RecordId);
      } else if (d.status === 'deleted') {
        await adapter.delete(d.id);
      }
    }

    this.drafts = [];
    return count;
  }

  async list(query?: PageQuery): Promise<PageResult<T>> {
    const baseResult = this.underlyingAdapter
      ? await this.underlyingAdapter.list(query)
      : { items: [], total: 0, page: 1, pageSize: 0 };

    if (this.drafts.length === 0) {
      return baseResult;
    }

    const deletedIds = new Set(
      this.drafts
        .filter((d) => d.status === 'deleted')
        .map((d) => String(d.id)),
    );
    const updatedMap = new Map<string, T>();
    this.drafts
      .filter((d) => d.status === 'updated' && d.modified)
      .forEach((d) => updatedMap.set(String(d.id), d.modified!));

    const mergedItems = baseResult.items
      .filter((item) => item.id == null || !deletedIds.has(String(item.id)))
      .map((item) =>
        item.id != null && updatedMap.has(String(item.id))
          ? updatedMap.get(String(item.id))!
          : item,
      );

    const createdItems = this.drafts
      .filter((d) => d.status === 'created' && d.modified)
      .map((d) => d.modified!);

    const allItems = [...mergedItems, ...createdItems];
    return {
      items: allItems,
      total: allItems.length,
      page: baseResult.page,
      pageSize: baseResult.pageSize,
    };
  }

  async get(id: ID): Promise<T | undefined> {
    const draft = this.drafts.find((d) => String(d.id) === String(id));
    if (draft) {
      if (draft.status === 'deleted') return undefined;
      return draft.modified;
    }
    return this.underlyingAdapter
      ? await this.underlyingAdapter.get(id)
      : undefined;
  }

  async create(patch: Partial<T>): Promise<T> {
    const item = { ...patch };
    const id = (item.id as ID | undefined) ?? this.idGenerator();
    item.id = id as T['id'];
    this.drafts.push({
      id,
      modified: item as T,
      status: 'created',
    });
    return item as T;
  }

  async update(patch: Partial<T> & RecordId): Promise<T> {
    const id = patch.id;
    const existingDraftIndex = this.drafts.findIndex(
      (d) => String(d.id) === String(id),
    );
    let original: T | undefined;

    if (existingDraftIndex >= 0) {
      const existing = this.drafts[existingDraftIndex];
      original = existing.original;
      const modified = {
        ...(existing.modified ?? existing.original),
        ...patch,
      } as T;
      if (existing.status === 'created') {
        this.drafts[existingDraftIndex] = { id, modified, status: 'created' };
      } else {
        this.drafts[existingDraftIndex] = {
          id,
          original,
          modified,
          status: 'updated',
        };
      }
      return modified;
    } else {
      if (this.underlyingAdapter) {
        original = await this.underlyingAdapter.get(id);
      }
      const modified = { ...original, ...patch } as T;
      this.drafts.push({ id, original, modified, status: 'updated' });
      return modified;
    }
  }

  async delete(id: ID): Promise<void> {
    const existingDraftIndex = this.drafts.findIndex(
      (d) => String(d.id) === String(id),
    );
    if (existingDraftIndex >= 0) {
      const existing = this.drafts[existingDraftIndex];
      if (existing.status === 'created') {
        this.drafts.splice(existingDraftIndex, 1);
        return;
      }
      if (existing.status === 'deleted') {
        return;
      }
      this.drafts[existingDraftIndex] = {
        id,
        original: existing.original,
        status: 'deleted',
      };
      return;
    }
    let original: T | undefined;
    if (this.underlyingAdapter) {
      original = await this.underlyingAdapter.get(id);
    }
    this.drafts.push({ id, original, status: 'deleted' });
  }

  async batchCreate(records: Partial<T>[]): Promise<T[]> {
    const created: T[] = [];
    for (const r of records) {
      created.push(await this.create(r));
    }
    return created;
  }

  async batchUpdate(records: (Partial<T> & RecordId)[]): Promise<T[]> {
    const updated: T[] = [];
    for (const r of records) {
      updated.push(await this.update(r));
    }
    return updated;
  }

  async batchDelete(ids: ID[]): Promise<void> {
    for (const id of ids) {
      await this.delete(id);
    }
  }
}

export function createStagingStorageAdapter<T extends DataRecord = DataRecord>(
  underlyingAdapterOrOptions?: StorageAdapter<T> | StagingAdapterOptions<T>,
): StagingStorageAdapter<T> {
  return new StagingStorageAdapter<T>(underlyingAdapterOrOptions);
}
