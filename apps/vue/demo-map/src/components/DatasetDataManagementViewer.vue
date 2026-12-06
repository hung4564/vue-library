<script lang="ts">
export default { name: 'demo-dataset-data-management-viewer' };
</script>

<script setup lang="ts">
import { registerDemoDataManagementLocales } from '@hungpvq/demo-map-datasets';
import {
  findPartByType,
  findRoot,
  type IDataset,
  registerMapDatasetBuiltinLocales,
} from '@hungpvq/map-dataset';
import { fitBounds, isValidBbox } from '@hungpvq/map-core';
import type { DataRecord } from '@hungpvq/map-dataset/adapters';
import type { DataManagementComponent } from '@hungpvq/map-dataset/data-management';
import { DraggableItemModal, DraggableItemPopup } from '@hungpvq/vue-draggable';
import { ModuleContainer, useLang, useMap } from '@hungpvq/vue-map-core';
import {
  BaseButton,
  InputSelect,
  InputText,
  InputTextarea,
  List,
  ListItem,
} from '@hungpvq/vue-ui-core';
import { computed, onMounted, reactive, ref, watch } from 'vue';

type PlaceRecord = DataRecord & {
  id: string;
  name: string;
  category?: string;
  description?: string;
};

const CATEGORY_OPTIONS = [
  { value: 'Park', text: 'Park' },
  { value: 'Lake', text: 'Lake' },
  { value: 'Historical', text: 'Historical' },
  { value: 'Architecture', text: 'Architecture' },
  { value: 'Restaurant', text: 'Restaurant' },
  { value: 'Cafe', text: 'Cafe' },
];

const props = defineProps<{
  dataset?: IDataset;
  mapId?: string;
  title?: string;
}>();

const emit = defineEmits<{ close: [] }>();
const { moduleContainerProps, mapId, callMap } = useMap(props);
const show = ref(true);

const { trans, registerLocale } = useLang(mapId.value);
registerMapDatasetBuiltinLocales(mapId.value, registerLocale);
registerDemoDataManagementLocales(mapId.value, registerLocale);

const dm = computed<DataManagementComponent<PlaceRecord> | undefined>(() => {
  if (!props.dataset) return undefined;
  const direct = findPartByType(props.dataset, 'data-management');
  if (direct) return direct as DataManagementComponent<PlaceRecord>;
  const root = findRoot(props.dataset);
  return findPartByType(root, 'data-management') as
    DataManagementComponent<PlaceRecord> | undefined;
});

const history = computed(() => dm.value?.getHistoryManager());
const hasHistory = computed(() => !!history.value);

const placesList = ref<PlaceRecord[]>([]);
const canUndo = ref(false);
const canRedo = ref(false);
const checkpoints = ref<string[]>([]);
const selectedCheckpoint = ref('');
const notification = ref('');
const draftCount = ref(0);

const checkpointItems = computed(() =>
  checkpoints.value.map((cp) => ({ value: cp, text: cp })),
);

function onClose() {
  show.value = false;
  emit('close');
}

function updateHistoryFlags() {
  if (history.value) {
    canUndo.value = history.value.canUndo();
    canRedo.value = history.value.canRedo();
    checkpoints.value = history.value.getCheckpoints().map((c) => c.name);
  }
}

function updateDraftFlags() {
  if (dm.value && typeof dm.value.getDraftItems === 'function') {
    draftCount.value = dm.value.getDraftItems().length;
  } else {
    draftCount.value = 0;
  }
}

async function refreshItems() {
  if (!dm.value) return;
  const res = await dm.value.list({ pageSize: 'all' });
  placesList.value = res.items;
  updateHistoryFlags();
  updateDraftFlags();
}

async function refreshAndSync(map?: { id?: string }) {
  await refreshItems();
  if (map?.id) {
    await dm.value?.redraw(map.id);
  }
}

