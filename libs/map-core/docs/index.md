# Bản đồ

Thư viện bản đồ Vue / React được xây dựng trên MapLibre GL.

## Các gói thư viện

| Gói                                                                                                                                               | Mô tả                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [`@hungpvq/vue-map`](https://www.npmjs.com/package/@hungpvq/vue-map) / [`@hungpvq/react-map`](https://www.npmjs.com/package/@hungpvq/react-map)   | **Meta** — cài một lần + `installMapApp` + `./style.css` |
| [`@hungpvq/vue-map-core`](./core/) / [`@hungpvq/react-map-core`](./core/)                                                                         | Map container, các control, hooks                        |
| [`@hungpvq/vue-map-dataset`](./dataset/) / [`@hungpvq/react-map-dataset`](./dataset/)                                                             | Các layer, identify, tạo dataset                         |
| [`@hungpvq/vue-map-draw`](/map/draw/) / [`@hungpvq/react-map-draw`](/map/draw/)                                                                   | Vẽ / chỉnh sửa (Inspect được tài liệu hóa trong draw)    |
| [`@hungpvq/vue-map-devtools`](./core/devtools) / [`@hungpvq/react-map-devtools`](./core/devtools)                                                 | Bảng debug (store, logs, lỗi)                            |

Lỗi / `errorHandler`: [Xử lý lỗi](./core/error-handling.md).  
Truy cập bản đồ / scoped stores: [Map store](./core/map-store.md).  
API theo tính năng (basemap, theme, …): import từ `@hungpvq/map-core/<domain>` — [Stable API](./core/stable-api.md).

## Demo trực tuyến

- [Vue](https://hung4564.github.io/demo-map/vue/)
- [React](https://hung4564.github.io/demo-map/react/)

## Quản lý phiên bản

- Danh sách kiểm tra SemVer / breaking-change: [libs/map-core/README.md](https://github.com/hung4564/vue-library/blob/main/libs/map-core/README.md#checklist-semver--breaking-change)
- **Danh sách Stable API:** [core/stable-api.md](./core/stable-api.md)
- **Ghi chú thay đổi Stable (cho người dùng):** [core/stable-change-notes.md](./core/stable-change-notes.md)
- **Map store / `getMap`:** [core/map-store.md](./core/map-store.md)
- **Xử lý lỗi:** [core/error-handling.md](./core/error-handling.md)

## Bắt đầu trong 5 phút

- **Ứng dụng npm bên ngoài (hướng khuyến nghị):** **[Cài đặt từ npm](./core/install-from-npm.md)** — gói meta, tách import, optional peers, copy-paste.
- **Hướng dẫn bản đồ tối giản:** **[Minimal starter](./core/minimal-starter.md)** (Map + một GeoJSON, không cần GIS worker).
- Peers / lite vs full: [Peers và bundle](./core/peers-and-bundle.md).

### 1. Cài đặt

**Vue (meta — khuyến nghị)**

```bash
npm install @hungpvq/vue-map maplibre-gl vue
```

**React (meta — khuyến nghị)**

```bash
npm install @hungpvq/react-map maplibre-gl react react-dom
```

Cài lẻ từng gói (cùng stack nhưng không dùng gói meta): `@hungpvq/vue-map-core` + `vue-map-dataset` + `map-core` + `map-dataset` + `vue-draggable` + `maplibre-gl` (tương tự cho React).

Vẽ / chỉnh sửa là tùy chọn — thêm `@hungpvq/vue-map-draw` / `@hungpvq/react-map-draw` + `@hungpvq/map-draw` khi bạn cần [Draw](/map/draw/).

### 2. Import CSS (một lần)

**Với gói meta (khuyến nghị)**

```ts
import '@hungpvq/vue-map/style.css';
// React: import '@hungpvq/react-map/style.css';
```

**Cài lẻ từng gói** — import đầy đủ bộ CSS ở entry của ứng dụng (shared cores + framework adapters + draggable). Thiếu bất kỳ dòng nào sẽ khiến giao diện bản đồ, dataset UI hoặc các panel bị mất style.

**Vue**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';
```

**React**

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-dataset/style.css';
import '@hungpvq/react-draggable/style.css';
```

Ứng dụng có tính năng Draw cũng cần `@hungpvq/vue-map-draw/style.css` hoặc `@hungpvq/react-map-draw/style.css`.

### 3. Khởi tạo một lần (`installMapApp`)

Theme + dataset registry UI. Nếu thiếu bước này, menu layer / style / export / bảng thuộc tính **sẽ không hiển thị**.

```ts
// Vue (meta hoặc dataset)
import { installMapApp } from '@hungpvq/vue-map';
// hoặc: import { installMapApp } from '@hungpvq/vue-map-dataset';
installMapApp(app);
```

```ts
// React (meta hoặc dataset)
import { installMapApp } from '@hungpvq/react-map';
// hoặc: import { installMapApp } from '@hungpvq/react-map-dataset';
installMapApp();
```

Ưu tiên dùng `installMapApp` thay vì gọi riêng `createDatasetRegistryPlugin()` (chỉ có registry / không có theme). Hướng dẫn đầy đủ: [Minimal starter](./core/minimal-starter.md).

### 4. Mount bản đồ + LayerControl

Xem [Map Core](./core/) cho đoạn mã `Map` và [Map Dataset](./dataset/) để thêm một layer GeoJSON (`createGeoJsonDataset` + `useMapDataset`).

Luồng tối giản: `Map` → `LayerControl` → khi bản đồ load xong, gọi `addDataset(createGeoJsonDataset({ ... }))`. Mã nguồn copy-paste đầy đủ: [Minimal starter](./core/minimal-starter.md).

### 5. GIS worker (khi parse file / xử lý dữ liệu địa lý nặng)

Không cần thiết cho luồng GeoJSON inline tối giản. Thêm Vite plugin từ `@hungpvq/map-dataset/vite` khi tải lên / parse file — chi tiết: [Worker](./dataset/worker).

## Khi UI / worker có vẻ bị lỗi

| Triệu chứng                                                | Kiểm tra                                                                                                                   |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Giao diện mất style / vỡ layout                            | Thiếu `@hungpvq/vue-map/style.css` (hoặc `react-map`) — hoặc bộ CSS cài lẻ chưa đủ (xem §2)                               |
| Menu layer trống, thiếu style / export / UI thuộc tính     | Quên gọi `installMapApp` (hoặc `createDatasetRegistryPlugin`)                                                              |
| Thiếu hộp thoại / panel quản lý                            | Cần gắn `ComponentManagementControl` (hoặc tương đương) lên bản đồ                                                         |
| Parse file bị treo / đơ UI; worker không chạy              | Cấu hình Vite `mapDatasetGisWorker()` / worker asset — [Tài liệu Worker](./dataset/worker)                                |
| CreateControl lỗi với CSV/KML/Shapefile do thiếu peer      | Cài đặt các optional GIS peers — [CreateControl](./dataset/module/CreateControl)                                           |
| Lỗi cài đặt / peer                                         | Ưu tiên dùng meta (`@hungpvq/vue-map` / `react-map`) — [Cài đặt từ npm](./core/install-from-npm.md); đồng bộ phiên bản    |

Chi tiết thêm: [Cài đặt từ npm](./core/install-from-npm.md) · [Cài đặt Map Dataset](./dataset/) · [Map Core](./core/) · [Stable API](./core/stable-api.md)

## Kiểm thử E2E smoke

```bash
npm run map:e2e
```

Playwright kiểm tra Vue `/#/minimal/` và React `/#/minimal` (`apps/vue/demo-map-e2e`, `apps/react/demo-map-e2e`).
