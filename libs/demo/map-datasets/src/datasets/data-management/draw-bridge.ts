import { getMap } from '@hungpvq/map-core';
import { getUUIDv4 } from '@hungpvq/shared';
import type { Feature, Geometry } from 'geojson';

import {
  handleMultiIdentify,
  type IIdentifyView,
  resolveIdentifyFeatures,
} from '@hungpvq/map-dataset/identify';
import {
  findSiblingOrNearestLeaf,
  isDatasetSourceMap,
} from '@hungpvq/map-dataset';
import type { DataRecord } from '@hungpvq/map-dataset/adapters';
import {
  toFeatureCollection,
  type DataManagementComponent,
  type DataManagementDrawBridge,
  type DataManagementDrawBridgeOptions,
} from '@hungpvq/map-dataset/data-management';

/**
 * Factory creating a DataManagementDrawBridge connecting DataManagement
 * to map-draw (MapDrawOption/MapDrawAction).
 */
export function createDataManagementDrawBridge<
  T extends DataRecord = DataRecord,
>(
  dm: DataManagementComponent<T>,
  options?: DataManagementDrawBridgeOptions<T>,
): DataManagementDrawBridge<T> {
  const defaultToFeature = (rec: T): Feature => {
    const fid = (rec.id != null ? rec.id : getUUIDv4()) as string | number;
    if ('geometry' in rec && rec.geometry) {
      return {
        type: 'Feature',
        id: fid,
        geometry: rec.geometry as Geometry,
        properties: { ...rec },
      };
    }
    return {
      type: 'Feature',
      id: fid,
      geometry: { type: 'Point', coordinates: [0, 0] },
      properties: { ...rec },
    };
  };

  const defaultToRecord = (feat: Feature): Partial<T> => {
    const props = feat.properties ?? {};
    return {
      id: feat.id,
      name:
        props['name'] ||
        `Drawn ${feat.geometry?.type ?? 'Feature'} ${Date.now()
          .toString()
          .slice(-4)}`,
      category: props['category'] || 'Custom',
      ...props,
      geometry: feat.geometry,
    } as unknown as Partial<T>;
  };

  const toFeature = options?.toFeature ?? defaultToFeature;
  const toRecord = options?.toRecord ?? defaultToRecord;
  const tol = options?.tolerancePx ?? 12;

  return {
    async selectFeature(
      props: { point: [number, number] },
      context: { mapId: string },
    ): Promise<Feature | undefined> {
      const map = getMap(context.mapId);
      const targetDataset = options?.targetDataset;

      // 1. Query via Identify subsystem (handleMultiIdentify - exactly as in IdentifyControl)
      const target =
        targetDataset ?? (dm as any).dataset ?? dm.getParent?.() ?? dm;
      const identifyView = findSiblingOrNearestLeaf<IIdentifyView>(
        target,
        (d) => d.type === 'identify',
      );

      if (
        identifyView &&
        map &&
        typeof (map as any).project === 'function'
      ) {
        try {
          const screen = map.project(props.point as [number, number]);
          const results = await handleMultiIdentify(
            [identifyView],
            context.mapId,
            [screen.x, screen.y],
            { selectThreshold: tol },
          );

          for (const res of results) {
            if (res.features && res.features.length > 0) {
              const firstRow = res.features[0];
              const rawFeature = (firstRow as any).feature;
              const hitId =
                firstRow.id ??
                rawFeature?.id ??
                (firstRow.data as any)?.id;

              if (hitId != null) {
                let rec = await dm.get(hitId as any);
                if (!rec && typeof hitId === 'string' && !isNaN(Number(hitId))) {
                  rec = await dm.get(Number(hitId) as any);
                } else if (!rec && typeof hitId === 'number') {
                  rec = await dm.get(String(hitId) as any);
                }
                if (rec) {
                  return await toFeature(rec);
                }
              }

              // Geometry enrichment through identify.getFeature
              if (typeof res.identify.getFeature === 'function') {
                const featRes = await res.identify.getFeature({
                  id: hitId ?? rawFeature?.id ?? '',
                  feature: rawFeature ?? {
                    type: 'Feature',
                    id: hitId,
                    properties: (firstRow.data as any) ?? {},
                    geometry: { type: 'Point', coordinates: props.point },
                  },
                });
                if (featRes && featRes[0]) return featRes[0];
              }

              // Resolve via source geometry resolver
              if (rawFeature) {
                const resolved = await resolveIdentifyFeatures(res.identify, [
                  rawFeature,
                ]);
                if (resolved && resolved[0]) return resolved[0];
              }

              // Direct feature from identify row data if dm.get was not found
              if (firstRow.data && (firstRow.data as any).geometry) {
                return {
                  type: 'Feature',
                  id: hitId,
                  geometry: (firstRow.data as any).geometry,
                  properties: { ...firstRow.data },
                };
              }
            }
          }
        } catch {
          return undefined;
        }
      }

      return undefined;
    },

    async addFeature(
      feature: Feature,
      context: { mapId: string },
    ): Promise<T | void> {
      const record = await toRecord(feature);
      return await dm.create(record, {
        source: 'draw',
        mapId: context.mapId,
      });
    },

    async updateFeature(
      feature: Feature,
      context: { mapId: string },
    ): Promise<T | void> {
      const patch = await toRecord(feature);
      const id = feature.id ?? (patch as any).id;
      if (id != null) {
        return await dm.update({ ...patch, id } as any, {
          source: 'draw',
          mapId: context.mapId,
        });
      }
    },

    async deleteFeature(
      feature: Feature,
      context: { mapId: string },
    ): Promise<void> {
      const id = feature.id ?? (feature.properties as any)?.id;
      if (id != null) {
        await dm.delete(id as any, {
          source: 'draw',
          mapId: context.mapId,
        });
      }
    },

    async redraw(mapId: string): Promise<void> {
      if (typeof dm.redraw === 'function') {
        await dm.redraw(mapId);
      } else {
        const map = getMap(mapId);
        if (map) {
          const targetDataset = options?.targetDataset;
          const source = targetDataset
            ? findSiblingOrNearestLeaf(
                targetDataset,
                (d) => d.type === 'source',
              )
            : undefined;
          if (source && isDatasetSourceMap(source)) {
            const { items } = await dm.list({ pageSize: 'all' });
            await source.updateData?.(map, toFeatureCollection(items));
          }
        }
      }
    },
  };
}
