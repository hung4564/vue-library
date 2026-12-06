# DrawControl

Thanh công cụ mount `@mapbox/mapbox-gl-draw` (`MapDraw`) lên bản đồ và điều phối việc vẽ, chỉnh sửa, lưu cũng như lưu tạm bản nháp (tùy chọn) thông qua `MapDrawOption` / `useMapDraw(mapId).start()`.

## Trường hợp sử dụng

- Phác thảo điểm, đường hoặc vùng để chú thích hoặc nhập liệu.
- Chọn, chỉnh sửa đỉnh hoặc xóa các feature hiện có trên GeoJSON layer.
- Lưu tạm các chỉnh sửa trong danh sách bản nháp cục bộ (`mapDrawDraftList`) trước khi commit.

## Props

Các prop bố cục dùng chung cho map control (`mapId`, `position`, `order`, `controlVisible`, `controlLayout`, `controlId`) khớp với các map control khác.

| Prop                 | Mô tả                                                              | Kiểu                                               | Bắt buộc | Mặc định    |
| -------------------- | ------------------------------------------------------------------ | -------------------------------------------------- | -------- | ----------- |
| `drawOptions`        | Cấu hình phiên vẽ ban đầu / được ràng buộc (tùy chọn)              | `MapDrawOption`                                    | false    | `undefined` |
| `drawControlOptions` | Các tùy chọn chuyển tiếp tới `MapDraw` (không gồm các nút mặc định) | `Omit<MapDrawOptions, 'displayControlsDefault'>`   | false    | `undefined` |

> [!TIP]
> Ưu tiên bắt đầu phiên bằng `useMapDraw(mapId).start(config)` để `drawSupports`, các CRUD handler và trạng thái draft luôn đồng bộ trên toàn ứng dụng. Xem [protocol](../protocol.md).

## Các nút trên thanh công cụ

| Nút                | Hiển thị khi                 | Hành động                                                                |
| ------------------ | ---------------------------- | ------------------------------------------------------------------------ |
| **Draw** (`+`)     | Phiên mở, chưa vẽ            | Bắt đầu vẽ (mở menu chọn loại nếu `drawSupports.length > 1`)             |
| **Select**         | Phiên mở, chưa vẽ            | Cho phép click các feature hiện có qua `selectFeature` để chỉnh sửa      |
| **Delete**         | Phiên mở, chưa vẽ            | Cho phép click các feature hiện có qua `selectFeature` để xóa            |
| **Close** (`×`)    | Phiên mở, chưa vẽ            | Đóng thanh công cụ vẽ và gỡ `MapDraw` khỏi bản đồ                        |
| **Save**           | Đang vẽ / đang chỉnh sửa     | Lưu hình học hiện tại qua `addFeature` / `updateFeature` + `redraw`      |
| **Cancel** (`×`)   | Đang vẽ / đang chỉnh sửa     | Hủy hình học đang thao tác, gọi `cancel(feature)` và đặt lại chế độ      |
| **Commit drafts**  | `draft.show` là `true`       | Gọi `commit()` và `redraw(mapId)`                                        |
| **Discard drafts** | `draft.show` là `true`       | Gọi `discard()`                                                          |
| **Draft list**     | `draft.show` là `true`       | Mở popup có thể kéo thả `mapDrawDraftList`                               |

## Ghi chú sử dụng

- Mount `<DrawControl />` bên trong `<Map>` từ `@hungpvq/vue-map-core` hoặc `@hungpvq/react-map-core`.
- Import `@hungpvq/<vue|react>-map-core/style.css` và `@hungpvq/<vue|react>-map-draw/style.css`.
- Danh sách bản nháp đăng ký với control id `mapDrawDraftList` khi chế độ draft được bật.

## Ví dụ

### Vue (Bắt đầu khi nhấn nút)

```vue
<script setup lang="ts">
import { DrawingType, type MapDrawOption } from '@hungpvq/map-draw';
import { Map } from '@hungpvq/vue-map-core';
import { DrawControl, useMapDraw } from '@hungpvq/vue-map-draw';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-draw/style.css';

const { start } = useMapDraw('demo');

function openDraw() {
  start({
    drawSupports: [DrawingType.POINT, DrawingType.LINE_STRING],
    cleanAfterDone: true,
    addFeature: async (feature) => {
      console.log('added', feature);
    },
    updateFeature: async (feature) => {
      console.log('updated', feature);
    },
    deleteFeature: async (feature) => {
      console.log('deleted', feature);
    },
    selectFeature: async () => undefined,
    redraw: () => undefined,
  } satisfies MapDrawOption);
}
</script>

<template>
  <button
    type="button"
    @click="openDraw"
  >
    Edit on map
  </button>
  <Map map-id="demo">
    <DrawControl position="top-right" />
  </Map>
</template>
```

