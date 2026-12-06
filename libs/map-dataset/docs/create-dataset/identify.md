# Identify

Click / khoanh vùng (box-select) để truy vấn feature trên bản đồ. Gắn menu cho kết quả bằng `createMenuBuilder` (xem [Menus](./with-helper-menu.md)).

Gắn [`IdentifyControl`](../module/IdentifyControl.md) (hoặc [`IdentifyShowFirstControl`](../module/IdentifyShowFirstControl.md)) lên bản đồ. Các hộp thoại từ menu identify cần có [`ComponentManagementControl`](../module/ComponentManagementControl.md).

**IdentifyControl** tô highlight sau mỗi truy vấn thông qua `getHighlightResolver(mapId).execute` với `hitAction` được xác định từ UI — mặc định dùng [API highlight theo session](./highlight.md#highlight-session-api-ux-intents) (`paintHighlight` / `clearHighlight`; tự tắt theo `durationMs`). Khi đóng sẽ phát sự kiện mitt `IDENTIFY_CLOSE` qua `emitHighlightIdentifyClose` (payload `{ mapId, dataset? }` khi giới hạn theo một node identify) — host không tự gọi `onIdentifyClose` trực tiếp. **ShowFirst** và phiên Identify hủy các lần click bị ghi đè theo cùng cơ chế (`AbortController` + `requestId`).

Khi `hitAction` là `table`, Identify mở AttributeTable và chọn các dòng theo `_id` ổn định / business id — xem [Attribute table](./attribute-table.md#identify--row-select-keys).

**Thứ tự phân giải geometry** (fit-bounds / Detail / highlight):

Pipeline `FallbackResolver` dùng chung cho cả **single** và **merge** (`resolveIdentifyFeatures` → `Feature[]`):

0. Loại trùng kết quả hit từ MapLibre theo primary id: `field_id` → `_id` → `feature.id` → `id`
1. `getFeature?` của Identify → luôn trả về `Feature[]` (hoặc `null` để fallback xuống bước sau)
   - 1 hit: `{ feature, source, id }`
   - ≥2 hits / merge: `{ features, source, ids }`
2. Nếu không, tìm Feature trong **GeoJSON source** theo `field_id` / `_id`
3. Cuối cùng mới dùng geometry từ `queryRenderedFeatures` của MapLibre (có thể bị lệch theo mức zoom)

`id` của dòng dùng cùng thứ tự primary-id để Identify ↔ AttributeTable luôn khớp nhau khi source dùng `promoteId: '_id'`.

**Sự kiện:** không có trên node identify. Hàm `setClick` của menu nhận `{ layer, mapId, value, event, meta, context }` (`value` là feature).

Mỗi kết quả hit là một đối tượng phẳng `{ id, name, data }` thuộc node identify (`IdentifyMultiResult`).

## Cấu hình

```ts
{
  field_id?: string;   // mặc định 'id'
  field_name?: string; // mặc định 'name'
  fields?: { text: string; value: string }[];
  onSingle?: 'detail' | 'table' | 'result' | 'auto';  // khi trúng 1 feature
  onMultiple?: 'detail' | 'table' | 'result' | 'auto'; // khi trúng nhiều feature (`detail` = feature đầu tiên)
}
```

## Factories

```ts
import { createIdentifyMapboxComponent, createIdentifyMapboxMergedComponent, createDatasetPartIdentifyComponentBuilder } from '@hungpvq/map-dataset/identify';
import { createMenuItemShowDetailForItem, createMenuItemToBoundActionForItem } from '@hungpvq/map-dataset/menu';

const identify = createIdentifyMapboxComponent('identify', {
  field_id: 'id',
  field_name: 'name',
});

identify.addMenus([
  createMenuItemToBoundActionForItem(),
  createMenuItemShowDetailForItem([
    { text: 'Id', value: 'id' },
    { text: 'Name', value: 'name' },
  ]),
]);

// Nhiều node identify dùng chung một lần truy vấn
const identifyMerged = createIdentifyMapboxMergedComponent('merge identify', { field_id: 'id', field_name: 'name' }, 'name-group-merge');
```

## Builder

```ts
const identify = createDatasetPartIdentifyComponentBuilder('My identify')
  .configFieldId('id')
  .configFieldName('name')
  .setConfigFields([
    { text: 'Id', value: 'id' },
    { text: 'Name', value: 'name' },
  ])
  .setGroup({ id: 'g1', name: 'Group' })
  .addMenus([createMenuItemToBoundActionForItem()])
  .build();

createDatasetPartIdentifyComponentBuilder('merged').isUseMerge('mapbox-group').build();
```

| Phương thức                         | Vai trò                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| `configFieldId` / `configFieldName` | Tên thuộc tính id / tên trên feature                                           |
| `setConfigFields`                   | Các cột hiển thị khi xem chi tiết (show-detail)                                |
| `setGroup`                          | Nhóm hiển thị trong panel identify                                             |
| `isUseMerge(id?)`                   | Gộp truy vấn (`id` mặc định `'mapbox-group'`)                                  |
| `onSingle(action)`                  | Giao diện khi trúng đúng 1 feature (`detail` \| `table` \| `result` \| `auto`) |
| `onMultiple(action)`                | Giao diện khi trúng nhiều feature (`detail` = feature đầu/trên cùng)           |
| `setGetFeature(fn)`                 | Bổ sung geometry chi tiết (`Feature[]`); xem bên dưới                         |
| `addMenu` / `addMenus`              | Thêm hành động cho từng kết quả                                                |

```ts
createDatasetPartIdentifyComponentBuilder('API identify')
  .setConfigFields([{ text: 'Id', value: 'id' }])
  .onSingle('detail')
  .onMultiple('result')
  .build();
```

```ts
createDatasetPartIdentifyComponentBuilder('API identify')
  .setConfigFields([{ text: 'Id', value: 'id' }])
  .onSingle('result')
  .onMultiple('result')
  .build();
```

## Cách hiển thị kết quả (`onSingle` / `onMultiple`)

`IdentifyControl` truyền `singleLayer: true` khi bộ lọc layer (InputSelect / layer-item) chỉ chọn một node identify. Giao diện hiển thị dùng `resolveIdentifyHitAction`:

| Chế độ                                       | Giao diện hiển thị                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `onSingle` / `onMultiple` = `auto` (mặc định) | Mặc định cũ: show-detail (1 feature, 1 layer) hoặc attribute table; còn lại mở panel kết quả |
| Chỉ định rõ `detail` / `table` / `result`    | Ép mở đúng giao diện đó khi có menu (`detail` với nhiều kết quả sẽ mở feature đầu) |
| Tất cả layer (không lọc 1 layer)             | Thường mở panel kết quả trừ khi chính sách của node ép mở detail/table              |

Khi có nhiều node identify cùng trúng kết quả: dùng cấu hình của bản ghi **đầu tiên** không rỗng.

Cấu hình theo từng identify (qua builder):

```ts
createDatasetPartIdentifyComponentBuilder('My layer').onSingle('table').onMultiple('result').build();
```

### Ghi đè Resolver (UI)

```ts
import { createDefaultIdentifyResolver, setGlobalIdentifyResolver, setIdentifyResolver } from '@hungpvq/map-dataset/identify';

setGlobalIdentifyResolver(createDefaultIdentifyResolver());
setIdentifyResolver(mapId, createDefaultIdentifyResolver());
```

### HighlightResolver (hiệu ứng trên bản đồ)

Sau khi phân giải UI, Identify chạy:

```ts
await getHighlightResolver(mapId).execute({ mapId, records, signal });
```

Mặc định: 1 feature → tô highlight (`source: 'identify'`); nhiều hoặc rỗng → xóa highlight. `AttributeTable` cũng dùng `getHighlightResolver(mapId).execute` với `source: 'attribute-table'`.

```ts
import { createDefaultHighlightResolver, setGlobalHighlightResolver, setHighlightResolver, getHighlightResolver, highlightResolver } from '@hungpvq/map-dataset/identify';

setGlobalHighlightResolver(createDefaultHighlightResolver());
setHighlightResolver(mapId, createDefaultHighlightResolver()); // truyền null để xóa
// khôi phục: setGlobalHighlightResolver(highlightResolver);
```

Khóa registry: toàn cục `map:core:meta.registries['highlight-resolver']`; theo map `map:core[mapId].resolver['highlight-resolver']`. Xem [Highlight](./highlight.md#highlightresolver-identify--attributetable-map-fx).

## `getFeature` (bổ sung geometry)

Sau bước hit-test của MapLibre (và loại trùng id), Identify phân giải mỗi kết quả thành GeoJSON `Feature` qua `FallbackResolver`:

1. Hàm `getFeature` tùy chọn trên node Identify
2. **GeoJSON source** anh em (khớp theo `field_id` / `_id`)
3. Geometry đang render từ MapLibre

**Luôn trả về `Feature[]`** (hoặc `null` / `undefined` để bỏ qua xuống bước source). Dạng tham số `query`:

| Số lượng hit      | Dạng `query`                | Giá trị trả về                                |
| ----------------- | --------------------------- | --------------------------------------------- |
| 1                 | `{ feature, source, id }`   | `Feature[]` (thường có độ dài 1)              |
| ≥2 / nhóm merge   | `{ features, source, ids }` | `Feature[]` tương ứng theo thứ tự `features` / `ids` |

```ts
import { createIdentifyMapboxComponent, createDatasetPartIdentifyComponentBuilder } from '@hungpvq/map-dataset/identify';

createIdentifyMapboxComponent(
  'Identify',
  { field_id: '_id', field_name: 'name' },
  {
    async getFeature(query) {
      if ('features' in query && query.features) {
        return Promise.all(
          query.ids.map(async (id) => {
            const detail = await fetch(`/api/detail/${id}`).then((r) => r.json());
            return detail; // GeoJSON Feature
          }),
        );
      }
      const detail = await fetch(`/api/detail/${query.id}`).then((r) => r.json());
      return [detail];
    },
  },
);

// Dùng Builder
createDatasetPartIdentifyComponentBuilder('API identify')
  .configFieldId('_id')
  .setGetFeature(async (query) => {
    if ('features' in query && query.features) {
      return query.features.map((f, i) => ({
        type: 'Feature' as const,
        id: query.ids[i],
        properties: { ...(f as { properties?: object }).properties, status: 'enriched' },
        geometry: (f as { geometry: GeoJSON.Geometry }).geometry,
      }));
    }
    return null; // fallback xuống source / rendered
  })
  .build();
```

Trong khi quá trình phân giải đang chạy, [`IdentifyControl`](../module/IdentifyControl.md) hiển thị **trạng thái loading trên nút Identify**.

Identify đơn và gộp dùng chung một pipeline (`buildIdentifyFeatureRows` / `resolveIdentifyFeatures`); chế độ gộp chỉ khác ở chỗ thực hiện 1 lần truy vấn MapLibre qua nhiều layer, sau đó gọi `getFeature({ features, source, ids })` cho từng node Identify.

## API truy vấn gộp (`getMergedFeatures`)

Với `.isUseMerge(groupId)`, nhiều node identify dùng chung một lần truy vấn. Có thể ghi đè `getMergedFeatures` trên các node đó để gom thành một lần gọi API duy nhất:

```ts
const groupId = 'my-api-merge';
const a = createDatasetPartIdentifyComponentBuilder('A').isUseMerge(groupId).build();
const b = createDatasetPartIdentifyComponentBuilder('B').isUseMerge(groupId).build();

const original = a.getMergedFeatures.bind(a);
const withApi = async (identifies: Parameters<typeof original>[0], payload: Parameters<typeof original>[1]) => {
  await new Promise((r) => setTimeout(r, 1000));
  const rows = await original(identifies, payload);
  return rows.map((row: { feature: { data?: Record<string, unknown> } }) => ({
    ...row,
    feature: {
      ...row.feature,
      data: { ...row.feature.data, status: 'from-api-merge' },
    },
  }));
};
a.getMergedFeatures = withApi;
b.getMergedFeatures = withApi;
```

## Ví dụ cây Dataset

```ts
const dataset = createRootDataset('Cities');
dataset.add(source);
dataset.add(list);
dataset.add(layer);
dataset.add(identify);
dataset.add(createHighlightPart());
```

```ts
import { createHighlightPart } from '@hungpvq/map-dataset/highlight';
```
