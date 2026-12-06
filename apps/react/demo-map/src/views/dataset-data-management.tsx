import { loadAllDataManagementDemoDatasets } from '@hungpvq/demo-map-datasets';
import type { MapSimple } from '@hungpvq/map-core';
import {
  BaseMapCard,
  BaseMapControl,
  EventManagementControl,
  Map,
  WorkerControl,
} from '@hungpvq/react-map-core';
import {
  ComponentManagementControl,
  IdentifyControl,
  LayerControl,
} from '@hungpvq/react-map-dataset';
import {
  DevtoolsControl,
  installDatasetDebug,
} from '@hungpvq/react-map-devtools';
import { DrawControl } from '@hungpvq/react-map-draw';
import { getUUIDv4 } from '@hungpvq/shared';
import { useCallback, useEffect, useRef } from 'react';

import { DemoHelpPanel } from '../components/DemoHelpPanel';
import { DemoLanguageControl } from '../components/DemoLanguageControl';
import { MapPageShell } from '../components/MapPageShell';
import { WorkflowPromptDialog } from '../components/WorkflowPromptDialog';
import { addDatasetToMap } from '../data/dataset-utils';
import { AsideControl } from '../layout/AsideControl';

export function DatasetDataManagementPage() {
  const mapIdRef = useRef<string>(getUUIDv4());

  useEffect(() => {
    installDatasetDebug();
  }, []);

  const onMapLoaded = useCallback(async (map: MapSimple) => {
    await loadAllDataManagementDemoDatasets(map, addDatasetToMap, 'react');
  }, []);

  return (
    <MapPageShell>
      <Map
        mapId={mapIdRef.current}
        onMapLoaded={onMapLoaded}
      >
        <DevtoolsControl position="bottom-right" />
        <DemoLanguageControl />
        <AsideControl position="top-left" />
        <BaseMapControl
          position="bottom-left"
          defaultBaseMap="Google Satellite"
        />
        <LayerControl
          position="top-left"
          show
          endList={({ mapId: mid }) => <BaseMapCard mapId={mid} />}
        />
        <ComponentManagementControl />
        <EventManagementControl position="top-left" />
        <IdentifyControl position="top-right" />
        <WorkerControl position="top-left" />
        <DrawControl position="top-right" />
        <DemoHelpPanel />
        <WorkflowPromptDialog mapId={mapIdRef.current} />
      </Map>
    </MapPageShell>
  );
}
