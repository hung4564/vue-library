import { getUUIDv4 } from '@hungpvq/shared';

import { toRecord } from './normalize';
import type {
  DataRecord,
  HttpListResponse,
  HttpStoreOptions,
  ID,
  PageQuery,
  PageResult,
  RecordId,
  StorageAdapter,
} from './types';

function defaultParseList(json: unknown): HttpListResponse {
  if (!json || typeof json !== 'object') {
    return { data: [], meta: { total: 0, page: 1, pageSize: 1 } };
  }
  const body = json as Record<string, unknown>;
  if (Array.isArray(body['data'])) {
    const meta = (body['meta'] ?? {}) as Record<string, unknown>;
    const data = body['data'] as DataRecord[];
    return {
      data,
      meta: {
        total: Number(meta['total'] ?? data.length),
        page: Number(meta['page'] ?? 1),
        pageSize: Number(
          meta['pageSize'] ?? meta['limit'] ?? (data.length || 1),
        ),
      },
    };
  }
  if (Array.isArray(body['items'])) {
    const meta = (body['meta'] ?? {}) as Record<string, unknown>;
    const data = body['items'] as DataRecord[];
    return {
      data,
      meta: {
        total: Number(meta['total'] ?? data.length),
        page: Number(meta['page'] ?? 1),
        pageSize: Number(
          meta['pageSize'] ?? meta['limit'] ?? (data.length || 1),
        ),
      },
    };
  }
  if (Array.isArray(json)) {
    const data = json as DataRecord[];
    return {
      data,
      meta: {
        total: data.length,
        page: 1,
        pageSize: data.length || 1,
      },
    };
  }
  return { data: [], meta: { total: 0, page: 1, pageSize: 1 } };
}

function defaultParseItem(json: unknown): unknown {
  if (!json || typeof json !== 'object') return json;
  const o = json as Record<string, unknown>;
  if (o['data'] && typeof o['data'] === 'object' && !Array.isArray(o['data'])) {
    return o['data'];
  }
  return json;
}

function joinUrl(base: string, path: string): string {
  const b = base.endsWith('/') ? base.slice(0, -1) : base;
  const p = path.startsWith('/') ? path.slice(1) : path;
  return `${b}/${p}`;
}

export function createHttpStorageAdapter<T extends DataRecord = DataRecord>(
  options: HttpStoreOptions,
): StorageAdapter<T> {
  const {
    baseUrl,
    query = {},
    idField = 'id',
    geometryFields,
    geometryField,
    parseList = defaultParseList,
    parseItem = defaultParseItem,
    serializeBody = (rec) => rec,
    fetch: customFetch,
  } = options;

  const resolvedGeomFields =
    geometryFields ?? (geometryField ? [geometryField] : undefined);
  const normalizeOpts = {
    idField,
    geometryFields: resolvedGeomFields,
  };

  const pageKey = query.page ?? 'page';
  const limitKey = query.pageSize ?? 'limit';
  const searchKey = query.search ?? 'q';

  const doFetch =
    customFetch ??
    ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));

  async function request(url: string, init?: RequestInit): Promise<unknown> {
    const res = await doFetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    if (res.status === 204) return undefined;
    const text = await res.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  function buildListUrl(q?: PageQuery): string {
    const url = new URL(baseUrl, 'http://localhost');
    if (q?.page != null) {
      url.searchParams.set(pageKey, String(q.page));
    }
    if (q?.pageSize != null) {
      const ps = q.pageSize === 'all' ? -1 : q.pageSize;
      url.searchParams.set(limitKey, String(ps));
    }
    if (q?.search) {
      url.searchParams.set(searchKey, q.search);
    }
    if (q?.sort) {
      url.searchParams.set('sortBy', q.sort.field);
      url.searchParams.set('sortOrder', q.sort.dir);
    }
    if (q?.point) {
      url.searchParams.set('point', q.point.join(','));
    }
    if (q?.bbox) {
      url.searchParams.set('bbox', q.bbox.join(','));
    }
    if (q?.filter) {
      for (const [k, v] of Object.entries(q.filter)) {
        if (v != null) {
          url.searchParams.set(
            k,
            Array.isArray(v) ? v.join(',') : typeof v === 'object' ? JSON.stringify(v) : String(v),
          );
        }
      }
    }
    const relative = url.pathname + url.search;
    if (baseUrl.startsWith('http://') || baseUrl.startsWith('https://')) {
      return url.toString();
    }
    return relative;
  }

  const adapter: StorageAdapter<T> = {
    async list(q?: PageQuery): Promise<PageResult<T>> {
      const url = buildListUrl(q);
      const json = await request(url);
      const parsed = parseList(json);
      const rawItems = parsed.data;
      const items = rawItems
        .map((row) => toRecord(row, normalizeOpts))
        .filter((r): r is T => r != null);
      const page = q?.page ?? parsed.meta.page ?? 1;
      const pageSize =
        q?.pageSize === 'all'
          ? items.length
          : (q?.pageSize ?? parsed.meta.pageSize ?? items.length);
      const total = parsed.meta.total ?? items.length;
      return { items, total, page, pageSize };
    },

    async get(id: ID): Promise<T | undefined> {
      try {
        const json = await request(joinUrl(baseUrl, String(id)));
        const raw = parseItem(json);
        if (!raw || typeof raw !== 'object') return undefined;
        return (toRecord(raw as Partial<DataRecord>, normalizeOpts) ?? undefined) as
          | T
          | undefined;
      } catch (err) {
        if (err instanceof Error && err.message.includes('404')) {
          return undefined;
        }
        throw err;
      }
    },

    async create(patch: Partial<T>): Promise<T> {
      const body = { ...(patch as DataRecord) };
      if (body.id == null) body.id = getUUIDv4();
      const payload = serializeBody(body);
      const json = await request(baseUrl, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return (
        (toRecord(parseItem(json ?? body), normalizeOpts) ?? body) as T
      );
    },

    async update(patch: Partial<T> & RecordId): Promise<T> {
      const body = { ...(patch as DataRecord) };
      const payload = serializeBody(body);
      const json = await request(joinUrl(baseUrl, String(patch.id)), {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return (
        (toRecord(parseItem(json ?? body), normalizeOpts) ?? body) as T
      );
    },

    async delete(id: ID): Promise<void> {
      await request(joinUrl(baseUrl, String(id)), { method: 'DELETE' });
    },

    async batchCreate(records: Partial<T>[]): Promise<T[]> {
      const results: T[] = [];
      for (const rec of records) {
        results.push(await this.create(rec));
      }
      return results;
    },

    async batchUpdate(records: (Partial<T> & RecordId)[]): Promise<T[]> {
      const results: T[] = [];
      for (const rec of records) {
        results.push(await this.update(rec));
      }
      return results;
    },

    async batchDelete(ids: ID[]): Promise<void> {
      for (const id of ids) {
        await this.delete(id);
      }
    },
  };

  return adapter;
}
