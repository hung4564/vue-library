# Xuất dữ liệu (geo-export)

Tải xuống các feature của layer dưới dạng **GeoJSON**, **KML**, **CSV**, hoặc **Shapefile (zip)**. Hỗ trợ tùy chọn chuyển đổi hệ tọa độ sang **CRS** (EPSG) đích trước khi tải xuống.

Import từ `@hungpvq/map-dataset/geo-export`.

Mục **Export** **không** được tự động thêm bởi trình tạo list UI. Hãy gắn nó bằng `list.addMenu(createMenuItemExportGeo())`, hoặc sử dụng [`createGeoJsonDataset`](../helper/QuickDatasetCreation.md) vốn tự động thêm Export + Attribute table cho bạn. Mục này sẽ tự ẩn khi layer không có GeoJSON source / data-management sibling (raster / vector-tile).

Cần `installMapApp` (hoặc `createDatasetRegistryPlugin`) cộng với `ComponentManagementControl` để shell Export có thể mount — tương tự mô hình của Attribute table.

**Đặt tên — `onExport` so với `exportHandler`**

| Ở đâu                                                                   | Prop                |
| ----------------------------------------------------------------------- | ------------------- |
| Menu / dataset-part / `GeoExportOptions` / controller                   | **`onExport`**      |
| Thuộc tính shell ExportGeo (`addComponent` / `ExportGeoComponentAttrs`) | **`exportHandler`** |

Cùng một hàm. Shell sử dụng `exportHandler` để `$attrs` của Vue không coi `onExport` là một event listener `export` truyền xuống (fallthrough). Controller ánh xạ `exportHandler` → `onExport` khi xây dựng ngữ cảnh chạy.

## Định dạng

| Định dạng | Tệp        | Ghi chú                                   |
| --------- | ---------- | ----------------------------------------- |
| GeoJSON   | `.geojson` | Luôn khả dụng                             |
| CSV       | `.csv`     | Các thuộc tính + cột JSON `geometry`      |
| KML       | `.kml`     | Cần peer tùy chọn `tokml`                 |
| Shapefile | `.zip`     | Cần peer tùy chọn `@mapbox/shp-write`     |

## Nguồn dữ liệu (cùng thứ tự ưu tiên với Attribute Table)

1. **`getCollection`** được truyền vào (thắng)
2. Cầu nối **Active Attribute Table** (khi AT đang mở cho bản đồ + layer này) — `filtered` / `selected` sử dụng tìm kiếm/sắp xếp/vùng chọn của AT
3. **data-management** sibling — `part.list` với `pageSize: 'all'` (+ `search` / `filter.ids` cho filtered/selected)
4. **GeoJSON** source (`getDatasetFeatureCollection`)

## `onExport` (cục bộ + máy chủ)

Một trình chạy duy nhất cho mọi thứ. Bỏ qua `onExport` → dùng pipeline **cục bộ** tích hợp sẵn (resolve → worker chuyển hệ tọa độ → chuyển đổi định dạng → `downloadBlob`).

Hàm xử lý tùy chỉnh nhận `GeoExportContext`:

| Trường                                                            | Vai trò                                       |
| ----------------------------------------------------------------- | --------------------------------------------- |
| `resolveCollection()`                                             | FeatureCollection cho phạm vi (scope) đã chọn |
| `downloadLocal(format?)`                                          | Chuyển đổi cục bộ + tải xuống tích hợp sẵn    |
| `format` / `filename` / `scope` / `ids` / `search` / `sort` / CRS | Lần chạy hiện tại                             |

Trả về một **`Blob`** → thư viện tự tải xuống. Trả về **`void`** → bạn tự xử lý việc tải xuống / tải lên.

```ts
import { createMenuItemExportGeo } from '@hungpvq/map-dataset/geo-export';

// Cục bộ (mặc định) — bỏ qua onExport
list.addMenu(createMenuItemExportGeo());

// Tùy chỉnh / “máy chủ”: gọi API, trả về Blob
list.addMenu(
  createMenuItemExportGeo({
    onExport: async (ctx) => {
      const fc = await ctx.resolveCollection();
      const res = await fetch('/api/export', {
        method: 'POST',
        body: JSON.stringify({ format: ctx.format, features: fc }),
      });
      return res.blob(); // thư viện tự tải xuống
    },
  }),
);

// Kết hợp: tải xuống cục bộ + tác vụ phụ
list.addMenu(
  createMenuItemExportGeo({
    onExport: async (ctx) => {
      await ctx.downloadLocal(ctx.format);
      // phân tích / toast thông báo…
    },
  }),
);
```

Dùng `createGeoExportController(layer, options).run({ format, scope, … })` để chạy qua code (quản lý trạng thái busy/error).

Truyền `signal: AbortSignal` vào `controller.run({ signal })` để hủy giữa các bước của pipeline (`AbortError`). Các hàm xử lý tùy chỉnh cũng nên kiểm tra `ctx.signal`.

## Chế độ UI

| `uiMode`            | Hành vi                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| `'modal'` (mặc định)| Mở shell ExportGeo: **filename**, **scope**, format, CRS, busy                 |
| `'menu'`            | Danh sách định dạng ở context-menu (`GEO_EXPORT_COMPONENT_KEY.formatMenu`)     |
| `'click'`           | Một dòng menu; chạy xuất ngay lập tức với `formats[0]` (mặc định `geojson`)    |

```ts
list.addMenu(createMenuItemExportGeo({ uiMode: 'menu', formats: ['geojson', 'csv'] }));
list.addMenu(createMenuItemExportGeo({ uiMode: 'click', formats: ['geojson'] }));
```

Truyền `uiMode` trên **menu item**. Các tùy chọn của dataset-part vẫn được gộp (part thắng) cho formats / `onExport` / v.v.

