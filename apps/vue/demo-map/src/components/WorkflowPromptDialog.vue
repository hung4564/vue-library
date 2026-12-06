<script lang="ts">
export default { name: 'WorkflowPromptDialog' };
</script>

<script setup lang="ts">
import { ensureMapMitt } from '@hungpvq/map-core';
import { registerMapDatasetBuiltinLocales } from '@hungpvq/map-dataset';
import {
  registerDemoDataManagementLocales,
  type DemoPlaceRecord,
  type WorkflowPromptRequest,
} from '@hungpvq/demo-map-datasets';
import { DraggableItemModal } from '@hungpvq/vue-draggable';
import { useLang, useMap } from '@hungpvq/vue-map-core';
import {
  BaseButton,
  InputSelect,
  InputText,
  InputTextarea,
} from '@hungpvq/vue-ui-core';
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';

const CATEGORY_OPTIONS = [
  { value: 'Du lịch', text: 'Du lịch (Tourism)' },
  { value: 'Ẩm thực', text: 'Ẩm thực (Food)' },
  { value: 'Di tích', text: 'Di tích (Historical)' },
  { value: 'Kiến trúc', text: 'Kiến trúc (Architecture)' },
  { value: 'Chợ nổi', text: 'Chợ nổi (Floating Market)' },
  { value: 'Khác', text: 'Khác (Other)' },
];

const props = defineProps<{
  mapId?: string;
  containerId?: string;
}>();

const { mapId, dragId } = useMap(props);

const effectiveContainerId = computed(
  () => props.containerId || dragId.value,
);

const { trans, registerLocale } = useLang(mapId.value);
registerMapDatasetBuiltinLocales(mapId.value, registerLocale);
registerDemoDataManagementLocales(mapId.value, registerLocale);

const show = ref(false);
const activeRequest = ref<WorkflowPromptRequest<DemoPlaceRecord> | null>(null);
const validationError = ref('');

const form = reactive({
  name: '',
  category: 'Du lịch',
  description: '',
  coordText: '',
});

function handleWorkflowPrompt(req: WorkflowPromptRequest<DemoPlaceRecord>) {
  activeRequest.value = req;
  validationError.value = '';

  const rec = req.record || {};
  // For freshly drawn shapes, strip placeholder name so user enters real info
  const initialName =
    rec.name && !rec.name.startsWith('Drawn ') ? rec.name : '';
  form.name = initialName;
  form.category = rec.category || 'Du lịch';
  form.description = rec.description || '';

  if (rec.geometry?.type === 'Point' && Array.isArray(rec.geometry.coordinates)) {
    const [lng, lat] = rec.geometry.coordinates;
    form.coordText = `${lng.toFixed(5)}, ${lat.toFixed(5)}`;
  } else if (rec.geometry?.type) {
    form.coordText = rec.geometry.type;
  } else {
    form.coordText = '';
  }

  show.value = true;
}

function onCancel() {
  if (activeRequest.value) {
    activeRequest.value.resolve(null);
    activeRequest.value = null;
  }
  show.value = false;
  validationError.value = '';
}

function onConfirmDelete() {
  if (!activeRequest.value) return;
  activeRequest.value.resolve(activeRequest.value.record);
  activeRequest.value = null;
  show.value = false;
}

function onSubmitForm() {
  if (!activeRequest.value) return;

  const trimmedName = form.name.trim();
  if (!trimmedName || trimmedName.length < 3) {
    validationError.value =
      trans.value('map.data-management.workflow-validation-name-required') ||
      'Tên địa điểm phải có ít nhất 3 ký tự';
    return;
  }

  if (/^[0-9]+$/.test(trimmedName)) {
    validationError.value =
      trans.value('map.data-management.workflow-validation-name-numeric') ||
      'Tên địa điểm không được chỉ chứa chữ số';
    return;
  }

  const result: Partial<DemoPlaceRecord> = {
    ...activeRequest.value.record,
    name: trimmedName,
    category: form.category,
    description: form.description.trim(),
  };

  activeRequest.value.resolve(result);
  activeRequest.value = null;
  show.value = false;
  validationError.value = '';
}

const modalTitle = computed(() => {
  if (!activeRequest.value) return 'Workflow';
  if (activeRequest.value.action === 'delete') {
    return (
      trans.value('map.data-management.workflow-prompt-delete-title') ||
      'Workflow: Xác Nhận Xóa'
    );
  }
  return (
    trans.value('map.data-management.workflow-prompt-create-title') ||
    'Workflow: Nhập Thông Tin Địa Điểm (Cần Thơ)'
  );
});

let cleanupListener: (() => void) | undefined;

