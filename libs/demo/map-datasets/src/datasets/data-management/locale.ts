import { ensureMapLocaleApi } from '@hungpvq/map-core';

export const DEMO_DATA_MANAGEMENT_LOCALE_VI = {
  map: {
    'data-management': {
      title: 'Quản lý Dữ liệu',
      'section-actions': 'Thao tác Dữ liệu',
      'section-history': 'Lịch sử & Điểm kiểm tra',
      'section-draft': 'Bản nháp ({count} đang chờ)',
      'section-items': 'Danh sách Địa điểm ({count})',
      'action-create': '+ Thêm Mới (Form)',
      'action-add': '+ Thêm',
      'action-import': 'Import 10 Điểm',
      'action-clear-all': 'Xóa Tất Cả',
      'action-fill-bound': 'Vừa khung',
      'action-zoom': 'Phóng tới',
      'action-undo': 'Undo',
      'action-redo': 'Redo',
      'action-save-checkpoint': 'Lưu Checkpoint',
      'action-rollback': 'Khôi phục',
      'action-commit': 'Áp dụng',
      'action-discard': 'Hủy nháp',
      'action-edit': 'Sửa',
      'action-delete': 'Xóa',
      'action-save': 'Lưu',
      'action-cancel': 'Hủy',
      'checkpoint-label': 'Checkpoint',
      'empty-records': 'Chưa có bản ghi nào',
      'modal-add-title': 'Thêm Địa Điểm Mới',
      'modal-edit-title': 'Chỉnh Sửa Địa Điểm',
      'field-name': 'Tên Địa Điểm *',
      'field-name-placeholder': 'Nhập tên địa điểm...',
      'field-category': 'Danh mục',
      'field-description': 'Mô tả',
      'field-desc-placeholder': 'Nhập mô tả...',
      'field-lng': 'Kinh độ (Lng)',
      'field-lat': 'Vĩ độ (Lat)',
      'workflow-prompt-create-title': 'Workflow: Nhập Thông Tin Địa Điểm (Cần Thơ)',
      'workflow-prompt-delete-title': 'Workflow: Xác Nhận Xóa Địa Điểm',
      'workflow-prompt-delete-confirm':
        'Bạn có chắc chắn muốn xóa địa điểm này khỏi dataset không?',
      'workflow-validation-name-required':
        'Tên địa điểm phải có ít nhất 3 ký tự',
      'workflow-validation-name-numeric':
        'Tên địa điểm không được chỉ chứa chữ số',
    },
  },
};

export const DEMO_DATA_MANAGEMENT_LOCALE_EN = {
  map: {
    'data-management': {
      title: 'Data Management',
      'section-actions': 'Data Operations',
      'section-history': 'History & Checkpoints',
      'section-draft': 'Draft Buffer ({count} pending)',
      'section-items': 'Places List ({count})',
      'action-create': '+ Add New (Form)',
      'action-add': '+ Add',
      'action-import': 'Import 10 Points',
      'action-clear-all': 'Clear All',
      'action-fill-bound': 'Fill Bound',
      'action-zoom': 'Zoom',
      'action-undo': 'Undo',
      'action-redo': 'Redo',
      'action-save-checkpoint': 'Save Checkpoint',
      'action-rollback': 'Rollback',
      'action-commit': 'Commit Draft',
      'action-discard': 'Discard Draft',
      'action-edit': 'Edit',
      'action-delete': 'Delete',
      'action-save': 'Save',
      'action-cancel': 'Cancel',
      'checkpoint-label': 'Checkpoint',
      'empty-records': 'No records available',
      'modal-add-title': 'Add New Place',
      'modal-edit-title': 'Edit Place',
      'field-name': 'Place Name *',
      'field-name-placeholder': 'Enter place name...',
      'field-category': 'Category',
      'field-description': 'Description',
      'field-desc-placeholder': 'Enter description...',
      'field-lng': 'Longitude (Lng)',
      'field-lat': 'Latitude (Lat)',
      'workflow-prompt-create-title': 'Workflow: Place Information (Can Tho)',
      'workflow-prompt-delete-title': 'Workflow: Confirm Deletion',
      'workflow-prompt-delete-confirm':
        'Are you sure you want to delete this place from the dataset?',
      'workflow-validation-name-required':
        'Place name must be at least 3 characters',
      'workflow-validation-name-numeric':
        'Place name cannot be purely numeric',
    },
  },
};

export function registerDemoDataManagementLocales(
  mapId: string,
  registerLocaleFn?: (lang: any, messages: any) => any,
) {
  if (registerLocaleFn) {
    registerLocaleFn('vi', DEMO_DATA_MANAGEMENT_LOCALE_VI);
    registerLocaleFn('en', DEMO_DATA_MANAGEMENT_LOCALE_EN);
    return;
  }
  if (!mapId) return;
  const api = ensureMapLocaleApi(mapId);
  api.registerLocale('vi', DEMO_DATA_MANAGEMENT_LOCALE_VI as never);
  api.registerLocale('en', DEMO_DATA_MANAGEMENT_LOCALE_EN as never);
}