### Phạm vi (Scope)

`'all' | 'filtered' | 'selected'`. Modal hiển thị bộ chọn phạm vi khi `scopes` có nhiều hơn một giá trị (mặc định `['all']`). Từ Attribute Table, các phạm vi mặc định gồm cả ba; lựa chọn mặc định ưu tiên **selected** nếu có dòng nào đang chọn, ngược lại chọn **filtered**.

## Xuất từ Attribute Table

Nút **Export** trên thanh công cụ (`ui.export`, mặc định `true`) dùng cùng các tùy chọn geo-export / `onExport`. Khi AT đang mở, thao tác xuất đọc từ cầu nối AT đang hoạt động cho filtered/selected.

```ts
createDatasetPartAttributeTable('attribute-table', {
  ui: { export: true }, // mặc định
});
```

## Ghi đè qua Registry

**Khóa nguồn chân lý (SoT keys):** `GEO_EXPORT_COMPONENT_KEY` (các plugin + `createExportGeoAddComponent` dùng các khóa này).  
`LIST_VIEW_MENU_COMPONENT_KEY.exportGeo` / `.exportGeoMenu` là các **bí danh (aliases)** của `.root` / `.formatMenu`.

Hai cấp độ (tương tự ý tưởng `cellComponent` của Attribute Table):

| Cấp độ              | Cách thức                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Global** (bản đồ) | `UniversalRegistry.registerComponent` / `registerComponentForMap` với `GEO_EXPORT_COMPONENT_KEY.form` / `.loading` / …  |
| **Local** (dataset) | `formComponent` / `loadingComponent` trên dataset part hoặc menu — khóa **`string`** của Registry hoặc **component** Vue/React |

Thứ tự ưu tiên cho form / loading: **local** → global key → mặc định tích hợp sẵn. Một **component** cục bộ sẽ bỏ qua global key để việc đăng ký ở cấp bản đồ không thể ghi đè nó.

| Khóa                                  | Vai trò                           |
| ------------------------------------- | --------------------------------- |
| `GEO_EXPORT_COMPONENT_KEY.root`       | Toàn bộ khung modal               |
| `GEO_EXPORT_COMPONENT_KEY.form`       | Thân biểu mẫu                     |
| `GEO_EXPORT_COMPONENT_KEY.loading`    | Chỉ báo đang bận                  |
| `GEO_EXPORT_COMPONENT_KEY.formatMenu` | Menu con định dạng (`uiMode: 'menu'`) |

```ts
// Global (tất cả layer trên bản đồ này)
UniversalRegistry.registerComponentForMap(mapId, GEO_EXPORT_COMPONENT_KEY.loading, MyLoading);

// Local — khóa chuỗi (tự đăng ký khóa đó)
createDatasetPartGeoExport('export', {
  formComponent: 'my-export-form',
  loadingComponent: 'my-export-loading',
});

// Local — truyền trực tiếp component Vue/React (giống cellComponent của AT)
createDatasetPartGeoExport('export', {
  formComponent: MyExportForm,
  loadingComponent: MyExportLoading,
});
```

Helpers: `resolveGeoExportUiSlot`.

## Dataset part (`createDatasetPartGeoExport`)

Các tùy chọn của part thắng các tham số của menu (`resolveGeoExportOption`):

```ts
dataset.add(
  createDatasetPartGeoExport('export', {
    uiMode: 'modal',
    formats: ['geojson', 'csv'],
    scopes: ['all', 'filtered', 'selected'],
    sourceCrs: '4326',
    targetCrs: '3857',
    onExport: myHandler,
  }),
);
list.addMenu(createMenuItemExportGeo());
```

Ẩn tại thời điểm render: `menuContext: { disabledExport: true }`. Với `createGeoJsonDataset`, bỏ qua bằng `export: false`.

## Gọi không cần menu

```ts
import { createGeoExportController } from '@hungpvq/map-dataset/geo-export';

const ctrl = createGeoExportController(layer, { mapId });
try {
  await ctrl.run({ format: 'geojson', filename: 'cities' });
} finally {
  ctrl.dispose();
}
```

Helpers: `resolveGeoExportCrs`, `resolveExportCollection`, `getDatasetFeatureCollection`.

## Demo

Bản đồ demo Vue/React: `/#/dataset-geo-export` — modal, định dạng menu, **click**, `onExport` tùy chỉnh, các phạm vi AT (mọi layer đều có Attribute table), và một layer truyền `formComponent` của Vue/React.

## Vue / React

Mount `LayerControl` + `ComponentManagementControl` cùng `installMapApp`. KML / Shapefile cần:

```bash
npm install tokml @mapbox/shp-write
```

## Khắc phục sự cố

| Triệu chứng                                         | Nguyên nhân / cách khắc phục                                                                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modal báo **No features to export**                 | Phạm vi phân giải ra FeatureCollection rỗng (vd: selected nhưng chưa chọn dòng). Đổi phạm vi hoặc chọn dòng trong Attribute table.                    |
| **Install optional peer "tokml"**                   | KML cần `npm i tokml`.                                                                                                                                |
| **Install optional peer "@mapbox/shp-write"**       | Shapefile cần `npm i @mapbox/shp-write`.                                                                                                              |
| Tải xuống đóng lại không có tệp (React StrictMode)  | Sử dụng `@hungpvq/react-map-dataset` bản mới nhất — ExportGeo tạo controller bên trong `useEffect` để StrictMode dispose không để lại instance chết.  |
| Handler tùy chỉnh không được gọi từ modal           | Truyền nó qua `onExport` của dataset-part / menu; thuộc tính của shell là `exportHandler` (xem mẹo ở trên).                                          |