### React (Bắt đầu khi nhấn nút)

```tsx
import { DrawingType, type MapDrawOption } from '@hungpvq/map-draw';
import { Map } from '@hungpvq/react-map-core';
import { DrawControl, useMapDraw } from '@hungpvq/react-map-draw';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-draw/style.css';

export function Example() {
  const { start } = useMapDraw('demo');

  function openDraw() {
    const config: MapDrawOption = {
      drawSupports: [DrawingType.POINT, DrawingType.LINE_STRING],
      cleanAfterDone: true,
      addFeature: async (feature) => {
        console.log('added', feature);
      },
      updateFeature: async (feature) => {
        console.log('updated', feature);
      },
      deleteFeature: async (feature) => {
        console.log('deleted', feature);
      },
      selectFeature: async () => undefined,
      redraw: () => undefined,
    };
    start(config);
  }

  return (
    <>
      <button
        type="button"
        onClick={openDraw}
      >
        Edit on map
      </button>
      <Map mapId="demo">
        <DrawControl position="top-right" />
      </Map>
    </>
  );
}
```

> [!NOTE]
> Để xem ví dụ hoàn chỉnh có render GeoJSON source/layer và `selectFeature`, xem [Bắt đầu nhanh Map Draw](../index.md#quick-start-end-to-end-working-example).

## Inspect (cùng gói)

Export `InspectControl` từ `@hungpvq/vue-map-draw` hoặc `@hungpvq/react-map-draw` với control id **`mapInspectControl`**. Cả hai đều sử dụng chung `InspectController` từ `@hungpvq/map-draw` (bật/tắt style + popup/hover). Xem mục [Inspect](../index.md#inspect).

## Khả năng truy cập (Accessibility)

| Thành phần            | Quy ước                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Thanh công cụ vẽ      | `role="toolbar"` + `aria-label="Draw tools"`                                                                         |
| Nút chế độ / hành động| `MapControlButton` `title` → tên hỗ trợ truy cập (Cancel, Save, Close, Draw, Select, Delete, các thao tác draft)     |
| Escape                | Khi focus nằm trong thanh công cụ vẽ và đang vẽ (`isDraw`), phím Escape phát sự kiện cancel (tương đương nhấn Cancel) |

Phím Escape ở cấp document cho các panel đang mở vẫn nằm trên `bindMapKeyboardShortcuts` / shell kéo thả; Escape trên thanh công cụ chỉ hủy thao tác vẽ đang diễn ra khi giao diện thanh công cụ đang được focus.

## Vòng đời & Cơ chế nội bộ của Adapter

- Khi unmount (`onBeforeUnmount` của Vue / cleanup unmount của React), `DrawControl` gọi `close()`: gỡ các listener/control của Mapbox Draw và ẩn thanh công cụ.
- Dọn dẹp domain store khi `removeMap` sẽ kết thúc phiên vẽ đang mở (`config` được xóa + phát `MAP_DRAW_EVENT.END`) thông qua cleanup của factory `ensureMapDrawStore` — không gọi `useMapDrawStore` bên trong callback cleanup tùy chỉnh (gây suy luận vòng lặp).
- Các chế độ vẽ / style / hiệu ứng chế độ tạo dùng chung nằm trong `@hungpvq/map-draw` (`getDrawCreateModeEffects`, `getDrawStyles`, `isDraftOption`).

### Thin host / `createDrawSession` (Thử nghiệm - Experimental)

`useDrawEvents` của Vue và React bọc quanh **`createDrawSession`** (`@hungpvq/map-draw`):

| Hành động của Host                                          | Session API                                                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| draw.create / update / delete + click bản đồ để select/delete | `getMapDrawHandlers` / `handleMapClick` / `selectMethod` / `startCreate`                                |
| Nút **Save** trên thanh công cụ (trước khi store lưu)       | `prepareSave()` — chuyển về chế độ select + xóa `isDraw` / feature hiện tại                             |
| Nút **Cancel** trên thanh công cụ                           | `finishCancel(onCancel?)` — callback feature tùy chọn, đặt lại select, sau đó gọi `redrawNonDraft()` một lần |
| Vẽ lại không dùng draft sau khi delete/cancel               | `redrawNonDraft()` (không làm gì khi tùy chọn là draft)                                                 |

Host vẫn sở hữu `save(...)` / UI danh sách draft, và `deleteAll` của `cleanAfterDone`. Ưu tiên dùng **`createMapDrawControl`** để khởi tạo + mount MapDraw thay vì viết trực tiếp `new MapDraw` trong các adapter.
