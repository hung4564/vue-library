import { describe, expect, it, vi } from 'vitest';
import { DataWorkflow, matchesScenario } from './data-workflow';
import { createWorkflowChain, WorkflowChain } from './workflow-chain';
import {
  createPassThroughWorkflowPart,
  createPromptModalWorkflowPart,
  createSimpleWorkflowPart,
  createDatasetPartWorkflow,
  isWorkflowPart,
} from './workflow-part';

describe('WorkflowChain', () => {
  it('executes steps sequentially and transforms record', async () => {
    const chain = createWorkflowChain<{ id: string; val: number; tag?: string }>()
      .pipe((rec) => ({ val: (rec.val ?? 0) + 10 }))
      .enrich(() => ({ tag: 'enriched' }))
      .validate((rec) => (rec.val > 5 ? true : 'val too low'));

    const result = await chain.execute({ id: '1', val: 5 }, {
      action: 'create',
      record: { id: '1', val: 5 },
      isNew: true,
    });

    expect(result).toEqual({ id: '1', val: 15, tag: 'enriched' });
  });

  it('aborts execution when a step returns null or false', async () => {
    const step2 = vi.fn();
    const chain = new WorkflowChain()
      .pipe(() => null)
      .pipe(step2);

    const result = await chain.execute({}, {
      action: 'create',
      record: {},
      isNew: true,
    });

    expect(result).toBeNull();
    expect(step2).not.toHaveBeenCalled();
  });

  it('handles confirm step aborting or proceeding', async () => {
    const rejectChain = new WorkflowChain().confirm(() => false);
    const rejectRes = await rejectChain.execute({ id: '1' }, {
      action: 'delete',
      record: { id: '1' },
      isNew: false,
    });
    expect(rejectRes).toBeNull();

    const acceptChain = new WorkflowChain().confirm(() => true);
    const acceptRes = await acceptChain.execute({ id: '1' }, {
      action: 'delete',
      record: { id: '1' },
      isNew: false,
    });
    expect(acceptRes).toEqual({ id: '1' });
  });

  it('handles tap step side-effects without modifying data', async () => {
    const tapFn = vi.fn();
    const chain = new WorkflowChain().tap(tapFn);

    const res = await chain.execute({ id: '1' }, {
      action: 'update',
      record: { id: '1' },
      isNew: false,
    });

    expect(res).toEqual({ id: '1' });
    expect(tapFn).toHaveBeenCalled();
  });
});

describe('matchesScenario', () => {
  it('matches action string directly', () => {
    expect(matchesScenario('delete', { action: 'delete', record: {}, isNew: false })).toBe(true);
    expect(matchesScenario('delete', { action: 'create', record: {}, isNew: true })).toBe(false);
  });

  it('matches action and source object filter', () => {
    const filter = { action: 'create' as const, source: 'draw' };
    expect(matchesScenario(filter, { action: 'create', source: 'draw', record: {}, isNew: true })).toBe(true);
    expect(matchesScenario(filter, { action: 'create', source: 'modal', record: {}, isNew: true })).toBe(false);
    expect(matchesScenario(filter, { action: 'delete', source: 'draw', record: {}, isNew: false })).toBe(false);
  });

  it('matches custom predicate function', () => {
    const pred = (ctx: any) => ctx.datasetName === 'cantho';
    expect(matchesScenario(pred, { action: 'create', datasetName: 'cantho', record: {}, isNew: true })).toBe(true);
    expect(matchesScenario(pred, { action: 'create', datasetName: 'hanoi', record: {}, isNew: true })).toBe(false);
  });
});

