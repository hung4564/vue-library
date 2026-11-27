import { getDatasetDebugApi } from '@hungpvq/map-debug/dataset';
import { registerDebugTab } from '@hungpvq/react-shared-log';

import { PanelDatasetMenuViewer } from './ui/PanelDatasetMenuViewer';

export function registerDatasetDebugTab(): () => void {
  return registerDebugTab({
    id: 'dataset',
    label: 'Dataset',
    order: 10,
    hidden: () => !getDatasetDebugApi(),
    component: PanelDatasetMenuViewer,
  });
}
