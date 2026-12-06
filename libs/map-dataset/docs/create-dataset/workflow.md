# Workflow

Chuỗi thực thi pipeline và kiểm tra hợp lệ (validation) cho các thao tác CRUD của dataset thông qua **`@hungpvq/map-dataset`**.

Các dataset part nắm giữ cấu hình workflow và định nghĩa chain. Quá trình thực thi được kích hoạt trong vòng đời hành động của DataManagement (`create`, `update`, `delete`, hoặc hành động tùy chỉnh), hỗ trợ validate từng bước, hộp thoại nhập liệu tương tác, hộp thoại xác nhận, bổ sung dữ liệu từ map-draw và cơ chế hủy bỏ (abort).

**Import:**
```ts
import {
  createDatasetPartWorkflow,
  createSimpleWorkflowPart,
  createPromptModalWorkflowPart,
  createPassThroughWorkflowPart,
  createWorkflowChain,
  WorkflowChain,
  DataWorkflow,
  isWorkflowPart,
  type DataWorkflowPart,
  type WorkflowContext,
  type WorkflowStep,
  type WorkflowValidator,
  type WorkflowScenarioMatcher,
} from '@hungpvq/map-dataset/workflow';
```

---

## Gắn một Workflow Part

Để gắn một workflow part vào cây dataset:

```ts
import { createRootDataset } from '@hungpvq/map-dataset';
import {
  createDatasetPartWorkflow,
  createWorkflowChain,
  DataWorkflow,
} from '@hungpvq/map-dataset/workflow';

// 1. Xây dựng các chuỗi kịch bản
const createChain = createWorkflowChain<PlaceRecord>()
  .enrich((record) => ({
    ...record,
    createdAt: Date.now(),
    status: record.status || 'pending',
  }))
  .validate((record) => {
    if (!record.name || record.name.trim().length < 3) {
      return 'Tên địa điểm phải có ít nhất 3 ký tự';
    }
    return true;
  })
  .prompt(async (ctx) => {
    // Mở hộp thoại modal UI (Vue / React)
    const confirmedRecord = await openPromptDialog(ctx);
    return confirmedRecord; // null hoặc false sẽ hủy chuỗi
  });

const deleteChain = createWorkflowChain<PlaceRecord>()
  .confirm(async (ctx) => {
    return window.confirm(`Bạn có chắc muốn xóa "${ctx.record.name}"?`);
  });

// 2. Bọc vào DataWorkflow
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    { matcher: 'create', chain: createChain },
    { matcher: 'delete', chain: deleteChain },
  ],
});

// 3. Gắn workflow part vào dataset
const dataset = createRootDataset('Places Dataset');
dataset.add(createDatasetPartWorkflow('places-workflow', workflow));
```

### Các Factory Helper dựng sẵn

| Factory                                          | Vai trò                                                                            |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `createDatasetPartWorkflow(name, workflow)`      | Factory tổng quát bọc bất kỳ instance `DataWorkflow` nào thành leaf part.          |
| `createSimpleWorkflowPart(name, { validate })`   | Helper tiện lợi chỉ dùng hàm kiểm tra hợp lệ, không bật modal prompt.              |
| `createPromptModalWorkflowPart(name, options)`   | Workflow dựng sẵn với callback hộp thoại `onPrompt` và các validator tùy chọn.     |
| `createPassThroughWorkflowPart(name?)`           | Pipeline cho qua thẳng, thực thi CRUD ngay lập tức không chặn.                     |

---

## Kiến trúc Workflow

```mermaid
flowchart TD
    Trigger["Kích hoạt hành động (UI / Map-Draw / API)"] --> Context["Tạo WorkflowContext<br/>{ action, record, source, isNew, mapId }"]
    Context --> Matcher{"Scenario Matcher"}
    
    Matcher -->|"match: 'create' & source: 'draw'"| DrawChain["Draw WorkflowChain"]
    Matcher -->|"match: 'create' & source: 'modal'"| ModalChain["Form WorkflowChain"]
    Matcher -->|"match: 'delete'"| DeleteChain["Confirm WorkflowChain"]
    Matcher -->|"không khớp"| DefaultChain["Chuỗi mặc định / Fallback"]

    subgraph Pipeline ["Thực thi WorkflowChain"]
        Step1["Bước 1: Enrich (Mặc định, Timestamps)"] --> Step2["Bước 2: Validate (Quy tắc / Schema)"]
        Step2 --> Step3["Bước 3: Prompt / Confirm (Hộp thoại UI)"]
        Step3 --> Step4["Bước 4: Side Effects / Audit"]
    end

    DrawChain --> Pipeline
    ModalChain --> Pipeline
    DeleteChain --> Pipeline
    DefaultChain --> Pipeline

    Pipeline -->|"Hủy (null / false / throw)"| Aborted["Chuỗi bị hủy (Không thay đổi dữ liệu)"]
    Pipeline -->|"Thành công (bản ghi cuối)"| StoreCommit["Lưu vào StorageAdapter & Cập nhật bản đồ"]
```

---

## API của `WorkflowChain`

`WorkflowChain<T>` thực thi tuần tự một pipeline gồm các bước. Mỗi bước nhận `(record, context)` và có thể biến đổi bản ghi, validate dữ liệu, hỏi người dùng, hoặc hủy toàn bộ tiến trình.

```ts
const chain = new WorkflowChain<MyRecord>();
```

### Các phương thức

