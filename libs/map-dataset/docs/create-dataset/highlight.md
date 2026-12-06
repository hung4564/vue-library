# Tô sáng (Highlight)

Tô sáng các feature được chọn / nhận diện / trỏ chuột thông qua **`@hungpvq/map-dataset/highlight`**.

Các dataset part chỉ giữ cấu hình. Việc tô màu và gắn sự kiện con trỏ chạy qua **`getHighlightController(mapId)`** (hoặc adapter **`useMapHighlight(mapId)`**). Không có control `LayerHighlight` và không có `HighlightPointer` được export từ adapter — ứng dụng tự gọi `bindPointer` (hoặc dựa vào Identify → **HighlightResolver** để tô sáng khi click).

**Import:** luôn import từ `@hungpvq/map-dataset/highlight` (không phải từ root của gói). Chính sách **hiệu ứng bản đồ Highlight** sau Identify / AttributeTable nằm ở `@hungpvq/map-dataset/identify` (các API `HighlightResolver` bên dưới).

## Gắn một part

```ts
import { createHighlightPart } from '@hungpvq/map-dataset/highlight';

dataset.add(createHighlightPart());
// hoặc:
dataset.add(createHighlightPart({ mode: 'outline', color: '#FFB703' }));
```

| Tùy chọn                         | Vai trò                                                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                           | `'default'` \| `'outline'` \| `'pulse'` \| `'changeColor'` \| `'custom'` \| …                                                         |
| `color` / `durationMs` / `paint` | Ghi đè style                                                                                                                          |
| `filterCreator`                  | Tên trường hoặc hàm `(feature) =>` bộ lọc MapLibre                                                                                    |
| `data`                           | `{ type: 'local' }` (mặc định), `{ type: 'vector-tile', strategy: 'feature-state' \| 'query', … }`, hoặc `{ type: 'resolver', resolve }` |
| `selection`                      | `{ policy: 'single' \| 'multiple', replaceScope: 'source' \| 'all', maxEntries? }`                                                    |
| `presentation`                   | `{ popup?, clickAction?, onShow?, onHide? }` — `clickAction`: `'popup'` (mặc định) \| `'detail'` \| `'none'`                          |
| `pointer`                        | `{ click?, hover? }` — sự kiện bản đồ nào được phép chọn dataset **này** (mặc định cả hai đều `true`)                                 |
| `animate` / `createDefaultState` | Bắt buộc cho `mode: 'custom'`                                                                                                         |
| `stateKey`                       | Khóa feature-state khi dùng VT feature-state                                                                                          |

Thứ tự phân tầng khi gọi `show` / `pickAt`: **tùy chọn lời gọi → part → mặc định của controller**.

## Các chế độ (di chuyển từ các factory cũ)

| Factory cũ                                                                         | Mới                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createDatasetPartHighlightComponent()`                                            | `createHighlightPart()` hoặc `{ mode: 'default' }`                                                                                                                                       |
| `createDatasetPartShadowHighlightComponent(color)`                                 | `{ mode: 'outline', color }`                                                                                                                                                             |
| `createDatasetPartChangeColorHighlightComponent()`                                 | `{ mode: 'changeColor' }`                                                                                                                                                                |
| `createDatasetPartFeatureStateHighlightComponent(color)`                           | Demo GeoJSON: `{ mode: 'pulse', color }` (`promoteId` trên **source**). Vector tiles: `{ mode: 'pulse', color, data: { type: 'vector-tile', strategy: 'feature-state' }, stateKey? }`    |
| `createDatasetPartCustomAnimateHighlightComponent(animate, createDefaultState, …)` | `{ mode: 'custom', animate, createDefaultState, filterCreator? }`                                                                                                                        |

`useHighlightAnimation` đã bị loại bỏ — các vòng lặp tô màu tùy chỉnh đi qua `mode: 'custom'` hoặc các phiên tô màu (paint sessions) của controller.

## Chính sách con trỏ (Pointer policy)

`pointer` trên từng part lọc xem dataset nào tham gia vào việc chọn khi click / hover trên bản đồ. Nó **không** chặn lệnh `show()` chủ động (identify, attribute table, menu).

```ts
createHighlightPart({ pointer: { click: true, hover: false } }); // chỉ click
createHighlightPart({ pointer: { click: false, hover: true } }); // chỉ hover
createHighlightPart(); // cả hai (mặc định)
```

Shell phải bật các sự kiện tương ứng thông qua `bindPointer`:

```ts
import { useMapHighlight } from '@hungpvq/vue-map-dataset';
// hoặc: import { useMapHighlight } from '@hungpvq/react-map-dataset';

