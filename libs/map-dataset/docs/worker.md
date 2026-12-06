# GIS worker

[`CreateControl`](./module/CreateControl.md) đọc các file GIS, phân tích (parse) sang GeoJSON và chuyển đổi hệ tọa độ (CRS) **ngoài main thread** bằng Web Worker. Bạn không cần tự khởi chạy worker — nó sẽ tự khởi động lần đầu tiên khi đọc file, dán văn bản, tải URL mẫu, tạo layer với CRS khác EPSG:4326, hoặc khi chạy tính toán bbox / auto-style.

**Không bắt buộc** đối với [Minimal starter](/map/core/minimal-starter) (FeatureCollection nội tuyến / GeoJSON trong bộ nhớ thông qua `createGeoJsonDataset`). Hãy dùng worker này khi tải lên hoặc phân tích file / dữ liệu địa lý nặng.

Nếu worker không thể khởi động, các tác vụ tương tự vẫn chạy trên main thread (file lớn có thể làm đơ UI). Hãy cấu hình ứng dụng để file worker có thể truy cập được.

Mount [`WorkerControl`](/map/core/module/WorkerControl) để theo dõi trạng thái, tiến độ và lỗi cho worker này (`id: geojson`, tên **GIS**) cùng bất kỳ worker nào khác đã đăng ký với `WorkerMonitor`. Xem [Worker monitor](/map/core/extra-worker).

**Hủy tác vụ:** từ WorkerControl (hoặc `WorkerMonitor.abortTask` / `abortWorkerMonitorTask`), client gửi một thông điệp hủy (abort envelope); GIS worker kiểm tra `ctx.throwIfAborted()` giữa các bước tiến độ. Các thông điệp hủy không nhận diện được sẽ bị các worker cũ bỏ qua (tương thích ngược).

## Các định dạng

| Đầu vào                                             | Ghi chú                                                                                                                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GeoJSON `.geojson` / `.json`                        | Lấy CRS từ `crs.properties.name` nếu có                                                                                                                              |
| GeoJSON Lines `.geojsonl` / `.ndjson`               | Mỗi Feature trên một dòng                                                                                                                                            |
| TopoJSON `.topojson`                                | Chuyển đổi bằng `topojson-client`                                                                                                                                    |
| KML `.kml`                                          | Chuyển đổi bằng `@tmcw/togeojson`                                                                                                                                    |
| KMZ `.kmz`                                          | File nén Zip chứa một file KML                                                                                                                                       |
| GPX `.gpx`                                          | Tracks / routes / waypoints                                                                                                                                          |
| ZIP `.zip`                                          | Shapefile (`.shp`+`.dbf`+`.prj`) **hoặc** các thành phần GeoJSON / KML / GPX / TopoJSON / CSV / WKT (gộp lại nếu có nhiều)                                            |
| Các phần Shapefile `.shp` / `.dbf` / `.prj`         | Kéo thả các file đi kèm cùng nhau                                                                                                                                    |
| CSV `.csv`                                          | `lat`/`lon` (hoặc các tên thay thế) **hoặc** một cột WKT/`geometry`                                                                                                  |
| WKT `.wkt`                                          | `POINT`, `LINESTRING`, `POLYGON`, và Multi*                                                                                                                          |
| FileGDB `.gdb.zip` / `*_gdb.zip` / thư mục `.gdb`   | Peer tùy chọn `gdal3.js` (+ `jszip`). **Chỉ chạy trên main thread** (UMD qua thẻ `<script>` cổ điển từ CDN — không dùng Vite-`import('gdal3.js')`, không chạy trong GIS worker này). |

Văn bản được dán có thể là GeoJSON, TopoJSON, KML, GPX, CSV hoặc WKT.

**Các peer tùy chọn** (cài đặt trong ứng dụng khi sử dụng CreateControl / import file GIS):

```bash
npm i shpjs papaparse jszip topojson-client @tmcw/togeojson @xmldom/xmldom
# Chỉ dành cho FileGDB:
npm i gdal3.js
```

- Hàm đồng bộ `parseGisText` chỉ xử lý GeoJSON / GeoJSONL / WKT.
- CSV / KML / GPX / TopoJSON / ZIP / Shapefile / FileGDB cần `parseGisTextAsync` / `loadGis*Async` (import động các peer ở trên).

## Những gì chạy trong worker

- Tải các URL GIS mẫu / từ xa
- Đọc file (`File.arrayBuffer` / `text`)
- Phân tích (parse) + chuyển đổi sang GeoJSON
- Phát hiện EPSG khi nguồn có chứa thông tin này
- Chuyển đổi hệ tọa độ sang WGS84 khi tạo layer (`proj4`)
- Tính Turf **bbox** khi tạo layer (luôn ưu tiên worker)
- Tự động phát hiện kiểu style (style-type) khi FeatureCollection lớn (≥ ~2000 feature)

