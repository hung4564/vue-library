import type { DataRecord } from '../adapters/types';
import type {
  HistoryCheckpoint,
  HistoryEntry,
  HistoryManagerOptions,
} from './types';

export class HistoryManager<T extends DataRecord = DataRecord> {
  private past: HistoryEntry<T>[] = [];
  private future: HistoryEntry<T>[] = [];
  private checkpoints: HistoryCheckpoint[] = [];
  private readonly maxHistory: number;

  constructor(options: HistoryManagerOptions = {}) {
    this.maxHistory = options.maxHistory ?? 100;
  }

  /**
   * Records a new action into history, clearing the future stack.
   */
  record(
    entry: Omit<HistoryEntry<T>, 'id' | 'timestamp'> & {
      id?: string;
      timestamp?: number;
    },
  ): HistoryEntry<T> {
    const fullEntry: HistoryEntry<T> = {
      id: entry.id ?? `hist_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      action: entry.action,
      timestamp: entry.timestamp ?? Date.now(),
      description: entry.description,
      before: entry.before,
      after: entry.after,
      batchItems: entry.batchItems,
    };

    this.past.push(fullEntry);
    this.future = [];

    // Limit stack size
    if (this.past.length > this.maxHistory) {
      const removedCount = this.past.length - this.maxHistory;
      this.past.splice(0, removedCount);
      // Adjust checkpoint indexes
      this.checkpoints = this.checkpoints
        .map((cp) => ({
          ...cp,
          entryIndex: cp.entryIndex - removedCount,
        }))
        .filter((cp) => cp.entryIndex >= 0);
    }

    return fullEntry;
  }

  /**
   * Undoes the last action, moving it to future stack.
   * Returns the undone entry, or null if nothing to undo.
   */
  undo(): HistoryEntry<T> | null {
    if (this.past.length === 0) return null;
    const entry = this.past.pop()!;
    this.future.push(entry);
    return entry;
  }

  /**
   * Redoes the last undone action, moving it back to past stack.
   * Returns the redone entry, or null if nothing to redo.
   */
  redo(): HistoryEntry<T> | null {
    if (this.future.length === 0) return null;
    const entry = this.future.pop()!;
    this.past.push(entry);
    return entry;
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  getPast(): readonly HistoryEntry<T>[] {
    return [...this.past];
  }

  getFuture(): readonly HistoryEntry<T>[] {
    return [...this.future];
  }

  /**
   * Creates a named checkpoint at the current history state.
   */
  createCheckpoint(name: string): HistoryCheckpoint {
    const checkpoint: HistoryCheckpoint = {
      id: `cp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name,
      timestamp: Date.now(),
      entryIndex: this.past.length,
    };
    this.checkpoints.push(checkpoint);
    return checkpoint;
  }

  getCheckpoints(): readonly HistoryCheckpoint[] {
    return [...this.checkpoints];
  }

  /**
   * Rolls back history stack back to the specified checkpoint.
   * Returns the array of HistoryEntry items that were undone (in order of undo).
   */
  rollbackToCheckpoint(checkpointIdOrName: string): HistoryEntry<T>[] {
    const checkpoint = this.checkpoints.find(
      (cp) => cp.id === checkpointIdOrName || cp.name === checkpointIdOrName,
    );
    if (!checkpoint) {
      throw new Error(`Checkpoint not found: ${checkpointIdOrName}`);
    }

    const undoneEntries: HistoryEntry<T>[] = [];
    while (this.past.length > checkpoint.entryIndex) {
      const undone = this.undo();
      if (undone) {
        undoneEntries.push(undone);
      }
    }

    return undoneEntries;
  }

  clear(): void {
    this.past = [];
    this.future = [];
    this.checkpoints = [];
  }
}