const hl = useMapHighlight(mapId);
const unbind = hl.bindPointer({ click: true, hover: true });
// khi unmount:
unbind();
```

Core: `getHighlightController(mapId).bindPointer(…)`. Hủy bằng `destroyHighlightController(mapId)` từ `@hungpvq/map-dataset/highlight` (không re-export từ các adapter Vue/React).

**Vòng đời:** `getHighlightController` đăng ký `registerMapStoreCleanup(mapId, 'highlight', …)`. Khi `removeMap`, phần dọn dẹp đó sẽ gỡ các listener con trỏ và hủy controller — ứng dụng vẫn nên gọi `unbind()` / `destroyHighlightController` khi unmount component nếu map shell vẫn còn sống.

Khi **IdentifyControl** giữ quyền click, các host gọi `syncIdentifyPointerPick(mapId, true)` để controller đặt `pointerClickEnabled = false` (hover vẫn hoạt động). `pointer.click` của part có thể giữ bật — cổng chặn của controller là đủ.

## Vòng đời phía Host qua map mitt

Các host Vue/React **không** gọi trực tiếp `clearHighlight` / `onDetailClose` / `onIdentifyClose`. Hãy ưu tiên các helper **`emitHighlight*Close`** (chúng tự đính kèm `mapId` và đảm bảo cầu nối hoạt động). Hoặc tự phát sự kiện trên bus mitt của từng bản đồ; một cầu nối mitt sẽ lắng nghe và chạy session API.

**Import:** `@hungpvq/map-dataset/highlight`  
**Mitt thô (tùy chọn):** `useMapMittStore` / `getMapMittStore` từ `@hungpvq/vue-map-core` hoặc `@hungpvq/react-map-core`

| API                                                                                                                   | Vai trò                                                              |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `bindHighlightMittBridge(mapId)`                                                                                      | Đảm bảo các listener + trả về **disposer sạch** (gọi khi unmount)   |
| `releaseHighlightMittBridge(mapId)`                                                                                   | Giảm một tham chiếu consumer; gỡ gắn kết khi là tham chiếu cuối cùng |
| `cleanHighlightMittBridge(mapId)` / `destroyHighlightMittBridge`                                                      | Bắt buộc gỡ gắn kết (khi dọn dẹp bản đồ / controller)                |
| `emitHighlightAttributeTableClose` / `emitHighlightDetailClose` / `emitHighlightIdentifyClose` / `emitHighlightClear` | Phát sự kiện thân thiện với host (đã điền sẵn `mapId`)               |

**Payload đóng** (`MapDatasetClosePayload`): `{ mapId, item?, dataset? }`. Host luôn gửi `mapId`; đính kèm `dataset` (và `item` cho Detail) khi biết để các listener của ứng dụng có thể khoanh vùng dọn dẹp.

**Payload xóa** (`MapDatasetClearPayload`): `{ mapId, target, dataset? }` — `target` là giá trị giống với giá trị trước đây truyền cho `clearHighlight`.

| Sự kiện (`MAP_DATASET_EVENT`) | Payload                                               | Hiệu ứng phiên (Session effect)      |
| ----------------------------- | ----------------------------------------------------- | ------------------------------------ |
| `ATTRIBUTE_TABLE_CLOSE`       | `{ mapId, dataset? }`                                 | `clearHighlight('attribute-table')`  |
| `DETAIL_CLOSE`                | `{ mapId, item?, dataset? }`                          | `onDetailClose`                      |
| `IDENTIFY_CLOSE`              | `{ mapId, dataset? }` (lọc theo phạm vi khi được đặt) | `onIdentifyClose`                    |
| `CLEAR`                       | `{ mapId, target, dataset? }`                         | `clearHighlight(target)`             |

```ts
import { bindHighlightMittBridge, emitHighlightAttributeTableClose, emitHighlightDetailClose, MAP_DATASET_EVENT, type MapDatasetEvent } from '@hungpvq/map-dataset/highlight';
import { useMapMittStore } from '@hungpvq/vue-map-core';
// hoặc: import { useMapMittStore } from '@hungpvq/react-map-core';

const unbind = bindHighlightMittBridge(mapId);
// dọn dẹp onUnmounted / useEffect:
unbind();

