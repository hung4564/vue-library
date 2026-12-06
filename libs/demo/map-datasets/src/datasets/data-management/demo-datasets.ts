import { ensureMapMitt, getMap, type MapSimple } from '@hungpvq/map-core';
import {
  createDatasetPartBoundComponent,
  createDatasetPartListViewUiComponentBuilder,
  createMultiMapboxLayerComponent,
  createRootDataset,
  type IDataset,
} from '@hungpvq/map-dataset';
import {
  createDatasetPartLocalStorageAdapter,
  type DataRecord,
} from '@hungpvq/map-dataset/adapters';
import {
  createDatasetPartDataManagement,
  toFeatureCollection,
  type DataManagementComponent,
} from '@hungpvq/map-dataset/data-management';
import { createDatasetPartHistoryManager } from '@hungpvq/map-dataset/history';
import {
  createDatasetPartWorkflow,
  DataWorkflow,
} from '@hungpvq/map-dataset/workflow';
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';
import { createIdentifyMapboxComponent } from '@hungpvq/map-dataset/identify';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';

import { attachDataManagementMenuToLists } from './attach-data-management';
import { registerDemoDataManagementLocales } from './locale';

export type DemoPlaceRecord = DataRecord & {
  id: string;
  name: string;
  category?: string;
  description?: string;
};

export interface WorkflowPromptRequest<T = DemoPlaceRecord> {
  action: 'create' | 'update' | 'delete';
  record: Partial<T>;
  datasetName?: string;
  source?: string;
  resolve: (result: Partial<T> | null) => void;
}

// ============================================================================
// Seed Data: Đà Nẵng Places (Direct Store)
// ============================================================================
export const DANANG_SEED: DemoPlaceRecord[] = [
  {
    id: 'dn-1',
    name: 'Cầu Rồng (Dragon Bridge)',
    category: 'Cầu đường',
    description: 'Iconic bridge designed to breathe fire and water on weekends.',
    geometry: { type: 'Point', coordinates: [108.2272, 16.0611] },
  },
  {
    id: 'dn-2',
    name: 'Bán đảo Sơn Trà (Son Tra Peninsula)',
    category: 'Thiên nhiên',
    description: 'Verdant coastal mountain overlooking Da Nang bay and Linh Ung Pagoda.',
    geometry: { type: 'Point', coordinates: [108.2778, 16.1158] },
  },
  {
    id: 'dn-3',
    name: 'Ngũ Hành Sơn (Marble Mountains)',
    category: 'Danh thắng',
    description: 'Cluster of five marble and limestone hills with caves and shrines.',
    geometry: { type: 'Point', coordinates: [108.2631, 16.0029] },
  },
];

// ============================================================================
// Seed Data: Cần Thơ Places
// ============================================================================
export const CANTHO_SEED: DemoPlaceRecord[] = [
  {
    id: 'ct-1',
    name: 'Bến Ninh Kiều (Ninh Kieu Wharf)',
    category: 'Di tích',
    description: 'Iconic pedestrian riverfront park and wharf on Hau River.',
    geometry: { type: 'Point', coordinates: [105.7876, 10.0342] },
  },
  {
    id: 'ct-2',
    name: 'Chợ nổi Cái Răng (Cai Rang Floating Market)',
    category: 'Chợ nổi',
    description: 'Famous floating wholesale market on the Mekong Delta network.',
    geometry: { type: 'Point', coordinates: [105.7483, 10.0056] },
  },
  {
    id: 'ct-3',
    name: 'Nhà cổ Bình Thủy (Binh Thuy Ancient House)',
    category: 'Kiến trúc',
    description: 'Ornate French-colonial mansion preserved since 1870.',
    geometry: { type: 'Point', coordinates: [105.7601, 10.0653] },
  },
];

