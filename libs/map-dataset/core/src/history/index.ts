/**
 * Public entry for `@hungpvq/map-dataset/history`.
 * Named exports only — see libs/map-core/docs/core/stable-api.md.
 */
export { HistoryManager } from './history-manager';
export {
  createDatasetPartHistoryManager,
  isHistoryManagerPart,
  type HistoryManagerPart,
} from './history-part';
export type {
  HistoryActionType,
  HistoryCheckpoint,
  HistoryEntry,
  HistoryManagerOptions,
  IHistoryManager,
} from './types';