## Thiết lập (chọn loại ứng dụng của bạn)

### A. Ứng dụng cài đặt package đã publish (npm)

Mặc định (Vite với {@link mapDatasetGisWorker}, native ESM, hoặc bất kỳ host nào giữ các file của package nằm cạnh nhau): dùng URL tương đối từ package:

```ts
new Worker(new URL('assets/geojson.worker.js', import.meta.url), { type: 'module' });
```

```text
node_modules/@hungpvq/map-dataset/assets/geojson.worker.js
```

**Các ứng dụng Vite** nên thêm helper để:

1. Package **không** bị prebundle vào `.vite/deps` (điều đó làm hỏng `import.meta.url` đối với GIS worker)
2. Các helper CJS (`geojson-rbush`, `@hungpvq/shared-log`, …) được prebundle
3. Các named import của `maplibre-gl` (`Map`, `Point`, `Popup`, …) hoạt động — bản dựng UMD đã publish không có các ESM named export

```ts
import { mapDatasetGisWorker } from '@hungpvq/map-dataset/vite';

export default defineConfig({
  plugins: [vue(), mapDatasetGisWorker()],
});
```

Cấu hình thủ công tương đương (không có maplibre shim — hãy ưu tiên dùng helper):

```ts
optimizeDeps: {
  exclude: ['@hungpvq/map-dataset', '@hungpvq/map-dataset/geojson', '@hungpvq/map-dataset/vector-tile', '@hungpvq/map-dataset/create-control', 'maplibre-gl'],
  include: ['geojson-rbush', '@hungpvq/shared-log', '@hungpvq/shared-store', 'maplibre-gl/dist/maplibre-gl.js'],
  needsInterop: ['maplibre-gl/dist/maplibre-gl.js'],
}
```

Entry ổn định của package (dành cho copy / CDN / pipeline asset của bundler):

```text
@hungpvq/map-dataset/geojson-worker    →  ./assets/geojson.worker.js
@hungpvq/map-dataset/vectortile-worker →  ./assets/vectortile.worker.js
```

`mapDatasetGisWorker()` loại trừ `@hungpvq/map-dataset*` (và gỡ chúng khỏi `optimizeDeps.include` nếu ứng dụng có liệt kê). **Không** đưa `@hungpvq/map-dataset` vào `optimizeDeps.include` — việc đó sẽ chuyển `import.meta.url` vào `.vite/deps/` và làm hỏng quá trình phân giải Worker. Không cần copy vào `public/`.

#### Không dùng Vite / các chunk bị chuyển vị trí (Webpack, Parcel, HTML tĩnh, CDN)

Nếu bundler của bạn di chuyển JS vào các thư mục có hash khiến `import.meta.url` không còn nằm cạnh `assets/`, hãy **thiết lập URL worker một cách tường minh** một lần lúc khởi động:

```ts
import { configureGisWorker } from '@hungpvq/map-dataset/geojson';
import { configureVectorTileWorker } from '@hungpvq/map-dataset/vector-tile';

// Sau khi copy các file worker từ node_modules/@hungpvq/map-dataset/assets/
configureGisWorker({ url: '/static/geojson.worker.js' });
configureVectorTileWorker({ url: '/static/vectortile.worker.js' });
```

### B. Ứng dụng trong Nx monorepo này (mã nguồn / path aliases)

Khi Vite phân giải TypeScript trong workspace (không phải `dist` đã publish), hãy cấu hình bundler cho **worker**. Worker **không** kế thừa `plugins` chính:

```ts
import { defineConfig } from 'vite';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import vue from '@vitejs/plugin-vue'; // hoặc @vitejs/plugin-react

export default defineConfig({
  plugins: [vue(), nxViteTsPaths()],
  worker: {
    plugins: () => [nxViteTsPaths()],
    format: 'es',
  },
});
```

Nếu không có `worker.plugins`, bạn có thể gặp lỗi:

```text
[vite:worker-import-meta-url] Rollup failed to resolve import "@hungpvq/map-core"
```

hoặc worker âm thầm thất bại và việc phân tích sẽ quay về chạy trên main thread.

Các cấu hình tham khảo: `apps/vue/demo-map/vite.config.ts`, `apps/react/demo-map/vite.config.ts`.

**Không** dùng `mapDatasetGisWorker()` ở đây — monorepo build worker từ mã nguồn thông qua `new URL('./geojson.worker.ts', import.meta.url)`.

