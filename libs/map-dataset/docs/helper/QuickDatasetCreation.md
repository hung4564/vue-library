# Tạo Dataset Nhanh

Các helper gọi một lần để xây dựng một root dataset (source + list UI + layer).

Để xem hướng dẫn đầy đủ về Map + LayerControl với **GeoJSON nội tuyến và không cần GIS worker**, xem [Minimal starter](/map/core/minimal-starter).

```typescript
import { createGeoJsonDataset } from '@hungpvq/map-dataset/geojson';
import { createRasterUrlDataset } from '@hungpvq/map-dataset/raster';

const points = createGeoJsonDataset({
  name: 'Cities',
  geojson: geojsonData,
  type: 'point', // 'point' | 'line' | 'area' | 'symbol'
  color: '#ff6b6b',
});

const raster = createRasterUrlDataset({
  name: 'Tiles',
  tiles: ['https://example.com/tiles/{z}/{x}/{y}.png'],
  bounds: [102.144, 8.179, 109.464, 23.393],
  minzoom: 5,
  maxzoom: 15,
});
```

## `createGeoJsonDataset`

| Tùy chọn         | Kiểu                                      | Bắt buộc | Vai trò                                               |
| ---------------- | ----------------------------------------- | -------- | ----------------------------------------------------- |
| `name`           | `string`                                  | có       | Tên root / list / source                              |
| `geojson`        | GeoJSON                                   | có       | Các feature                                           |
| `type`           | `'point' \| 'line' \| 'area' \| 'symbol'` | có       | Style của layer                                       |
| `color`          | color                                     | không    | Ô màu trên danh sách + paint (ngẫu nhiên nếu bỏ qua)  |
| `opacity`        | `number`                                  | không    | Độ mờ fill / line / circle                            |
| `export`         | `boolean`                                 | không    | Thêm ⋮ Export vào danh sách (mặc định `true`)         |
| `attributeTable` | `boolean`                                 | không    | Thêm ⋮ Attribute table vào danh sách (mặc định `true`)|

Tính toán bbox từ `geojson`, lưu nó trên một node **bound** (`createDatasetPartBoundComponent`), và thêm một nút phụ **Fill bound** trên dòng danh sách (đọc phần bound tại thời điểm nhấp). Đồng thời thêm một node identify với các menu zoom-to-bounds và show-detail, một nút bật/tắt **Identify** phụ cho từng layer (IdentifyControl theo phạm vi), cùng với ⋮ **Export** và **Attribute table** trong danh sách trừ khi bạn truyền `export: false` / `attributeTable: false`. Hãy mount `IdentifyControl` + `ComponentManagementControl` để sử dụng identify / các hộp thoại đó.

Gắn `properties._id` ổn định (`ensureGeojsonFeatureIds`) và thiết lập GeoJSON source `promoteId: '_id'` để chọn vùng Identify ↔ chọn dòng AttributeTable luôn đồng bộ sau khi zoom. `field_id` của Identify mặc định là `_id` cho helper này.

Để thay đổi mục tiêu fit sau này mà không cần dựng lại menu:

```ts
import { findSiblingOrNearestLeaf } from '@hungpvq/map-dataset';

const bound = findSiblingOrNearestLeaf(list, (node) => node.type === 'bound');
bound?.setData([105.5, 20.5, 106.5, 21.5]);
```

## `createRasterUrlDataset`

| Tùy chọn              | Kiểu           | Bắt buộc | Vai trò                         |
| --------------------- | -------------- | -------- | ------------------------------- |
| `name`                | `string`       | có       | Tên root                        |
| `tiles`               | `string[]`     | có       | Các URL tile với `{z}/{x}/{y}`  |
| `bounds`              | `[w, s, e, n]` | không    | Giới hạn MapLibre (bounds)      |
| `minzoom` / `maxzoom` | `number`       | không    | Khoảng zoom                     |

**Events:** không có. Thêm bằng `useMapDataset(map.id).addDataset(dataset)`. Để tạo cây tùy chỉnh (menu, nhóm), hãy dùng [create-dataset](../create-dataset/).
