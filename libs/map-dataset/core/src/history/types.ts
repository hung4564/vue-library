import type { DataRecord } from '../adapters/types';

export type HistoryActionType =
  | 'create'
  | 'update'
  | 'delete'
  | 'batchCreate'
  | 'batchUpdate'
  | 'batchDelete';

export interface HistoryBatchItem<T extends DataRecord = DataRecord> {
  before?: Partial<T> | null;
  after?: Partial<T> | null;
}

export interface HistoryEntry<T extends DataRecord = DataRecord> {
  id: string;
  action: HistoryActionType;
  timestamp: number;
  description?: string;
  /** State before action (null for 'create') */
  before: Partial<T> | null;
  /** State after action (null for 'delete') */
  after: Partial<T> | null;
  /** State for batch mutations */
  batchItems?: HistoryBatchItem<T>[];
}

export interface HistoryCheckpoint {
  id: string;
  name: string;
  timestamp: number;
  entryIndex: number;
}

export interface HistoryManagerOptions {
  maxHistory?: number;
}

export interface IHistoryManager<T extends DataRecord = DataRecord> {
  record(
    entry: Omit<HistoryEntry<T>, 'id' | 'timestamp'> & {
      id?: string;
      timestamp?: number;
    },
  ): HistoryEntry<T>;
  undo(): HistoryEntry<T> | null;
  redo(): HistoryEntry<T> | null;
  canUndo(): boolean;
  canRedo(): boolean;
  createCheckpoint(name: string): HistoryCheckpoint;
  getCheckpoints(): readonly HistoryCheckpoint[];
  rollbackToCheckpoint(checkpointIdOrName: string): HistoryEntry<T>[];
  getPast(): readonly HistoryEntry<T>[];
  getFuture(): readonly HistoryEntry<T>[];
  clear(): void;
}
