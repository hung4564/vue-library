import './app.module.css';

import {
  DEMO_DATASET_DATA_MANAGEMENT_KEY,
  DEMO_DATASET_SOURCE_VIEWER_KEY,
} from '@hungpvq/demo-map-datasets';
import { bootstrapMapTheme } from '@hungpvq/map-core/theme';
import { UniversalRegistry } from '@hungpvq/react-map-core';
import { Outlet } from 'react-router';

import { DatasetDataManagementViewer } from '../components/DatasetDataManagementViewer';
import { DatasetSourceViewer } from '../components/DatasetSourceViewer';

bootstrapMapTheme('auto');

UniversalRegistry.registerComponent(
  DEMO_DATASET_SOURCE_VIEWER_KEY,
  DatasetSourceViewer,
);
UniversalRegistry.registerComponent(
  DEMO_DATASET_DATA_MANAGEMENT_KEY,
  DatasetDataManagementViewer,
);

export function App() {
  return (
    <div className="app">
      <Outlet />
    </div>
  );
}

export default App;
