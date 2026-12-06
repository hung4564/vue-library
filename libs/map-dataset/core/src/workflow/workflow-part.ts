import type { IDataset } from '../interfaces/dataset.base';
import { createNamedComponent } from '../model/base';
import { createDatasetLeaf } from '../model/dataset.base.function';
import type { DataRecord } from '../adapters/types';
import { DataWorkflow } from './data-workflow';
import type {
  DataWorkflowOptions,
  WorkflowAction,
  WorkflowContext,
  WorkflowRunOptions,
  WorkflowScenarioMatcher,
  WorkflowValidator,
} from './types';
import type { WorkflowChain } from './workflow-chain';

export type DataWorkflowPart<T extends DataRecord = DataRecord> = IDataset & {
  type: 'data-workflow';
  run: <R = T>(options: WorkflowRunOptions<T, R>) => Promise<R | undefined>;
  processInput: (
    action: WorkflowAction,
    record: Partial<T>,
    extraContext?: Partial<WorkflowContext<T>>,
  ) => Promise<Partial<T> | null>;
  when: (
    matcher: WorkflowScenarioMatcher<T>,
    chainOrBuilder:
      | WorkflowChain<T>
      | ((chain: WorkflowChain<T>) => WorkflowChain<T>),
  ) => DataWorkflow<T>;
  default: (
    chainOrBuilder:
      | WorkflowChain<T>
      | ((chain: WorkflowChain<T>) => WorkflowChain<T>),
  ) => DataWorkflow<T>;
  resolveChain: (ctx: WorkflowContext<T>) => WorkflowChain<T> | null;
  executeSuccess: (
    action: WorkflowAction,
    record: T,
    context?: Partial<WorkflowContext<T>>,
  ) => Promise<void>;
  executeError: (
    action: WorkflowAction,
    error: Error,
    context?: Partial<WorkflowContext<T>>,
  ) => Promise<void>;
};

export function createDatasetPartWorkflow<T extends DataRecord = DataRecord>(
  name: string,
  workflow: DataWorkflow<T>,
): DataWorkflowPart<T> {
  const base = createDatasetLeaf(name);

  return createNamedComponent('DataWorkflowPartComponent', {
    ...base,
    get type(): 'data-workflow' {
      return 'data-workflow';
    },
    run: workflow.run.bind(workflow),
    processInput: workflow.processInput.bind(workflow),
    when: workflow.when.bind(workflow),
    default: workflow.default.bind(workflow),
    resolveChain: workflow.resolveChain.bind(workflow),
    executeSuccess: workflow.executeSuccess.bind(workflow),
    executeError: workflow.executeError.bind(workflow),
  }) as DataWorkflowPart<T>;
}

/**
 * Creates a default pass-through workflow (no prompt, no validation).
 */
export function createPassThroughWorkflowPart<
  T extends DataRecord = DataRecord,
>(name = 'pass-through-workflow'): DataWorkflowPart<T> {
  return createDatasetPartWorkflow(name, new DataWorkflow<T>({}));
}

/**
 * Pre-built workflow for simple validation without modal prompts.
 */
export function createSimpleWorkflowPart<T extends DataRecord = DataRecord>(
  name: string,
  options: {
    validate?: (
      record: Partial<T>,
      ctx: WorkflowContext<T>,
    ) => boolean | string | string[] | Promise<boolean | string | string[]>;
    validators?: WorkflowValidator<T>[];
  } = {},
): DataWorkflowPart<T> {
  const validators: WorkflowValidator<T>[] = [];
  if (options.validate) validators.push(options.validate);
  if (options.validators) validators.push(...options.validators);

  return createDatasetPartWorkflow(name, new DataWorkflow<T>({ validators }));
}

/**
 * Pre-built workflow with modal prompt dialog and optional validators.
 */
export function createPromptModalWorkflowPart<
  T extends DataRecord = DataRecord,
>(
  name: string,
  options: DataWorkflowOptions<T>,
): DataWorkflowPart<T> {
  return createDatasetPartWorkflow(name, new DataWorkflow<T>(options));
}

export function isWorkflowPart(dataset: unknown): dataset is DataWorkflowPart {
  return (
    !!dataset &&
    typeof dataset === 'object' &&
    (dataset as { type?: string }).type === 'data-workflow'
  );
}
