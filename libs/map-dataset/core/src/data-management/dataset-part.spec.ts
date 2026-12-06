import { describe, expect, it } from 'vitest';
import { createRootDataset } from '../model/dataset.base';
import {
  createDatasetPartLocalStorageAdapter,
  createDatasetPartStorageAdapter,
} from '../adapters';
import {
  createDataManagement,
  createDataManagementBuilder,
  createDatasetPartDataManagement,
  isDataManagementView,
} from './dataset-part';
import { createDatasetPartHistoryManager } from '../history';
import { createDatasetPartWorkflow, DataWorkflow } from '../workflow';

describe('createDataManagement', () => {
  it('creates a data-management leaf with list', async () => {
    const part = createDataManagement('records');
    part.add(
      createDatasetPartLocalStorageAdapter('local', {
        initData: [
          {
            id: 1,
            name: 'a',
            geom: { type: 'Point', coordinates: [1, 2] },
          },
        ],
        geometryFields: ['geometry', 'geom', 'geo'],
      }),
    );

    expect(part.type).toBe('data-management');
    expect(isDataManagementView(part)).toBe(true);

    const all = await part.list({ pageSize: 'all' });
    expect(all.items).toHaveLength(1);
    expect(all.items[0].geometry).toEqual({
      type: 'Point',
      coordinates: [1, 2],
    });

    const page = await part.list({ page: 1, pageSize: 10 });
    expect(page.total).toBe(1);
    expect(page.items[0].name).toBe('a');
  });
});

