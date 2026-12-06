# Các Component

Các control bản đồ (dùng chung các map props: `mapId`, `dragId`, `btnWidth`, `position`, `controlVisible`).

| Component                                                     | Vai trò                             | Custom events                                   |
| ------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------- |
| [LayerControl](./LayerControl.md)                             | Danh sách layer có thể chỉnh sửa    | không có (list node: `toggleShow`, `changeOpacity`) |
| [IdentifyControl](./IdentifyControl.md)                       | Nhấp / khoanh vùng identify         | không có                                        |
| [IdentifyShowFirstControl](./IdentifyShowFirstControl.md)     | Nhấp → menu identify đầu tiên       | không có                                        |
| [DatasetControl](./DatasetControl.md)                         | Danh sách root dataset              | không có                                        |
| [ComponentManagementControl](./ComponentManagementControl.md) | Các hộp thoại từ menu (`addComponent`) | không có                                     |
| [CreateControl](./CreateControl.md)                           | Hộp thoại tạo layer                 | Vue `update:show` / React `onShowChange`        |

## Các Helper

- [GIS worker](../worker.md) — cấu hình Vite / Nx để phân tích + CRS chạy ngoài main thread
- [Legend](./Legend.md) — `createLegend` / `createMultiLegend`
- [Các type của List UI](../create-dataset/list.md#types-for-custom-list--drag-uis) — `LayerListItem` / các tree helper cho UI tùy chỉnh tương tự LayerControl
- [LayerSimpleMapboxBuild](./LayerSimpleMapboxBuild.md)
- [useMapDataset](../helper/useMapDataset.md)
- [Tạo dataset](../create-dataset/)
- [Menus](../create-dataset/with-helper-menu.md)
- [Events](../create-dataset/with-helper-event.md)
- [Xuất dữ liệu (Export)](../create-dataset/export.md)
- [Bảng thuộc tính (Attribute table)](../create-dataset/attribute-table.md)
- [Tạo dataset nhanh](../helper/QuickDatasetCreation.md)
- [Duyệt cây (Traverse)](../helper/traverse.md)
