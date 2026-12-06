# Source

Nguồn dữ liệu cho các layer MapLibre. Đặt node source **trước** node layer trên cùng dataset cha (hoặc đặt `layer.dependsOn`).

**Sự kiện:** không có.

## GeoJSON

```ts
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';

const source = createDatasetPartGeojsonSourceComponent(
  'my-source',
  {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { id: 1, name: 'Hanoi' },
        geometry: { type: 'Point', coordinates: [105.8342, 21.0285] },
      },
    ],
  },
  { generateId: true }, // tùy chọn: promoteId | generateId
);
```

| Tham số              | Kiểu          | Vai trò                               |
| -------------------- | ------------- | ------------------------------------- |
| `name`               | `string`      | Id của source trên bản đồ             |
| `data`               | GeoJSON / URL | `GeoJSONSourceSpecification['data']`  |
| `options.promoteId`  | `string`      | Lấy feature id từ một property        |
| `options.generateId` | `boolean`     | Để MapLibre tự sinh id                |

Sau khi thêm vào bản đồ: gọi `source.updateData(map, nextGeoJSON)` để thay thế dữ liệu feature.

**`createGeoJsonDataset`:** tự gắn `properties._id` (`GEOJSON_FEATURE_ID_KEY` / `ensureGeojsonFeatureIds`) cho mọi feature chưa có id, và đặt `promoteId: '_id'` cho source để `feature.id` trong MapLibre khớp giữa Identify ↔ AttributeTable sau khi zoom. Hãy ưu tiên cách này thay cho `generateId` khi cần đồng bộ chọn dòng / highlight bảng thuộc tính. Khi tạo source thủ công cũng nên truyền `promoteId: '_id'` (hoặc trường id nghiệp vụ của bạn) tương tự.

Khi danh sách có menu **Export** / **Attribute table** (tự thêm qua `addMenu`, hoặc có sẵn từ `createGeoJsonDataset`), Export sẽ tải source này về dạng GeoJSON / KML / CSV / Shapefile và Attribute table sẽ liệt kê thuộc tính các feature. Xem [Export](./export.md) và [Attribute table](./attribute-table.md).

## Raster tiles

```ts
import { createDatasetPartRasterSourceComponent } from '@hungpvq/map-dataset/raster';

const raster = createDatasetPartRasterSourceComponent('raster-source', {
  type: 'raster',
  tiles: ['https://example.com/tiles/{z}/{x}/{y}.png'],
  tileSize: 256,
  minzoom: 0,
  maxzoom: 18,
  bounds: [102.144, 8.179, 109.464, 23.393],
});
```

Tham số thứ hai là `RasterSourceSpecification` của MapLibre.

## Vector tiles

### Source part

```ts
import { createDatasetPartVectorTileComponent } from '@hungpvq/map-dataset/vector-tile';

const vector = createDatasetPartVectorTileComponent('vector-source', {
  tiles: ['https://example.com/tiles/{z}/{x}/{y}.pbf'],
  minzoom: 0,
  maxzoom: 14,
});
```

Tham số thứ hai là một phần của `VectorSourceSpecification` (`type: 'vector'` được tự động gán).

### Dataset builder

```ts
import { createVectorTileDataset } from '@hungpvq/map-dataset/vector-tile';

const dataset = createVectorTileDataset({
  name: 'Countries',
  tiles: ['https://example.com/tiles/{z}/{x}/{y}.pbf'],
  sourceLayer: 'countries',
  styleType: 'area',
  minzoom: 0,
  maxzoom: 14,
});
```

Với MBTiles / PMTiles mở qua CreateControl, `tiles` dùng **`mbtilesLocalTilesUrl(id)`** → `mbtiles-local://…` hoặc **`pmtilesLocalTilesUrl(id)`** → `pmtiles-local://…` sau khi gọi `openMbtilesArchive` / `openPmtilesUrl` / `openPmtilesFile` (worker id `vectortile` + `ensureVectorTileProtocols` → MapLibre `addProtocol`). **Ưu tiên mở qua vector-tile worker**; tự động fallback về main-thread nếu worker không khởi động được. Giao thức `get-tile` dùng registry trong process nếu có, ngược lại gọi RPC tới worker. Kho lưu trữ vector: **1 source-layer** → danh sách phẳng; **≥ 2** → 1 GroupSubList cha (checkbox tổng) với từng `source-layer` được chọn làm SubList. Kho lưu trữ raster dùng `createRasterUrlDataset` với cùng URL giao thức đó.

Với **TileJSON** (`LAYER_TYPES.tilejson` / `ConfigTilejsonHelper`), CreateControl tải tài liệu từ URL (`loadCreateControlTileJsonFromUrl`), phân giải các template `tiles[]` tương đối (giữ `{z}/{x}/{y}`), và tạo qua `createVectorTileDataset` với các HTTP(S) template đó (không dùng archive protocol). Danh sách mẫu: `TILEJSON_SAMPLES` — [MapLibre demotiles tiles.json](https://demotiles.maplibre.org/tiles/tiles.json).

Với **FileGDB** (`LAYER_TYPES.filegdb` / `ConfigFilegdbHelper`), CreateControl nhận `.gdb.zip` / `*_gdb.zip` hoặc thư mục `.gdb` (optional peer `gdal3.js`), bỏ qua các bảng phi không gian, chuyển từng feature class vẽ được sang GeoJSON, rồi tạo qua `createGeoJsonLayersDataset` (GroupSubList giống MBTiles; checkbox theo source-layer kèm chip số lượng feature / geometry / fields; không có UI chỉnh style/màu; luôn tự động tô màu theo bảng màu từng lớp; hỗ trợ fill bound ở cha/con). Helper: `summarizeFileGdbLayerMeta`, `createControlGeojsonPreviewPatch(..., layers)`.

## Kết hợp với Layer

```ts
const layer = createMultiMapboxLayerComponent('layer', [new LayerSimpleMapboxBuild().setStyleType('point').setColor('#ff6b6b').build()]);
layer.addDependsOn(source);
dataset.add(source);
dataset.add(layer);
```
