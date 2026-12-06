import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createLocalStorageAdapter } from './local-adapter';

const KEY = 'dm-local-store-test';

const memory = new Map<string, string>();
const storageMock: Storage = {
  get length() {
    return memory.size;
  },
  clear() {
    memory.clear();
  },
  getItem(key: string) {
    return memory.has(key) ? memory.get(key)! : null;
  },
  key(index: number) {
    return [...memory.keys()][index] ?? null;
  },
  removeItem(key: string) {
    memory.delete(key);
  },
  setItem(key: string, value: string) {
    memory.set(key, String(value));
  },
};

beforeEach(() => {
  memory.clear();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storageMock,
  });
});

afterEach(() => {
  memory.clear();
});

describe('createLocalStorageAdapter', () => {
  it('supports CRUD and persistence', async () => {
    const store = createLocalStorageAdapter({
      persistKey: KEY,
      format: 'list',
      initData: [
        {
          id: '1',
          name: 'one',
          geometry: { type: 'Point', coordinates: [105, 21] },
        },
      ],
    });

    const listed = await store.list();
    expect(listed.total).toBe(1);

    const created = await store.create({
      name: 'two',
      geometry: { type: 'Point', coordinates: [106, 21] },
    });
    expect(created.id).toBeDefined();

    const fetched = await store.get(created.id!);
    expect(fetched?.name).toBe('two');

    const updated = await store.update({ id: created.id!, name: 'two-updated' });
    expect(updated.name).toBe('two-updated');

    await store.delete('1');
    const afterDelete = await store.list();
    expect(afterDelete.total).toBe(1);
    expect(afterDelete.items[0].id).toBe(created.id);
  });

  it('supports batch CRUD', async () => {
    const store = createLocalStorageAdapter({
      persistKey: KEY,
      format: 'list',
      initData: [],
    });

    const created = await store.batchCreate!([
      { name: 'b1' },
      { name: 'b2' },
      { name: 'b3' },
    ]);
    expect(created).toHaveLength(3);

    const updated = await store.batchUpdate!([
      { id: created[0].id!, name: 'b1-up' },
      { id: created[1].id!, name: 'b2-up' },
    ]);
    expect(updated).toHaveLength(2);
    expect(updated[0].name).toBe('b1-up');

    await store.batchDelete!([created[0].id!, created[2].id!]);
    const remaining = await store.list();
    expect(remaining.total).toBe(1);
    expect(remaining.items[0].id).toBe(created[1].id);
  });

  it('handles spatial and search queries', async () => {
    const store = createLocalStorageAdapter({
      persistKey: KEY,
      format: 'list',
      initData: [
        {
          id: 'p1',
          title: 'Hanoi Center',
          geometry: { type: 'Point', coordinates: [105.85, 21.03] },
        },
        {
          id: 'p2',
          title: 'Da Nang Center',
          geometry: { type: 'Point', coordinates: [108.2, 16.05] },
        },
        {
          id: 'p3',
          title: 'Saigon Center',
          geometry: { type: 'Point', coordinates: [106.66, 10.76] },
        },
      ],
    });

    // Search
    const searchRes = await store.list({ search: 'Hanoi' });
    expect(searchRes.total).toBe(1);
    expect(searchRes.items[0].id).toBe('p1');

    // Bbox around Hanoi
    const bboxRes = await store.list({
      bbox: [105.0, 20.0, 106.0, 22.0],
    });
    expect(bboxRes.total).toBe(1);
    expect(bboxRes.items[0].id).toBe('p1');

    // Filter by ids
    const filterRes = await store.list({ filter: { ids: ['p1', 'p3'] } });
    expect(filterRes.total).toBe(2);
  });

  it('supports custom format function for non-standard initData', async () => {
    const rawData = {
      customPayload: [
        { code: 'c1', label: 'Item 1', lon: 105.8, lat: 21.0 },
        { code: 'c2', label: 'Item 2', lon: 106.6, lat: 10.8 },
      ],
    };

    const store = createLocalStorageAdapter({
      initData: rawData,
      format: (raw: any) =>
        raw.customPayload.map((item: any) => ({
          id: item.code,
          name: item.label,
          geometry: {
            type: 'Point',
            coordinates: [item.lon, item.lat],
          },
        })),
    });

    const res = await store.list();
    expect(res.total).toBe(2);
    expect(res.items[0].id).toBe('c1');
    expect(res.items[0].name).toBe('Item 1');
  });
});
