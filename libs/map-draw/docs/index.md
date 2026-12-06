# Map Draw

> Vẽ & chỉnh sửa tương tác trên bản đồ: `@hungpvq/map-draw` (core) + `@hungpvq/vue-map-draw` (Vue) / `@hungpvq/react-map-draw` (React).

Demo: Vue `/#/draw` · React `/#/draw` (mã nguồn tại `apps/vue/demo-map/src/views/Draw/example.vue` và `apps/react/demo-map/src/views/draw.tsx`).

## Cài đặt

### Vue

```bash
npm install @hungpvq/vue-map-draw @hungpvq/map-draw
```

Import styles một lần (ví dụ: trong `main.ts` hoặc component bản đồ của bạn):

```ts
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-draw/style.css';
```

### React

```bash
npm install @hungpvq/react-map-draw @hungpvq/map-draw
```

Import styles một lần (ví dụ: trong `main.tsx` hoặc component bản đồ của bạn):

```ts
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-draw/style.css';
```

### Chỉ dùng Core (tùy chọn dùng trực tiếp)

```bash
npm install @hungpvq/map-draw
```

> [!NOTE]
> Các adapter (`@hungpvq/vue-map-draw` và `@hungpvq/react-map-draw`) chỉ export các UI component, hook và locale. Luôn import các protocol type và helper (`DrawingType`, `MapDrawOption`, `getFirstFeatureByMap`, `sameFeature`, `getFeatureId`) từ `@hungpvq/map-draw`.

---

## Cách hoạt động (3 bước)

