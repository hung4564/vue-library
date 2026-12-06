import type { Feature } from 'geojson';

import type { DataRecord } from '../adapters/types';
import type { IDataset } from '../interfaces/dataset.base';

/**
 * Standard interface bridging DataManagement to map-draw or any drawing/editing tool.
 * Matches the `MapDrawAction` contract in `@hungpvq/map-draw` without creating a hard dependency.
 */
export interface DataManagementDrawBridge<T extends DataRecord = DataRecord> {
  /**
   * Hit-test a coordinate point to retrieve an existing feature from the dataset.
   */
  selectFeature: (
    props: { point: [number, number] },
    context: { mapId: string },
  ) => Promise<Feature | undefined>;

  /**
   * Persist a newly drawn feature to the dataset's DataManagement pipeline.
   */
  addFeature: (
    feature: Feature,
    context: { mapId: string },
  ) => Promise<T | void>;

  /**
   * Update an existing feature's geometry and properties.
   */
  updateFeature: (
    feature: Feature,
    context: { mapId: string },
  ) => Promise<T | void>;

  /**
   * Delete an existing feature by id.
   */
  deleteFeature: (
    feature: Feature,
    context: { mapId: string },
  ) => Promise<void>;

  /**
   * Trigger redrawing and synchronization of the sibling map source.
   */
  redraw: (mapId: string) => Promise<void> | void;
}

export interface DataManagementDrawBridgeOptions<
  T extends DataRecord = DataRecord,
> {
  targetDataset?: IDataset;
  toRecord?: (feature: Feature) => Partial<T> | Promise<Partial<T>>;
  toFeature?: (record: T) => Feature | Promise<Feature>;
  tolerancePx?: number;
}
