# Draw Bridge

Cầu nối không gian kết nối các công cụ vẽ bản đồ tương tác (**`@hungpvq/map-draw`**) với hệ thống quản lý dữ liệu **`@hungpvq/map-dataset`**.

Draw Bridge điều chỉnh hợp đồng `MapDrawAction` từ `@hungpvq/map-draw` sang `DataManagementComponent` của một dataset mà không tạo ra sự phụ thuộc cứng giữa hai thư viện. Nó định tuyến các tương tác trên bản đồ—vẽ điểm, đường polyline hoặc đa giác polygon, chỉnh sửa đỉnh, và chọn feature—trực tiếp vào các chuỗi workflow, bước kiểm tra hợp lệ và các data store của dataset.

**Import:**
```ts
import type {
  DataManagementDrawBridge,
  DataManagementDrawBridgeOptions,
} from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';
```

---

## Kiến trúc & Luồng dữ liệu

```mermaid
flowchart LR
    User["Người dùng vẽ trên Bản đồ<br/>(Point, Line, Polygon)"] --> DrawTool["MapDrawControl / Tool<br/>(@hungpvq/map-draw)"]
    DrawTool --> Bridge["DataManagementDrawBridge<br/>(createDataManagementDrawBridge)"]

    subgraph DataManagementPipeline ["Pipeline DataManagement"]
        Bridge -->|"addFeature(feature)"| ToRecord["toRecord(feature)"]
        ToRecord --> Workflow["WorkflowChain ('create', source: 'draw')"]
        Workflow -->|"Kiểm tra & Hỏi"| Store["StorageAdapter (Local / Remote)"]
        Store -->|"Commit"| Sync["syncToSiblingSource()"]
    end

    Sync -->|"Cập nhật GeoJSON trực tiếp"| MapSource["MapLibre Sibling Source"]
    MapSource -->|"Render lại"| User
```

---

## Tạo một Draw Bridge

```ts
import {
  createRootDataset,
  createDatasetPartGeojsonSourceComponent,
  createDatasetPartMapboxLayerComponent,
} from '@hungpvq/map-dataset';
import { createDatasetPartDataManagement } from '@hungpvq/map-dataset/data-management';
import { createDataManagementDrawBridge } from '@hungpvq/demo-map-datasets';
import type { Feature } from 'geojson';

// 1. Tạo dataset với GeoJSON source & các layer
const dataset = createRootDataset('Tree Inventory');
const source = createDatasetPartGeojsonSourceComponent('trees-src', {
  type: 'geojson',
  data: { type: 'FeatureCollection', features: [] },
});
const layer = createDatasetPartMapboxLayerComponent('trees-layer', {
  id: 'trees-layer',
  type: 'circle',
  paint: { 'circle-color': '#2A9D8F', 'circle-radius': 6 },
});
layer.dependsOn = [source.id];
dataset.add(source);
dataset.add(layer);

// 2. Thêm DataManagement leaf
const dm = createDatasetPartDataManagement('trees-dm');
dataset.add(dm);

// 3. Tạo Draw Bridge
const drawBridge = createDataManagementDrawBridge(dm, {
  toRecord: (feature: Feature) => ({
    id: feature.id as string,
    name: feature.properties?.name || 'Cây xanh mới',
    category: feature.properties?.category || 'Cổ thụ',
    lat: feature.geometry.type === 'Point' ? feature.geometry.coordinates[1] : undefined,
    lng: feature.geometry.type === 'Point' ? feature.geometry.coordinates[0] : undefined,
  }),
  toFeature: (record) => ({
    type: 'Feature',
    id: record.id,
    geometry: {
      type: 'Point',
      coordinates: [record.lng!, record.lat!],
    },
    properties: {
      name: record.name,
      category: record.category,
    },
  }),
});
```

---

## Tích hợp với Map-Draw

Đối tượng bridge thỏa mãn hợp đồng mà các điều khiển và module vẽ trong `@hungpvq/map-draw` mong đợi:

```ts
import { MapDrawModule } from '@hungpvq/vue-map-draw';
// hoặc: import { MapDrawModule } from '@hungpvq/react-map-draw';

// Gắn bridge vào các thao tác map-draw:
const drawActions = {
  selectFeature: (props, ctx) => drawBridge.selectFeature(props, ctx),
  addFeature: (feature, ctx) => drawBridge.addFeature(feature, ctx),
  updateFeature: (feature, ctx) => drawBridge.updateFeature(feature, ctx),
  deleteFeature: (feature, ctx) => drawBridge.deleteFeature(feature, ctx),
  redraw: (mapId) => drawBridge.redraw(mapId),
};
```

### Các phương thức trong `DataManagementDrawBridge<T>`

| Phương thức                             | Mô tả                                                                                                           |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `selectFeature({ point }, context)`     | Kiểm tra va chạm tọa độ click bản đồ `[lng, lat]` với các feature hiện có trong dataset trong phạm vi `tolerancePx`. |
| `addFeature(feature, context)`          | Chuyển đổi `Feature` vừa vẽ thành bản ghi và thực thi workflow `create` của dataset với `source: 'draw'`.       |
| `updateFeature(feature, context)`       | Cập nhật hình học và thuộc tính của bản ghi hiện có thông qua workflow `update`.                                |
| `deleteFeature(feature, context)`       | Xóa feature được chỉ định và kích hoạt workflow `delete`.                                                       |
| `redraw(mapId)`                         | Đồng bộ hóa tường minh GeoJSON map source cùng cấp để khớp với trạng thái store mới nhất.                       |