describe('createDatasetPartDataManagement (Composite Architecture)', () => {
  it('supports pluggable adapter, workflow, and history', async () => {
    const dm = createDatasetPartDataManagement<{
      id: string;
      name: string;
      tag?: string;
    }>('dm-composite');

    dm.add(
      createDatasetPartLocalStorageAdapter('main-adapter', { initData: [] }),
    );

    // Workflow with validator and prompt
    const workflow = new DataWorkflow<{
      id: string;
      name: string;
      tag?: string;
    }>({
      onPrompt: async (_ctx) => ({ tag: 'tagged-in-modal' }),
      validators: [(record) => (!record.name ? 'Name cannot be empty' : true)],
    });
    dm.add(createDatasetPartWorkflow('wf', workflow));

    // History
    dm.add(createDatasetPartHistoryManager('hist'));

    // 1. Validation failure
    await expect(dm.create({ id: '1', name: '' })).rejects.toThrow(
      'Name cannot be empty',
    );

    // 2. Successful create
    const created = await dm.create({ id: '1', name: 'Valid Item' });
    expect(created).toBeDefined();
    expect(created?.tag).toBe('tagged-in-modal');
    expect(dm.getHistoryManager()?.canUndo()).toBe(true);

    // 3. Successful update
    const updated = await dm.update({ id: '1', name: 'Updated Item' });
    expect(updated?.name).toBe('Updated Item');

    // 4. Undo update
    const undone = await dm.undo();
    expect(undone?.action).toBe('update');
    const itemAfterUndo = await dm.get('1');
    expect(itemAfterUndo?.name).toBe('Valid Item');

    // 5. Redo update
    const redone = await dm.redo();
    expect(redone?.action).toBe('update');
    const itemAfterRedo = await dm.get('1');
    expect(itemAfterRedo?.name).toBe('Updated Item');

    // 6. Delete
    await dm.delete('1');
    expect(await dm.get('1')).toBeUndefined();

    // 7. Undo delete
    await dm.undo();
    expect(await dm.get('1')).toBeDefined();
  });

  it('supports checkpoints and rollbackToCheckpoint', async () => {
    const dm = createDatasetPartDataManagement<{ id: string; val: number }>(
      'dm-checkpoints',
    );
    dm.add(createDatasetPartLocalStorageAdapter('adapter', { initData: [] }));
    dm.add(createDatasetPartHistoryManager('hist'));

    await dm.create({ id: 'a', val: 1 });
    await dm.create({ id: 'b', val: 2 });

    const cp = dm.createCheckpoint('cp_initial');
    expect(cp?.name).toBe('cp_initial');

    await dm.update({ id: 'a', val: 10 });
    await dm.delete('b');

    expect(await dm.get('b')).toBeUndefined();
    expect((await dm.get('a'))?.val).toBe(10);

    // Rollback to checkpoint
    const reverted = await dm.rollbackToCheckpoint('cp_initial');
    expect(reverted).toHaveLength(2);
    expect((await dm.get('a'))?.val).toBe(1);
    expect(await dm.get('b')).toBeDefined();
  });

  it('resolves single part from tree (non-hierarchical part discovery)', async () => {
    const root = createRootDataset('Root Places');
    const dm = createDatasetPartDataManagement<{ id: string; name: string }>(
      'Places DM',
    );
    const adapterPart = createDatasetPartLocalStorageAdapter('places-adapter', {
      initData: [],
    });
    const histPart = createDatasetPartHistoryManager('places-hist');

    // Attach parts as siblings under root (not children of dm!)
    root.add(adapterPart);
    root.add(histPart);
    root.add(dm);

    // dm resolves them through tree
    expect(dm.getAdapter()).toBeDefined();
    expect(dm.getHistoryManager()).toBeDefined();

    await dm.create({ id: '1', name: 'Hoan Kiem' });
    expect((await dm.get('1'))?.name).toBe('Hoan Kiem');
    expect(dm.getHistoryManager()?.canUndo()).toBe(true);

    await dm.undo();
    expect(await dm.get('1')).toBeUndefined();
  });

  it('supports batch operations and atomic undo/redo', async () => {
    const dm = createDatasetPartDataManagement<{ id: string; name: string }>(
      'dm-batch',
    );
    dm.add(createDatasetPartLocalStorageAdapter('adapter', { initData: [] }));
    dm.add(createDatasetPartHistoryManager('hist'));

    // Batch create 3 items
    const created = await dm.batchCreate([
      { id: '1', name: 'Item 1' },
      { id: '2', name: 'Item 2' },
      { id: '3', name: 'Item 3' },
    ]);
    expect(created).toHaveLength(3);
    expect((await dm.list()).total).toBe(3);

    // 1 Undo deletes all 3 items atomically
    const undone = await dm.undo();
    expect(undone?.action).toBe('batchCreate');
    expect((await dm.list()).total).toBe(0);

    // 1 Redo recreates all 3 items atomically
    const redone = await dm.redo();
    expect(redone?.action).toBe('batchCreate');
    expect((await dm.list()).total).toBe(3);

    // Batch update
    await dm.batchUpdate([
      { id: '1', name: 'Item 1 v2' },
      { id: '2', name: 'Item 2 v2' },
    ]);
    expect((await dm.get('1'))?.name).toBe('Item 1 v2');
    expect((await dm.get('2'))?.name).toBe('Item 2 v2');

    // Undo batch update
    await dm.undo();
    expect((await dm.get('1'))?.name).toBe('Item 1');
    expect((await dm.get('2'))?.name).toBe('Item 2');

    // Batch delete
    await dm.batchDelete(['1', '2', '3']);
    expect((await dm.list()).total).toBe(0);

    // Undo batch delete
    await dm.undo();
    expect((await dm.list()).total).toBe(3);
  });

  it('emits typed mitt events on mutations and history changes', async () => {
    const dm = createDatasetPartDataManagement<{ id: string; name: string }>(
      'dm-events',
    );
    dm.add(createDatasetPartLocalStorageAdapter('adapter', { initData: [] }));
    dm.add(createDatasetPartHistoryManager('hist'));

    const createdEvents: any[] = [];
    const historyEvents: any[] = [];

    dm.on('record:created', (e) => createdEvents.push(e));
    dm.on('history:changed', (e) => historyEvents.push(e));

    await dm.create({ id: '1', name: 'Test' });

    expect(createdEvents).toHaveLength(1);
    expect(createdEvents[0].record.name).toBe('Test');
    expect(historyEvents.length).toBeGreaterThan(0);
    expect(historyEvents[historyEvents.length - 1].canUndo).toBe(true);
  });

  it('supports optimistic mode with automatic rollback on remote failure', async () => {
    const initialItems = [{ id: 'opt2', name: 'Original Name' }];
    const failingRemote = {
      list: async () => ({
        items: [...initialItems],
        total: initialItems.length,
        page: 1,
        pageSize: 10,
      }),
      get: async (id: string | number) =>
        initialItems.find((item) => item.id == id),
      create: async () => {
        throw new Error('Remote 500 error');
      },
      update: async () => {
        throw new Error('Remote 500 error');
      },
      delete: async () => {
        throw new Error('Remote 500 error');
      },
    };

    const dm = createDataManagementBuilder('optimistic-test')
      .withOptimistic(true)
      .build();
    dm.add(createDatasetPartStorageAdapter('storage-adapter', failingRemote));
    dm.add(createDatasetPartHistoryManager('history-manager'));

    // 1. Create fails on remote -> local state and history are rolled back
    await expect(dm.create({ id: 'opt1', name: 'Test' })).rejects.toThrow(
      'Remote 500 error',
    );
    expect(await dm.get('opt1')).toBeUndefined();
    expect(dm.canUndo()).toBe(false);

    // 2. Update fails on remote -> local state is rolled back to original
    await expect(
      dm.update({ id: 'opt2', name: 'New Bad Name' }),
    ).rejects.toThrow('Remote 500 error');
    const rolledBack = await dm.get('opt2');
    expect(rolledBack?.name).toBe('Original Name');
    expect(dm.canUndo()).toBe(false);

    // 3. Delete fails on remote -> local state is rolled back to retain record
    await expect(dm.delete('opt2')).rejects.toThrow('Remote 500 error');
    expect(await dm.get('opt2')).toBeDefined();
    expect(dm.canUndo()).toBe(false);
  });
});

