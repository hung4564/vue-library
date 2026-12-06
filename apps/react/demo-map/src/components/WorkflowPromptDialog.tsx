import './WorkflowPromptDialog.css';

import {
  type DemoPlaceRecord,
  registerDemoDataManagementLocales,
  type WorkflowPromptRequest,
} from '@hungpvq/demo-map-datasets';
import { ensureMapMitt } from '@hungpvq/map-core';
import { registerMapDatasetBuiltinLocales } from '@hungpvq/map-dataset';
import { DraggableItemModal } from '@hungpvq/react-draggable';
import { useLang, useMap } from '@hungpvq/react-map-core';
import {
  BaseButton,
  InputSelect,
  InputText,
  InputTextarea,
} from '@hungpvq/react-ui-core';
import { useCallback, useEffect, useMemo, useState } from 'react';

const CATEGORY_OPTIONS = [
  { value: 'Du lịch', text: 'Du lịch (Tourism)' },
  { value: 'Ẩm thực', text: 'Ẩm thực (Food)' },
  { value: 'Di tích', text: 'Di tích (Historical)' },
  { value: 'Kiến trúc', text: 'Kiến trúc (Architecture)' },
  { value: 'Chợ nổi', text: 'Chợ nổi (Floating Market)' },
  { value: 'Khác', text: 'Khác (Other)' },
];

export interface WorkflowPromptDialogProps {
  mapId?: string;
  containerId?: string;
}

