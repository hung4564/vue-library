---
outline: [2, 3]
---

# Tổng quan về Dataset

## Giới thiệu

Hệ thống Dataset là một khái niệm cốt lõi của thư viện này, cung cấp cách tiếp cận linh hoạt và dễ mở rộng để quản lý dữ liệu bản đồ, layer, source, điều khiển UI và các hành vi liên quan. Một Dataset có cấu trúc dạng cây, bắt đầu từ một root dataset, với các node con đại diện cho các chức năng khác nhau.

## Bắt đầu

Bắt đầu bằng cách tạo một root dataset:

```typescript
const dataset = createRootDataset('Root Dataset');
```

Root này đóng vai trò là điểm khởi đầu cho cây dataset của bạn. Bạn có thể gắn các group dataset hoặc leaf dataset vào root này.

### Thêm Group và Leaf

Để thêm một group (dùng để tổ chức các dataset con):

```typescript
const datasetGroup = createGroupDataset('Group Dataset');
dataset.add(datasetGroup);
```

Để thêm một leaf dataset:

```typescript
const datasetLeaf = createDataset('Leaf Dataset');
dataset.add(datasetLeaf);
```

## Định nghĩa phụ thuộc Dataset với `dependsOn`

Bạn có thể chỉ định rõ ràng mối quan hệ phụ thuộc giữa các dataset bằng thuộc tính `dependsOn`. Thuộc tính này nên được gán là một mảng các dataset ID mà dataset hiện tại phụ thuộc vào. Điều này đảm bảo thứ tự chính xác khi thêm vào hoặc xóa khỏi bản đồ (ví dụ: các source luôn được thêm trước các layer liên quan, và các layer được xóa trước source của chúng).

### Ví dụ: Layer phụ thuộc vào Source

```typescript
const sourceDataset = createDatasetPartMapboxSourceComponent('MySource');
const layerDataset = createDatasetPartMapboxLayerComponent('MyLayer', data);
layerDataset.dependsOn = [sourceDataset.id];

// Khi gọi addDataset(layerDataset), hệ thống sẽ:
// 1. Chạy addToMap cho sourceDataset
// 2. Sau đó chạy addToMap cho layerDataset
//
// Khi gọi removeDataset(layerDataset), hệ thống sẽ:
// 1. Chạy removeFromMap cho layerDataset
// 2. Sau đó chạy removeFromMap cho sourceDataset
```

**Mẹo:**

- Bạn có thể có nhiều phụ thuộc: chỉ cần dùng một mảng ID: `layer.dependsOn = [source1.id, source2.id]`.
- Bạn không cần tự thêm hoặc xóa các phụ thuộc một cách thủ công—hệ thống tự động xử lý thứ tự khi sử dụng `addDataset` và `removeDataset`.

Cơ chế này ngăn chặn lỗi bản đồ do layer tham chiếu đến source bị thiếu hoặc đã bị xóa, đồng thời giúp duy trì đúng vòng đời giữa các dataset thành phần.

### Quản lý phụ thuộc với addDependsOn & removeDependsOn

Mỗi đối tượng dataset đều hỗ trợ các phương thức `addDependsOn(input: string | IDataset)` và `removeDependsOn(input: string | IDataset)` để quản lý mảng `dependsOn` một cách an toàn qua code:

```typescript
const sourceDataset = createDatasetPartMapboxSourceComponent('MySource');
const layerDataset = createDatasetPartMapboxLayerComponent('MyLayer', data);

// Thêm phụ thuộc (sẽ không trùng lặp nếu đã tồn tại)
layerDataset.addDependsOn(sourceDataset); // hoặc:
layerDataset.addDependsOn(sourceDataset.id);

// Xóa phụ thuộc (an toàn: chỉ xóa nếu đang tồn tại)
layerDataset.removeDependsOn(sourceDataset); // hoặc:
layerDataset.removeDependsOn(sourceDataset.id);
```

**Hướng dẫn sử dụng:**