// Ưu tiên — các helper tự gắn mapId
emitHighlightAttributeTableClose(mapId, { dataset: layer });
emitHighlightDetailClose(mapId, { item, dataset: view });

// Tương đương với mitt thô
const mitt = useMapMittStore<MapDatasetEvent>(mapId);
mitt.emit(MAP_DATASET_EVENT.ATTRIBUTE_TABLE_CLOSE, { mapId, dataset: layer });
```

## API Phiên Highlight (ý định UX)

Các host ưu tiên **phát mitt** (ở trên). FallbackResolver / core vẫn gọi trực tiếp các **session helpers**. Các lần tô màu phiên sử dụng `durationMs` phân tầng / của part (mặc định 5000) — việc đóng qua mitt / `clearHighlight` vẫn xóa ý định sớm.

**Import:** `@hungpvq/map-dataset/identify`

| API                                                                    | Vai trò                                                        |
| ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| `paintHighlight(mapId, { intent, feature, dataset? })`                 | Tô màu một feature theo ý định UX                              |
| `paintHighlights(mapId, { intent, features, dataset? })`               | Xóa ý định rồi tô màu nhiều feature (chọn nhiều dòng AttributeTable) |
| `clearHighlight(mapId, intent \| { featureId } \| 'identify-session')` | Xóa theo ý định, feature id, hoặc phiên identify               |
| `onDetailClose(mapId, item?)`                                          | Đóng Detail → ẩn `detail` + `hideEntry(featureId)`             |
| `onIdentifyClose(mapId)`                                               | Tắt Identify → UI độc quyền + xóa identify                     |
| `paintIdentifyResultFocus(mapId, child)`                               | Focus dòng bảng kết quả → tô màu identify                      |
| `clearIdentifyResultHighlight(mapId)`                                  | Xóa tô màu phiên identify                                      |
| `syncIdentifyPointerPick(mapId, clickActive)`                          | Identify giữ quyền click → `pointerClickEnabled = !clickActive`|

### Ma trận UX (mặc định của thư viện)

| Chủ sở hữu                    | Khi nào tô màu                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Identify**                  | Chỉ khi lần chọn có **đúng 1** feature **và** Identify sở hữu cú chạm (`hitAction` không phải `detail` / `table`). Nhiều → xóa identify, không tô. |
| **Detail**                    | Tô màu **feature đơn lẻ** đang hiển thị (`hitAction:'detail'` hoặc menu detail). Đóng → mitt `DETAIL_CLOSE`.                                      |
| **Attribute table**           | Tô màu **tất cả các dòng đang chọn** (`sources: ['attribute-table']` → `paintHighlights`). Đóng → mitt `ATTRIBUTE_TABLE_CLOSE`.                   |
| **Identify → Detail / Table** | Identify xóa phần tô màu của chính nó; Detail / Table sở hữu highlight sau đó.                                                                    |

| Kịch bản                        | Hành vi                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| **A** Identify → Detail → đóng  | `hitAction:'detail'` → `paintHighlight(detail)`. Đóng → mitt `DETAIL_CLOSE`.                        |
| **B** Nhiều → bảng kết quả      | Nhiều → xóa identify (không tô). Focus dòng → `paintIdentifyResultFocus` (một feature).             |
| **C** Menu Detail               | Menu → `paintHighlight(detail)`. Đóng → mitt `DETAIL_CLOSE`.                                        |
| **D** Fit bounds                | Chỉ di chuyển camera qua `runFitBoundsMenuAction` — không bao giờ tô màu highlight.                 |
| **E** Attribute table           | Tất cả feature đang chọn được tô sáng; vùng chọn rỗng sẽ xóa tô sáng.                               |
| **F** Pointer so với Identify   | Click Identify đang bật → `syncIdentifyPointerPick(true)` vô hiệu hóa chọn bằng click con trỏ.      |

### Ma trận xóa (Clear matrix)

| Hành động người dùng     | Phát sự kiện host / phiên                                              |
| ------------------------ | ---------------------------------------------------------------------- |
| Đóng Detail              | mitt `DETAIL_CLOSE` → `onDetailClose`                                  |
| Click Identify chỗ khác  | `closeIdentifyExclusiveUi` + tô màu mới                                |
| Tắt Identify             | mitt `IDENTIFY_CLOSE` → `onIdentifyClose`                              |
| Đóng AttributeTable      | mitt `ATTRIBUTE_TABLE_CLOSE` → `clearHighlight('attribute-table')`     |
| Không còn vệt sáng thừa  | Mitt đóng / `clearHighlight` / bộ đếm thời gian đều gọi `hideEntry(id)`|

```ts
import { paintHighlight, paintIdentifyResultFocus } from '@hungpvq/map-dataset/identify';
import { emitHighlightDetailClose } from '@hungpvq/map-dataset/highlight';
import { runFitBoundsMenuAction } from '@hungpvq/map-dataset/menu';

