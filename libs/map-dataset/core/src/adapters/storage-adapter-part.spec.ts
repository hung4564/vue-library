import { describe, expect, it } from 'vitest';

import { createHttpStorageAdapter } from './http-adapter';
import { createLocalStorageAdapter } from './local-adapter';
import {
  createDatasetPartHttpStorageAdapter,
  createDatasetPartLocalStorageAdapter,
  createDatasetPartStagingAdapter,
  createDatasetPartStorageAdapter,
  isStorageAdapterPart,
} from './storage-adapter-part';

describe('createDatasetPartStorageAdapter', () => {
  it('creates local and http storage adapter parts adhering to dataset leaf contract', () => {
    const localAdapter = createLocalStorageAdapter({ initData: [] });
    const localAdapterPart =
      createDatasetPartLocalStorageAdapter('local-adapter-leaf');
    expect(localAdapterPart.type).toBe('storage-adapter');
    expect(localAdapterPart.getName()).toBe('local-adapter-leaf');
    expect(isStorageAdapterPart(localAdapterPart)).toBe(true);

    const httpAdapter = createHttpStorageAdapter({ baseUrl: '/api/items' });
    const customHttpAdapterPart = createDatasetPartStorageAdapter(
      'custom-http',
      httpAdapter,
    );
    expect(customHttpAdapterPart.type).toBe('storage-adapter');
    expect(isStorageAdapterPart(customHttpAdapterPart)).toBe(true);

    const httpAdapterPart = createDatasetPartHttpStorageAdapter(
      'http-adapter-leaf',
      {
        baseUrl: '/api/items',
      },
    );
    expect(httpAdapterPart.type).toBe('storage-adapter');
    expect(isStorageAdapterPart(httpAdapterPart)).toBe(true);

    const customAdapterPart = createDatasetPartStorageAdapter(
      'custom-adapter',
      localAdapter,
    );
    expect(customAdapterPart.type).toBe('storage-adapter');
  });

  it('creates staging adapter part with working prototype methods', async () => {
    const base = createLocalStorageAdapter<{ id: string; name: string }>({
      initData: [{ id: '1', name: 'Initial' }],
    });
    const stagingPart = createDatasetPartStagingAdapter('staging-leaf', base);
    expect(stagingPart.type).toBe('storage-adapter');
    expect(isStorageAdapterPart(stagingPart)).toBe(true);

    await stagingPart.create({ id: '2', name: 'Staged' });
    expect(stagingPart.getDraftCount()).toBe(1);
    const list = await stagingPart.list();
    expect(list.total).toBe(2);

    await stagingPart.commit();
    expect(stagingPart.hasDrafts()).toBe(false);
    expect((await base.list()).total).toBe(2);
  });
});
