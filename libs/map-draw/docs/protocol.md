# Draw protocol

Các kiểu dữ liệu dùng chung, service và **`MapDraw`** (re-export từ `@mapbox/mapbox-gl-draw`) nằm trong **`@hungpvq/map-draw`**.

Các adapter (`@hungpvq/vue-map-draw` / `@hungpvq/react-map-draw`) chỉ export **UI/hooks/locales**. Hãy import protocol, types và helpers từ `@hungpvq/map-draw` — các adapter **không** re-export core.

## Các gói (Packages)

| Gói                       | Vai trò                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| `@hungpvq/map-draw`       | `MapDraw`, `DrawService`, `DrawingType`, `StaticMode`, `getDrawStyles`, id helpers, inspect helpers |
| `@hungpvq/vue-map-draw`   | `DrawControl`, `InspectControl`, `useMapDraw`, locales, CSS                                         |
| `@hungpvq/react-map-draw` | Tên control công khai tương tự; dùng chung `InspectController` (style + popup/hover)                |

## `MapDrawOption` (phiên ứng dụng) {#mapdrawoption-app-session}

Cấu hình phiên được truyền vào `useMapDraw(mapId).start(config)` (và tùy chọn qua prop `drawOptions` trên `DrawControl`).

### Các trường cốt lõi (`MapDrawConfig` + `MapDrawOptionSimple`)

| Trường           | Kiểu                                                                       | Bắt buộc | Mô tả                                                                      |
| ---------------- | -------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| `drawSupports`   | `string[]` (`DrawingType[]`)                                               | Có       | Các chế độ vẽ được phép (`draw_point`, `draw_line_string`, `draw_polygon`) |
| `cleanAfterDone` | `boolean`                                                                  | Có       | Xóa các feature tạm của Mapbox Draw sau khi Save hoặc Cancel               |
| `addFeature`     | `(feature, { mapId }) => Promise<void \| Feature \| undefined>`            | Có       | Được gọi cho mỗi feature mới vẽ khi Save                                   |
| `updateFeature`  | `(feature, { mapId }) => Promise<void \| Feature \| undefined>`            | Có       | Được gọi cho mỗi feature đã chỉnh sửa khi Save                             |
| `deleteFeature`  | `(feature, { mapId }) => Promise<void \| Feature \| undefined>`            | Có       | Được gọi khi một feature bị xóa                                            |
| `selectFeature`  | `({ point }, { mapId }) => Promise<Feature \| undefined>`                  | Có       | Tìm feature hiện có tại `[lng, lat]` cho chế độ Select/Edit hoặc Delete    |
| `redraw`         | `(mapId) => Promise<void> \| void`                                         | Có       | Làm mới map source/layers của bạn sau khi Save, Delete, Cancel hoặc Commit |
| `cancel`         | `(feature?) => Promise<void> \| void`                                      | Không    | Hook tùy chọn được gọi khi người dùng nhấn Cancel                          |
| `callback`       | `(result: DrawSaveFcParams) => void`                                       | Không    | Được gọi sau khi Save với `{ added, updated, deleted, geojson }`           |
| `primaryColor`   | `string`                                                                   | Không    | Màu nét/nền chính cho các style của Mapbox Draw                            |
| `activeColor`    | `string`                                                                   | Không    | Màu đỉnh & hình học đang hoạt động/được chọn cho các style của Mapbox Draw |

### Các trường Draft (`MapDrawDraftOption`)

Bao gồm các trường này cùng với các trường cốt lõi ở trên để bật chế độ lưu tạm bản nháp:

| Trường          | Kiểu                                             | Mô tả                                                               |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------------- |
| `draft`         | `{ show: boolean }`                              | Hiển thị các nút Commit, Discard và Draft list trên thanh công cụ   |
| `getDraftItems` | `() => IDraftRecord[]`                           | Trả về các bản ghi nháp đang chờ (`{ id, original, modified, status }`) |
| `commit`        | `() => Promise<void> \| void`                    | Lưu toàn bộ các bản nháp đang chờ                                   |
| `discard`       | `(item?: IDraftRecord) => Promise<void> \| void` | Hủy một bản nháp, hoặc tất cả bản nháp khi bỏ qua `item`            |