- Sử dụng các phương thức này nếu bạn cần cập nhật phụ thuộc một cách linh động (ví dụ: trong các trình tạo UI, wizard, hoặc editor) hoặc muốn tránh trùng lặp ngoài ý muốn.
- Đối với các trường hợp tĩnh, gán trực tiếp như `layer.dependsOn = [source.id]` là hoàn toàn ổn (đặc biệt là lúc khởi tạo/factory).
- Bên trong, các phương thức này đảm bảo mảng được tạo nếu chưa có và ngăn lỗi trùng lặp/xóa nhầm.

## Các loại Dataset Leaf

Các leaf dataset đại diện cho những chức năng cụ thể. Các loại chính bao gồm:

- **List UI**: Định nghĩa cách dataset hiển thị trong danh sách điều khiển layer và các thao tác người dùng có sẵn trên UI.
- **Layer**: Đại diện cho một layer bản đồ (point, line, fill, v.v.).
- **Source**: Đại diện cho một nguồn dữ liệu (GeoJSON, raster, vector, v.v.).
- **Identify**: Xử lý nhận diện feature khi nhấp chuột trên bản đồ.
- **Data Management**: Xử lý lấy dữ liệu, hiển thị chi tiết và các thao tác CRUD (xem [data-management](./data-management)).
- **Workflow**: Chuỗi pipeline có thể kết hợp và kiểm tra hợp lệ cho các thao tác CRUD (xem [workflow](./workflow)).
- **History Manager**: Ngăn xếp undo/redo theo thao tác, theo dõi trạng thái thay đổi (dirty tracking) và quản lý transaction (xem [history](./history)).
- **Data Store**: Lưu trữ cục bộ trong bộ nhớ, REST API, optimistic hoặc đồng bộ remote-first (xem [store](./store)).
- **Draw Bridge**: Cầu nối không gian kết nối `@hungpvq/map-draw` với quản lý dữ liệu (xem [draw-bridge](./draw-bridge)).
- **Highlight**: `createHighlightPart` từ `@hungpvq/map-dataset/highlight` — tô sáng thông qua controller / `useMapHighlight` (xem [highlight](./highlight)).
- **Menu**: Các menu mặc định dùng chung (`for: 'layer' | 'item'`) được sử dụng bởi list, identify và attribute table.

Mỗi loại đều có API và cách dùng riêng. Xem các tài liệu tương ứng trong thư mục này để biết chi tiết và cách dùng nâng cao.

## Ví dụ: Thêm một Source Leaf

```typescript
import { createDatasetPartGeojsonSourceComponent } from '@hungpvq/map-dataset/geojson';

const source = createDatasetPartGeojsonSourceComponent('my-source', {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Feature 1' },
      geometry: {
        type: 'Point',
        coordinates: [105.8342, 21.0285],
      },
    },
  ],
});
```

## Ví dụ: Thêm một Layer Leaf

```typescript
import { createMultiMapboxLayerComponent } from '@hungpvq/map-dataset';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';

const singleLayer = createMultiMapboxLayerComponent('single-layer', [new LayerSimpleMapboxBuild().setStyleType('point').setColor('#ff6b6b').build()]);
```

## Ví dụ: Thêm một List UI Leaf

```typescript
import { createDatasetPartListViewUiComponent } from '@hungpvq/map-dataset';

const listView = createDatasetPartListViewUiComponent('My Layer');
listView.color = '#ff6b6b';
listView.opacity = 0.8;
```

## Thông tin thêm

Cho từng loại node:

- [list](./list) — List UI, nhóm (groups), thao tác mặc định Move / Add to group, sự kiện
- [layer](./layer) — Các layer bản đồ
- [source](./source) — GeoJSON / raster / vector
- [identify](./identify) — Nhận diện khi click
- [data-management](./data-management) — Các helper CRUD
- [highlight](./highlight) — Tô sáng (Highlight)
- [Export](./export) — GeoJSON / KML / CSV / Shapefile
- [Attribute table](./attribute-table) — Bảng thuộc tính feature, click để zoom
- [Menus](./with-helper-menu) — Vị trí, ẩn/vô hiệu hóa, component menu tùy chỉnh
- [Events](./with-helper-event) — `on` / `off` / `emit` trên các node
- [Data helper](./with-helper-data) — `getData` / `setData`, bound, menu dùng chung
- [Custom leaf](./custom-leaf)
