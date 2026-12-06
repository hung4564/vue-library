import { loggerFactory, runWithFunctionLog } from '@hungpvq/shared-log';
import type { DataRecord } from '../adapters/types';
import { loggerWorkflow } from '../logger';
import type {
  DataWorkflowOptions,
  WorkflowAction,
  WorkflowAfterHook,
  WorkflowCatchHook,
  WorkflowContext,
  WorkflowRunOptions,
  WorkflowScenarioEntry,
  WorkflowScenarioMatcher,
  WorkflowStep,
  WorkflowValidator,
} from './types';
import { WorkflowChain } from './workflow-chain';

export function matchesScenario<T extends DataRecord = DataRecord>(
  matcher: WorkflowScenarioMatcher<T>,
  ctx: WorkflowContext<T>,
): boolean {
  if (typeof matcher === 'string') {
    return ctx.action === matcher;
  }
  if (typeof matcher === 'function') {
    return !!matcher(ctx);
  }
  if (matcher.action) {
    const actions = Array.isArray(matcher.action)
      ? matcher.action
      : [matcher.action];
    if (!actions.includes(ctx.action)) return false;
  }
  if (matcher.source) {
    const sources = Array.isArray(matcher.source)
      ? matcher.source
      : [matcher.source];
    if (!ctx.source || !sources.includes(ctx.source)) return false;
  }
  if (matcher.match && !matcher.match(ctx)) {
    return false;
  }
  return true;
}

export class DataWorkflow<T extends DataRecord = DataRecord> {
  private readonly scenarios: WorkflowScenarioEntry<T>[] = [];
  private defaultChain: WorkflowChain<T> | null = null;
  private readonly afterHooks: WorkflowAfterHook<T>[] = [];
  private readonly catchHooks: WorkflowCatchHook<T>[] = [];
  private readonly options: DataWorkflowOptions<T>;

  constructor(options: DataWorkflowOptions<T> = {}) {
    this.options = options;

    if (options.scenarios?.length) {
      this.scenarios.push(...options.scenarios);
    }

    if (options.defaultChain) {
      this.defaultChain =
        options.defaultChain instanceof WorkflowChain
          ? options.defaultChain
          : new WorkflowChain<T>([
              (rec, ctx) => options.defaultChain!.execute(rec, ctx),
            ]);
    } else if (options.onPrompt || options.validators?.length) {
      // Legacy backward compatibility
      const legacyChain = new WorkflowChain<T>();
      if (options.onPrompt) {
        legacyChain.prompt(options.onPrompt);
      }
      if (options.validators?.length) {
        for (const validator of options.validators) {
          legacyChain.validate(validator);
        }
      }
      this.defaultChain = legacyChain;
    }
  }

  private ensureDefaultChain(): WorkflowChain<T> {
    if (!this.defaultChain) {
      this.defaultChain = new WorkflowChain<T>();
    }
    return this.defaultChain;
  }

  /**
   * Append a step to the default workflow pipeline.
   */
  pipe(step: WorkflowStep<T>, name = 'step'): this {
    this.ensureDefaultChain().pipe(step, name);
    return this;
  }

  /**
   * Append a custom middleware step to the default pipeline.
   */
  use(step: WorkflowStep<T>, name = 'custom'): this {
    this.ensureDefaultChain().use(step, name);
    return this;
  }

  /**
   * Add a validation step to the default pipeline.
   */
  validate(validator: WorkflowValidator<T>, name = 'validate'): this {
    this.ensureDefaultChain().validate(validator, name);
    return this;
  }

  /**
   * Add an interactive user prompt step to the default pipeline.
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
    this.ensureDefaultChain().prompt(prompter, name);
    return this;
  }

  /**
   * Add a confirmation step to the default pipeline.
   */
  confirm(
    confirmer: (
      context: WorkflowContext<T>,
    ) => Promise<boolean | null | undefined> | boolean | null | undefined,
    name = 'confirm',
  ): this {
    this.ensureDefaultChain().confirm(confirmer, name);
    return this;
  }