describe('DataWorkflow Scenarios & Chains', () => {
  it('routes to distinct chains based on action and source', async () => {
    const workflow = new DataWorkflow<{ id: string; name?: string; source?: string }>()
      // Scenario 1: Delete -> confirm prompt
      .when('delete', (c) => c.confirm((ctx) => ctx.record.id !== 'protected-1'))
      // Scenario 2: Create from map-draw -> enrich with draw tag
      .when({ action: 'create', source: 'draw' }, (c) =>
        c.enrich((rec) => ({ ...rec, source: 'drawn-on-map' })),
      )
      // Scenario 3: Create from modal -> enrich with modal tag
      .when({ action: 'create', source: 'modal' }, (c) =>
        c.enrich((rec) => ({ ...rec, source: 'created-via-modal' })),
      )
      // Scenario 4: Update -> validate name length
      .when('update', (c) =>
        c.validate((rec) => (rec.name && rec.name.length >= 3 ? true : 'Short name')),
      )
      // Default fallback
      .default((c) => c.enrich((rec) => ({ ...rec, source: 'default' })));

    // Test Delete scenario
    const delAllowed = await workflow.processInput('delete', { id: 'normal-1' });
    expect(delAllowed).toEqual({ id: 'normal-1' });

    const delBlocked = await workflow.processInput('delete', { id: 'protected-1' });
    expect(delBlocked).toBeNull();

    // Test Create from Draw scenario
    const drawRes = await workflow.processInput('create', { id: 'd1' }, { source: 'draw' });
    expect(drawRes).toEqual({ id: 'd1', source: 'drawn-on-map' });

    // Test Create from Modal scenario
    const modalRes = await workflow.processInput('create', { id: 'm1' }, { source: 'modal' });
    expect(modalRes).toEqual({ id: 'm1', source: 'created-via-modal' });

    // Test Update scenario
    await expect(
      workflow.processInput('update', { id: 'u1', name: 'Hi' }),
    ).rejects.toThrow('Short name');

    const updateOk = await workflow.processInput('update', { id: 'u1', name: 'Valid' });
    expect(updateOk).toEqual({ id: 'u1', name: 'Valid' });

    // Test Default fallback
    const fallbackRes = await workflow.processInput('create', { id: 'b1' }, { source: 'batch' });
    expect(fallbackRes).toEqual({ id: 'b1', source: 'default' });
  });
});

describe('DataWorkflow', () => {
  it('should pass-through input when no prompt or validators are configured', async () => {
    const workflow = new DataWorkflow();
    const result = await workflow.processInput('create', { id: '1', name: 'Alpha' });
    expect(result).toEqual({ id: '1', name: 'Alpha' });
  });

  it('should prompt user and merge response into payload', async () => {
    const onPrompt = vi.fn().mockResolvedValue({ description: 'Added via modal' });
    const workflow = new DataWorkflow({ onPrompt });

    const result = await workflow.processInput('create', { id: '1', name: 'Alpha' });
    expect(onPrompt).toHaveBeenCalledWith({
      action: 'create',
      record: { id: '1', name: 'Alpha' },
      isNew: true,
    });
    expect(result).toEqual({
      id: '1',
      name: 'Alpha',
      description: 'Added via modal',
    });
  });

  it('should return null when user cancels prompt', async () => {
    const workflowCancelNull = new DataWorkflow({
      onPrompt: async () => null,
    });
    const res1 = await workflowCancelNull.processInput('create', { id: '1' });
    expect(res1).toBeNull();

    const workflowCancelFalse = new DataWorkflow({
      onPrompt: async () => false,
    });
    const res2 = await workflowCancelFalse.processInput('update', { id: '1' });
    expect(res2).toBeNull();
  });

  it('should validate and throw error if validator returns false or message', async () => {
    const workflow = new DataWorkflow<{ id: string; name: string }>({
      validators: [
        (record) => {
          if (!record.name) return 'Name is required';
          return true;
        },
      ],
    });

    await expect(
      workflow.processInput('create', { id: '1' }),
    ).rejects.toThrow('Name is required');

    const okResult = await workflow.processInput('create', {
      id: '1',
      name: 'Valid Name',
    });
    expect(okResult).toEqual({ id: '1', name: 'Valid Name' });
  });

  it('should throw array of errors joined by comma', async () => {
    const workflow = new DataWorkflow({
      validators: [() => ['Field A is invalid', 'Field B is required']],
    });

    await expect(workflow.processInput('create', { id: '1' })).rejects.toThrow(
      'Field A is invalid, Field B is required',
    );
  });

  it('should throw generic error when validator returns false', async () => {
    const workflow = new DataWorkflow({
      validators: [() => false],
    });

    await expect(workflow.processInput('create', { id: '1' })).rejects.toThrow(
      'Validation failed',
    );
  });

  it('should invoke onSuccess and onError lifecycle callbacks', async () => {
    const onSuccess = vi.fn();
    const onError = vi.fn();
    const workflow = new DataWorkflow({ onSuccess, onError });

    await workflow.executeSuccess('create', { id: '1' });
    expect(onSuccess).toHaveBeenCalledWith('create', { id: '1' });

    const err = new Error('boom');
    await workflow.executeError('update', err);
    expect(onError).toHaveBeenCalledWith('update', err);
  });
});