export function WorkflowPromptDialog(props: WorkflowPromptDialogProps) {
  const { mapId, dragId } = useMap(props);
  const effectiveContainerId = useMemo(
    () => props.containerId || dragId,
    [props.containerId, dragId],
  );

  const { trans, registerLocale } = useLang(mapId);

  useEffect(() => {
    if (!mapId) return;
    registerMapDatasetBuiltinLocales(mapId, registerLocale);
    registerDemoDataManagementLocales(mapId, registerLocale);
  }, [mapId, registerLocale]);

  const [show, setShow] = useState(false);
  const [activeRequest, setActiveRequest] =
    useState<WorkflowPromptRequest<DemoPlaceRecord> | null>(null);
  const [validationError, setValidationError] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Du lịch');
  const [description, setDescription] = useState('');
  const [coordText, setCoordText] = useState('');

  const handleWorkflowPrompt = useCallback(
    (req: WorkflowPromptRequest<DemoPlaceRecord>) => {
      setActiveRequest(req);
      setValidationError('');

      const rec = req.record || {};
      const initialName =
        rec.name && !rec.name.startsWith('Drawn ') ? rec.name : '';
      setName(initialName);
      setCategory(rec.category || 'Du lịch');
      setDescription(rec.description || '');

      if (
        rec.geometry?.type === 'Point' &&
        Array.isArray(rec.geometry.coordinates)
      ) {
        const [lng, lat] = rec.geometry.coordinates;
        setCoordText(`${lng.toFixed(5)}, ${lat.toFixed(5)}`);
      } else if (rec.geometry?.type) {
        setCoordText(rec.geometry.type);
      } else {
        setCoordText('');
      }

      setShow(true);
    },
    [],
  );

  useEffect(() => {
    if (!mapId) return;
    const mitt = ensureMapMitt(mapId);
    const m = mitt as unknown as {
      on: (e: string, fn: (data: unknown) => void) => void;
      off: (e: string, fn: (data: unknown) => void) => void;
    };
    const handler = (data: unknown) =>
      handleWorkflowPrompt(data as WorkflowPromptRequest<DemoPlaceRecord>);

    m.on('workflow:prompt', handler);

    return () => {
      m.off('workflow:prompt', handler);
    };
  }, [mapId, handleWorkflowPrompt]);

  const onCancel = useCallback(() => {
    if (activeRequest) {
      activeRequest.resolve(null);
      setActiveRequest(null);
    }
    setShow(false);
    setValidationError('');
  }, [activeRequest]);

  const onConfirmDelete = useCallback(() => {
    if (!activeRequest) return;
    activeRequest.resolve(activeRequest.record);
    setActiveRequest(null);
    setShow(false);
  }, [activeRequest]);

  const onSubmitForm = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeRequest) return;

      const trimmedName = name.trim();
      if (!trimmedName || trimmedName.length < 3) {
        setValidationError(
          trans('map.data-management.workflow-validation-name-required') ||
            'Tên địa điểm phải có ít nhất 3 ký tự',
        );
        return;
      }

      if (/^[0-9]+$/.test(trimmedName)) {
        setValidationError(
          trans('map.data-management.workflow-validation-name-numeric') ||
            'Tên địa điểm không được chỉ chứa chữ số',
        );
        return;
      }

      const result: Partial<DemoPlaceRecord> = {
        ...activeRequest.record,
        name: trimmedName,
        category,
        description: description.trim(),
      };

      activeRequest.resolve(result);
      setActiveRequest(null);
      setShow(false);
      setValidationError('');
    },
    [activeRequest, category, description, name, trans],
  );

  const modalTitle = useMemo(() => {
    if (!activeRequest) return 'Workflow';
    if (activeRequest.action === 'delete') {
      return (
        trans('map.data-management.workflow-prompt-delete-title') ||
        'Workflow: Xác Nhận Xóa'
      );
    }
    return (
      trans('map.data-management.workflow-prompt-create-title') ||
      'Workflow: Nhập Thông Tin Địa Điểm (Cần Thơ)'
    );
  }, [activeRequest, trans]);

  if (!effectiveContainerId) return null;

  return (
    <DraggableItemModal
      containerId={effectiveContainerId}
      show={show}
      title={modalTitle}
      width={420}
      height={activeRequest?.action === 'delete' ? 260 : 420}
      onClose={onCancel}
      onUpdateShow={(val) => {
        if (!val) onCancel();
      }}
    >
      <div className="workflow-prompt-body">
        {activeRequest?.action === 'delete' ? (
          <div className="workflow-prompt-delete-message">
            <p className="workflow-prompt-alert-text">
              {trans('map.data-management.workflow-prompt-delete-confirm') ||
                'Bạn có chắc chắn muốn xóa địa điểm này khỏi dataset không?'}
            </p>
            <div className="workflow-prompt-details-box">
              <div className="workflow-prompt-detail-item">
                <strong>Tên:</strong>{' '}
                {activeRequest.record.name || activeRequest.record.id}
              </div>
              {activeRequest.record.category ? (
                <div className="workflow-prompt-detail-item">
                  <strong>Thể loại:</strong> {activeRequest.record.category}
                </div>
              ) : null}
              {activeRequest.datasetName ? (
                <div className="workflow-prompt-detail-item">
                  <strong>Dataset:</strong> {activeRequest.datasetName}
                </div>
              ) : null}
            </div>

            <div className="workflow-prompt-actions">
              <BaseButton
                variant="text"
                size="small"
                onClick={onCancel}
              >
                {trans('map.data-management.action-cancel')}
              </BaseButton>
              <BaseButton
                variant="filled"
                size="small"
                color="danger"
                onClick={onConfirmDelete}
              >
                {trans('map.data-management.action-delete')}
              </BaseButton>
            </div>
          </div>
        ) : activeRequest ? (
          <form onSubmit={onSubmitForm}>
            {validationError ? (
              <div className="workflow-prompt-error">{validationError}</div>
            ) : null}

            {coordText ? (
              <div className="workflow-prompt-coords">
                <span className="workflow-prompt-coords-label">Tọa độ:</span>
                <code>{coordText}</code>
              </div>
            ) : null}

            <InputText
              label={trans('map.data-management.field-name')}
              value={name}
              onChange={(val) => setName(val)}
              placeholder="Nhập tên địa điểm (tối thiểu 3 ký tự)..."
              required
              className="workflow-prompt-field"
            />

            <InputSelect
              label={trans('map.data-management.field-category')}
              value={category}
              items={CATEGORY_OPTIONS}
              onChange={(val) => setCategory(String(val))}
              className="workflow-prompt-field"
            />

            <InputTextarea
              label={trans('map.data-management.field-description')}
              value={description}
              onChange={(val) => setDescription(val)}
              rows={3}
              placeholder="Mô tả bổ sung (workflow sẽ ghi nhận audit hook)..."
              className="workflow-prompt-field"
            />

            <div className="workflow-prompt-actions">
              <BaseButton
                variant="text"
                size="small"
                onClick={onCancel}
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
        ) : null}
      </div>
    </DraggableItemModal>
  );
}
