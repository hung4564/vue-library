import { describe, expect, it } from 'vitest';
import { HistoryManager } from './history-manager';
import {
  createDatasetPartHistoryManager,
  isHistoryManagerPart,
} from './history-part';

describe('HistoryManager', () => {
  it('should record actions and update undo/redo stacks', () => {
    const history = new HistoryManager();
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);

    history.record({
      action: 'create',
      before: null,
      after: { id: '1', name: 'First' },
      description: 'Created item 1',
    });

    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(false);
    expect(history.getPast()).toHaveLength(1);

    history.record({
      action: 'update',
      before: { id: '1', name: 'First' },
      after: { id: '1', name: 'First Edited' },
      description: 'Updated item 1',
    });

    expect(history.getPast()).toHaveLength(2);

    // Undo update
    const undone = history.undo();
    expect(undone?.action).toBe('update');
    expect(undone?.before).toEqual({ id: '1', name: 'First' });
    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(true);

    // Redo update
    const redone = history.redo();
    expect(redone?.action).toBe('update');
    expect(history.canRedo()).toBe(false);
  });

  it('should clear redo stack when a new action is recorded after undo', () => {
    const history = new HistoryManager();
    history.record({ action: 'create', before: null, after: { id: '1' } });
    history.record({ action: 'update', before: { id: '1' }, after: { id: '1', v: 2 } });

    history.undo();
    expect(history.canRedo()).toBe(true);

    // Record new action branches off
    history.record({ action: 'update', before: { id: '1' }, after: { id: '1', v: 3 } });
    expect(history.canRedo()).toBe(false);
    expect(history.getFuture()).toHaveLength(0);
    expect(history.getPast()).toHaveLength(2);
  });

  it('should enforce maxHistory limit', () => {
    const history = new HistoryManager({ maxHistory: 3 });
    history.record({ action: 'create', before: null, after: { id: '1' } });
    history.record({ action: 'create', before: null, after: { id: '2' } });
    history.record({ action: 'create', before: null, after: { id: '3' } });
    history.record({ action: 'create', before: null, after: { id: '4' } });

    expect(history.getPast()).toHaveLength(3);
    expect(history.getPast()[0].after?.id).toBe('2');
  });

  it('should support checkpoints and rollback to checkpoint', () => {
    const history = new HistoryManager();
    history.record({ action: 'create', before: null, after: { id: '1' } });
    history.record({ action: 'create', before: null, after: { id: '2' } });

    const cp = history.createCheckpoint('init_state');
    expect(cp.name).toBe('init_state');
    expect(history.getCheckpoints()).toHaveLength(1);

    history.record({ action: 'update', before: { id: '1' }, after: { id: '1', updated: true } });
    history.record({ action: 'delete', before: { id: '2' }, after: null });

    expect(history.getPast()).toHaveLength(4);

    // Rollback to checkpoint
    const undone = history.rollbackToCheckpoint('init_state');
    expect(undone).toHaveLength(2);
    expect(undone[0].action).toBe('delete'); // undone first
    expect(undone[1].action).toBe('update'); // undone second

    expect(history.getPast()).toHaveLength(2);
    expect(history.canRedo()).toBe(true);
  });

  it('should throw when checkpoint is not found', () => {
    const history = new HistoryManager();
    expect(() => history.rollbackToCheckpoint('unknown')).toThrow('Checkpoint not found');
  });

  it('should clear all history and checkpoints', () => {
    const history = new HistoryManager();
    history.record({ action: 'create', before: null, after: { id: '1' } });
    history.createCheckpoint('cp1');
    history.clear();

    expect(history.getPast()).toHaveLength(0);
    expect(history.getFuture()).toHaveLength(0);
    expect(history.getCheckpoints()).toHaveLength(0);
  });
});

describe('HistoryManagerPart', () => {
  it('should wrap HistoryManager in an IDataset leaf', () => {
    const part = createDatasetPartHistoryManager('my-history');
    expect(part.getName()).toBe('my-history');
    expect(part.type).toBe('history-manager');
    expect(typeof part.record).toBe('function');
    expect(typeof part.undo).toBe('function');
    expect(isHistoryManagerPart(part)).toBe(true);
    expect(isHistoryManagerPart({ type: 'other' })).toBe(false);
  });
});