1. **Mount `<DrawControl />` bên trong `<Map>`** — `DrawControl` render thanh công cụ vẽ khi một phiên vẽ đang hoạt động.
2. **Bắt đầu phiên với `useMapDraw(mapId).start(config)`** — Truyền vào [`MapDrawOption`](./protocol.md#mapdrawoption-app-session) để định nghĩa các loại hình học được phép (`drawSupports`) và cách lưu trữ các feature (`addFeature`, `updateFeature`, `deleteFeature`, `selectFeature`, `redraw`).
3. **Vẽ, chỉnh sửa và lưu** — Người dùng vẽ hoặc chọn feature trên bản đồ. Nhấn **Save** sẽ lưu các thay đổi thông qua các CRUD hook của bạn và gọi `redraw(mapId)` để làm mới map layer.

---

## Bắt đầu nhanh (Ví dụ hoàn chỉnh End-to-End) {#quick-start-end-to-end-working-example}

Các ví dụ dưới đây thiết lập một GeoJSON source/layer với `promoteId: 'id'` để người dùng có thể vẽ point/line/polygon, lưu chúng vào layer, và click vào các feature hiện có để chỉnh sửa hoặc xóa.

### Vue

```vue
<template>
  <Map
    map-id="demo"
    @mapLoaded="onMapLoaded"
  >
    <DrawControl position="top-right" />
  </Map>
</template>

<script setup lang="ts">
import type { MapSimple } from '@hungpvq/map-core';
import { getMap } from '@hungpvq/map-core';
import {
  DrawingType,
  getFirstFeatureByMap,
  type MapDrawOption,
  sameFeature,
} from '@hungpvq/map-draw';
import { Map } from '@hungpvq/vue-map-core';
import { DrawControl, useMapDraw } from '@hungpvq/vue-map-draw';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-draw/style.css';
import type { Feature, FeatureCollection } from 'geojson';
import type { GeoJSONSource } from 'maplibre-gl';

const MAP_ID = 'demo';
const SOURCE_ID = 'demo-draw-result';
const LAYERS = ['demo-draw-fill', 'demo-draw-line', 'demo-draw-point'];

const { start } = useMapDraw(MAP_ID);
const collection: FeatureCollection = { type: 'FeatureCollection', features: [] };

function ensureLayers(map: MapSimple) {
  if (map.getSource(SOURCE_ID)) return;
  // Cần có promoteId: 'id' để queryRenderedFeatures trả về feature.id
  map.addSource(SOURCE_ID, { type: 'geojson', data: collection, promoteId: 'id' });
  map.addLayer({
    id: LAYERS[0],
    type: 'fill',
    source: SOURCE_ID,
    filter: ['==', '$type', 'Polygon'],
    paint: { 'fill-color': '#3bb2d0', 'fill-opacity': 0.35 },
  });
  map.addLayer({
    id: LAYERS[1],
    type: 'line',
    source: SOURCE_ID,
    filter: ['any', ['==', '$type', 'LineString'], ['==', '$type', 'Polygon']],
    paint: { 'line-color': '#3bb2d0', 'line-width': 2 },
  });
  map.addLayer({
    id: LAYERS[2],
    type: 'circle',
    source: SOURCE_ID,
    filter: ['==', '$type', 'Point'],
    paint: { 'circle-radius': 6, 'circle-color': '#3bb2d0' },
  });
}

function upsertFeature(feature: Feature) {
  const idx = collection.features.findIndex((f) => sameFeature(f, feature));
  if (idx >= 0) collection.features[idx] = feature;
  else collection.features.push(feature);
}

function onMapLoaded(map: MapSimple) {
  ensureLayers(map);
  const config: MapDrawOption = {
    drawSupports: [DrawingType.POINT, DrawingType.LINE_STRING, DrawingType.POLYGON],
    cleanAfterDone: true,
    addFeature: async (feature) => {
      upsertFeature(feature);
    },
    updateFeature: async (feature) => {
      upsertFeature(feature);
    },
    deleteFeature: async (feature) => {
      collection.features = collection.features.filter((f) => !sameFeature(f, feature));
    },
    selectFeature: async ({ point }, { mapId }) => {
      let hit: Feature | undefined;
      getMap(mapId, (m) => {
        hit = getFirstFeatureByMap(m, point, LAYERS);
      });
      if (!hit) return undefined;
      return collection.features.find((f) => sameFeature(f, hit!)) ?? hit;
    },
    redraw: (mapId) => {
      getMap(mapId, (m) => {
        ensureLayers(m);
        (m.getSource(SOURCE_ID) as GeoJSONSource).setData({
          type: 'FeatureCollection',
          features: [...collection.features],
        });
      });
    },
    callback(result) {
      console.info('saved:', result);
    },
  };
  start(config);
}
</script>
```

### React

```tsx
import type { MapSimple } from '@hungpvq/map-core';
import { getMap } from '@hungpvq/map-core';
import {
  DrawingType,
  getFirstFeatureByMap,
  type MapDrawOption,
  sameFeature,
} from '@hungpvq/map-draw';
import { Map } from '@hungpvq/react-map-core';
import { DrawControl, useMapDraw } from '@hungpvq/react-map-draw';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-draw/style.css';
import type { Feature, FeatureCollection } from 'geojson';
import type { GeoJSONSource } from 'maplibre-gl';

const MAP_ID = 'demo';
const SOURCE_ID = 'demo-draw-result';
const LAYERS = ['demo-draw-fill', 'demo-draw-line', 'demo-draw-point'];

const collection: FeatureCollection = { type: 'FeatureCollection', features: [] };

function ensureLayers(map: MapSimple) {
  if (map.getSource(SOURCE_ID)) return;
  // Cần có promoteId: 'id' để queryRenderedFeatures trả về feature.id
  map.addSource(SOURCE_ID, { type: 'geojson', data: collection, promoteId: 'id' });
  map.addLayer({
    id: LAYERS[0],
    type: 'fill',
    source: SOURCE_ID,
    filter: ['==', '$type', 'Polygon'],
    paint: { 'fill-color': '#3bb2d0', 'fill-opacity': 0.35 },
  });
  map.addLayer({
    id: LAYERS[1],
    type: 'line',
    source: SOURCE_ID,
    filter: ['any', ['==', '$type', 'LineString'], ['==', '$type', 'Polygon']],
    paint: { 'line-color': '#3bb2d0', 'line-width': 2 },
  });
  map.addLayer({
    id: LAYERS[2],
    type: 'circle',
    source: SOURCE_ID,
    filter: ['==', '$type', 'Point'],
    paint: { 'circle-radius': 6, 'circle-color': '#3bb2d0' },
  });
}

function upsertFeature(feature: Feature) {
  const idx = collection.features.findIndex((f) => sameFeature(f, feature));
  if (idx >= 0) collection.features[idx] = feature;
  else collection.features.push(feature);
}

export function DrawExample() {
  const { start } = useMapDraw(MAP_ID);

  function onMapLoaded(map: MapSimple) {
    ensureLayers(map);
    const config: MapDrawOption = {
      drawSupports: [DrawingType.POINT, DrawingType.LINE_STRING, DrawingType.POLYGON],
      cleanAfterDone: true,
      addFeature: async (feature) => {
        upsertFeature(feature);
      },
      updateFeature: async (feature) => {
        upsertFeature(feature);
      },
      deleteFeature: async (feature) => {
        collection.features = collection.features.filter((f) => !sameFeature(f, feature));
      },
      selectFeature: async ({ point }, { mapId }) => {
        let hit: Feature | undefined;
        getMap(mapId, (m) => {
          hit = getFirstFeatureByMap(m, point, LAYERS);
        });
        if (!hit) return undefined;
        return collection.features.find((f) => sameFeature(f, hit!)) ?? hit;
      },
      redraw: (mapId) => {
        getMap(mapId, (m) => {
          ensureLayers(m);
          (m.getSource(SOURCE_ID) as GeoJSONSource).setData({
            type: 'FeatureCollection',
            features: [...collection.features],
          });
        });
      },
      callback(result) {
        console.info('saved:', result);
      },
    };
    start(config);
  }

  return (
    <Map
      mapId={MAP_ID}
      onMapLoaded={onMapLoaded}
    >
      <DrawControl position="top-right" />
    </Map>
  );
}
```

---

## Bắt đầu vẽ theo yêu cầu (Nút bấm / Chỉnh sửa Dataset)

Bạn không bắt buộc phải gọi `start(config)` bên trong `onMapLoaded`. Bạn có thể bắt đầu phiên vẽ bất cứ lúc nào (ví dụ khi click nút **Edit** trong giao diện):

```tsx
function onClickEdit() {
  start(config);
}
```

Miễn là `<DrawControl />` đã được mount bên trong `<Map mapId={MAP_ID}>`, việc gọi `start(config)` sẽ mở ngay thanh công cụ Draw.

---

## Chế độ Draft (Lưu tạm các thay đổi trước khi Commit)

Nếu bạn muốn người dùng tích lũy nhiều chỉnh sửa cục bộ trước khi commit lên server hoặc dataset, hãy truyền `MapDrawDraftOption` với `draft: { show: true }`:

```ts
import type { IDraftRecord, MapDrawDraftOption } from '@hungpvq/map-draw';

let drafts: IDraftRecord[] = [];

const draftConfig: MapDrawDraftOption = {
  ...baseConfig,
  draft: { show: true },
  getDraftItems: () => drafts,
  commit: async () => {
    // Lưu toàn bộ các bản nháp đã stage lên backend, sau đó xóa sạch
    await api.saveDrafts(drafts);
    drafts = [];
  },
  discard: async (item) => {
    // Hủy một bản nháp, hoặc tất cả nếu item là undefined
    drafts = item ? drafts.filter((d) => d.id !== item.id) : [];
  },
};

start(draftConfig);
```

Khi `draft.show` là `true`, `DrawControl` hiển thị thêm ba nút trên thanh công cụ:
- **Commit drafts** — gọi `commit()` và `redraw(mapId)`
- **Discard drafts** — gọi `discard()`
- **Draft list** (`mapDrawDraftList`) — mở popup dạng bảng có thể kéo thả, liệt kê các bản nháp đang chờ cùng với thao tác bay tới vị trí (fly-to) và hủy từng mục

---

## Inspect {#inspect}

`InspectControl` được tích hợp sẵn trong cùng các gói draw (`mapInspectControl`). Mount nó cùng với `DrawControl` để kiểm tra các map layer với lớp phủ tô màu và popup khi hover/click.

|          | Vue `@hungpvq/vue-map-draw`                        | React `@hungpvq/react-map-draw` |
| -------- | -------------------------------------------------- | ------------------------------- |
| Export   | `InspectControl`                                   | `InspectControl`                |
| Hành vi  | Dùng chung `InspectController` (style + popup/hover) | Tương tự                      |
| Helpers  | Các inspect helper của `@hungpvq/map-draw`         | Tương tự                        |

```vue
<template>
  <Map map-id="demo">
    <DrawControl position="top-right" />
    <InspectControl position="top-right" />
  </Map>
</template>
```

```tsx
<Map mapId="demo">
  <DrawControl position="top-right" />
  <InspectControl position="top-right" />
</Map>
```

---

## Lỗi thường gặp

- **Không có gì hiển thị trên bản đồ sau khi nhấn Save**: Hãy đảm bảo `redraw(mapId)` cập nhật GeoJSON source của bạn (`source.setData(...)`) và `addFeature` / `updateFeature` thực sự đã lưu feature đó.
- **Click vào feature hiện có ở chế độ Select/Delete không có tác dụng**:
  1. Đảm bảo GeoJSON source của bạn đã thiết lập `promoteId: 'id'`.
  2. Đảm bảo `selectFeature` truy vấn các layer đã render (ví dụ `getFirstFeatureByMap(map, point, LAYERS)`) và trả về feature khớp bằng `sameFeature`.
- **Giao diện bị vỡ hoặc thiếu style**: Hãy import cả `@hungpvq/<vue|react>-map-core/style.css` và `@hungpvq/<vue|react>-map-draw/style.css`.
- **`useMapDraw(mapId)` không hoạt động**: Kiểm tra lại `mapId` truyền vào `useMapDraw(mapId)` có khớp với prop `map-id` / `mapId` trên `<Map>` và `<DrawControl />` đã được mount bên trong `<Map>` hay chưa.

## Tiếp theo

- Tham khảo component: [DrawControl](./module/DrawControl.md)
- Tham khảo đầy đủ `MapDrawOption` & core API: [Draw protocol](./protocol.md)
