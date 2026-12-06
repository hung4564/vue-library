# Workflow

Pipeline chain execution and validation for dataset CRUD operations via **`@hungpvq/map-dataset`**.

Dataset parts hold workflow configurations and chain definitions. Execution is triggered during DataManagement lifecycle actions (`create`, `update`, `delete`, or custom actions), supporting step-by-step validation, interactive prompt modals, confirmation dialogs, map-draw geometry enrichment, and abort semantics.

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

## Attach a Part

To attach a workflow part to a dataset tree:

```ts
import { createRootDataset } from '@hungpvq/map-dataset';
import {
  createDatasetPartWorkflow,
  createWorkflowChain,
  DataWorkflow,
} from '@hungpvq/map-dataset/workflow';

// 1. Build scenario chains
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
    // Open UI modal dialog (Vue / React)
    const confirmedRecord = await openPromptDialog(ctx);
    return confirmedRecord; // null or false aborts the chain
  });

const deleteChain = createWorkflowChain<PlaceRecord>()
  .confirm(async (ctx) => {
    return window.confirm(`Bạn có chắc muốn xóa "${ctx.record.name}"?`);
  });

// 2. Wrap into DataWorkflow
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    { matcher: 'create', chain: createChain },
    { matcher: 'delete', chain: deleteChain },
  ],
});

// 3. Attach workflow part to dataset
const dataset = createRootDataset('Places Dataset');
dataset.add(createDatasetPartWorkflow('places-workflow', workflow));
```

### Pre-built Factory Helpers

| Factory                                          | Role                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| `createDatasetPartWorkflow(name, workflow)`       | Generic factory wrapping any `DataWorkflow` instance into a dataset leaf part.  |
| `createSimpleWorkflowPart(name, { validate })`   | Convenient helper with validator functions, no modal prompts.                   |
| `createPromptModalWorkflowPart(name, options)`   | Pre-configured workflow with `onPrompt` dialog callback and optional validators.|
| `createPassThroughWorkflowPart(name?)`           | Pass-through pipeline that executes CRUD actions immediately without gating.    |

---

## Workflow Architecture

```mermaid
flowchart TD
    Trigger["Action Trigger (UI / Map-Draw / API)"] --> Context["Create WorkflowContext<br/>{ action, record, source, isNew, mapId }"]
    Context --> Matcher{"Scenario Matcher"}
    
    Matcher -->|"match: 'create' & source: 'draw'"| DrawChain["Draw WorkflowChain"]
    Matcher -->|"match: 'create' & source: 'modal'"| ModalChain["Form WorkflowChain"]
    Matcher -->|"match: 'delete'"| DeleteChain["Confirm WorkflowChain"]
    Matcher -->|"no match"| DefaultChain["Default / Fallback Chain"]

    subgraph Pipeline ["WorkflowChain Execution"]
        Step1["Step 1: Enrich (Defaults, Timestamps)"] --> Step2["Step 2: Validate (Rules / Schemas)"]
        Step2 --> Step3["Step 3: Prompt / Confirm (UI Dialog)"]
        Step3 --> Step4["Step 4: Side Effects / Audit"]
    end

    DrawChain --> Pipeline
    ModalChain --> Pipeline
    DeleteChain --> Pipeline
    DefaultChain --> Pipeline

    Pipeline -->|"Abort (null / false / throw)"| Aborted["Chain Aborted (No Mutation)"]
    Pipeline -->|"Success (final record)"| StoreCommit["Persist to StorageAdapter & Update Map"]
```

---

## WorkflowChain API

`WorkflowChain<T>` executes an ordered pipeline of steps. Each step receives `(record, context)` and can transform the record, validate data, prompt users, or abort the entire process.

```ts
const chain = new WorkflowChain<MyRecord>();
```

### Methods

| Method                                      | Description                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pipe(step: WorkflowStep<T>)`               | Appends an arbitrary asynchronous or synchronous step function.                                               |
| `validate(validator: WorkflowValidator<T>)`| Validates data. Return `true` if valid, or a `string`/`string[]` error message to abort with `Error`.        |
| `prompt(prompter)`                          | Prompts user with interactive UI. Return modified record to proceed, or return `null`/`false` to abort.       |
| `confirm(confirmer)`                        | Simple confirmation check. Return `true` to proceed, or `false`/`null` to abort.                              |
| `enrich(enricher)`                          | Enriches/transforms fields (e.g. inject UUIDs, coordinates, default status, updated timestamps).              |
| `sideEffect(fn)`                            | Runs asynchronous side-effects (logging, analytics, mitt event triggers) without modifying the record.       |
| `fallback(handler)`                         | Adds an error recovery fallback step if previous steps throw an exception.                                    |
| `execute(initialRecord, context)`           | Executes the entire pipeline sequentially. Returns `Promise<Partial<T> \| null>`.                             |

### Step Return Semantics

- **`Partial<T>`**: Merges the returned properties into the working record and proceeds to the next step.
- **`void` / `undefined` / `true`**: Proceeds to the next step with the record unchanged.
- **`null` / `false`**: Immediately aborts the chain (clean user cancellation, no error thrown).
- **Throws `Error`**: Aborts execution and raises an error to be handled by the caller or UI error notifications.

---

## Scenario Routing with DataWorkflow

A single dataset often requires different workflow rules depending on the action and triggering source. For instance:
- Creating a place from **Map Drawing** already has coordinates; it only needs name and category input.
- Creating a place from a **Toolbar Modal** needs manual coordinate entry.
- **Deleting** needs a confirmation dialog.
- **Updating** skips creation timestamps and validates existing IDs.

### Scenario Matching Options

`WorkflowScenarioMatcher<T>` supports 3 matching styles:

```ts
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    // 1. Match by action keyword
    {
      matcher: 'delete',
      chain: deleteConfirmChain,
    },

    // 2. Match by action + source object
    {
      matcher: { action: 'create', source: 'draw' },
      chain: createFromDrawChain,
    },
    {
      matcher: { action: 'create', source: 'modal' },
      chain: createFromModalChain,
    },

    // 3. Match by custom predicate function
    {
      matcher: (ctx) => ctx.action === 'update' && ctx.record.isVIP === true,
      chain: vipUpdateChain,
    },
  ],
  defaultChain: passThroughChain,
});
```

---

## Interactive UI Prompt Dialog Integration

When a step calls `prompt()`, it usually opens a modal dialog in Vue or React.

### Context Properties (`WorkflowContext<T>`)

```ts
export type WorkflowContext<T> = {
  action: 'create' | 'update' | 'delete';
  record: Partial<T>;
  isNew: boolean;
  mapId?: string;
  datasetName?: string;
  source?: string; // 'draw' | 'modal' | 'batch' | etc.
  [key: string]: unknown;
};
```

### Vue 3 Dialog Example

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

// useMap resolves mapId and dragId automatically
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
      <!-- Form inputs -->
    </template>
  </DraggableItemModal>
</template>
```

---

## Tree Auto-Discovery

When `DataManagementComponent` runs `create()`, `update()`, or `delete()`, it automatically looks up any sibling or descendant `DataWorkflowPart` in the dataset hierarchy:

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
  if (result === null) return; // User cancelled
}
```

> [!TIP]
> You can place `createDatasetPartWorkflow` at the root dataset or inside a specific child group. All leaf components under that subtree will automatically inherit and utilize the defined workflow chains.