// ============================================================================
// Demo 1: Direct Data Management (Đà Nẵng)
// Features: Direct persistence (no draft staging), LocalStore, Map-Draw, History
// ============================================================================
export function createDemoDirectDataset(framework = 'vue') {
  const root = createRootDataset('Lưu trực tiếp (Đà Nẵng)');
  const list = createDatasetPartListViewUiComponentBuilder(
    'Lưu trực tiếp (Đà Nẵng)',
  ).build();
  list.color = '#0ea5e9'; // Ocean / Sky Blue

  const source = createDatasetPartGeojsonSourceComponent(
    'source-danang',
    {
      type: 'FeatureCollection',
      features: [],
    },
    { promoteId: 'id' },
  );

  const layer = createMultiMapboxLayerComponent('layer-danang', [
    new LayerSimpleMapboxBuild()
      .setStyleType('point')
      .setColor(list.color)
      .build(),
  ]);

  const bound = createDatasetPartBoundComponent('Đà Nẵng Bound', [
    108.15, 15.98, 108.32, 16.15,
  ]);

  const identify = createIdentifyMapboxComponent('identify-danang', {
    field_id: 'id',
    field_name: 'name',
    fields: [
      { value: 'name', text: 'Tên địa điểm' },
      { value: 'category', text: 'Danh mục' },
      { value: 'description', text: 'Mô tả' },
    ],
  });
  identify.dependsOn = [layer.id];

  const adapter = createDatasetPartLocalStorageAdapter<DemoPlaceRecord>(
    'local-store',
    {
      persistKey: `${framework}-demo-danang-places`,
      initData: DANANG_SEED,
    },
  );
  const history = createDatasetPartHistoryManager<DemoPlaceRecord>('history', {
    maxHistory: 30,
  });
  const dm = createDatasetPartDataManagement<DemoPlaceRecord>(
    'Lưu trực tiếp (Đà Nẵng)',
  );

  root.add(list);
  root.add(source);
  root.add(bound);
  root.add(layer);
  root.add(identify);
  root.add(adapter);
  root.add(history);
  root.add(dm);

  // Attach viewer button AND Draw button
  attachDataManagementMenuToLists(root, { enableDraw: true });
  return { root, dm };
}

// ============================================================================
// Demo 2: Workflow & Draft Data Management (Cần Thơ)
// Features: Draft staging buffer, WorkflowChain, Scenario routing, DrawControl, History
// ============================================================================
export function createDemoWorkflowDataset(framework = 'vue') {
  const root = createRootDataset('Workflow & Draft (Cần Thơ)');
  const list = createDatasetPartListViewUiComponentBuilder(
    'Workflow & Draft (Cần Thơ)',
  ).build();
  list.color = '#8b5cf6'; // Violet / Purple

  const source = createDatasetPartGeojsonSourceComponent(
    'source-cantho',
    {
      type: 'FeatureCollection',
      features: [],
    },
    { promoteId: 'id' },
  );

  const layer = createMultiMapboxLayerComponent('layer-cantho', [
    new LayerSimpleMapboxBuild()
      .setStyleType('point')
      .setColor(list.color)
      .build(),
  ]);

  const bound = createDatasetPartBoundComponent('Cần Thơ Bound', [
    105.72, 9.98, 105.82, 10.08,
  ]);

  const identify = createIdentifyMapboxComponent('identify-cantho', {
    field_id: 'id',
    field_name: 'name',
    fields: [
      { value: 'name', text: 'Tên địa điểm' },
      { value: 'category', text: 'Danh mục' },
      { value: 'description', text: 'Mô tả' },
    ],
  });
  identify.dependsOn = [layer.id];

  const validatePlaceName = (rec: Partial<DemoPlaceRecord>) => {
    if (!rec.name || rec.name.trim().length < 3) {
      return 'Tên địa điểm phải có ít nhất 3 ký tự (Name must be at least 3 characters)';
    }
    if (/^[0-9]+$/.test(rec.name.trim())) {
      return 'Tên địa điểm không được chỉ chứa chữ số (Name cannot be purely numeric)';
    }
    return true;
  };

  let dm!: DataManagementComponent<DemoPlaceRecord>;

  const syncSource = (mapId?: string) => {
    if (!mapId) return;
    getMap(mapId, async (map) => {
      const { items } = await dm.list({ pageSize: 'all' });
      source.updateData?.(map, toFeatureCollection(items));
    });
  };

  const workflow = new DataWorkflow<DemoPlaceRecord>({
    onSuccess: async (action, record, ctx) => {
      console.log(`[Workflow][${action}] Thành công:`, record.name);
      syncSource(ctx?.mapId);
    },
    onError: async (action, error) => {
      console.warn(`[Workflow][${action}] Thất bại:`, error.message);
    },
  })
    // 1. Scenario: DELETE -> Confirmation prompt modal
    .when('delete', (chain) =>
      chain
        .confirm(async (ctx) => {
          const mapId = ctx.mapId;
          if (!mapId) return true;
          const mitt = ensureMapMitt(mapId);
          if (!mitt.all?.get('workflow:prompt')?.length) return true;

          return new Promise<boolean>((resolve) => {
            mitt.emit('workflow:prompt' as any, {
              action: ctx.action,
              source: ctx.source,
              record: ctx.record,
              datasetName: ctx.datasetName,
              resolve: (res: any) => resolve(res !== null),
            });
          });
        })
        .tap((rec, ctx) => {
          console.log(
            `[Workflow][Delete] Đã xác nhận xóa "${rec.name || rec.id}" (source: ${ctx.source || 'viewer'})`,
          );
        }),
    )
    // 2. Scenario: CREATE from MAP DRAW -> prompt for missing info, validate & enrich
    .when({ action: 'create', source: 'draw' }, (chain) =>
      chain
        .prompt(async (ctx) => {
          const mapId = ctx.mapId;
          if (!mapId) return ctx.record;
          const mitt = ensureMapMitt(mapId);
          if (!mitt.all?.get('workflow:prompt')?.length) {
            return {
              ...ctx.record,
              name: ctx.record.name || 'Điểm vẽ Cần Thơ',
              description: `Vẽ từ bản đồ lúc ${new Date().toLocaleTimeString()}`,
            };
          }

          return new Promise<Partial<DemoPlaceRecord> | null>((resolve) => {
            mitt.emit('workflow:prompt' as any, {
              action: ctx.action,
              source: ctx.source,
              record: ctx.record,
              datasetName: ctx.datasetName,
              resolve,
            });
          });
        })
        .validate(validatePlaceName)
        .enrich((rec) => ({
          ...rec,
          description:
            rec.description ||
            `Đã vẽ từ bản đồ & xác thực qua Workflow lúc ${new Date().toLocaleTimeString()}`,
        })),
    )
    // 3. Scenario: CREATE from MODAL (manual form) -> modal already entered fields, validate & enrich
    .when({ action: 'create', source: 'modal' }, (chain) =>
      chain
        .validate(validatePlaceName)
        .enrich((rec) => ({
          ...rec,
          description:
            rec.description ||
            `Tạo từ form modal lúc ${new Date().toLocaleTimeString()}`,
        })),
    )
    // 4. Scenario: UPDATE -> validate name (if provided) & update timestamp
    .when('update', (chain) =>
      chain
        .validate((rec) => {
          if (rec.name !== undefined) {
            return validatePlaceName(rec);
          }
          return true;
        })
        .enrich((rec) => ({
          ...rec,
          description:
            rec.description ||
            `Cập nhật lúc ${new Date().toLocaleTimeString()}`,
        })),
    )
    // 5. Default fallback chain (e.g. batch import or custom triggers)
    .default((chain) =>
      chain
        .validate(validatePlaceName)
        .enrich((rec) => ({
          ...rec,
          description:
            rec.description ||
            `Batch import lúc ${new Date().toLocaleTimeString()}`,
        })),
    );

  const adapter = createDatasetPartLocalStorageAdapter<DemoPlaceRecord>(
    'local-store',
    {
      persistKey: `${framework}-demo-cantho-places`,
      initData: CANTHO_SEED,
    },
  );
  const history = createDatasetPartHistoryManager<DemoPlaceRecord>('history', {
    maxHistory: 30,
  });
  const workflowPart = createDatasetPartWorkflow('workflow', workflow);
  dm = createDatasetPartDataManagement<DemoPlaceRecord>(
    'Workflow & Draft (Cần Thơ)',
    { draft: true },
  );

  root.add(list);
  root.add(source);
  root.add(bound);
  root.add(layer);
  root.add(identify);
  root.add(adapter);
  root.add(workflowPart);
  root.add(history);
  root.add(dm);

  // Attach viewer button AND Draw button
  attachDataManagementMenuToLists(root, { enableDraw: true });
  return { root, dm };
}

