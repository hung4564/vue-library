/**
 * Public entry for `@hungpvq/map-dataset/adapters`.
 * Named exports only — see libs/map-core/docs/core/stable-api.md.
 */
export {
  createDatasetPartHttpStorageAdapter,
  createDatasetPartLocalStorageAdapter,
  createDatasetPartStagingAdapter,
  createDatasetPartStorageAdapter,
  isStorageAdapterPart
} from './storage-adapter-part';

export { createHttpStorageAdapter } from './http-adapter';
export { createLocalStorageAdapter } from './local-adapter';
export {
  createStagingStorageAdapter,
  StagingStorageAdapter,
  type StagingAdapterOptions
} from './staging-adapter';

export {
  normalizeInitData,
  pickGeometry,
  resolveRecordId,
  toFeature,
  toRecord
} from './normalize';

export type {
  DataFormat,
  DataFormatFn,
  DataRecord,
  DraftRecord,
  DraftStatus,
  HttpListResponse,
  HttpStoreOptions,
  HttpStoreQueryKeys,
  ID,
  LocalStoreOptions,
  NormalizeOptions,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapter,
  StorageAdapterPart
} from './types';