describe('DataManagementBuilder', () => {
  it('builds a configured component with fluent API and draft events', async () => {
    const draftEvents: any[] = [];
    const dm = createDataManagementBuilder<{ id: string; count: number }>(
      'builder-test',
    )
      .withDraft(true)
      .build();

    dm.add(
      createDatasetPartLocalStorageAdapter('local-store', {
        initData: [{ id: '1', count: 10 }],
      }),
    );
    dm.add(createDatasetPartHistoryManager('history', { maxHistory: 20 }));
    dm.add(createDatasetPartWorkflow('workflow', new DataWorkflow()));

    dm.on('draft:changed', (e) => draftEvents.push(e));

    expect(dm.getName()).toBe('builder-test');
    expect(dm.type).toBe('data-management');

    await dm.create({ id: '2', count: 20 });
    expect(dm.getDraftItems()).toHaveLength(1);
    expect(draftEvents.length).toBeGreaterThan(0);
    expect(draftEvents[draftEvents.length - 1].count).toBe(1);

    await dm.commit();
    expect(dm.getDraftItems()).toHaveLength(0);
    expect((await dm.list()).total).toBe(2);
  });

  it('does not emit record:deleted when workflow confirm cancels delete', async () => {
    const dm = createDataManagementBuilder<{ id: string; name: string }>(
      'cancel-delete-test',
    ).build();
    dm.add(
      createDatasetPartLocalStorageAdapter('local-store', {
        initData: [{ id: '1', name: 'Keep me' }],
      }),
    );
    const workflow = new DataWorkflow<{ id: string; name: string }>().when(
      'delete',
      (chain) => chain.confirm(() => false),
    );
    dm.add(createDatasetPartWorkflow('wf', workflow));

    const deletedEvents: unknown[] = [];
    dm.on('record:deleted', (e) => deletedEvents.push(e));

    await dm.delete('1');
    expect(deletedEvents).toHaveLength(0);
    expect(await dm.get('1')).toBeDefined();
  });
});