  /**
   * Add a data enrichment step to the default pipeline.
   */
  enrich(
    enricher: (
      record: Partial<T>,
      context: WorkflowContext<T>,
    ) => Promise<Partial<T>> | Partial<T>,
    name = 'enrich',
  ): this {
    this.ensureDefaultChain().enrich(enricher, name);
    return this;
  }

  /**
   * Add a non-mutating side-effect step to the default pipeline.
   */
  tap(
    fn: (
      record: Partial<T>,
      context: WorkflowContext<T>,
    ) => Promise<void> | void,
    name = 'tap',
  ): this {
    this.ensureDefaultChain().tap(fn, name);
    return this;
  }

  /**
   * Add an after-execution hook (runs on successful mutation).
   */
  after(hook: WorkflowAfterHook<T>): this {
    this.afterHooks.push(hook);
    return this;
  }

  /**
   * Add an error catch hook (runs on failure).
   */
  catch(hook: WorkflowCatchHook<T>): this {
    this.catchHooks.push(hook);
    return this;
  }

  /**
   * Register a chain for a scenario (action, object filter, or custom predicate).
   */
  when(
    matcher: WorkflowScenarioMatcher<T>,
    chainOrBuilder:
      | WorkflowChain<T>
      | ((chain: WorkflowChain<T>) => WorkflowChain<T>),
  ): this {
    const chain =
      typeof chainOrBuilder === 'function'
        ? chainOrBuilder(new WorkflowChain<T>())
        : chainOrBuilder;
    this.scenarios.push({ matcher, chain });
    return this;
  }

  /**
   * Register a default fallback chain when no scenario matches.
   */
  default(
    chainOrBuilder:
      | WorkflowChain<T>
      | ((chain: WorkflowChain<T>) => WorkflowChain<T>),
  ): this {
    this.defaultChain =
      typeof chainOrBuilder === 'function'
        ? chainOrBuilder(new WorkflowChain<T>())
        : chainOrBuilder;
    return this;
  }

  /**
   * Resolve the appropriate chain for the given context.
   */
  resolveChain(ctx: WorkflowContext<T>): WorkflowChain<T> | null {
    for (const entry of this.scenarios) {
      if (matchesScenario(entry.matcher, ctx)) {
        return entry.chain instanceof WorkflowChain
          ? entry.chain
          : new WorkflowChain<T>([
              (rec, c) => entry.chain.execute(rec, c),
            ]);
      }
    }
    return this.defaultChain;
  }

  async processInput(
    action: WorkflowAction,
    record: Partial<T>,
    extraContext?: Partial<WorkflowContext<T>>,
  ): Promise<Partial<T> | null> {
    const ctx: WorkflowContext<T> = {
      action,
      record,
      isNew: action === 'create',
      ...extraContext,
    };

    const chain = this.resolveChain(ctx);
    if (!chain) {
      return record; // No chain defined: pass through
    }

    try {
      return await chain.execute(record, ctx);
    } catch (err) {
      if (this.options.onError) {
        await this.options.onError(action, err as Error);
      }
      throw err;
    }
  }

  async executeSuccess(
    action: WorkflowAction,
    record: T,
    context?: Partial<WorkflowContext<T>>,
  ): Promise<void> {
    if (this.options.onSuccess) {
      if (context !== undefined) {
        await this.options.onSuccess(action, record, {
          action,
          record,
          isNew: action === 'create',
          ...context,
        });
      } else {
        await this.options.onSuccess(action, record);
      }
    }
  }

  async executeError(
    action: WorkflowAction,
    error: Error,
    context?: Partial<WorkflowContext<T>>,
  ): Promise<void> {
    if (this.options.onError) {
      if (context !== undefined) {
        await this.options.onError(action, error, context);
      } else {
        await this.options.onError(action, error);
      }
    }
  }

