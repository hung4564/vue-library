<script setup lang="ts">
import { loadAllDataManagementDemoDatasets } from '@hungpvq/demo-map-datasets';
import type { MapSimple } from '@hungpvq/map-core';
import { getUUIDv4 } from '@hungpvq/shared';
import {
  BaseMapCard,
  BaseMapControl,
  EventManagementControl,
  Map,
  WorkerControl,
} from '@hungpvq/vue-map-core';
import {
  ComponentManagementControl,
  IdentifyControl,
  LayerControl,
} from '@hungpvq/vue-map-dataset';
import {
  DevtoolsControl,
  installDatasetDebug,
} from '@hungpvq/vue-map-devtools';
import { DrawControl } from '@hungpvq/vue-map-draw';
import { onMounted, ref } from 'vue';

import DemoHelpPanel from '../../components/DemoHelpPanel.vue';
import DemoLanguageControl from '../../components/DemoLanguageControl.vue';
import WorkflowPromptDialog from '../../components/WorkflowPromptDialog.vue';
import { addDatasetToMap } from '../../data/dataset-utils';
import AsideControl from '../../layout/aside-control.vue';

const mapId = ref(getUUIDv4());

async function onMapLoaded(map: MapSimple) {
  await loadAllDataManagementDemoDatasets(map, addDatasetToMap, 'vue');
}

onMounted(() => {
  installDatasetDebug();
});
</script>

<template>
  <Map
    @mapLoaded="onMapLoaded"
    :mapId="mapId"
  >
    <DevtoolsControl position="bottom-right" />
    <DemoLanguageControl />
    <AsideControl position="top-left" />
    <BaseMapControl
      position="bottom-left"
      default-base-map="Google Satellite"
    />
    <LayerControl
      position="top-left"
      show
    >
      <template #endList="{ mapId: mid }">
        <BaseMapCard :mapId="mid" />
      </template>
    </LayerControl>
    <ComponentManagementControl />
    <EventManagementControl position="top-left" />
    <IdentifyControl position="top-right" />
    <WorkerControl position="top-left" />
    <DrawControl position="top-right" />
    <DemoHelpPanel />
    <WorkflowPromptDialog :mapId="mapId" />
  </Map>
</template>