await paintHighlight(mapId, { intent: 'detail', feature, dataset });

emitHighlightDetailClose(mapId, { item, dataset: view });

// UX D — chỉ camera
runFitBoundsMenuAction(map, { detail: feature });
```

## HighlightResolver (Hiệu ứng bản đồ Identify / AttributeTable)

Sau mỗi lần chạy Identify (và chọn dòng AttributeTable), việc tô màu bản đồ đi qua **FallbackResolver** — cùng mẫu registry với Identify UI resolver. Các mặc định **ủy quyền cho session API** ở trên.

**Import:** `@hungpvq/map-dataset/identify`

| API                                                                             | Vai trò                                                                            |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `createDefaultHighlightResolver()`                                              | Bản mặc định mới (kết hợp / ghi đè)                                                |
| `highlightResolver`                                                             | Instance mặc định của gói                                                          |
| `setGlobalHighlightResolver` / `getGlobalHighlightResolver`                     | Mặc định cấp tiến trình trên `map:core:meta.registries['highlight-resolver']`      |
| `setHighlightResolver(mapId, resolver \| null)` / `getHighlightResolver(mapId)` | Ghi đè theo từng bản đồ trên `map:core[mapId].resolver['highlight-resolver']`      |
| `runHighlightFromRecords({ mapId, records, hitAction?, … })`                    | Helper luồng Identify (`records` → features trong bước prepare)                    |
| `HighlightContext`                                                              | `{ mapId, records?, features?, count?, dataset?, sources?, hitAction?, signal? }`  |

**Chính sách mặc định:**

| Ngữ cảnh                                 | Mặc định                                                         |
| ---------------------------------------- | ---------------------------------------------------------------- |
| `sources: ['attribute-table']`           | `paintHighlights` cho **tất cả** feature (hoặc xóa nếu rỗng)     |
| `hitAction:'detail'` + đúng 1 feature    | `paintHighlight({ intent: 'detail' })` — Detail sở hữu tô màu    |
| `hitAction:'table'`                      | `clearHighlight('identify')` — Table sở hữu tô màu sau khi mở    |
| Identify sở hữu + đúng 1 feature         | `paintHighlight({ intent: 'identify' })`                         |
| Identify sở hữu + 0 / nhiều feature      | `clearHighlight('identify')` — không tô màu nhiều feature        |

```ts
import { createDefaultHighlightResolver, setGlobalHighlightResolver, setHighlightResolver, getHighlightResolver, highlightResolver, paintHighlight } from '@hungpvq/map-dataset/identify';

// Ghi đè toàn cục (demo / toàn ứng dụng) — ưu tiên tô màu phiên
const custom = createDefaultHighlightResolver();
custom.clear().add({
  when: (ctx) => (ctx.count ?? 0) >= 1 && !!ctx.features?.[0],
  execute: async (ctx) => {
    await paintHighlight(ctx.mapId, {
      intent: 'identify',
      feature: ctx.features![0]!,
      dataset: ctx.dataset,
    });
  },
});
setGlobalHighlightResolver(custom);

// Theo từng bản đồ (null xóa ghi đè → quay về mặc định toàn cục / gói)
setHighlightResolver(mapId, createDefaultHighlightResolver());

await getHighlightResolver(mapId).execute({
  mapId,
  records: nonEmptyIdentifyResults,
  hitAction: 'detail',
  signal,
});

// Khôi phục mặc định của gói
setGlobalHighlightResolver(highlightResolver);
```

Luồng IdentifyControl: sau khi phân giải UI, `runIdentifyMulti` / `runIdentifyShowFirst` truyền `hitAction` vào `getHighlightResolver(mapId).execute`. AttributeTable gọi `getHighlightResolver(mapId).execute({ mapId, count, features, sources: ['attribute-table'], … })`.

Demo: `/#/dataset-highlight` áp dụng ghi đè toàn cục (tô màu kết quả trúng đầu tiên ngay cả khi có nhiều kết quả) và dùng Identify cho click + hover `bindPointer`.

## Controller

