import type { DataRecord } from '../adapters/types';
import type { IHistoryManager } from '../history/types';

export type WorkflowAction = 'create' | 'update' | 'delete';

export interface NamedWorkflowStep<T extends DataRecord = DataRecord> {
  name: string;
  step: WorkflowStep<T>;
}

export type WorkflowAfterHook<T extends DataRecord = DataRecord, R = unknown> = (
  result: R,
  context: WorkflowContext<T>,
) => void | Promise<void>;

export type WorkflowCatchHook<T extends DataRecord = DataRecord> = (
  error: Error,
  context: WorkflowContext<T>,
) => void | Promise<void>;

export interface WorkflowRunOptions<T extends DataRecord = DataRecord, R = T> {
  action: WorkflowAction;
  record: Partial<T>;
  before?: Partial<T> | null;
  context?: Partial<WorkflowContext<T>>;
  execute: (preparedRecord: Partial<T>) => Promise<R> | R;
  history?: IHistoryManager<T>;
  optimistic?: boolean;
}

/**
 * Contextual execution environment passed into workflow steps and validators.
 */
export type WorkflowContext<T extends DataRecord = DataRecord> = {
  action: WorkflowAction;
  record: Partial<T>;
  isNew: boolean;
  mapId?: string;
  datasetName?: string;
  /**
   * Source / trigger that initiated the action.
   * e.g., 'draw' (map drawing), 'modal' (manual form dialog), 'batch' (batch import), 'viewer', or custom.
   */
  source?: string;
  [key: string]: unknown;
};

export type WorkflowStepResult<T extends DataRecord = DataRecord> =
  | Partial<T>
  | boolean
  | void
  | null
  | undefined;

/**
 * A single functional step in a workflow pipeline chain.
 *
 * - Returns `Partial<T>`: merges returned fields into the working record.
 * - Returns `null` or `false`: aborts the chain immediately (e.g. user cancelled prompt).
 * - Returns `void` / `undefined` / `true`: proceeds with unchanged record.
 * - Throws `Error`: aborts and raises validation / processing error.
 */
export type WorkflowStep<T extends DataRecord = DataRecord> = (
  record: Partial<T>,
  context: WorkflowContext<T>,
) => Promise<WorkflowStepResult<T>> | WorkflowStepResult<T>;

export type WorkflowValidator<T extends DataRecord = DataRecord> = (
  record: Partial<T>,
  context: WorkflowContext<T>,
) => boolean | string | string[] | Promise<boolean | string | string[]>;

/**
 * Criteria for matching a scenario to a specific chain.
 *
 * - A single `WorkflowAction` (e.g. `'delete'`)
 * - An object filter (e.g. `{ action: 'create', source: 'draw' }`)
 * - A predicate function `(context: WorkflowContext<T>) => boolean`
 */
export type WorkflowScenarioMatcher<T extends DataRecord = DataRecord> =
  | WorkflowAction
  | {
      action?: WorkflowAction | WorkflowAction[];
      source?: string | string[];
      match?: (ctx: WorkflowContext<T>) => boolean;
    }
  | ((ctx: WorkflowContext<T>) => boolean);

export interface WorkflowChainContract<T extends DataRecord = DataRecord> {
  execute(
    initialRecord: Partial<T>,
    context: WorkflowContext<T>,
  ): Promise<Partial<T> | null>;
}

export interface WorkflowScenarioEntry<T extends DataRecord = DataRecord> {
  matcher: WorkflowScenarioMatcher<T>;
  chain: WorkflowChainContract<T>;
}

export interface DataWorkflowOptions<T extends DataRecord = DataRecord> {
  /**
   * Async prompt function (e.g. open Vue/React modal dialog).
   * Return modified record payload on Confirm, or return null/false if user Cancelled.
   */
  onPrompt?: (
    ctx: WorkflowContext<T>,
  ) => Promise<Partial<T> | null | false | undefined>;

  /**
   * List of validator functions. Return true for valid, or error message (string or string[]) for invalid.
   */
  validators?: WorkflowValidator<T>[];

  /** Optional pre-registered scenario chains */
  scenarios?: WorkflowScenarioEntry<T>[];

  /** Optional default fallback chain */
  defaultChain?: WorkflowChainContract<T>;

  /** Optional lifecycle hooks */
  onSuccess?: (
    action: WorkflowAction,
    record: T,
    context?: Partial<WorkflowContext<T>>,
  ) => void | Promise<void>;
  onError?: (
    action: WorkflowAction,
    error: Error,
    context?: Partial<WorkflowContext<T>>,
  ) => void | Promise<void>;
}
