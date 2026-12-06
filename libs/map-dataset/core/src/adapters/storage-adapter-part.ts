import { createNamedComponent } from '../model/base';
import { createDatasetLeaf } from '../model/dataset.base.function';
import type {
  DataRecord,
  HttpStoreOptions,
  LocalStoreOptions,
  StorageAdapter,
  StorageAdapterPart,
} from './types';
import { createHttpStorageAdapter } from './http-adapter';
import { createLocalStorageAdapter } from './local-adapter';
import {
  createStagingStorageAdapter,
  StagingStorageAdapter,
  type StagingAdapterOptions,
} from './staging-adapter';

export function createDatasetPartStorageAdapter<
  T extends DataRecord = DataRecord,
>(name: string, adapter: StorageAdapter<T>): StorageAdapterPart<T> {
  const base = createDatasetLeaf(name);

  return createNamedComponent('StorageAdapterPartComponent', {
    ...base,
    get type(): 'storage-adapter' {
      return 'storage-adapter';
    },
    ...adapter,
  }) as StorageAdapterPart<T>;
}

export function createDatasetPartLocalStorageAdapter<
  T extends DataRecord = DataRecord,
>(name: string, options: LocalStoreOptions<T> = {}): StorageAdapterPart<T> {
  const adapter = createLocalStorageAdapter<T>(options);
  return createDatasetPartStorageAdapter(name, adapter);
}

export function createDatasetPartHttpStorageAdapter<
  T extends DataRecord = DataRecord,
>(name: string, options: HttpStoreOptions): StorageAdapterPart<T> {
  const adapter = createHttpStorageAdapter<T>(options);
  return createDatasetPartStorageAdapter(name, adapter);
}

export function createDatasetPartStagingAdapter<
  T extends DataRecord = DataRecord,
>(
  name: string,
  underlyingAdapterOrOptions?: StorageAdapter<T> | StagingAdapterOptions<T>,
): StorageAdapterPart<T> & StagingStorageAdapter<T> {
  const adapter = createStagingStorageAdapter<T>(underlyingAdapterOrOptions);
  const base = createDatasetLeaf(name);

  return createNamedComponent('StorageAdapterPartComponent', {
    ...base,
    get type(): 'storage-adapter' {
      return 'storage-adapter';
    },
    list: adapter.list.bind(adapter),
    get: adapter.get.bind(adapter),
    create: adapter.create.bind(adapter),
    update: adapter.update.bind(adapter),
    delete: adapter.delete.bind(adapter),
    batchCreate: adapter.batchCreate.bind(adapter),
    batchUpdate: adapter.batchUpdate.bind(adapter),
    batchDelete: adapter.batchDelete.bind(adapter),
    getUnderlyingAdapter: adapter.getUnderlyingAdapter.bind(adapter),
    setUnderlyingAdapter: adapter.setUnderlyingAdapter.bind(adapter),
    getDraftItems: adapter.getDraftItems.bind(adapter),
    hasDrafts: adapter.hasDrafts.bind(adapter),
    getDraftCount: adapter.getDraftCount.bind(adapter),
    discard: adapter.discard.bind(adapter),
    commit: adapter.commit.bind(adapter),
  }) as unknown as StorageAdapterPart<T> & StagingStorageAdapter<T>;
}

export function isStorageAdapterPart(
  dataset: unknown,
): dataset is StorageAdapterPart {
  return (
    !!dataset &&
    typeof dataset === 'object' &&
    (dataset as { type?: string }).type === 'storage-adapter'
  );
}
