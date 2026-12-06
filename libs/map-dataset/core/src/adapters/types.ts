import type { Geometry } from 'geojson';
import type { IDataset } from '../interfaces/dataset.base';

export type ID = string | number;

export type DataRecord = {
  id?: ID;
  geometry?: Geometry | null;
  [key: string]: unknown;
};

export type RecordId = { id: ID };

export type PageQuery = {
  page?: number;
  pageSize?: number | 'all';
  search?: string;
  sort?: { field: string; dir: 'asc' | 'desc' };
  filter?: Record<string, unknown>;
  point?: [number, number];
  bbox?: [number, number, number, number];
};

export type PageResult<T = DataRecord> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type DataFormatFn<T extends DataRecord = DataRecord> = (
  raw: unknown,
) => T[] | T | null | undefined;

export type DataFormat<T extends DataRecord = DataRecord> =
  | 'auto'
  | 'feature-collection'
  | 'list'
  | DataFormatFn<T>;

/**
 * StorageAdapter: Raw persistence driver interface (LocalStorage, Http, etc.)
 * Only responsible for raw read/write operations against the storage backend.
 */
export interface StorageAdapter<T extends DataRecord = DataRecord> {
  list(query?: PageQuery): Promise<PageResult<T>> | PageResult<T>;
  get(id: ID): Promise<T | undefined> | (T | undefined);
  create(patch: Partial<T>): Promise<T> | T;
  update(patch: Partial<T> & RecordId): Promise<T> | T;
  delete(id: ID): Promise<void> | void;
  batchCreate?(records: Partial<T>[]): Promise<T[]> | T[];
  batchUpdate?(records: (Partial<T> & RecordId)[]): Promise<T[]> | T[];
  batchDelete?(ids: ID[]): Promise<void> | void;
}

export type NormalizeOptions<T extends DataRecord = DataRecord> = {
  idField?: string;
  geometryFields?: string[];
  geometryField?: string;
  format?: DataFormat<T>;
};

export type LocalStoreOptions<T extends DataRecord = DataRecord> =
  NormalizeOptions<T> & {
    persistKey?: string;
    initData?: unknown;
  };

export type HttpStoreQueryKeys = {
  page?: string;
  pageSize?: string;
  search?: string;
};

export type HttpListResponse<T = DataRecord> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number };
};

export type HttpStoreOptions = NormalizeOptions & {
  baseUrl: string;
  geometryField?: string;
  query?: HttpStoreQueryKeys;
  /** Map a non-standard list JSON body to `{ data, meta }`. */
  parseList?: (json: unknown) => HttpListResponse;
  /** Map a non-standard item JSON (get/create/update response) to a record-like object. */
  parseItem?: (json: unknown) => unknown;
  /** Map a canonical record to the API write body. */
  serializeBody?: (record: DataRecord) => unknown;
  fetch?: typeof fetch;
};

export type StorageAdapterPart<T extends DataRecord = DataRecord> = IDataset &
  StorageAdapter<T> & {
    type: 'storage-adapter';
  };

export type DraftStatus = 'created' | 'updated' | 'deleted';

export type DraftRecord<T extends DataRecord = DataRecord> = {
  id: ID;
  original?: T;
  modified?: T;
  status: DraftStatus;
};