---

## Tùy chọn cấu hình

`DataManagementDrawBridgeOptions<T>`:

| Tùy chọn        | Kiểu                               | Mặc định         | Mô tả                                                                              |
| --------------- | ---------------------------------- | ---------------- | ---------------------------------------------------------------------------------- |
| `targetDataset` | `IDataset`                         | `dm.dataset`     | Node dataset mục tiêu để tìm kiếm GeoJSON source, layer và identify cùng cấp.      |
| `toRecord`      | `(feature: Feature) => Partial<T>` | Mapper mặc định  | Ánh xạ GeoJSON `Feature` sang bản ghi dữ liệu có kiểu. Trích xuất tọa độ vào các trường. |
| `toFeature`     | `(record: T) => Feature`           | Mapper mặc định  | Ánh xạ bản ghi dữ liệu có kiểu ngược lại thành GeoJSON `Feature` để render bản đồ. |
| `tolerancePx`   | `number`                           | `12`             | Dung sai pixel khi click để kiểm tra va chạm feature trong `selectFeature`.        |

---

## Tích hợp Identify Dataset để chọn Feature

Khi chọn feature để chỉnh sửa (`select`) hoặc xóa (`delete`) trên bản đồ, `DataManagementDrawBridge` tự động ủy quyền cho **`IdentifyComponent`** (`IIdentifyView`) được đính kèm:

```mermaid
flowchart TD
    Click["Người dùng click tọa độ [lng, lat]"] --> Bridge["drawBridge.selectFeature()"]
    Bridge --> AutoDetect{"IdentifyComponent có trong cây dataset?"}
    
    AutoDetect -->|"Có (findSiblingOrNearestLeaf)"| IdentifyPath["Gọi handleMultiIdentify([identifyView], mapId, screen)"]
    IdentifyPath --> Hit{"Trúng feature nào không?"}
    Hit -->|"Có"| FetchRec["Truy vấn dm.get(hitId) & trả về toFeature(rec)"]
    Hit -->|"Không"| None["Trả về undefined (Không chọn feature nào)"]
    
    AutoDetect -->|"Không"| None
```

1. **Tự động phát hiện**: Bridge truy vấn `findSiblingOrNearestLeaf(targetDataset, d => d.type === 'identify')`.
2. **Kiểm tra va chạm thống nhất**: Bằng cách ủy quyền cho `IdentifyComponent.getFeatures(mapId, bbox)`, Draw tôn trọng cấu trúc phân cấp layer, cấu hình hiển thị và ánh xạ ID của dataset mà không cần lặp lại logic truy vấn layer.
3. **Phân giải bản ghi dữ liệu**: Sau khi nhận diện, ID của feature trúng đích được lấy từ `DataManagementComponent` của dataset, đảm bảo bản ghi đầy đủ có kiểu (bao gồm cả các thuộc tính phi không gian phong phú) được nạp sẵn sàng để chỉnh sửa.

---

## Cờ ngữ cảnh Workflow (`source: 'draw'`)

Khi một hành động bắt nguồn từ việc vẽ trên bản đồ, bridge đặt `source: 'draw'` trong ngữ cảnh thực thi:

```ts
export type WorkflowContext<T> = {
  action: 'create' | 'update' | 'delete';
  record: Partial<T>;
  isNew: boolean;
  source: 'draw'; // Cờ cho biết nguồn gốc từ việc vẽ trên bản đồ
  mapId: string;
};
```

Điều này cho phép bộ định tuyến kịch bản `WorkflowChain` của bạn phân biệt giữa việc vẽ trên bản đồ so với việc gửi biểu mẫu modal thủ công:

```ts
const workflow = new DataWorkflow<PlaceRecord>({
  scenarios: [
    {
      // Tạo mới được kích hoạt bằng cách vẽ trên bản đồ: đã có sẵn tọa độ
      matcher: { action: 'create', source: 'draw' },
      chain: createWorkflowChain<PlaceRecord>()
        .prompt(async (ctx) => {
          // Mở hộp thoại hỏi rút gọn: chỉ hỏi Tên và Danh mục
          return await openSimplePromptDialog(ctx);
        }),
    },
    {
      // Tạo mới được kích hoạt từ thanh công cụ trên cùng: yêu cầu nhập tọa độ thủ công
      matcher: { action: 'create', source: 'modal' },
      chain: createWorkflowChain<PlaceRecord>()
        .prompt(async (ctx) => {
          return await openFullCoordinateFormDialog(ctx);
        }),
    },
  ],
});
```

> [!TIP]
> Nếu người dùng hủy modal nhập liệu sau khi vẽ một hình trên bản đồ, chuỗi workflow sẽ trả về `null`, và Draw Bridge sẽ hủy bỏ hình vẽ một cách gọn gàng mà không làm thay đổi dataset.