function bindMitt() {
  if (cleanupListener) {
    cleanupListener();
    cleanupListener = undefined;
  }
  const mid = mapId.value;
  if (!mid) return;
  const mitt = ensureMapMitt(mid);
  const m = mitt as unknown as {
    on: (e: string, fn: (data: unknown) => void) => void;
    off: (e: string, fn: (data: unknown) => void) => void;
  };
  const handler = (data: unknown) =>
    handleWorkflowPrompt(data as WorkflowPromptRequest<DemoPlaceRecord>);

  m.on('workflow:prompt', handler);
  cleanupListener = () => {
    m.off('workflow:prompt', handler);
  };
}

onMounted(() => {
  bindMitt();
});

onUnmounted(() => {
  if (cleanupListener) {
    cleanupListener();
    cleanupListener = undefined;
  }
  if (activeRequest.value) {
    activeRequest.value.resolve(null);
    activeRequest.value = null;
  }
});
</script>

<template>
  <DraggableItemModal
    v-if="effectiveContainerId"
    :container-id="effectiveContainerId"
    :show="show"
    :title="modalTitle"
    :width="420"
    :height="activeRequest?.action === 'delete' ? 260 : 420"
    @close="onCancel"
    @update:show="
      (val) => {
        if (!val) onCancel();
      }
    "
  >
    <div class="workflow-prompt-body">
      <!-- Delete confirmation layout -->
      <template v-if="activeRequest?.action === 'delete'">
        <div class="workflow-prompt-delete-message">
          <p class="workflow-prompt-alert-text">
            {{
              trans('map.data-management.workflow-prompt-delete-confirm') ||
              'Bạn có chắc chắn muốn xóa địa điểm này khỏi dataset không?'
            }}
          </p>
          <div class="workflow-prompt-details-box">
            <div class="workflow-prompt-detail-item">
              <strong>Tên:</strong> {{ activeRequest.record.name || activeRequest.record.id }}
            </div>
            <div
              v-if="activeRequest.record.category"
              class="workflow-prompt-detail-item"
            >
              <strong>Thể loại:</strong> {{ activeRequest.record.category }}
            </div>
            <div
              v-if="activeRequest.datasetName"
              class="workflow-prompt-detail-item"
            >
              <strong>Dataset:</strong> {{ activeRequest.datasetName }}
            </div>
          </div>
        </div>

        <div class="workflow-prompt-actions">
          <BaseButton
            variant="text"
            size="small"
            @click="onCancel"
          >
            {{ trans('map.data-management.action-cancel') }}
          </BaseButton>
          <BaseButton
            variant="filled"
            size="small"
            color="danger"
            @click="onConfirmDelete"
          >
            {{ trans('map.data-management.action-delete') }}
          </BaseButton>
        </div>
      </template>

      <!-- Create / Update form layout -->
      <template v-else-if="activeRequest">
        <form @submit.prevent="onSubmitForm">
          <div
            v-if="validationError"
            class="workflow-prompt-error"
          >
            {{ validationError }}
          </div>

          <div
            v-if="form.coordText"
            class="workflow-prompt-coords"
          >
            <span class="workflow-prompt-coords-label">Tọa độ:</span>
            <code>{{ form.coordText }}</code>
          </div>

          <InputText
            :label="trans('map.data-management.field-name')"
            v-model="form.name"
            placeholder="Nhập tên địa điểm (tối thiểu 3 ký tự)..."
            required
            class="workflow-prompt-field"
          />

          <InputSelect
            :label="trans('map.data-management.field-category')"
            v-model="form.category"
            :items="CATEGORY_OPTIONS"
            class="workflow-prompt-field"
          />

          <InputTextarea
            :label="trans('map.data-management.field-description')"
            v-model="form.description"
            rows="3"
            placeholder="Mô tả bổ sung (workflow sẽ ghi nhận audit hook)..."
            class="workflow-prompt-field"
          />

          <div class="workflow-prompt-actions">
            <BaseButton
              variant="text"
              size="small"
              @click="onCancel"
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
      </template>
    </div>
  </DraggableItemModal>
</template>

<style scoped>
.workflow-prompt-body {
  padding: 14px;
}

.workflow-prompt-field {
  margin-bottom: 10px;
}

.workflow-prompt-delete-message {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.workflow-prompt-alert-text {
  margin: 0;
  font-size: 14px;
  color: var(--map-text-color, #1e293b);
  font-weight: 500;
}

.workflow-prompt-details-box {
  background: var(--map-bg-hover, #f8fafc);
  border: 1px solid var(--map-border-color, #e2e8f0);
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 13px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.workflow-prompt-detail-item {
  color: var(--map-text-secondary, #475569);
}

.workflow-prompt-detail-item strong {
  color: var(--map-text-color, #0f172a);
}

.workflow-prompt-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  margin-bottom: 12px;
}

.workflow-prompt-coords {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--map-text-secondary, #64748b);
  margin-bottom: 10px;
}

.workflow-prompt-coords code {
  background: var(--map-bg-hover, #f1f5f9);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
}

.workflow-prompt-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}
</style>
