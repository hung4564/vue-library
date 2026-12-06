/**
 * Public entry for `@hungpvq/map-dataset/data-management`.
 * Named exports only — see libs/map-core/docs/core/stable-api.md.
 */
export { toFeatureCollection } from '../utils/feature-collection';

export {
  createDataManagement,
  createDataManagementBuilder,
  createDatasetPartDataManagement,
  DataManagementBuilder,
  isDataManagementView,
} from './dataset-part';

export type {
  DataManagementDrawBridge,
  DataManagementDrawBridgeOptions,
} from './draw-bridge';

export type {
  DataManagementComponent,
  DataManagementEvents,
  DataManagementOptions,
  DataManagementPart,
  DataManager,
  DataOperationOptions,
  DraftRecord,
  DraftStatus,
} from './types';