### Webpack 5

Webpack 5 có thể phân giải `new URL(..., import.meta.url)` cho mã nguồn ứng dụng; nhưng với các package `node_modules` **đã publish**, nó thường **không** làm được. Hãy ưu tiên:

1. Copy `@hungpvq/map-dataset/geojson-worker` (một file duy nhất) vào thư mục output của bạn, và
2. Gọi `configureGisWorker({ url: '…' })` lúc khởi động.

Nếu module worker bị vô hiệu hóa, thư viện sẽ quay về chạy trên main thread.

## Tự gọi các API

Được export từ `@hungpvq/map-dataset/create-control` (và các geo helper từ `/geojson`):

```ts
import { GIS_FILE_ACCEPT, loadGisFileAsync, loadGisTextAsync, loadGisUrlAsync, parseGisText, parseGisTextAsync } from '@hungpvq/map-dataset/create-control';
import { reprojectGeojsonToWgs84Async, terminateGeojsonWorker } from '@hungpvq/map-dataset/geojson';

const { geojson, crs, format } = await loadGisFileAsync(file);
const wgs84 = await reprojectGeojsonToWgs84Async(geojson!, crs);

// Luồng đồng bộ — chỉ GeoJSON / GeoJSONL / WKT
parseGisText(geojsonText);

// CSV / KML / GPX / TopoJSON (cần các peer tùy chọn)
await parseGisTextAsync(csvText, { name: 'sample.csv' });
```

`loadGeojsonFileAsync` / `loadGeojsonTextAsync` vẫn được giữ lại làm alias.

| Hàm                                          | Vai trò                                                      |
| -------------------------------------------- | ------------------------------------------------------------ |
| `loadGisFileAsync(file \| files)`            | Đọc một file, một bộ file Shapefile đi kèm, parse, phát hiện CRS |
| `loadGisTextAsync(text)`                     | Parse văn bản GIS được dán (peer bất đồng bộ), phát hiện CRS |
| `loadGisUrlAsync(url)`                       | Tải trong worker, sau đó parse                               |
| `parseGisText(text)`                         | Parse đồng bộ cho GeoJSON / GeoJSONL / WKT                   |
| `parseGisTextAsync(text)`                    | Parse văn bản đầy đủ bao gồm CSV / KML / GPX / TopoJSON      |
| `parseGeojsonTextAsync(text)`                | Parse tương tự; chỉ trả về GeoJSON                           |
| `reprojectGeojsonToWgs84Async(geojson, crs)` | Chuyển đổi sang EPSG:4326 (không làm gì nếu đã là 4326)      |
| `bboxFromGeojsonAsync(geojson)`              | Turf bbox (ưu tiên worker)                                   |
| `detectGeojsonStyleTypesAsync(geojson)`      | Các kiểu style; chạy worker khi file lớn                     |
| `terminateGeojsonWorker()`                   | Dọn dẹp tùy chọn (test / HMR)                                |

Client đăng ký với `connectWorkerMonitor` dưới tên `geojson`. Tiến độ và log hiển thị trên `WorkerControl`: các dòng **theo từng tác vụ** (`ctx.log` / `taskId`) xuất hiện dưới tác vụ đang chạy, sau đó được đẩy vào **Worker log** khi tác vụ hoàn tất. `console.*` ở cấp worker (không có `taskId`) đi thẳng vào Worker log.

## Vue: không biến GeoJSON thành reactive

`postMessage` không thể clone Vue Proxy. Hãy lưu GeoJSON bằng `markRaw` trên form state, và tránh spread toàn bộ đối tượng GeoJSON khi bạn chỉ thay đổi CRS.

```ts
import { markRaw } from 'vue';

form.geojson = markRaw(geojson);
```

## Repo này (library / workspace)

Mã nguồn worker phải import các tiện ích map-core theo **đường dẫn tương đối**, không dùng `@hungpvq/map-core`. Vite worker không thể phân giải tên package của workspace và sẽ để chúng ở dạng external.

**Không** bật `worker.plugins` trong cấu hình Vite của `@hungpvq/vue-map-dataset` (lỗi parse Vue SFC). Giữ `@hungpvq/map-dataset` ở dạng external tại đó để wrapper không đóng gói lại worker.

Các ứng dụng đã publish cài đặt `@hungpvq/map-dataset` từ npm nên giữ `mapDatasetGisWorker()` trong `vite.config` (optimizeDeps + maplibre shim). Các bản demo trong monorepo dùng path-alias vào `libs/` nên dùng `worker.format: 'es'` + `nxViteTsPaths` thay thế — xem ở trên.
