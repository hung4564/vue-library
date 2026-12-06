# Identify Control

Nhấp hoặc khoanh vùng (box-select) để chọn các feature. Việc hiển thị sử dụng các menu trên node dataset identify và một resolver nội bộ (detail → attribute table → result panel).

## Kiến trúc (thin host)

Việc điều phối thuộc về Experimental **`createIdentifySession`** (`@hungpvq/map-dataset/identify`): trạng thái model của control, pipeline truy vấn `runIdentifyMulti`, và điều phối chế độ map-click / bbox. `IdentifyControl` của Vue và React đóng vai trò thin host — chúng kết nối EventClick / EventBbox, registry, highlight store và UI thanh công cụ. Ưu tiên dùng các hàm one-shot của host như `toggleShowAndApply` / `applyScopedAndFinish` (sau đó đồng bộ từ `session.getState()`).

**Các nút chế độ nhập (input-mode)** (map-click / box-select trên result panel) chỉ tuân theo **`useEventMap.isActive`** — các host đẩy `isEventClickActive` / `isEventClickBox` vào result panel; session không phản chiếu các cờ đó vào `buildResultPanelPayload`.

**Hủy bỏ chế độ khoanh vùng (box-select teardown):** sau khi kéo bbox xong, EventBbox vẫn được đăng ký khoảng ~**500ms** để sự kiện mouseup/click kết thúc thao tác kéo không kích hoạt luôn EventClick identify. Khi **tắt** chế độ box từ UI, sự kiện sẽ bị gỡ bỏ **ngay lập tức**.

**Highlight của IdentifyControl:** sau mỗi truy vấn, `getHighlightResolver(mapId).execute` sẽ tô màu khi HighlightResolver (toàn cục / theo từng bản đồ) khớp — mặc định: đúng một feature (`source: 'identify'`); khi trúng nhiều feature thì xóa source đó. Khi đóng, control vẫn gọi `hideIfSource('identify')`. Việc tô màu do menu kích hoạt cũng có thể dùng `source: 'identify'` (xem [Highlight](../create-dataset/highlight.md)). Điều này tách biệt với **`pointer.click`** trên một phần highlight: truy vấn click của Identify không cần `bindPointer`, và việc bật cả Identify lẫn pointer click có thể gây kích hoạt hai lần — hãy tắt `pointer.click` trên các phần hoặc chỉ bind hover khi Identify phụ trách sự kiện click.

**Xử lý đồng thời (Concurrency):** mỗi truy vấn click / box trên bản đồ sẽ hủy lần chạy trước đó đang thực thi (`AbortController`) và tăng một `requestId` đơn điệu (của session `queryGeneration`). Result panel sẽ bỏ qua các cập nhật có `requestId` cũ hơn.

Danh sách xem của Identify tự làm mới khi các dataset thay đổi thông qua `useMapDataset().datasetVersion` — xem [useMapDataset](../helper/useMapDataset.md).

**Cảm ứng / con trỏ thô (Touch / coarse pointer):** bỏ qua hover highlight khi `(hover: hover)` là false; box-select hỗ trợ cảm ứng; trên con trỏ thô, thao tác **nhấn giữ (long-press)** (~500ms) sẽ chạy cùng luồng click identify. Click trên bản đồ chỉ dùng sự kiện `click` (không chạy trùng lặp identify theo touchstart).

## Props

<!--@include: ../../core/module/props.md-->

| Prop          | Kiểu      | Mặc định | Tác dụng                                    |
| ------------- | --------- | -------- | ------------------------------------------- |
| `show`        | `boolean` | —        | Phiên Identify đang bật (thanh công cụ)     |
| `immediately` | `boolean` | `false`  | Bắt đầu click-identify ngay khi mount       |

## Slots

Không có.

## Events

Không có. Các hành động với feature là các menu của node identify. Mount [`ComponentManagementControl`](./ComponentManagementControl.md) để Show detail / Style có thể mở được.

