# Peers và dung lượng bundle

Hướng dẫn ngắn gọn về những gì bạn cần ở phía client so với các peer tùy chọn theo tính năng.

Liên quan: [Cài đặt từ npm](./install-from-npm.md) · [Khởi tạo tối giản](./minimal-starter.md) · [Stable API](./stable-api.md) · [CreateControl](../dataset/module/CreateControl.md)

## Bắt buộc, đi kèm sẵn và tùy chọn

| Loại                                                                                 | Các gói                                                                                                                  | Ai cài đặt                                                                         |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| **Gói meta (khuyến nghị)**                                                           | `@hungpvq/vue-map` / `@hungpvq/react-map`                                                                                | Ứng dụng cài gói meta + `maplibre-gl` + framework; tự kéo core/dataset/draggable/shared |
| **Peer bắt buộc**                                                                    | `maplibre-gl`, `vue`/`react` (và `react-dom`)                                                                            | Ứng dụng (phải là một instance MapLibre duy nhất)                                  |
| **Đi kèm sẵn với `@hungpvq/map-core`** (dependencies, vẫn để external trong dist)   | Các gói rời `@turf/*`, `proj4`, `@mdi/js`, `mitt`                                                                        | Tự động cài cùng `map-core` — **không** cần cài thêm `@turf/turf` cho thư viện     |
| **Peer tùy chọn**                                                                    | `file-saver` (in ấn), `@maplibre/maplibre-gl-style-spec` (đánh giá biểu thức legend), các bộ parse định dạng GIS trên `map-dataset` | Ứng dụng tự cài khi dùng tính năng đó                                              |

## Công thức gói meta (khuyên dùng)

```bash
# Vue
npm install @hungpvq/vue-map maplibre-gl vue

# React
npm install @hungpvq/react-map maplibre-gl react react-dom
```

```ts
// Vue
import { installMapApp } from '@hungpvq/vue-map';
import '@hungpvq/vue-map/style.css';

// React
import { installMapApp } from '@hungpvq/react-map';
import '@hungpvq/react-map/style.css';
```

Vẫn import UI từ `@hungpvq/vue-map-core` / `vue-map-dataset` (hoặc bản React tương ứng). Draw / devtools vẫn là các gói tách riêng.

Hướng dẫn đầy đủ cho ứng dụng bên ngoài (copy-paste + xử lý sự cố): [Cài đặt từ npm](./install-from-npm.md).

## Công thức gọn nhẹ (browser shell, chọn từng gói)

Bộ client nhỏ gọn nhất cho **GeoJSON inline / các layer trong bộ nhớ** mà không cần gói meta:

```bash
# Vue
npm install maplibre-gl @hungpvq/map-core @hungpvq/vue-map-core \
  @hungpvq/vue-draggable @hungpvq/shared @hungpvq/shared-store @hungpvq/shared-log \
  @mdi/js @jamescoyle/vue-icon

# React
npm install maplibre-gl @hungpvq/map-core @hungpvq/react-map-core \
  @hungpvq/react-draggable @hungpvq/shared @hungpvq/shared-store @hungpvq/shared-log \
  @mdi/js @mdi/react
```

Lưu ý:

