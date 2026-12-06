import { describe, expect, it, vi } from 'vitest';

import { createHttpStorageAdapter } from './http-adapter';

describe('createHttpStorageAdapter', () => {
  it('lists with page/limit query and parseList', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      expect(url).toContain('page=2');
      expect(url).toContain('limit=5');
      return new Response(
        JSON.stringify({
          data: [
            { id: 1, name: 'a', geom: { type: 'Point', coordinates: [1, 2] } },
          ],
          meta: { total: 11, page: 2, pageSize: 5 },
        }),
        { status: 200 },
      );
    });

    const store = createHttpStorageAdapter({
      baseUrl: '/api/parcels',
      geometryField: 'geom',
      fetch: fetchMock as unknown as typeof fetch,
    });

    const page = await store.list({ page: 2, pageSize: 5 });
    expect(page.total).toBe(11);
    expect(page.items[0].geometry).toEqual({
      type: 'Point',
      coordinates: [1, 2],
    });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('maps a legacy envelope with parseList and parseItem', async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = (init?.method ?? 'GET').toUpperCase();
        const pathOnly = url.split('?')[0].replace(/\/$/, '');
        const segments = pathOnly.split('/').filter(Boolean);
        const isDetail = segments.length > 2;

        if (method === 'GET' && !isDetail) {
          return new Response(
            JSON.stringify({
              success: true,
              result: {
                rows: [
                  {
                    parcel_id: 'L1',
                    title: 'legacy',
                    geo: { lon: 105, lat: 21 },
                  },
                ],
                pagination: { current: 1, perPage: 5, count: 9 },
              },
            }),
            { status: 200 },
          );
        }

        if (method === 'GET' && isDetail) {
          return new Response(
            JSON.stringify({
              success: true,
              payload: {
                parcel_id: 'L1',
                title: 'detail-legacy',
                geo: { lon: 105.5, lat: 21.2 },
              },
            }),
            { status: 200 },
          );
        }

        if (method === 'POST') {
          return new Response(
            JSON.stringify({
              payload: {
                parcel_id: 'L2',
                title: 'created',
                geo: { lon: 106, lat: 20 },
              },
            }),
            { status: 201 },
          );
        }

        if (method === 'PUT') {
          return new Response(
            JSON.stringify({
              payload: {
                parcel_id: 'L1',
                title: 'updated',
                geo: { lon: 105, lat: 21 },
              },
            }),
            { status: 200 },
          );
        }

        if (method === 'DELETE') {
          return new Response(null, { status: 204 });
        }

        return new Response(null, { status: 404 });
      },
    );

    const store = createHttpStorageAdapter({
      baseUrl: '/api/legacy',
      idField: 'parcel_id',
      geometryFields: ['geo'],
      parseList: (raw) => {
        const body = raw as {
          result: {
            rows: unknown[];
            pagination: { count: number; current: number; perPage: number };
          };
        };
        return {
          data: body.result.rows as never[],
          meta: {
            total: body.result.pagination.count,
            page: body.result.pagination.current,
            pageSize: body.result.pagination.perPage,
          },
        };
      },
      parseItem: (raw) => {
        const body = raw as { payload?: unknown };
        return body?.payload ?? raw;
      },
      fetch: fetchMock as unknown as typeof fetch,
    });

    const listRes = await store.list();
    expect(listRes.total).toBe(9);
    expect(listRes.items[0].id).toBe('L1');

    const detail = await store.get('L1');
    expect(detail?.id).toBe('L1');
    expect(detail?.['title']).toBe('detail-legacy');

    const created = await store.create({
      title: 'created',
      geometry: { type: 'Point', coordinates: [106, 20] },
    });
    expect(created.id).toBe('L2');

    const updated = await store.update({ id: 'L1', title: 'updated' });
    expect(updated.id).toBe('L1');
    expect(updated['title']).toBe('updated');

    await store.delete('L1');
    expect(fetchMock).toHaveBeenCalled();
  });
});
