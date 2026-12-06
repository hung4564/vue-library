import { runWithFunctionLog } from '@hungpvq/shared-log';
import type { DataRecord } from '../adapters/types';
import { loggerWorkflow } from '../logger';
import type {
  NamedWorkflowStep,
  WorkflowChainContract,
  WorkflowContext,
  WorkflowStep,
  WorkflowValidator,
} from './types';

/**
 * Functional sequential pipeline chain for data management operations.
 * Steps are executed in order. A step can validate, transform, prompt the user, or abort.
 */
export class WorkflowChain<T extends DataRecord = DataRecord>
  implements WorkflowChainContract<T>
{
  private readonly steps: NamedWorkflowStep<T>[] = [];

  constructor(steps: (WorkflowStep<T> | NamedWorkflowStep<T>)[] = []) {
    for (const s of steps) {
      if (typeof s === 'function') {
        this.steps.push({ name: 'custom', step: s });
      } else {
        this.steps.push(s);
      }
    }
  }

  /**
   * Append a step to the pipeline chain with an optional name for tracing/logging.
   */
  pipe(step: WorkflowStep<T>, name = 'step'): this {
    this.steps.push({ name, step });
    return this;
  }

  /**
   * Alias for `pipe(...)` — add a custom middleware step.
   */
  use(step: WorkflowStep<T>, name = 'custom'): this {
    return this.pipe(step, name);
  }

  /**
   * Add a validation step.
   * Return true for valid, or string / string[] error message for invalid.
   */
  validate(validator: WorkflowValidator<T>, name = 'validate'): this {
    return this.pipe(async (record, ctx) => {
      const res = await validator(record, ctx);
      if (res === false) {
        throw new Error('Validation failed');
      }
      if (typeof res === 'string' && res) {
        throw new Error(res);
      }
      if (Array.isArray(res) && res.length > 0) {
        throw new Error(res.join(', '));
      }
      return record;
    }, name);
  }

  /**
   * Add an interactive user prompt step (e.g. dialog, form popup).
   * Return modified record to proceed, or return null/false to abort.
   */
  prompt(
    prompter: (
      context: WorkflowContext<T>,
    ) =>
      | Promise<Partial<T> | null | false | undefined>
      | Partial<T>
      | null
      | false
      | undefined,
    name = 'prompt',
  ): this {
    return this.pipe(async (record, ctx) => {
      const res = await prompter({ ...ctx, record });
      if (res === null || res === false) {
        return null; // Abort
      }
      if (typeof res === 'object' && res !== null) {
        return res;
      }
      return record;
    }, name);
  }

  /**
   * Add a confirmation step (e.g. before deleting).
   * Return true to proceed, or false/null to abort.
   */
  confirm(
    confirmer: (
      context: WorkflowContext<T>,
    ) => Promise<boolean | null | undefined> | boolean | null | undefined,
    name = 'confirm',
  ): this {
    return this.pipe(async (record, ctx) => {
      const confirmed = await confirmer({ ...ctx, record });
      if (!confirmed) {
        return null; // Abort
      }
      return record;
    }, name);
  }

  /**
   * Add a data enrichment / transformation step (e.g. defaults, timestamps, audit tags).
   */
  enrich(
    enricher: (
      record: Partial<T>,
      context: WorkflowContext<T>,
    ) => Promise<Partial<T>> | Partial<T>,
    name = 'enrich',
  ): this {
    return this.pipe(async (record, ctx) => {
      const patch = await enricher(record, ctx);
      return patch;
    }, name);
  }

  /**
   * Add a non-mutating side effect step (e.g. logging, analytics).
   */
  tap(
    fn: (
      record: Partial<T>,
      context: WorkflowContext<T>,
    ) => Promise<void> | void,
    name = 'tap',
  ): this {
    return this.pipe(async (record, ctx) => {
      await fn(record, ctx);
      return record;
    }, name);
  }

  /**
   * Execute all steps in the chain sequentially with telemetry spans.
   * If any step returns null or false, execution stops and returns null.
   */
  async execute(
    initialRecord: Partial<T>,
    context: WorkflowContext<T>,
  ): Promise<Partial<T> | null> {
    let current: Partial<T> = { ...initialRecord };
    for (const entry of this.steps) {
      const res = await runWithFunctionLog(
        loggerWorkflow,
        {
          span: `workflow.step:${entry.name}`,
          fn: entry.name,
          datasetName: context.datasetName,
        },
        async () => {
          return await entry.step(current, { ...context, record: current });
        },
      );
      if (res === null || res === false) {
        return null;
      }
      if (typeof res === 'object' && res !== null) {
        current = { ...current, ...res };
      }
    }
    return current;
  }
}

export function createWorkflowChain<T extends DataRecord = DataRecord>(
  ...steps: WorkflowStep<T>[]
): WorkflowChain<T> {
  return new WorkflowChain<T>(steps);
}
