import type { IDataset } from '../interfaces/dataset.base';
import { createNamedComponent } from '../model/base';
import { createDatasetLeaf } from '../model/dataset.base.function';
import type { DataRecord } from '../adapters/types';
import { HistoryManager } from './history-manager';
import type {
  HistoryCheckpoint,
  HistoryEntry,
  HistoryManagerOptions,
} from './types';

export type HistoryManagerPart<T extends DataRecord = DataRecord> = IDataset & {
  type: 'history-manager';
  record: (
    entry: Omit<HistoryEntry<T>, 'id' | 'timestamp'> & {
      id?: string;
      timestamp?: number;
    },
  ) => HistoryEntry<T>;
  undo: () => HistoryEntry<T> | null;
  redo: () => HistoryEntry<T> | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  createCheckpoint: (name: string) => HistoryCheckpoint;
  getCheckpoints: () => readonly HistoryCheckpoint[];
  rollbackToCheckpoint: (checkpointIdOrName: string) => HistoryEntry<T>[];
  getPast: () => readonly HistoryEntry<T>[];
  getFuture: () => readonly HistoryEntry<T>[];
  clear: () => void;
};

export function createDatasetPartHistoryManager<
  T extends DataRecord = DataRecord,
>(name: string, options?: HistoryManagerOptions): HistoryManagerPart<T> {
  const base = createDatasetLeaf(name);
  const historyManager = new HistoryManager<T>(options);

  return createNamedComponent('HistoryManagerPartComponent', {
    ...base,
    get type(): 'history-manager' {
      return 'history-manager';
    },
    record: historyManager.record.bind(historyManager),
    undo: historyManager.undo.bind(historyManager),
    redo: historyManager.redo.bind(historyManager),
    canUndo: historyManager.canUndo.bind(historyManager),
    canRedo: historyManager.canRedo.bind(historyManager),
    createCheckpoint: historyManager.createCheckpoint.bind(historyManager),
    getCheckpoints: historyManager.getCheckpoints.bind(historyManager),
    rollbackToCheckpoint:
      historyManager.rollbackToCheckpoint.bind(historyManager),
    getPast: historyManager.getPast.bind(historyManager),
    getFuture: historyManager.getFuture.bind(historyManager),
    clear: historyManager.clear.bind(historyManager),
  }) as HistoryManagerPart<T>;
}

export function isHistoryManagerPart<T extends DataRecord = DataRecord>(
  dataset: unknown,
): dataset is HistoryManagerPart<T> {
  return (
    !!dataset &&
    typeof dataset === 'object' &&
    (dataset as { type?: string }).type === 'history-manager'
  );
}
