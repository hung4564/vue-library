import { ensureMapMitt } from '@hungpvq/map-core';
import { findSiblingOrNearestLeaf, type IDataset } from '@hungpvq/map-dataset';
import { createDataManagementDrawBridge } from './draw-bridge';
import type { DataManagementComponent } from '@hungpvq/map-dataset/data-management';
import {
  DrawingType,
  ensureMapDrawStore,
  runDrawStart,
  type MapDrawEvent,
} from '@hungpvq/map-draw';

/**
 * Activates DrawControl on the map and feeds the completed/saved feature
 * directly into the target dataset's DataManagement pipeline (validation,
 * draft/store, history, sync).
 */
export function startMapDrawForDataset(
  mapId: string,
  targetDataset: IDataset,
  options?: { drawSupports?: string[] },
) {
  const dm = findSiblingOrNearestLeaf<DataManagementComponent<any>>(
    targetDataset,
    (d) => d.type === 'data-management',
  );
  if (!dm) return;

  const drawStore = ensureMapDrawStore(mapId);
  const mitt = ensureMapMitt<MapDrawEvent>(mapId);
  const bridge = createDataManagementDrawBridge(dm, { targetDataset });

  const isDraft = Boolean(dm.isDraft);
  const drawConfig: any = {
    drawSupports: options?.drawSupports ?? [
      DrawingType.POINT,
      DrawingType.LINE_STRING,
      DrawingType.POLYGON,
    ],
    cleanAfterDone: true,
    ...bridge,
  };

  if (isDraft) {
    drawConfig.draft = { show: true };
    drawConfig.commit = () => dm.commit?.();
    drawConfig.discard = (item: any) => dm.discard?.(item?.id);
    drawConfig.getDraftItems = () => {
      const drafts = dm.getDraftItems?.() ?? [];
      return drafts.map((d: any) => ({
        id: d.id,
        status: d.status,
        original: d.original
          ? {
              type: 'Feature',
              id: d.id,
              geometry: d.original.geometry,
              properties: d.original,
            }
          : undefined,
        modified: d.modified
          ? {
              type: 'Feature',
              id: d.id,
              geometry: d.modified.geometry,
              properties: d.modified,
            }
          : undefined,
      }));
    };
  }

  runDrawStart(drawStore, mitt, drawConfig, mapId);
}
