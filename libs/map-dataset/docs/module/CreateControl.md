# Create Control

Hộp thoại thêm một dataset từ UI theo **loại dữ liệu (data kind)**. `LayerControl` mở hộp thoại này khi nhấp vào **Create layer** — bạn thường **không** cần tự mount nó.

## Props

Các map props dùng chung (`mapId`, `position`, `controlLayout`, `controlVisible`, …) đều được áp dụng. CreateControl cũng đăng ký một **nút chrome** (`mdiPlus`) thông qua ModuleContainer `#btn` / thanh công cụ.

| Prop                    | Kiểu          | Mặc định          | Tác dụng                                                         |
| ----------------------- | ------------- | ----------------- | ---------------------------------------------------------------- |
| `show` / `v-model:show` | `boolean`     | —                 | Mở popup tạo mới                                                 |
| `createLayerTypes`      | `LayerType[]` | tất cả `LAYER_TYPES` | Danh sách cho phép đối với ô chọn loại (`resolveCreateControlLayerTypes`) |
| `controlVisible`        | `boolean`     | `true`            | Hiển thị nút chrome trên bản đồ; LayerControl lồng nó với `false` |

Dùng độc lập:

```vue
<CreateControl v-model:show="show" :create-layer-types="['geojson', 'xyz']" />
```

Khi được lồng bên trong LayerControl, host truyền `controlVisible={false}` và `createLayerTypes` để chỉ nút **+** của LayerControl mới mở hộp thoại tạo.

Các loại layer (`LAYER_TYPES`):

| Loại       | Dữ liệu                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------- |
| `geojson`  | Các file GeoJSON / GIS (worker `geojson`)                                                   |
| `filegdb`  | ESRI File Geodatabase — `.gdb.zip` / `*_gdb.zip` / thư mục `.gdb` (peer tùy chọn `gdal3.js`) |
| `xyz`      | Mẫu URL XYZ — raster hoặc vector (`.pbf`) qua `tileKind` / nhận diện URL                    |
| `tilejson` | URL TileJSON (`tiles.json`) — `tiles[]` + metadata `vector_layers`                          |
| `mbtiles`  | File `.mbtiles` cục bộ — vector hoặc raster từ metadata (`format` / `vector_layers`)        |
| `pmtiles`  | File hoặc URL `.pmtiles` — vector hoặc raster từ header `tileType`                          |

Các peer tùy chọn cho file lưu trữ (archive): `pmtiles`, `sql.js` (cùng mẫu với các GIS peer bên dưới).

## Dữ liệu mẫu (Samples)

Các mẫu tích hợp sẵn là các đối tượng `CreateControlSample` chỉ định danh theo **`layerKind`** (`id`, `label`, `layerKind`, `config`, tùy chọn `dataUrl`). Không có trường `dataFormat` riêng biệt — việc phân biệt vector hay raster XYZ được mang trong `config.tileKind`.