watch(
  dm,
  async (comp, oldComp) => {
    if (oldComp) {
      oldComp.off?.('record:created', refreshItems);
      oldComp.off?.('record:updated', refreshItems);
      oldComp.off?.('record:deleted', refreshItems);
      oldComp.off?.('batch:created', refreshItems);
      oldComp.off?.('batch:updated', refreshItems);
      oldComp.off?.('batch:deleted', refreshItems);
      oldComp.off?.('draft:committed', refreshItems);
      oldComp.off?.('draft:discarded', refreshItems);
      oldComp.off?.('draft:changed', updateDraftFlags);
      oldComp.off?.('history:changed', updateHistoryFlags);
    }
    if (!comp) return;
    await refreshItems();
    comp.on?.('record:created', refreshItems);
    comp.on?.('record:updated', refreshItems);
    comp.on?.('record:deleted', refreshItems);
    comp.on?.('batch:created', refreshItems);
    comp.on?.('batch:updated', refreshItems);
    comp.on?.('batch:deleted', refreshItems);
    comp.on?.('draft:committed', refreshItems);
    comp.on?.('draft:discarded', refreshItems);
    comp.on?.('draft:changed', updateDraftFlags);
    comp.on?.('history:changed', updateHistoryFlags);
  },
  { immediate: true },
);

function getDatasetCenter(): [number, number] {
  const coords: [number, number][] = [];
  for (const p of placesList.value) {
    if (p.geometry?.type === 'Point' && Array.isArray(p.geometry.coordinates)) {
      coords.push(p.geometry.coordinates as [number, number]);
    }
  }
  if (coords.length > 0) {
    const avgLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;
    const avgLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
    return [avgLng, avgLat];
  }

  if (props.dataset) {
    const bound = findPartByType(props.dataset, 'bound') as
      { getData?: () => unknown } | undefined;
    const bData = bound?.getData?.();
    if (isValidBbox(bData)) {
      return [(bData[0] + bData[2]) / 2, (bData[1] + bData[3]) / 2];
    }
    const root = findRoot(props.dataset);
    const rootBound = findPartByType(root, 'bound') as
      { getData?: () => unknown } | undefined;
    const rData = rootBound?.getData?.();
    if (isValidBbox(rData)) {
      return [(rData[0] + rData[2]) / 2, (rData[1] + rData[3]) / 2];
    }
  }

  return [105.85, 21.03];
}

async function onBatchImport10() {
  if (!dm.value) return;
  const [baseLng, baseLat] = getDatasetCenter();
  const points = Array.from({ length: 10 }).map((_, i) => ({
    name: `Batch Place ${i + 1}`,
    category: 'Park',
    geometry: {
      type: 'Point' as const,
      coordinates: [
        baseLng + (Math.random() - 0.5) * 0.05,
        baseLat + (Math.random() - 0.5) * 0.05,
      ],
    },
  }));
  callMap(async (map) => {
    await dm.value?.batchCreate(points, { source: 'batch', mapId: map?.id });
    await refreshAndSync(map);
  });
}

async function onBatchClear() {
  if (!dm.value) return;
  const res = await dm.value.list({ pageSize: 'all' });
  const ids = res.items
    .map((i) => i.id)
    .filter((id): id is string => typeof id === 'string');
  if (ids.length > 0) {
    callMap(async (map) => {
      await dm.value?.batchDelete(ids);
      await refreshAndSync(map);
    });
  }
}

async function onUndo() {
  if (!dm.value) return;
  callMap(async (map) => {
    await dm.value?.undo();
    await refreshAndSync(map);
  });
}

async function onRedo() {
  if (!dm.value) return;
  callMap(async (map) => {
    await dm.value?.redo();
    await refreshAndSync(map);
  });
}

function onSaveCheckpoint() {
  if (!dm.value) return;
  const name = `CP ${new Date().toLocaleTimeString()}`;
  dm.value.createCheckpoint(name);
  updateHistoryFlags();
}

async function onRollbackCheckpoint() {
  if (!dm.value || !selectedCheckpoint.value) return;
  callMap(async (map) => {
    await dm.value?.rollbackToCheckpoint(selectedCheckpoint.value);
    await refreshAndSync(map);
  });
}

async function onCommitDraft() {
  if (!dm.value) return;
  callMap(async (map) => {
    await dm.value?.commit();
    await refreshAndSync(map);
  });
}