describe('WorkflowPart', () => {
  it('should create leaf dataset with type data-workflow', () => {
    const wf = new DataWorkflow();
    const part = createDatasetPartWorkflow('test-wf', wf);

    expect(part.getName()).toBe('test-wf');
    expect(part.type).toBe('data-workflow');
    expect(typeof part.processInput).toBe('function');
    expect(isWorkflowPart(part)).toBe(true);
    expect(isWorkflowPart({ type: 'other' })).toBe(false);
    expect(isWorkflowPart(null)).toBe(false);
  });

  it('should support pre-built helper factories', async () => {
    const passThrough = createPassThroughWorkflowPart();
    expect(passThrough.type).toBe('data-workflow');
    expect(await passThrough.processInput('create', { x: 1 })).toEqual({
      x: 1,
    });

    const simple = createSimpleWorkflowPart('simple', {
      validate: (rec) => (rec.x ? true : 'x required'),
    });
    await expect(simple.processInput('create', {})).rejects.toThrow(
      'x required',
    );

    const promptModal = createPromptModalWorkflowPart('modal', {
      onPrompt: async () => ({ confirmed: true }),
    });
    const promptRes = await promptModal.processInput('create', { id: '1' });
    expect(promptRes).toEqual({ id: '1', confirmed: true });
  });
});

describe('DataWorkflow.run (Unified Execution & Flow Lifecycle)', () => {
  it('executes full pipeline with execute callback and after hooks', async () => {
    const afterFn = vi.fn();
    const wf = new DataWorkflow<{ id: string; name: string; tag?: string }>()
      .validate((rec) => (!rec.name ? 'Name is required' : true))
      .enrich((_rec) => ({ tag: 'tagged' }))
      .after(afterFn);

    const executeFn = vi.fn(async (prepared) => ({
      ...prepared,
      id: 'saved-id',
    }));

    const result = await wf.run({
      action: 'create',
      record: { name: 'Alpha' },
      execute: executeFn,
    });

    expect(executeFn).toHaveBeenCalledWith({ name: 'Alpha', tag: 'tagged' });
    expect(result).toEqual({ id: 'saved-id', name: 'Alpha', tag: 'tagged' });
    expect(afterFn).toHaveBeenCalledWith(
      { id: 'saved-id', name: 'Alpha', tag: 'tagged' },
      expect.objectContaining({ action: 'create' }),
    );
  });

  it('stops and returns undefined when prompt is cancelled', async () => {
    const executeFn = vi.fn();
    const wf = new DataWorkflow()
      .prompt(() => null);

    const result = await wf.run({
      action: 'create',
      record: { name: 'Cancelled' },
      execute: executeFn,
    });

    expect(result).toBeUndefined();
    expect(executeFn).not.toHaveBeenCalled();
  });

  it('handles optimistic mode with automatic history rollback on failure', async () => {
    const historyEntries: any[] = [];
    const mockHistory: any = {
      record: vi.fn((e) => historyEntries.push(e)),
      undo: vi.fn(() => historyEntries.pop()),
    };

    const wf = new DataWorkflow<{ id: string; name: string }>()
      .catch((err, _ctx) => {
        expect(err.message).toBe('Network failure');
      });

    const failingExecute = vi.fn(async () => {
      throw new Error('Network failure');
    });

    await expect(
      wf.run({
        action: 'create',
        record: { id: 'opt1', name: 'Optimistic item' },
        execute: failingExecute,
        history: mockHistory,
        optimistic: true,
      }),
    ).rejects.toThrow('Network failure');

    // Snapshot was recorded before execute
    expect(mockHistory.record).toHaveBeenCalledTimes(1);
    // Rollback was automatically called on failure
    expect(mockHistory.undo).toHaveBeenCalledTimes(1);
  });

  it('supports custom middleware with .use() and .tap()', async () => {
    const tapLog: string[] = [];
    const wf = new DataWorkflow<{ id: string; count: number }>()
      .use(async (rec) => ({ count: (rec.count ?? 0) * 2 }), 'double-count')
      .tap((rec) => {
        tapLog.push(`count is ${rec.count}`);
      }, 'audit-log');

    const result = await wf.run({
      action: 'update',
      record: { id: '1', count: 5 },
      execute: async (p) => p,
    });

    expect(result?.count).toBe(10);
    expect(tapLog).toEqual(['count is 10']);
  });
});