// ============================================================================
// Bundle & Loader helpers
// ============================================================================
export type DemoDatasetsBundle = {
  direct: { root: IDataset; dm: DataManagementComponent<DemoPlaceRecord> };
  workflow: { root: IDataset; dm: DataManagementComponent<DemoPlaceRecord> };
};

export async function createAllDataManagementDemoDatasets(
  map: MapSimple,
  addDatasetToMapFn: (mapId: string, dataset: IDataset) => Promise<unknown>,
  framework: 'vue' | 'react' = 'vue',
): Promise<DemoDatasetsBundle> {
  // 1. Direct Save Mode (Đà Nẵng): mutations persist immediately to LocalStore
  const directDs = createDemoDirectDataset(framework);
  await addDatasetToMapFn(map.id, directDs.root);
  await directDs.dm.addToMap(map);

  // 2. Draft & Workflow Mode (Cần Thơ): mutations staged in draft buffer with Workflow validation
  const workflowDs = createDemoWorkflowDataset(framework);
  await addDatasetToMapFn(map.id, workflowDs.root);
  await workflowDs.dm.addToMap(map);

  return {
    direct: directDs,
    workflow: workflowDs,
  };
}

export async function loadAllDataManagementDemoDatasets(
  map: MapSimple,
  addDatasetToMapFn: (mapId: string, dataset: IDataset) => Promise<unknown>,
  framework: 'vue' | 'react' = 'vue',
): Promise<void> {
  registerDemoDataManagementLocales(map.id);
  await createAllDataManagementDemoDatasets(map, addDatasetToMapFn, framework);
}
