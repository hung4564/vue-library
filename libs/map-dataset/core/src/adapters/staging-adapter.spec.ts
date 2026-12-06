import { describe, expect, it } from 'vitest';
import {
  createStagingStorageAdapter,
  StagingStorageAdapter,
} from './staging-adapter';
import { createLocalStorageAdapter } from './local-adapter';

describe('StagingStorageAdapter', () => {
  it('operates standalone without underlying adapter', async () => {
    const staging = createStagingStorageAdapter();
    expect(staging.hasDrafts()).toBe(false);

    // Create
    const created = await staging.create({ name: 'Draft 1' });
    expect(created.id).toBeDefined();
    expect(staging.getDraftCount()).toBe(1);
    expect(staging.hasDrafts()).toBe(true);

    // Get
    const found = await staging.get(created.id!);
    expect(found?.name).toBe('Draft 1');

    // List
    const listRes = await staging.list();
    expect(listRes.total).toBe(1);
    expect(listRes.items[0].name).toBe('Draft 1');

    // Update
    await staging.update({ id: created.id!, name: 'Draft 1 Updated' });
    const updated = await staging.get(created.id!);
    expect(updated?.name).toBe('Draft 1 Updated');

    // Discard single
    staging.discard(created.id!);
    expect(staging.hasDrafts()).toBe(false);
    expect((await staging.list()).total).toBe(0);
  });

  it('overlays drafts onto an underlying storage adapter', async () => {
    const baseAdapter = createLocalStorageAdapter<{ id: string; name: string }>({
      initData: [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
        { id: '3', name: 'Item 3' },
      ],
    });

    const staging = new StagingStorageAdapter(baseAdapter);

    // 1. Initial list reflects base adapter
    const initialList = await staging.list();
    expect(initialList.total).toBe(3);

    // 2. Create in staging
    await staging.create({ id: '4', name: 'Item 4 (Draft)' });

    // 3. Update existing item in staging
    await staging.update({ id: '1', name: 'Item 1 (Modified)' });

    // 4. Delete existing item in staging
    await staging.delete('2');

    // Check list overlay
    const stagedList = await staging.list();
    expect(stagedList.total).toBe(3); // 1 modified + 3 unchanged + 4 created (2 deleted)
    const names = stagedList.items.map((i) => i.name);
    expect(names).toContain('Item 1 (Modified)');
    expect(names).not.toContain('Item 2');
    expect(names).toContain('Item 3');
    expect(names).toContain('Item 4 (Draft)');

    // Check get overlay
    expect((await staging.get('1'))?.name).toBe('Item 1 (Modified)');
    expect(await staging.get('2')).toBeUndefined();
    expect((await staging.get('3'))?.name).toBe('Item 3');
    expect((await staging.get('4'))?.name).toBe('Item 4 (Draft)');

    // Base adapter must be UNTOUCHED before commit
    const baseList = await baseAdapter.list();
    expect(baseList.total).toBe(3);
    expect((await baseAdapter.get('1'))?.name).toBe('Item 1');
    expect((await baseAdapter.get('2'))?.name).toBe('Item 2');
    expect(await baseAdapter.get('4')).toBeUndefined();

    // 5. Commit to base adapter
    const committedCount = await staging.commit();
    expect(committedCount).toBe(3); // 1 create, 1 update, 1 delete
    expect(staging.hasDrafts()).toBe(false);

    // Now base adapter has the committed changes
    expect((await baseAdapter.get('1'))?.name).toBe('Item 1 (Modified)');
    expect(await baseAdapter.get('2')).toBeUndefined();
    expect((await baseAdapter.get('4'))?.name).toBe('Item 4 (Draft)');
  });

  it('discard clears all staged mutations without modifying underlying storage', async () => {
    const baseAdapter = createLocalStorageAdapter<{ id: string; name: string }>({
      initData: [{ id: '1', name: 'Original' }],
    });
    const staging = createStagingStorageAdapter(baseAdapter);

    await staging.update({ id: '1', name: 'Changed in Draft' });
    await staging.create({ id: '2', name: 'New Draft' });
    expect(staging.getDraftCount()).toBe(2);

    staging.discard();
    expect(staging.hasDrafts()).toBe(false);
    expect((await staging.get('1'))?.name).toBe('Original');
    expect(await staging.get('2')).toBeUndefined();
  });

  it('handles batch operations', async () => {
    const staging = createStagingStorageAdapter();
    const created = await staging.batchCreate([
      { id: 'b1', name: 'B1' },
      { id: 'b2', name: 'B2' },
    ]);
    expect(created).toHaveLength(2);
    expect(staging.getDraftCount()).toBe(2);

    await staging.batchUpdate([{ id: 'b1', name: 'B1 Updated' }]);
    expect((await staging.get('b1'))?.name).toBe('B1 Updated');

    await staging.batchDelete(['b1', 'b2']);
    expect((await staging.list()).total).toBe(0);
  });

  it('replaces updated draft with deleted draft when deleting an updated record', async () => {
    const baseAdapter = createLocalStorageAdapter<{ id: string; name: string }>({
      initData: [{ id: '1', name: 'Original' }],
    });
    const staging = createStagingStorageAdapter(baseAdapter);

    await staging.update({ id: '1', name: 'Updated' });
    await staging.delete('1');

    expect(staging.getDraftCount()).toBe(1);
    expect(await staging.get('1')).toBeUndefined();
    expect((await staging.list()).total).toBe(0);

    await staging.commit();
    expect(await baseAdapter.get('1')).toBeUndefined();
  });
});