Tên kiểu là **`MapDrawOption`** (`MapDrawOptionSimple | MapDrawDraftOption`, không phải `DrawOption`). Tùy chọn của engine sử dụng **`MapDrawOptions`** (`MapboxDrawOptions`).

## `DrawingType`

Sử dụng `DrawingType` / `DrawingTypeName` / `DRAW_MODES` từ **`@hungpvq/map-draw`** cho `drawSupports` và `changeMode`:

- `DrawingType.POINT` (`'draw_point'`)
- `DrawingType.LINE_STRING` (`'draw_line_string'`)
- `DrawingType.POLYGON` (`'draw_polygon'`)

## Feature ID ổn định

Đối với các GeoJSON layer kết quả (select / update / delete):

1. Sau khi thêm, `DrawService` gán `properties.id = feature.id`.
2. Sử dụng `promoteId: 'id'` trên GeoJSON source để `queryRenderedFeatures` trả về được id.
3. Ưu tiên dùng các helper từ `@hungpvq/map-draw`:
   - `getFeatureId(feature)` — lấy `feature.id`, nếu không có thì lấy `properties.id`
   - `sameFeature(a, b)` — so sánh bằng id đã chuẩn hóa về chuỗi

```ts
import { getFeatureId, sameFeature } from '@hungpvq/map-draw';

collection.features = collection.features.filter((f) => !sameFeature(f, hit));
```

## Control ID

| Id                  | Mục đích                                                  |
| ------------------- | --------------------------------------------------------- |
| `mapDrawDraftList`  | Panel danh sách feature nháp khi bật chế độ draft         |
| `mapInspectControl` | Nút Inspect (Vue + React; dùng chung `InspectController`) |

Giữ nguyên các id này giống nhau giữa Vue và React.

## `MapDraw` (chỉnh sửa cấp thấp trực tiếp)

Khi mount `MapDraw` trực tiếp không qua `DrawControl`, hầu như luôn cần **`StaticMode`** + **`getDrawStyles`** (Stable):

```ts
import { MapDraw, StaticMode, getDrawStyles } from '@hungpvq/map-draw';

const draw = new MapDraw({
  displayControlsDefault: false,
  styles: getDrawStyles(),
  modes: { ...MapDraw.modes, static: StaticMode },
});
map.addControl(draw);

draw.changeMode('draw_polygon'); // hoặc DrawingType.POLYGON
draw.getAll();
```

Các chế độ (Modes): `static` (tùy chỉnh), `simple_select`, `direct_select`, `draw_point`, `draw_line_string`, `draw_polygon`.

Các sự kiện bản đồ: `draw.create` / `draw.update` / `draw.delete` (+ `draw.selectionchange` / `draw.modechange`).

## Sự kiện / Service

- `MAP_DRAW_EVENT` — các key của mitt cho vòng đời **phiên** vẽ (`start` / `end`).
  - Payload của `START`: `MapDrawOption` (cấu hình phiên).
  - Payload của `END`: `MapDrawEndPayload` `{ mapId }` (được phát khi dọn dẹp map/store nếu trước đó có phiên đang mở).
- `DrawService` — lưu bộ sưu tập + ghi nhận trạng thái feature (độc lập với framework).
  - Chọn một feature hiện có để chỉnh sửa sẽ đánh dấu là **`updated`** (không phải `added`), ngay cả khi Mapbox phát sự kiện `draw.create`.

## Điều phối Adapter (Thử nghiệm - Experimental)

`createDrawSession` quản lý các handler `draw.*`, chọn/xóa khi click bản đồ và phần chuẩn bị save/cancel:

- `prepareSave()` — đặt lại về chế độ select + xóa trạng thái UI chỉnh sửa trước khi host gọi `save(...)`
- `finishCancel(onCancel?)` — callback cancel tùy chọn với feature hiện tại, sau đó đặt lại select + gọi `redrawNonDraft()` một lần
- `draw-control-helpers` — các pure helper được phiên sử dụng (`handleDrawMapClick`, mode effects, …)

`useDrawEvents` của Vue/React bọc quanh phiên này; host giữ việc mount `MapDraw` và giao diện draft. Xem [DrawControl](./module/DrawControl.md).
