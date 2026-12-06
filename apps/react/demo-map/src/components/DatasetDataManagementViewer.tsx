import { registerDemoDataManagementLocales } from '@hungpvq/demo-map-datasets';
import { fitBounds, isValidBbox } from '@hungpvq/map-core';
import {
  findPartByType,
  findRoot,
  type IDataset,
  registerMapDatasetBuiltinLocales,
} from '@hungpvq/map-dataset';
import type { DataRecord } from '@hungpvq/map-dataset/adapters';
import type { DataManagementComponent } from '@hungpvq/map-dataset/data-management';
import {
  DraggableItemModal,
  DraggableItemPopup,
} from '@hungpvq/react-draggable';
import {
  defaultMapProps,
  ModuleContainer,
  type ModuleContainerProps,
  useLang,
  useMap,
  useShow,
} from '@hungpvq/react-map-core';
import {
  BaseButton,
  InputSelect,
  InputText,
  InputTextarea,
  List,
  ListItem,
} from '@hungpvq/react-ui-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

export type DatasetDataManagementViewerProps = {
  dataset?: IDataset;
  mapId?: string;
  title?: string;
  onClose?: () => void;
};

export function DatasetDataManagementViewer(
  props: DatasetDataManagementViewerProps,
) {
  const merged = { ...defaultMapProps, ...props };
  const { moduleContainerProps, mapId, callMap } = useMap(merged);

  const { trans, registerLocale } = useLang(mapId);
  useEffect(() => {
    if (!mapId) return;
    registerMapDatasetBuiltinLocales(mapId, registerLocale);
    registerDemoDataManagementLocales(mapId, registerLocale);
  }, [mapId, registerLocale]);

  const [show, toggleShow] = useShow(true);

  const dm = useMemo<DataManagementComponent<PlaceRecord> | undefined>(() => {
    if (!props.dataset) return undefined;
    const direct = findPartByType(props.dataset, 'data-management');
    if (direct) return direct as DataManagementComponent<PlaceRecord>;
    const root = findRoot(props.dataset);
    return findPartByType(root, 'data-management') as
      | DataManagementComponent<PlaceRecord>
      | undefined;
  }, [props.dataset]);

  const [placesList, setPlacesList] = useState<PlaceRecord[]>([]);
  const hasHistory = useMemo(() => !!dm?.getHistoryManager(), [dm]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [checkpoints, setCheckpoints] = useState<string[]>([]);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState('');
  const [notification, setNotification] = useState('');
  const [draftCount, setDraftCount] = useState(0);

  const checkpointItems = useMemo(
    () => checkpoints.map((cp) => ({ value: cp, text: cp })),
    [checkpoints],
  );

  const handleClose = useCallback(() => {
    toggleShow(false);
    props.onClose?.();
  }, [props, toggleShow]);

  const updateHistoryFlags = useCallback(() => {
    const hist = dm?.getHistoryManager();
    if (hist) {
      setCanUndo(hist.canUndo());
      setCanRedo(hist.canRedo());
      setCheckpoints(hist.getCheckpoints().map((c) => c.name));
    }
  }, [dm]);

  const updateDraftFlags = useCallback(() => {
    if (dm && typeof dm.getDraftItems === 'function') {
      setDraftCount(dm.getDraftItems().length);
    } else {
      setDraftCount(0);
    }
  }, [dm]);

  const refreshItems = useCallback(async () => {
    if (!dm) return;
    const res = await dm.list({ pageSize: 'all' });
    setPlacesList(res.items);
    updateHistoryFlags();
    updateDraftFlags();
  }, [dm, updateHistoryFlags, updateDraftFlags]);

  const refreshAndSync = useCallback(
    async (map?: { id?: string }) => {
      await refreshItems();
      if (map?.id) {
        await dm?.redraw(map.id);
      }
    },
    [dm, refreshItems],
  );

  useEffect(() => {
    if (!dm) return;
    void refreshItems();

    dm.on?.('record:created', refreshItems);
    dm.on?.('record:updated', refreshItems);
    dm.on?.('record:deleted', refreshItems);
    dm.on?.('batch:created', refreshItems);
    dm.on?.('batch:updated', refreshItems);
    dm.on?.('batch:deleted', refreshItems);
    dm.on?.('draft:committed', refreshItems);
    dm.on?.('draft:discarded', refreshItems);
    dm.on?.('draft:changed', updateDraftFlags);
    dm.on?.('history:changed', updateHistoryFlags);

    return () => {
      dm.off?.('record:created', refreshItems);
      dm.off?.('record:updated', refreshItems);
      dm.off?.('record:deleted', refreshItems);
      dm.off?.('batch:created', refreshItems);
      dm.off?.('batch:updated', refreshItems);
      dm.off?.('batch:deleted', refreshItems);
      dm.off?.('draft:committed', refreshItems);
      dm.off?.('draft:discarded', refreshItems);
      dm.off?.('draft:changed', updateDraftFlags);
      dm.off?.('history:changed', updateHistoryFlags);
    };
  }, [dm, refreshItems, updateDraftFlags, updateHistoryFlags]);

  const getDatasetCenter = useCallback((): [number, number] => {
    const coords: [number, number][] = [];
    for (const p of placesList) {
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
        | { getData?: () => unknown }
        | undefined;
      const bData = bound?.getData?.();
      if (isValidBbox(bData)) {
        return [(bData[0] + bData[2]) / 2, (bData[1] + bData[3]) / 2];
      }
      const root = findRoot(props.dataset);
      const rootBound = findPartByType(root, 'bound') as
        | { getData?: () => unknown }
        | undefined;
      const rData = rootBound?.getData?.();
      if (isValidBbox(rData)) {
        return [(rData[0] + rData[2]) / 2, (rData[1] + rData[3]) / 2];
      }
    }

    return [105.85, 21.03];
  }, [placesList, props.dataset]);

  const onBatchImport10 = useCallback(async () => {
    if (!dm) return;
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
      await dm.batchCreate(points, { source: 'batch', mapId: map?.id });
      await refreshAndSync(map);
    });
  }, [callMap, dm, getDatasetCenter, refreshAndSync]);

  const onBatchClear = useCallback(async () => {
    if (!dm) return;
    const res = await dm.list({ pageSize: 'all' });
    const ids = res.items
      .map((i) => i.id)
      .filter((id): id is string => typeof id === 'string');
    if (ids.length > 0) {
      callMap(async (map) => {
        await dm.batchDelete(ids);
        await refreshAndSync(map);
      });
    }
  }, [callMap, dm, refreshAndSync]);

  const handleUndo = useCallback(async () => {
    if (!dm) return;
    callMap(async (map) => {
      await dm.undo();
      await refreshAndSync(map);
    });
  }, [callMap, dm, refreshAndSync]);

  const handleRedo = useCallback(async () => {
    if (!dm) return;
    callMap(async (map) => {
      await dm.redo();
      await refreshAndSync(map);
    });
  }, [callMap, dm, refreshAndSync]);

  const handleSaveCheckpoint = useCallback(() => {
    if (!dm) return;
    const name = `CP ${new Date().toLocaleTimeString()}`;
    dm.createCheckpoint(name);
    updateHistoryFlags();
  }, [dm, updateHistoryFlags]);

  const handleRollbackCheckpoint = useCallback(async () => {
    if (!dm || !selectedCheckpoint) return;
    callMap(async (map) => {
      await dm.rollbackToCheckpoint(selectedCheckpoint);
      await refreshAndSync(map);
    });
  }, [callMap, dm, refreshAndSync, selectedCheckpoint]);

  const handleCommitDraft = useCallback(async () => {
    if (!dm) return;
    callMap(async (map) => {
      await dm.commit?.();
      await refreshAndSync(map);
    });
  }, [callMap, dm, refreshAndSync]);

  const handleDiscardDraft = useCallback(async () => {
    if (!dm) return;
    callMap(async (map) => {
      await dm.discard?.(undefined);
      await refreshAndSync(map);
    });
  }, [callMap, dm, refreshAndSync]);

  // Modal State for manual add / edit
  const modalResolveRef = useRef<
    ((val: Partial<PlaceRecord> | false) => void) | null
  >(null);
  const [modalState, setModalState] = useState({
    show: false,
    title: 'Add Place',
    isEdit: false,
    form: {
      id: '',
      name: '',
      category: 'Park',
      description: '',
      lng: 105.85,
      lat: 21.03,
    },
  });

  const openFormModal = useCallback(
    (options: {
      title: string;
      isEdit: boolean;
      record?: Partial<PlaceRecord>;
      resolve?: (val: Partial<PlaceRecord> | false) => void;
    }) => {
      modalResolveRef.current = options.resolve ?? null;
      const rec = options.record ?? {};
      const coords =
        rec.geometry?.type === 'Point'
          ? (rec.geometry.coordinates as [number, number])
          : getDatasetCenter();

      setModalState({
        show: true,
        title: options.title,
        isEdit: options.isEdit,
        form: {
          id: rec.id ?? '',
          name: rec.name ?? '',
          category: rec.category ?? 'Park',
          description: rec.description ?? '',
          lng: coords[0],
          lat: coords[1],
        },
      });
    },
    [getDatasetCenter],
  );

  const cancelModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, show: false }));
    if (modalResolveRef.current) {
      modalResolveRef.current(false);
      modalResolveRef.current = null;
    }
  }, []);

  const confirmModal = useCallback(async () => {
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
    setModalState((prev) => ({ ...prev, show: false }));

    if (modalResolveRef.current) {
      modalResolveRef.current(result);
      modalResolveRef.current = null;
      return;
    }

    if (!dm) return;
    callMap(async (map) => {
      try {
        if (modalState.isEdit && modalState.form.id) {
          await dm.update(result as PlaceRecord, {
            source: 'modal',
            mapId: map?.id,
          });
        } else {
          await dm.create(result, {
            source: 'modal',
            mapId: map?.id,
          });
        }
        await refreshAndSync(map);
      } catch (err: unknown) {
        setNotification((err as Error)?.message || 'Operation failed');
        setTimeout(() => {
          setNotification('');
        }, 5000);
      }
    });
  }, [callMap, dm, getDatasetCenter, modalState, refreshAndSync]);

  const onManualCreate = useCallback(() => {
    openFormModal({
      title: trans('map.data-management.modal-add-title'),
      isEdit: false,
    });
  }, [openFormModal, trans]);

  const onEditItem = useCallback(
    (item: PlaceRecord) => {
      openFormModal({
        title: `${trans('map.data-management.modal-edit-title')}: ${item.name}`,
        isEdit: true,
        record: item,
      });
    },
    [openFormModal, trans],
  );

  const onDeleteItem = useCallback(
    async (id: string) => {
      if (!dm) return;
      callMap(async (map) => {
        await dm.delete(id, { source: 'viewer', mapId: map?.id });
        await refreshAndSync(map);
      });
    },
    [callMap, dm, refreshAndSync],
  );

  const onFillBound = useCallback(() => {
    const features = placesList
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
    callMap?.((map) => {
      fitBounds(map, {
        type: 'FeatureCollection',
        features,
      });
    });
  }, [callMap, placesList]);

  const onFillBoundItem = useCallback(
    (item: PlaceRecord) => {
      const geom = item.geometry;
      if (!geom) return;
      callMap?.((map) => {
        fitBounds(map, geom);
      });
    },
    [callMap],
  );

  const popupTitle =
    props.title || (props.dataset?.getName?.()
      ? `${trans('map.data-management.title')}: ${props.dataset.getName()}`
      : trans('map.data-management.title'));

  const renderDraggable = useCallback<
    NonNullable<ModuleContainerProps['draggable']>
  >(
    (bind) => (
      <>
        <DraggableItemPopup
          show={show}
          width={440}
          height={560}
          title={popupTitle}
          onClose={handleClose}
          onUpdateShow={(v) => {
            if (!v) handleClose();
          }}
          {...bind}
        >
          <div className="dataset-dm-body">
            {/* Section 1: Data Actions & Batch Operations */}
            <div className="dataset-dm-section">
              <span className="dataset-dm-section-label">
                {trans('map.data-management.section-actions')}
              </span>
              {notification && (
                <div className="dataset-dm-notification">
                  <strong>{notification}</strong>
                </div>
              )}
              <div className="dataset-dm-row">
                <BaseButton
                  size="small"
                  variant="filled"
                  onClick={onManualCreate}
                >
                  {trans('map.data-management.action-create')}
                </BaseButton>
                <BaseButton
                  size="small"
                  variant="outlined"
                  onClick={onBatchImport10}
                >
                  {trans('map.data-management.action-import')}
                </BaseButton>
                <BaseButton
                  size="small"
                  variant="outlined"
                  disabled={placesList.length === 0}
                  onClick={onBatchClear}
                >
                  {trans('map.data-management.action-clear-all')}
                </BaseButton>
              </div>
            </div>

            {/* Section 2: History & Checkpoints */}
            {hasHistory && (
              <div className="dataset-dm-section">
                <span className="dataset-dm-section-label">
                  {trans('map.data-management.section-history')}
                </span>
                <div className="dataset-dm-row">
                  <BaseButton
                    size="small"
                    variant="outlined"
                    disabled={!canUndo}
                    onClick={() => void handleUndo()}
                  >
                    {trans('map.data-management.action-undo')}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="outlined"
                    disabled={!canRedo}
                    onClick={() => void handleRedo()}
                  >
                    {trans('map.data-management.action-redo')}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="outlined"
                    onClick={handleSaveCheckpoint}
                  >
                    {trans('map.data-management.action-save-checkpoint')}
                  </BaseButton>
                </div>

                {checkpoints.length > 0 && (
                  <div className="dataset-dm-checkpoint-row">
                    <InputSelect
                      value={selectedCheckpoint}
                      items={checkpointItems}
                      onChange={(val) => setSelectedCheckpoint(String(val))}
                      label={trans('map.data-management.checkpoint-label')}
                    />
                    <BaseButton
                      variant="filled"
                      disabled={!selectedCheckpoint}
                      onClick={() => void handleRollbackCheckpoint()}
                    >
                      {trans('map.data-management.action-rollback')}
                    </BaseButton>
                  </div>
                )}
              </div>
            )}

            {/* Section 3: Draft Buffer */}
            {draftCount > 0 && (
              <div className="dataset-dm-section">
                <span className="dataset-dm-section-label">
                  {trans('map.data-management.section-draft', { count: draftCount })}
                </span>
                <div className="dataset-dm-row">
                  <BaseButton
                    size="small"
                    variant="filled"
                    onClick={() => void handleCommitDraft()}
                  >
                    {trans('map.data-management.action-commit')}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="outlined"
                    onClick={() => void handleDiscardDraft()}
                  >
                    {trans('map.data-management.action-discard')}
                  </BaseButton>
                </div>
              </div>
            )}

            {/* Section 4: Places List */}
            <div className="dataset-dm-section">
              <div className="dataset-dm-header-row">
                <span className="dataset-dm-section-label">
                  {trans('map.data-management.section-items', { count: placesList.length })}
                </span>
                <div className="dataset-dm-row">
                  <BaseButton
                    size="small"
                    variant="outlined"
                    disabled={placesList.length === 0}
                    title={trans('map.data-management.action-fill-bound')}
                    onClick={onFillBound}
                  >
                    {trans('map.data-management.action-fill-bound')}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    variant="filled"
                    onClick={onManualCreate}
                  >
                    {trans('map.data-management.action-add')}
                  </BaseButton>
                </div>
              </div>

              <List
                divided
                dense
              >
                {placesList.map((item) => (
                  <ListItem
                    key={item.id}
                    dense
                    interactive={false}
                    suffix={
                      <>
                        <BaseButton
                          size="small"
                          variant="text"
                          title={trans('map.data-management.action-zoom')}
                          onClick={() => onFillBoundItem(item)}
                        >
                          {trans('map.data-management.action-zoom')}
                        </BaseButton>
                        <BaseButton
                          size="small"
                          variant="text"
                          title={trans('map.data-management.action-edit')}
                          onClick={() => onEditItem(item)}
                        >
                          {trans('map.data-management.action-edit')}
                        </BaseButton>
                        <BaseButton
                          size="small"
                          variant="text"
                          title={trans('map.data-management.action-delete')}
                          onClick={() => void onDeleteItem(item.id)}
                        >
                          {trans('map.data-management.action-delete')}
                        </BaseButton>
                      </>
                    }
                  >
                    <div>
                      <strong>{item.name}</strong>
                      {item.category && (
                        <div>
                          <small>{item.category}</small>
                        </div>
                      )}
                    </div>
                  </ListItem>
                ))}
                {placesList.length === 0 && (
                  <ListItem
                    dense
                    interactive={false}
                  >
                    <small>{trans('map.data-management.empty-records')}</small>
                  </ListItem>
                )}
              </List>
            </div>
          </div>
          <style>{`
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
          `}</style>
        </DraggableItemPopup>

        {/* Modal Dialog for Add / Edit */}
        <DraggableItemModal
          containerId={bind.containerId}
          show={modalState.show}
          title={modalState.title}
          width={380}
          height={380}
          onClose={cancelModal}
          onUpdateShow={(val) => {
            if (!val) cancelModal();
          }}
        >
          <div className="dataset-dm-modal-body">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void confirmModal();
              }}
            >
              <InputText
                label={trans('map.data-management.field-name')}
                value={modalState.form.name}
                onChange={(val) =>
                  setModalState((prev) => ({
                    ...prev,
                    form: { ...prev.form, name: val },
                  }))
                }
                placeholder={trans('map.data-management.field-name-placeholder')}
                required
              />
              <InputSelect
                label={trans('map.data-management.field-category')}
                value={modalState.form.category}
                items={CATEGORY_OPTIONS}
                onChange={(val) =>
                  setModalState((prev) => ({
                    ...prev,
                    form: { ...prev.form, category: String(val) },
                  }))
                }
              />
              <InputTextarea
                label={trans('map.data-management.field-description')}
                value={modalState.form.description}
                onChange={(val) =>
                  setModalState((prev) => ({
                    ...prev,
                    form: { ...prev.form, description: val },
                  }))
                }
                rows={2}
                placeholder={trans('map.data-management.field-desc-placeholder')}
              />
              <InputText
                label={trans('map.data-management.field-lng')}
                type="number"
                value={String(modalState.form.lng)}
                onChange={(val) =>
                  setModalState((prev) => ({
                    ...prev,
                    form: {
                      ...prev.form,
                      lng: parseFloat(val) || 0,
                    },
                  }))
                }
              />
              <InputText
                label={trans('map.data-management.field-lat')}
                type="number"
                value={String(modalState.form.lat)}
                onChange={(val) =>
                  setModalState((prev) => ({
                    ...prev,
                    form: {
                      ...prev.form,
                      lat: parseFloat(val) || 0,
                    },
                  }))
                }
              />

              <div className="dataset-dm-modal-actions">
                <BaseButton
                  variant="text"
                  size="small"
                  onClick={cancelModal}
                >
                  {trans('map.data-management.action-cancel')}
                </BaseButton>
                <BaseButton
                  type="submit"
                  variant="filled"
                  size="small"
                >
                  {trans('map.data-management.action-save')}
                </BaseButton>
              </div>
            </form>
          </div>
        </DraggableItemModal>
      </>
    ),
    [
      canRedo,
      canUndo,
      cancelModal,
      checkpointItems,
      checkpoints,
      confirmModal,
      draftCount,
      handleClose,
      handleCommitDraft,
      handleDiscardDraft,
      handleRedo,
      handleRollbackCheckpoint,
      handleSaveCheckpoint,
      handleUndo,
      hasHistory,
      modalState,
      notification,
      onBatchClear,
      onBatchImport10,
      onDeleteItem,
      onEditItem,
      onFillBound,
      onFillBoundItem,
      onManualCreate,
      placesList,
      popupTitle,
      selectedCheckpoint,
      show,
      trans,
    ],
  );

  return (
    <ModuleContainer
      {...moduleContainerProps}
      draggable={renderDraggable}
    />
  );
}