| Loại                  | Hằng số                                                                                               | Entry của package                  |
| --------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `geojson`             | `VECTOR_SAMPLES`                                                                                      | `@hungpvq/map-dataset/vector-tile` |
| `xyz`                 | `RASTER_XYZ_SAMPLES` + `VECTOR_TILE_SAMPLES`                                                          | `/raster` + `/vector-tile`         |
| `tilejson`            | `TILEJSON_SAMPLES` (MapLibre [demotiles tiles.json](https://demotiles.maplibre.org/tiles/tiles.json)) | `/vector-tile`                     |
| `mbtiles` / `pmtiles` | không có                                                                                              | —                                  |
| `filegdb`             | không có (chỉ tải lên)                                                                                | —                                  |

Các helper: `getCreateControlSamples(layerKind)`, `applyCreateControlSample(sample)`, `loadCreateControlTileJsonFromUrl` / `tileJsonToCreateControlPatch`.

## FileGDB

`LAYER_TYPES.filegdb` / `ConfigFilegdbHelper` chấp nhận file **`.gdb.zip`**, **`*_gdb.zip`**, hoặc một **thư mục `.gdb`** (kéo thả hoặc “Choose folder”). Việc phân tích sử dụng peer tùy chọn **`gdal3.js`** (OpenFileGDB + `jszip` cho file nén), chỉ giữ lại các feature class có hình học (geometry) vẽ được và chuyển đổi từng class sang GeoJSON. Việc tạo sử dụng **`createGeoJsonLayersDataset`** (cùng cấu trúc danh sách với MBTiles vector):

- **1 feature class** → một dòng phẳng trong danh sách (`createGeoJsonDataset`)
- **2+ feature class** → một GroupSubList cha (nút bật/tắt chính + **fill bound**) và mỗi class là một SubList
- **Settings** → các checkbox chọn source-layer (giống MBTiles); **không có** bộ chọn kiểu style hay màu sắc (paint luôn tự động: area(+outline) + line + point; mỗi class nhận `getChartColorAt(index)`)
- Bên dưới mỗi checkbox: **số lượng feature**, **các kiểu hình học**, và **các trường (fields)** (suy luận từ properties) — cùng mẫu chip như TileJSON / MBTiles
- Các class lớn (**> 5 000** feature) mặc định **bỏ chọn** (tránh tràn bộ nhớ OOM của trình duyệt); ít nhất một layer vẫn được bật
- **Fill bound** → nút cha + từng nút con lấy từ bbox của GeoJSON (bất đồng bộ với fallback đồng bộ)

**Tải gdal3.js (trình duyệt, chỉ trên main thread):** không bao giờ Vite-`import` package này (Emscripten `CModule().then` sẽ bị lỗi). Việc phân tích FileGDB luôn chạy trên **main thread** thông qua `loadGisFileAsync` (WorkerMonitor id `geojson`, engine `main`) để đồ thị của GIS worker không bao giờ tải gdal. Các asset mặc định lấy từ jsDelivr CDN; có thể ghi đè bằng `configureFileGdbGdal({ path: '/gdal' })` và/hoặc copy `node_modules/gdal3.js/dist/package/*` vào static hosting. Main thread dùng thẻ `<script>` UMD cổ điển; worker lồng của gdal được tắt (`useWorker: false`). Loại trừ `gdal3.js` khỏi Vite `optimizeDeps` (`mapDatasetGisWorker()` hoặc các bản demo).

## Vector TileJSON / file lưu trữ (archives)

CreateControl liệt kê từng id trong `vector_layers` kèm một **checkbox** (mặc định bật tất cả).

Cấu trúc danh sách dataset được tạo:

- **1 source-layer được bật** → một dòng phẳng trong danh sách (cùng mẫu với GeoJSON / raster)
- **2+ source-layer được bật** → **một GroupSubList cha** (checkbox bật/tắt chính) và mỗi layer là một **SubList** với paint theo kiểu TileServer (fill+outline, line, point) cùng màu biểu đồ riêng biệt. Các node con mặc định **thu gọn** (`init_show_children: false`).

Khi metadata của TileJSON / MBTiles / PMTiles có `vector_layers.fields` và/hoặc gợi ý hình học (`tilestats`), CreateControl sẽ hiển thị chúng bên dưới mỗi checkbox source-layer. **FileGDB** cũng hiển thị cùng mẫu chip như vậy từ GeoJSON đã chuyển đổi (số lượng, kiểu hình học, các trường).

**TileJSON** (`ConfigTilejsonHelper`): dán/tải một URL tài liệu → phân giải các `tiles[]` tương đối theo URL đó (giữ nguyên dấu ngoặc `{z}/{x}/{y}`) → tạo với `createVectorTileDataset` (mẫu HTTP(S), không dùng giao thức archive).

**Giao thức archive cục bộ** (sau `ensureVectorTileProtocols`): MapLibre tải các tile qua các scheme tùy chỉnh — `mbtiles-local://{archiveId}/{z}/{x}/{y}` và `pmtiles-local://{archiveId}/{z}/{x}/{y}` — cả hai đều phân giải thông qua archive registry + `getVectorTileArchiveTile` (không phải scheme `pmtiles.Protocol` chính thức). Các raster archive cũng dùng các URL tương tự với `createRasterUrlDataset`.

Sau khi tải TileJSON hoặc tải lên archive (hoặc tải URL PMTiles), CreateControl hiển thị một thẻ **metadata** (vector hay raster, định dạng, zoom, bounds, số lượng layer) thông qua `buildCreateControlArchiveMetaChips`.

**Area style:** các luồng tạo mở rộng `area` thành fill + outline line (giống các vùng trong QGIS).

Các key nháp cũ đã lỗi thời `vector` / `rasterxyz` / `vectortile` / `raster` được chuẩn hóa qua `normalizeLayerType` (`vectortile` → `xyz`).

Việc đọc, phân tích và chuyển đổi hệ tọa độ (CRS) của file GeoJSON / KML / GPX / Shapefile chạy trong một [Web Worker](../worker.md). Việc phân tích **FileGDB** vẫn chạy trên main thread (gdal3.js). Hãy cấu hình Vite `worker.format: 'es'` (và `nxViteTsPaths` trong `worker.plugins` ở Nx workspace này) nếu không các file lớn (ngoài FileGDB) sẽ quay về chạy trên main thread và có thể làm đơ UI. Mount [WorkerControl](/map/core/module/WorkerControl) để theo dõi tiến độ và lỗi.

## Các GIS peer tùy chọn

`@hungpvq/map-dataset` **không** đóng gói sẵn các trình phân tích định dạng GIS. Hãy cài đặt chúng trong ứng dụng khi sử dụng CreateControl / import file:

```bash
npm i shpjs papaparse jszip topojson-client @tmcw/togeojson @xmldom/xmldom
```

Đối với FileGDB:

```bash
npm i gdal3.js jszip
```

Đối với MBTiles / PMTiles:

```bash
npm i sql.js pmtiles
```

| Định dạng                     | Peer(s)                             |
| ----------------------------- | ----------------------------------- |
| GeoJSON / GeoJSONL / WKT      | không có (`parseGisText` đồng bộ)   |
| CSV                           | `papaparse`                         |
| KML / GPX                     | `@tmcw/togeojson`, `@xmldom/xmldom` |
| TopoJSON                      | `topojson-client`                   |
| ZIP / KMZ                     | `jszip` (+ các peer KML cho KMZ)    |
| Shapefile                     | `shpjs`                             |
| FileGDB (`.gdb.zip` / folder) | `gdal3.js` (+ `jszip` cho archive)  |
| MBTiles                       | `sql.js`                            |
| PMTiles                       | `pmtiles`                           |
| TileJSON                      | không có (fetch JSON)               |

Phân tích theo chương trình: `parseGisTextAsync` / `loadGis*Async` từ `@hungpvq/map-dataset/create-control` — xem [GIS worker](../worker.md).

## Lưu ý UX

- Hộp thoại lưu một bản nháp nhỏ trong `sessionStorage` (type, name, CRS) thông qua `loadCreateControlDraft` / `saveCreateControlDraft`.
- Nếu CRS của file được tải khác với CRS đã chọn, UI sẽ cảnh báo rằng dữ liệu sẽ được chuyển đổi hệ tọa độ.
- Tải lên nhiều file chấp nhận một file GIS, hoặc một bộ shapefile (`.shp` + các file đi kèm / `.zip`).
- **Kéo thả thư mục:** khi thả một thư mục, hệ thống duyệt các entry (`collectFilesFromDataTransfer`) và chỉ giữ lại các phần mở rộng GIS.
- **Dán từ hệ điều hành (OS paste):** trên tab File, dán các file từ clipboard để tải lên, hoặc dán văn bản để chuyển sang Raw và phân tích (`readClipboardGisPaste` / `parseCreateControlPastedText`).

## Triển khai (adapters)

Việc tạo / kiểm tra hợp lệ / giá trị mặc định nằm trên **`LayerHelper`** của core từ `@hungpvq/map-dataset/create-control`. Các adapter Vue và React chỉ cung cấp UI form theo framework dưới dạng **các module lá (leaf modules)**.

|             | Import                                                                                                                                       |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Giao thức   | `LayerHelper`, `LAYER_TYPES`, `ConfigTilejsonHelper`, `ConfigFilegdbHelper`, các helper parse/upload từ `@hungpvq/map-dataset/create-control` |
| Form Vue    | Các SFC lá `CreateControl/config/*.vue` (`filegdb-upload.vue`, `filegdb-settings.vue`, `tilejson-json.vue`, `archive-settings.vue`, …)        |
| Form React  | Các module lá `CreateControl/config/*.tsx` (`filegdb-upload.tsx`, `filegdb-settings.tsx`, …)                                                  |

## Props

<!--@include: ../../core/module/props.md-->

| Prop   | Kiểu      | Bắt buộc | Tác dụng      |
| ------ | --------- | -------- | ------------- |
| `show` | `boolean` | có       | Mở hộp thoại  |

## Events

| Tên            | Payload                   | Framework            |
| -------------- | ------------------------- | -------------------- |
| `update:show`  | `boolean`                 | Vue (`v-model:show`) |
| `onShowChange` | `(show: boolean) => void` | React                |

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map } from '@hungpvq/vue-map-core';
import { CreateControl } from '@hungpvq/vue-map-dataset';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';
</script>
```

Xem các ứng dụng demo để có ví dụ mount đầy đủ.

## SemVer

- Đổi tên các key `LayerType` của CreateControl (`vector` → `geojson`, …) là một thay đổi **breaking** đối với các consumer hard-code các chuỗi đó. Các alias runtime thông qua `normalizeLayerType` giúp giảm nhẹ cho các bản nháp; hãy coi một bản tăng version đã publish là **major** khi phát hành contract này.
- Thêm `tilejson` / `TILEJSON_SAMPLES` / `ConfigTilejsonHelper` là **minor**.
- Thêm `filegdb` / `ConfigFilegdbHelper` / peer tùy chọn `gdal3.js` là **minor**.
- Loại bỏ `CreateControlSample.dataFormat` tùy chọn (dùng `layerKind` + `config.tileKind`) là **minor**.