  /**
   * Runs the complete lifecycle of a mutation:
   * 1. Wraps in ambient ActionContext (`ensureActionContext`) for full Devtools Flow visibility.
   * 2. Executes input pipeline chain (`validate`, `prompt`, `enrich`, `custom use`).
   * 3. Takes optimistic history snapshot if enabled.
   * 4. Executes the primary operation (`execute`).
   * 5. Runs after hooks & records history.
   * 6. Automatically rolls back history and executes error handlers on failure.
   */
  async run<R = T>(options: WorkflowRunOptions<T, R>): Promise<R | undefined> {
    const { action, record, context, execute, history, optimistic } = options;

    return await loggerFactory.ensureActionContext(
      {
        mapId: context?.mapId,
        datasetName: context?.datasetName,
        span: `workflow.${action}`,
        fn: `workflow.run`,
        actionId: `wf_${action}_${Date.now()}`,
      },
      async () => {
        return await runWithFunctionLog(
          loggerWorkflow,
          {
            span: `workflow.${action}`,
            fn: action,
            datasetName: context?.datasetName,
          },
          async () => {
            const ctx: WorkflowContext<T> = {
              action,
              record,
              isNew: action === 'create',
              ...context,
            };

            // 1. Run input pipeline chain
            const prepared = await this.processInput(action, record, context);
            if (prepared === null) {
              loggerWorkflow.info(
                `[workflow.${action}] cancelled by prompt/confirm step`,
              );
              return undefined;
            }

            // 2. Optimistic Snapshot
            if (optimistic && history) {
              await runWithFunctionLog(
                loggerWorkflow,
                {
                  span: `workflow.history:snapshot`,
                  fn: 'history.record',
                  datasetName: context?.datasetName,
                },
                () => {
                  history.record({
                    action,
                    before: options.before ?? null,
                    after: action === 'delete' ? null : (prepared as T),
                  });
                },
              );
            }

            try {
              // 3. Execute primary task
              const result = await runWithFunctionLog(
                loggerWorkflow,
                {
                  span: `workflow.execute:${action}`,
                  fn: 'execute',
                  datasetName: context?.datasetName,
                },
                async () => await execute(prepared),
              );

              // 4. Run success hooks
              await this.executeSuccess(
                action,
                (result ?? prepared) as unknown as T,
                context,
              );

              for (const hook of this.afterHooks) {
                await runWithFunctionLog(
                  loggerWorkflow,
                  {
                    span: 'workflow.after',
                    fn: 'afterHook',
                    datasetName: context?.datasetName,
                  },
                  async () =>
                    await hook(result, {
                      ...ctx,
                      record: (result ?? prepared) as unknown as Partial<T>,
                    }),
                );
              }

              // 5. Standard non-optimistic history recording
              if (!optimistic && history) {
                history.record({
                  action,
                  before: options.before ?? null,
                  after:
                    action === 'delete'
                      ? null
                      : ((result ?? prepared) as unknown as T),
                });
              }

              return result;
            } catch (err) {
              // 6. Automatic Rollback on failure
              if (optimistic && history) {
                await runWithFunctionLog(
                  loggerWorkflow,
                  {
                    span: 'workflow.history:rollback',
                    fn: 'history.undo',
                    datasetName: context?.datasetName,
                  },
                  () => {
                    loggerWorkflow.warn(
                      `[workflow.${action}] rollback history due to execution failure`,
                    );
                    history.undo();
                  },
                );
              }

              await this.executeError(action, err as Error, context);

              for (const hook of this.catchHooks) {
                await runWithFunctionLog(
                  loggerWorkflow,
                  {
                    span: 'workflow.catch',
                    fn: 'catchHook',
                    datasetName: context?.datasetName,
                  },
                  async () => await hook(err as Error, ctx),
                );
              }

              throw err;
            }
          },
        );
      },
    );
  }
}

export const defaultWorkflow = new DataWorkflow();

