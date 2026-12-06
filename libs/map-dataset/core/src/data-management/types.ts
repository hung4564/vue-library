import type { WithEventHelper } from '../extra/event/types';
import type { IDataset, WithChildren } from '../interfaces/dataset.base';
import type {
  DataRecord,
  DraftRecord,
  DraftStatus,
  ID,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapterPart,
} from '../adapters/types';
import type { HistoryManagerPart } from '../history/history-part';
import type { HistoryCheckpoint, HistoryEntry } from '../history/types';
import type { DataWorkflowPart } from '../workflow/workflow-part';

export type {
  DataRecord,
  DraftRecord,
  DraftStatus,
  ID,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapterPart,
};

export type DataManagementOptions = {
  draft?: boolean;
  optimistic?: boolean;
};

export type DataManagementEvents<T extends DataRecord = DataRecord> = {
  'record:created': { record: T; isDraft: boolean };
  'record:updated': { record: T; prevRecord?: T; isDraft: boolean };
  'record:deleted': { id: ID; record?: T; isDraft: boolean };
  'batch:created': { records: T[]; isDraft: boolean };
  'batch:updated': { records: T[]; isDraft: boolean };
  'batch:deleted': { ids: ID[]; isDraft: boolean };
  'draft:changed': { count: number; items: DraftRecord<T>[] };
  'draft:committed': { count: number };
  'draft:discarded': { count: number };
  'history:changed': {
    canUndo: boolean;
    canRedo: boolean;
    undoCount: number;
    redoCount: number;
  };
  error: { action: string; error: unknown };
};

export type DataOperationOptions = {
  source?: string;
  mapId?: string;
  [key: string]: unknown;
};

export type DataManager<T extends DataRecord = DataRecord> = {
  list(query?: PageQuery): Promise<PageResult<T>>;
  get(id: ID): Promise<T | undefined>;
  create(patch: Partial<T>, options?: DataOperationOptions): Promise<T | void>;
  update(
    patch: Partial<T> & RecordId,
    options?: DataOperationOptions,
  ): Promise<T | void>;
  delete(
    idOrRecord: ID | RecordId | Partial<T>,
    options?: DataOperationOptions,
  ): Promise<void>;
  batchCreate?(
    records: Partial<T>[],
    options?: DataOperationOptions,
  ): Promise<T[]>;
  batchUpdate?(records: (Partial<T> & RecordId)[]): Promise<T[]>;
  batchDelete?(ids: ID[]): Promise<void>;
  cancel(item?: Partial<T>): Promise<void>;
  commit?(): Promise<void>;
  discard?(id?: ID): Promise<void>;
  getDraftItems?(): DraftRecord<T>[];
};

export type DataManagementComponent<T extends DataRecord = DataRecord> =
  IDataset &
    WithChildren &
    WithEventHelper<DataManagementEvents<T>> &
    DataManager<T> & {
      type: 'data-management';
      isDraft: boolean;
      isOptimistic: boolean;
      batchCreate(
        records: Partial<T>[],
        options?: DataOperationOptions,
      ): Promise<T[]>;
      batchUpdate(records: (Partial<T> & RecordId)[]): Promise<T[]>;
      batchDelete(ids: ID[]): Promise<void>;
      canUndo(): boolean;
      canRedo(): boolean;
      undo(): Promise<HistoryEntry<T> | null>;
      redo(): Promise<HistoryEntry<T> | null>;
      createCheckpoint(name: string): HistoryCheckpoint | undefined;
      rollbackToCheckpoint(
        checkpointIdOrName: string,
      ): Promise<HistoryEntry<T>[]>;
      getAdapter(nameOrId?: string): StorageAdapterPart<T> | undefined;
      getWorkflow(nameOrId?: string): DataWorkflowPart<T> | undefined;
      getHistoryManager(nameOrId?: string): HistoryManagerPart<T> | undefined;
      commit(): Promise<void>;
      discard(id?: ID): Promise<void>;
      getDraftItems(): DraftRecord<T>[];
      redraw(mapId: string): void | Promise<void>;
      addToMap(map: unknown): void | Promise<void>;
    };

export type DataManagementPart<T extends DataRecord = DataRecord> =
  DataManagementComponent<T>;