async function onDiscardDraft() {
  if (!dm.value) return;
  callMap(async (map) => {
    await dm.value?.discard(undefined);
    await refreshAndSync(map);
  });
}

// Modal State
const modalState = reactive({
  show: false,
  title: 'Add Place',
  isEdit: false,
  resolve: null as ((val: Partial<PlaceRecord> | false) => void) | null,
  form: {
    id: '',
    name: '',
    category: 'Park',
    description: '',
    lng: 105.85,
    lat: 21.03,
  },
});

function openFormModal(options: {
  title: string;
  isEdit: boolean;
  record?: Partial<PlaceRecord>;
  resolve?: (val: Partial<PlaceRecord> | false) => void;
}) {
  modalState.title = options.title;
  modalState.isEdit = options.isEdit;
  modalState.resolve = options.resolve ?? null;
  const rec = options.record ?? {};
  modalState.form.id = rec.id ?? '';
  modalState.form.name = rec.name ?? '';
  modalState.form.category = rec.category ?? 'Park';
  modalState.form.description = rec.description ?? '';
  if (rec.geometry?.type === 'Point') {
    modalState.form.lng = (rec.geometry.coordinates as [number, number])[0];
    modalState.form.lat = (rec.geometry.coordinates as [number, number])[1];
  } else {
    const [centerLng, centerLat] = getDatasetCenter();
    modalState.form.lng = centerLng;
    modalState.form.lat = centerLat;
  }
  modalState.show = true;
}

function cancelModal() {
  modalState.show = false;
  if (modalState.resolve) {
    modalState.resolve(false);
    modalState.resolve = null;
  }
}

async function confirmModal() {
  const [defaultLng, defaultLat] = getDatasetCenter();
  const lngNum = Number(modalState.form.lng);
  const latNum = Number(modalState.form.lat);
  const result: Partial<PlaceRecord> = {
    name: modalState.form.name,
    category: modalState.form.category,
    description: modalState.form.description,
    geometry: {
      type: 'Point',
      coordinates: [
        Number.isFinite(lngNum) ? lngNum : defaultLng,
        Number.isFinite(latNum) ? latNum : defaultLat,
      ],
    },
  };
  if (modalState.form.id) {
    result.id = modalState.form.id;
  }
  modalState.show = false;

  if (modalState.resolve) {
    modalState.resolve(result);
    modalState.resolve = null;
    return;
  }

  if (!dm.value) return;
  callMap(async (map) => {
    try {
      if (modalState.isEdit && modalState.form.id) {
        await dm.value?.update(result as PlaceRecord, {
          source: 'modal',
          mapId: map?.id,
        });
      } else {
        await dm.value?.create(result, {
          source: 'modal',
          mapId: map?.id,
        });
      }
      await refreshAndSync(map);
    } catch (err: unknown) {
      notification.value = (err as Error)?.message || 'Operation failed';
      setTimeout(() => {
        notification.value = '';
      }, 5000);
    }
  });
}

function onManualCreate() {
  openFormModal({
    title: trans.value('map.data-management.modal-add-title'),
    isEdit: false,
  });
}

function onEditItem(item: PlaceRecord) {
  openFormModal({
    title: `${trans.value('map.data-management.modal-edit-title')}: ${item.name}`,
    isEdit: true,
    record: item,
  });
}

async function onDeleteItem(id: string) {
  if (!dm.value) return;
  callMap(async (map) => {
    await dm.value?.delete(id, { source: 'viewer', mapId: map?.id });
    await refreshAndSync(map);
  });
}

function onFillBound() {
  const features = placesList.value
    .filter(
      (
        p,
      ): p is PlaceRecord & {
        geometry: NonNullable<PlaceRecord['geometry']>;
      } => !!p.geometry,
    )
    .map((p) => ({
      type: 'Feature' as const,
      geometry: p.geometry,
      properties: p,
    }));
  if (features.length === 0) return;
  callMap((map) => {
    fitBounds(map, {
      type: 'FeatureCollection',
      features,
    });
  });
}

function onFillBoundItem(item: PlaceRecord) {
  const geom = item.geometry;
  if (!geom) return;
  callMap((map) => {
    fitBounds(map, geom);
  });
}