| Phương thức                                 | Mô tả                                                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pipe(step: WorkflowStep<T>)`               | Thêm một hàm bước bất đồng bộ hoặc đồng bộ bất kỳ.                                                              |
| `validate(validator: WorkflowValidator<T>)` | Kiểm tra hợp lệ. Trả về `true` nếu hợp lệ, hoặc `string`/`string[]` thông báo lỗi để hủy kèm `Error`.           |
| `prompt(prompter)`                          | Mở UI tương tác hỏi người dùng. Trả về bản ghi đã sửa để tiếp tục, hoặc `null`/`false` để hủy.                 |
| `confirm(confirmer)`                        | Kiểm tra xác nhận đơn giản. Trả về `true` để tiếp tục, hoặc `false`/`null` để hủy.                             |
| `enrich(enricher)`                          | Làm giàu/biến đổi trường (vd: chèn UUID, tọa độ, trạng thái mặc định, timestamp cập nhật).                     |
| `sideEffect(fn)`                            | Chạy tác vụ phụ bất đồng bộ (log, analytics, phát sự kiện mitt) mà không sửa bản ghi.                           |
| `fallback(handler)`                         | Thêm bước phục hồi lỗi nếu các bước trước đó ném ngoại lệ.                                                     |
| `execute(initialRecord, context)`           | Thực thi tuần tự toàn bộ pipeline. Trả về `Promise<Partial<T> \| null>`.                                        |

### Ý nghĩa giá trị trả về của mỗi bước

- **`Partial<T>`**: Gộp các thuộc tính trả về vào bản ghi đang xử lý và đi tiếp bước kế.
- **`void` / `undefined` / `true`**: Đi tiếp bước kế với bản ghi giữ nguyên.
- **`null` / `false`**: Hủy chuỗi ngay lập tức (người dùng chủ động hủy, không ném lỗi).
- **Ném `Error`**: Dừng thực thi và chuyển lỗi ra cho caller hoặc thông báo lỗi UI xử lý.

---

## Định tuyến kịch bản với `DataWorkflow`

Một dataset thường cần các quy tắc workflow khác nhau tùy vào hành động và nguồn kích hoạt. Ví dụ:
- Tạo địa điểm từ **Vẽ trên bản đồ** đã có sẵn tọa độ; chỉ cần nhập tên và danh mục.
- Tạo địa điểm từ **Modal trên Toolbar** cần nhập tọa độ thủ công.
- **Xóa** cần hộp thoại xác nhận.
- **Cập nhật** bỏ qua timestamp tạo mới và kiểm tra ID hiện có.

### Các kiểu khớp kịch bản (`Scenario Matching`)

`WorkflowScenarioMatcher<T>` hỗ trợ 3 kiểu khớp:

```ts
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    // 1. Khớp theo tên action
    {
      matcher: 'delete',
      chain: deleteConfirmChain,
    },

    // 2. Khớp theo object action + source
    {
      matcher: { action: 'create', source: 'draw' },
      chain: createFromDrawChain,
    },
    {
      matcher: { action: 'create', source: 'modal' },
      chain: createFromModalChain,
    },

    // 3. Khớp theo hàm predicate tùy chỉnh
    {
      matcher: (ctx) => ctx.action === 'update' && ctx.record.isVIP === true,
      chain: vipUpdateChain,
    },
  ],
  defaultChain: passThroughChain,
});
```

---

## Tích hợp hộp thoại Prompt tương tác

Khi một bước gọi `prompt()`, thông thường nó sẽ mở hộp thoại modal trong Vue hoặc React.

### Các thuộc tính Context (`WorkflowContext<T>`)

```ts
export type WorkflowContext<T> = {
  action: 'create' | 'update' | 'delete';
  record: Partial<T>;
  isNew: boolean;
  mapId?: string;
  datasetName?: string;
  source?: string; // 'draw' | 'modal' | 'batch' v.v.
  [key: string]: unknown;
};
```

### Ví dụ hộp thoại Vue 3

```vue
<!-- WorkflowPromptDialog.vue -->
<script setup lang="ts">
import { computed } from 'vue';
import { useMap } from '@hungpvq/vue-map-core';
import { DraggableItemModal } from '@hungpvq/vue-draggable';

const props = defineProps<{
  mapId: string;
  containerId?: string;
  modelValue: boolean;
  context?: WorkflowContext;
}>();

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel']);

// useMap tự động phân giải mapId và dragId
const { dragId } = useMap(props);
const effectiveContainerId = computed(() => props.containerId || dragId.value);
</script>

<template>
  <DraggableItemModal
    :model-value="modelValue"
    :container-id="effectiveContainerId"
    @cancel="emit('cancel')"
  >
    <template #title>
      <span>{{ context?.action === 'delete' ? 'Xác Nhận Xóa' : 'Nhập Thông Tin' }}</span>
    </template>
    <template #default>
      <!-- Các ô nhập form -->
    </template>
  </DraggableItemModal>
</template>
```

---

## Tự động tìm kiếm trên cây (Tree Auto-Discovery)

Khi `DataManagementComponent` chạy `create()`, `update()`, hoặc `delete()`, nó tự động tìm bất kỳ `DataWorkflowPart` anh em hoặc con cháu nào trong cây phân cấp dataset:

```ts
import { findSiblingOrNearestLeaf } from '@hungpvq/map-dataset';

const workflowPart = findSiblingOrNearestLeaf(
  dataManagementComponent,
  (d) => d.type === 'data-workflow',
);

if (workflowPart) {
  const result = await workflowPart.workflow.execute(action, record, {
    action,
    record,
    isNew: action === 'create',
    mapId,
    source,
  });
  if (result === null) return; // Người dùng đã hủy
}
```

> [!TIP]
> Bạn có thể đặt `createDatasetPartWorkflow` ở dataset gốc hoặc bên trong một nhóm con cụ thể. Mọi leaf component bên dưới cây con đó sẽ tự động kế thừa và sử dụng các chuỗi workflow đã định nghĩa.