## Trạng thái tải và kết quả rỗng

- Trong khi `getFeatures` / `getMergedFeatures` đang chạy, **nút Identify trên thanh công cụ** hiển thị `loading` (spinner). Con trỏ bản đồ có thể chuyển sang `wait`.
- **Không tìm thấy kết quả sẽ không mở** result panel — trạng thái tải chỉ đơn giản kết thúc (các mục cũ bị xóa).
- Result panel chỉ mở khi hành động được phân giải là **result** (hoặc `auto` rơi về result). Nếu panel đó đã mở sẵn, trạng thái tải bên trong panel vẫn được giữ đồng bộ.

Bật identify từ một **menu layer** sẽ khởi chạy chế độ click và thiết lập bộ lọc layer; nó **không** tự động mở result panel.

## Resolver (tóm tắt)

UI khi trúng kết quả được điều khiển bởi `resolveIdentifyHitAction` (sau đó là `identifyResolver` mặc định):

1. Builder `onSingle` / `onMultiple` (`detail` | `table` | `result` | `auto`) từ bản ghi trúng **đầu tiên**
2. `auto` (mặc định): một layer + một feature + show-detail → **detail**; ngược lại một layer + menu attribute-table → **table**; ngược lại → **result**
3. Luôn đồng bộ các mục của result-panel (ngay cả khi panel vẫn đóng). Chế độ detail/table riêng biệt **không** tự động mở result panel, và **không** ép đóng nó nếu người dùng đã mở sẵn.
4. Khi hành động được phân giải là **result** và có kết quả trúng → tự động mở result panel

Mỗi lần phân giải trước tiên sẽ **đóng** bất kỳ LayerDetail / AttributeTable nào đang mở (cùng các highlight source của chúng) để bảng nhiều kết quả không bị chồng lên chi tiết một kết quả trước đó.

**Highlight (map FX):** sau khi phân giải UI, `getHighlightResolver(mapId).execute` chỉ tô màu khi trúng đúng **một** feature; trúng nhiều feature sẽ xóa identify highlight (không tô màu). Việc chọn trong AttributeTable cũng dùng chung helper này (`source: 'attribute-table'`). Có thể ghi đè qua `setGlobalHighlightResolver` / `setHighlightResolver`.

Trạng thái **active** trên thanh công cụ IdentifyControl tuân theo trạng thái mở của result panel (không phải identify theo phạm vi layer-item). Identify trên layer-item bật click + bộ lọc layer mà không làm sáng nút trên thanh công cụ.

### Các chính sách trúng kết quả trên Builder

```ts
createDatasetPartIdentifyComponentBuilder('Buildings').onSingle('detail').onMultiple('table').build();
```

Ép mở result panel thông qua builder (`onSingle`/`onMultiple` = `'result'`):

```ts
createDatasetPartIdentifyComponentBuilder('Buildings').onSingle('result').onMultiple('result').build();
```

### Ghi đè identify resolver (toàn cục hoặc theo bản đồ)

```ts
import { createDefaultIdentifyResolver, setGlobalIdentifyResolver, setIdentifyResolver, createDefaultHighlightResolver, setGlobalHighlightResolver, setHighlightResolver } from '@hungpvq/map-dataset/identify';

// Kết hợp trên một bản mặc định mới (mặc định của tiến trình trên `map:core:meta.registries`)
const custom = createDefaultIdentifyResolver();
setGlobalIdentifyResolver(custom);
// Ghi đè theo từng bản đồ trên `map:core[mapId].resolver['identify-resolver']`
setIdentifyResolver(mapId, custom); // truyền null để xóa

// Highlight map-FX dùng cùng mẫu registry
setHighlightResolver(mapId, createDefaultHighlightResolver());
// Hoặc thay thế mặc định trên toàn package:
// setGlobalHighlightResolver(createDefaultHighlightResolver());
```

Xem [Identify](../create-dataset/identify.md) để biết các API `getFeature` / merge và `singleLayer`.

## Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { IdentifyControl, ComponentManagementControl, useMapHighlight } from '@hungpvq/vue-map-dataset';
import { destroyHighlightController } from '@hungpvq/map-dataset/highlight';
import { onUnmounted } from 'vue';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';

// Tùy chọn: pointer highlight bổ sung cho Identify (chú ý click kép).
const hl = useMapHighlight(mapId);
const unbind = hl.bindPointer({ click: false, hover: true });
onUnmounted(() => {
  unbind();
  destroyHighlightController(mapId);
});
</script>

<template>
  <Map>
    <IdentifyControl
      position="top-right"
      show
    />
    <ComponentManagementControl />
  </Map>
</template>
```

Chế độ click ngay lập tức:

```vue
<IdentifyControl position="top-right" immediately />
```

## React

```tsx
import { IdentifyControl, ComponentManagementControl, useMapHighlight } from '@hungpvq/react-map-dataset';
import { destroyHighlightController } from '@hungpvq/map-dataset/highlight';
import { useEffect } from 'react';

function Page({ mapId }: { mapId: string }) {
  const hl = useMapHighlight(mapId);
  useEffect(() => {
    const unbind = hl.bindPointer({ click: false, hover: true });
    return () => {
      unbind();
      destroyHighlightController(mapId);
    };
  }, [hl, mapId]);

  return (
    <>
      <IdentifyControl
        position="top-right"
        show
      />
      <ComponentManagementControl />
    </>
  );
}
```

Chế độ click ngay lập tức: `<IdentifyControl position="top-right" immediately />`.

Các menu Identify được định nghĩa trên node dataset identify. Xem [Identify](../create-dataset/identify.md).

Nhấp chuột phải **Quick analysis → Identify features** (`MapContextMenuControl`) sẽ chạy cùng truy vấn đó. Mục menu đó chỉ được thêm khi `IdentifyControl` được mount.

`IdentifyResultControl` được mount bởi `IdentifyControl` (không cần cài đặt riêng).

## Khả năng tiếp cận (Accessibility)

| Vùng giao diện       | Quy ước                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Thân Result panel    | `role="region"` + `aria-label` (tiêu đề identify); `aria-live="polite"` để đọc các cập nhật loading / empty / result |
| Loading              | `role="status"` + `aria-live="polite"`                                                                             |
| Rỗng / chưa chọn     | `role="status"`                                                                                                    |
| Lỗi                  | `role="alert"`                                                                                                     |
| Danh sách kết quả    | Vỏ bọc `role="status"`; ArrowUp / ArrowDown di chuyển tiêu điểm giữa các kết quả; Enter kích hoạt mục đang focus    |

Escape của panel / focus trap vẫn nằm trên khung vỏ popup có thể kéo thả.

**Quyền sở hữu Highlight (Identify so với pointer):**

- Sau mỗi truy vấn Identify, **HighlightResolver** tô màu hiệu ứng bản đồ (`getHighlightResolver(mapId).execute` — mặc định trúng đơn lẻ `source: 'identify'`). Ghi đè bằng `setGlobalHighlightResolver` / `setHighlightResolver` (xem [Highlight](../create-dataset/highlight.md#highlightresolver-identify--attributetable-map-fx)).
- Các mục menu có `.setKey('identify')` cũng có thể gọi `hl.show(…, { source: 'identify' })` thông qua `LayerMenuDefaultHandle` / `LIST_VIEW_MENU_ID.highlight`.
- Khi đóng, Identify xóa lớp tô màu identify bằng `hideIfSource('identify')`.
- `bindPointer` sử dụng các source `pointer` / `hover` và là tùy chọn cho các demo trỏ chuột. Không bắt buộc đối với luồng HighlightResolver của Identify.

Không còn component `LayerHighlight` / adapter `HighlightPointer` nữa — hãy dùng `useMapHighlight().bindPointer` hoặc Identify + HighlightResolver.