onMounted(() => {
  refreshItems();
});
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps">
    <template #draggable="bind">
      <DraggableItemPopup
        v-bind="bind"
        :show="show"
        :width="440"
        :height="560"
        :title="
          title ||
          (dataset?.getName?.()
            ? `${trans('map.data-management.title')}: ${dataset.getName()}`
            : trans('map.data-management.title'))
        "
        @close="onClose"
        @update:show="(v) => !v && onClose()"
      >
        <template #title>
          {{
            title ||
            (dataset?.getName?.()
              ? `${trans('map.data-management.title')}: ${dataset.getName()}`
              : trans('map.data-management.title'))
          }}
        </template>
        <div class="dataset-dm-body">
          <!-- Section 1: Data Actions & Batch Operations -->
          <div class="dataset-dm-section">
            <span class="dataset-dm-section-label">
              {{ trans('map.data-management.section-actions') }}
            </span>
            <div
              v-if="notification"
              class="dataset-dm-notification"
            >
              <strong>{{ notification }}</strong>
            </div>
            <div class="dataset-dm-row">
              <BaseButton
                size="small"
                variant="filled"
                @click="onManualCreate"
              >
                {{ trans('map.data-management.action-create') }}
              </BaseButton>
              <BaseButton
                size="small"
                variant="outlined"
                @click="onBatchImport10"
              >
                {{ trans('map.data-management.action-import') }}
              </BaseButton>
              <BaseButton
                size="small"
                variant="outlined"
                :disabled="placesList.length === 0"
                @click="onBatchClear"
              >
                {{ trans('map.data-management.action-clear-all') }}
              </BaseButton>
            </div>
          </div>

          <!-- Section 2: History & Checkpoints -->
          <div
            v-if="hasHistory"
            class="dataset-dm-section"
          >
            <span class="dataset-dm-section-label">
              {{ trans('map.data-management.section-history') }}
            </span>
            <div class="dataset-dm-row">
              <BaseButton
                size="small"
                variant="outlined"
                :disabled="!canUndo"
                @click="onUndo"
              >
                {{ trans('map.data-management.action-undo') }}
              </BaseButton>
              <BaseButton
                size="small"
                variant="outlined"
                :disabled="!canRedo"
                @click="onRedo"
              >
                {{ trans('map.data-management.action-redo') }}
              </BaseButton>
              <BaseButton
                size="small"
                variant="outlined"
                @click="onSaveCheckpoint"
              >
                {{ trans('map.data-management.action-save-checkpoint') }}
              </BaseButton>
            </div>

            <div
              v-if="checkpoints.length > 0"
              class="dataset-dm-checkpoint-row"
            >
              <InputSelect
                v-model="selectedCheckpoint"
                :items="checkpointItems"
                :label="trans('map.data-management.checkpoint-label')"
              />
              <BaseButton
                variant="filled"
                :disabled="!selectedCheckpoint"
                @click="onRollbackCheckpoint"
              >
                {{ trans('map.data-management.action-rollback') }}
              </BaseButton>
            </div>
          </div>

          <!-- Section 3: Draft Buffer -->
          <div
            v-if="draftCount > 0"
            class="dataset-dm-section"
          >
            <span class="dataset-dm-section-label">
              {{
                trans('map.data-management.section-draft', {
                  count: draftCount,
                })
              }}
            </span>
            <div class="dataset-dm-row">
              <BaseButton
                size="small"
                variant="filled"
                @click="onCommitDraft"
              >
                {{ trans('map.data-management.action-commit') }}
              </BaseButton>
              <BaseButton
                size="small"
                variant="outlined"
                @click="onDiscardDraft"
              >
                {{ trans('map.data-management.action-discard') }}
              </BaseButton>
            </div>
          </div>

          <!-- Section 4: Places List -->
          <div class="dataset-dm-section">
            <div class="dataset-dm-header-row">
              <span class="dataset-dm-section-label">
                {{
                  trans('map.data-management.section-items', {
                    count: placesList.length,
                  })
                }}
              </span>
              <div class="dataset-dm-row">
                <BaseButton
                  size="small"
                  variant="outlined"
                  :disabled="placesList.length === 0"
                  :title="trans('map.data-management.action-fill-bound')"
                  @click="onFillBound"
                >
                  {{ trans('map.data-management.action-fill-bound') }}
                </BaseButton>
                <BaseButton
                  size="small"
                  variant="filled"
                  @click="onManualCreate"
                >
                  {{ trans('map.data-management.action-add') }}
                </BaseButton>
              </div>
            </div>

            <List
              divided
              dense
            >
              <ListItem
                v-for="item in placesList"
                :key="item.id"
                dense
                :interactive="false"
              >
                <div>
                  <strong>{{ item.name }}</strong>
                  <div v-if="item.category">
                    <small>{{ item.category }}</small>
                  </div>
                </div>
                <template #suffix>
                  <BaseButton
                    size="small"
                    variant="text"
                    :title="trans('map.data-management.action-zoom')"
                    @click="onFillBoundItem(item)"
                  >
                    {{ trans('map.data-management.action-zoom') }}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="text"
                    :title="trans('map.data-management.action-edit')"
                    @click="onEditItem(item)"
                  >
                    {{ trans('map.data-management.action-edit') }}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="text"
                    :title="trans('map.data-management.action-delete')"
                    @click="onDeleteItem(item.id)"
                  >
                    {{ trans('map.data-management.action-delete') }}
                  </BaseButton>
                </template>
              </ListItem>
              <ListItem
                v-if="placesList.length === 0"
                dense
                :interactive="false"
              >
                <small>{{ trans('map.data-management.empty-records') }}</small>
              </ListItem>
            </List>
          </div>
        </div>
      </DraggableItemPopup>

      <!-- Modal Dialog for Workflow onPrompt using DraggableItemModal -->
      <DraggableItemModal
        :container-id="bind.containerId"
        :show="modalState.show"
        :title="modalState.title"
        :width="380"
        :height="380"
        @close="cancelModal"
        @update:show="
          (val) => {
            if (!val) cancelModal();
          }
        "
      >
        <div class="dataset-dm-modal-body">
          <form @submit.prevent="confirmModal">
            <InputText
              :label="trans('map.data-management.field-name')"
              v-model="modalState.form.name"
              :placeholder="trans('map.data-management.field-name-placeholder')"
              required
            />
            <InputSelect
              :label="trans('map.data-management.field-category')"
              v-model="modalState.form.category"
              :items="CATEGORY_OPTIONS"
            />
            <InputTextarea
              :label="trans('map.data-management.field-description')"
              v-model="modalState.form.description"
              rows="2"
              :placeholder="trans('map.data-management.field-desc-placeholder')"
            />
            <InputText
              :label="trans('map.data-management.field-lng')"
              v-model.number="modalState.form.lng"
              type="number"
              step="0.0001"
            />
            <InputText
              :label="trans('map.data-management.field-lat')"
              v-model.number="modalState.form.lat"
              type="number"
              step="0.0001"
            />

            <div class="dataset-dm-modal-actions">
              <BaseButton
                variant="text"
                size="small"
                @click="cancelModal"
              >
                {{ trans('map.data-management.action-cancel') }}
              </BaseButton>
              <BaseButton
                type="submit"
                variant="filled"
                size="small"
              >
                {{ trans('map.data-management.action-save') }}
              </BaseButton>
            </div>
          </form>
        </div>
      </DraggableItemModal>
    </template>
  </ModuleContainer>
</template>

<style scoped>
.dataset-dm-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 12px 14px;
  overflow-y: auto;
  max-height: 480px;
}

.dataset-dm-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dataset-dm-section-label {
  font-size: var(--map-font-size-sm, 12px);
  font-weight: var(--map-font-weight-semibold, 600);
}

.dataset-dm-notification {
  font-size: 12px;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 4px;
  padding: 6px 10px;
}

.dataset-dm-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dataset-dm-subrow {
  margin-top: 4px;
}

.dataset-dm-checkpoint-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.dataset-dm-checkpoint-row > :first-child {
  flex: 1;
}

.dataset-dm-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dataset-dm-modal-body {
  padding: 12px;
}

.dataset-dm-modal-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}
</style>