1. `maplibre-gl` vẫn là một **peer** trên map-core, map-dataset và các adapter — cài một lần trong ứng dụng.
2. Turf / proj4 / `@mdi/js` được kéo bắc cầu từ `@hungpvq/map-core` (và `@mdi/js` cũng từ map-dataset). Không cần peer `@turf/turf`.
3. **Draggable** là một peer **tùy chọn** trên các adapter, nhưng shell `Map` mặc định và hầu hết panel control đều import nó — hãy cài nó cho một giao diện shell thông thường. Chỉ bỏ qua nếu bạn tự xây dựng host riêng không dùng các component đó.
4. Giao diện danh sách dataset tùy chọn: `@hungpvq/map-dataset` + adapter tương ứng + `installMapApp` / `createMapAppPlugin`.
5. Import CSS một lần — gồm các core dùng chung + framework adapter + draggable:

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';
// React: react-map-core + react-map-dataset + react-draggable
```

Làm theo [Khởi tạo tối giản](./minimal-starter.md).

**Không cài** cho bản gọn nhẹ: `@hungpvq/map-draw`, các GIS peer của CreateControl (`shpjs`, `papaparse`, togeojson, jszip, topojson-client), `file-saver`, `@maplibre/maplibre-gl-style-spec`, hoặc plugin Vite worker cho GIS.

Không có gói npm “lite” riêng biệt nào ngoài `@hungpvq/vue-map` / `@hungpvq/react-map` — để dùng rời từng gói, hãy import từ root/`./style.css` và bỏ qua các peer/subpath tùy chọn.

## Peer tùy chọn theo tính năng (`@hungpvq/map-core`)

| Peer                               | Khi nào cần                                                |
| ---------------------------------- | ---------------------------------------------------------- |
| `file-saver`                       | In / `exportFile` (`@hungpvq/map-core/print`)              |
| `@maplibre/maplibre-gl-style-spec` | Đánh giá biểu thức chú giải (`@hungpvq/map-core/legend`)    |

## GIS đầy đủ / CreateControl

Khi sử dụng tải tệp CreateControl / `loadGis*` / phân tích trên worker, cài đặt các peer tùy chọn theo nhu cầu:

| Peer                                 | Định dạng                                                                                                                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shpjs`                              | Shapefile                                                                                                                                                                     |
| `papaparse`                          | CSV                                                                                                                                                                           |
| `@tmcw/togeojson` + `@xmldom/xmldom` | KML / GPX                                                                                                                                                                     |
| `jszip`                              | KMZ / shapefile dạng zip                                                                                                                                                      |
| `topojson-client`                    | TopoJSON                                                                                                                                                                      |
| `gdal3.js`                           | FileGDB (thư mục `.gdb.zip` / `*_gdb.zip` / `.gdb`) — nạp UMD từ CDN / đường dẫn tĩnh trên **luồng chính (main thread)**; không `import` gói qua Vite hay nạp trong GIS worker |
| `sql.js`                             | MBTiles (CreateControl + `mbtiles-local://`) — ưu tiên npm peer; nếu CJS interop của Vite lỗi, tự fallback về CDN `sql-wasm.js` (cũng chạy được trong vector-tile worker)       |
| `pmtiles`                            | PMTiles (CreateControl + `pmtiles-local://` qua `getZxy`)                                                                                                                     |

Kết nối worker bằng `@hungpvq/map-dataset/vite` → `mapDatasetGisWorker()` khi phân tích ngoài luồng chính. Giới hạn dung lượng mềm phía client: `CREATE_CONTROL_MAX_FILE_BYTES` / `assertCreateControlFileSize` tại `@hungpvq/map-dataset/create-control`. CreateControl ghi nhớ tên/loại/CRS gần nhất trong `sessionStorage` (`load/saveCreateControlDraft`).

## Chính sách bundle

Các **peerDependencies** và **dependencies** đã khai báo là gói bên thứ ba / gói trong workspace đều giữ ở trạng thái **external** trong bản build Rollup/Vite phát hành — chúng không bao giờ bị đóng gói vào trong dist của `@hungpvq/map-*`. Peer bắt buộc: cài trong ứng dụng. Dependencies đi kèm: npm tự cài cùng gói. Peer tùy chọn: cài khi bạn dùng tính năng đó. Xem các công thức ở trên.

## Theme

`bootstrapMapTheme('auto')` tuân theo `prefers-color-scheme` (sáng/tối). ThemeControl cũng lắng nghe media query này khi chế độ là `auto`.

**Theme:** mặc định `bootstrapMapTheme` / `ThemeControl` dùng `scope: 'document'` (`html` + `MAP_THEME_STORAGE_KEY`). Để dùng theme khung giao diện độc lập cho nhiều bản đồ, dùng `scope: 'map'` / `applyMapTheme(..., { scope: 'map', mapId })`. **Platform accessors** hỗ trợ **đa host** trong phạm vi tiến trình (`MAP_PLATFORM_HOST` / `{ hostId }`). Chi tiết: [Map store — lưu ý đa bản đồ](./map-store.md#multi-map-caveats-apps-with-map-a--map-b).

## Bàn phím / a11y (map-core)

`bindMapKeyboardShortcuts({ mapId })` (bật mặc định trong `Map`): **Esc** đóng panel đang mở trên cùng; **`/`** focus vào ô tìm kiếm của LayerControl trên bản đồ đó (`[data-map-layer-search][data-map-id]`). Tắt bằng `keyboardShortcuts={false}` / `:keyboard-shortcuts="false"`.

## Lớp phủ fitBounds

`fitBounds` tự thêm padding trái/phải cho các thanh sidebar đang mở để dữ liệu được fit luôn nằm gọn trong vùng bản đồ nhìn thấy. Truyền `ignoreOverlays: true` nếu chỉ muốn dùng padding phẳng.