```ts
import {
  getHighlightController,
  destroyHighlightController,
} from '@hungpvq/map-dataset/highlight';

const hl = getHighlightController(mapId);
hl.setDefaultStyle({ color: '#004E98', durationMs: 5000 });
hl.setPickDatasets(() => /* các dataset có layer */);

await hl.show(feature, { source: 'identify', dataset });
hl.hideIfSource('attribute-table');
hl.hide();

const unbind = hl.bindPointer({ click: true, hover: true });
// …
unbind();
destroyHighlightController(mapId);
```

| Phương thức                                               | Vai trò                                                                                                  |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `show` / `showMany`                                       | Phân giải dữ liệu → tô màu (+ trình diễn)                                                                |
| `hide` / `hideEntry` / `hideIfSource`                     | Xóa tô màu (`hideEntry` xóa **tất cả** mục có id đó; bộ đếm thời gian gọi `hideEntry`)                   |
| `pickAt`                                                  | Truy vấn các layer tại một điểm/khung                                                                    |
| `bindPointer`                                             | Click / mousemove bản đồ → `pickAt`                                                                      |
| `setPointerClickEnabled` / `pointerClickEnabled`          | Chặn chọn bằng click khi Identify đang giữ quyền click bản đồ                                            |
| `setDefaultStyle` / `Data` / `Selection` / `Presentation` | Các giá trị mặc định toàn cục                                                                            |
| `subscribe`                                               | Phản ứng với các thay đổi của `entries`                                                                  |

### Vue / React

```ts
import { useMapHighlight } from '@hungpvq/vue-map-dataset';
// hoặc: import { useMapHighlight } from '@hungpvq/react-map-dataset';
import { destroyHighlightController } from '@hungpvq/map-dataset/highlight';

const hl = useMapHighlight(mapId);
```

## Mẫu Vector-tile

```ts
createHighlightPart({
  mode: 'pulse',
  color: '#E63946',
  data: {
    type: 'vector-tile',
    strategy: 'feature-state',
    source: 'my-vt-source',
    sourceLayer: 'buildings',
  },
  stateKey: 'highlight',
});
```

Ưu tiên đặt `promoteId` trên định nghĩa MapLibre source khi sử dụng feature-state.

## Trình diễn (Presentation)

```ts
createHighlightPart({
  presentation: {
    /**
     * Chỉ áp dụng khi chọn bằng click. Hover luôn tô màu mà không mở popup/detail.
     * - 'popup' (mặc định): MapLibre popup
     * - 'detail': mở LayerDetail (dataset cần có menu item showDetail)
     * - 'none': chỉ tô màu
     */
    clickAction: 'popup',
    popup: true, // tùy chọn; clickAction 'popup' bật MapLibre popup khi bỏ qua
    onShow: (entry) => {
      /* mở UI tùy chỉnh; trả về hàm dọn dẹp */
    },
    onHide: (entry) => {
      /* đóng UI tùy chỉnh */
    },
  },
});

// Click → LayerDetail thay vì popup
createHighlightPart({
  presentation: { clickAction: 'detail' },
});
```

Hover không bao giờ hiển thị MapLibre popup. Lệnh `show(..., { source: 'attribute-table' })` chủ động không bị ảnh hưởng bởi `clickAction` (không phải nguồn con trỏ).

## Danh sách kiểm tra di chuyển (Migration checklist)

1. Thay thế `createDatasetPart*Highlight*` → `createHighlightPart` từ `/highlight`.
2. Loại bỏ việc sử dụng `IHighlightView` / `HighlightHandle` / `useHighlightAnimation`.
3. Thay thế `<LayerHighlight …>` / `HighlightPointer` của adapter bằng `useMapHighlight().bindPointer` (hoặc Identify + `HighlightResolver` để tô màu khi click).
4. Đổi tên các API highlight của Identify cũ: `*IdentifyHighlight*` → `*Highlight*` (`createDefaultHighlightResolver`, `setGlobalHighlightResolver`, `getHighlightResolver`, `HighlightContext`, …). Thay đổi **Major** SemVer.
5. Attribute-table / identify / menu gọi **session helpers** (`paintHighlight` / `clearHighlight` / `onDetailClose` / …) hoặc `getHighlightResolver(mapId).execute` — ưu tiên chúng hơn `show` / `hideIfSource` thô. Các host đóng qua `emitHighlight*Close` (hoặc sự kiện mitt), không gọi trực tiếp session API.
6. Không import các API highlight từ root `@hungpvq/map-dataset`.
