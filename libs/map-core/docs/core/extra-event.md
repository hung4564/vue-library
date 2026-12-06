# Extra Event

## useEventMap

```ts
const { add: addEventClick, remove: removeEventClick } = useEventMap(mapId.value, new EventClick().setHandler(onMapClick));
const { add: addContextMenu, remove: removeContextMenu } = useEventMap(
  mapId.value,
  new EventContextMenu().setHandler((e) => {
    e.preventDefault();
    console.info(e.lngLat);
  }),
);
```

## Model

**Import trực tiếp các event model từ `@hungpvq/map-core`:**

```ts
import { EventClick, EventContextMenu, EventBboxRanger, EventMouseMove } from '@hungpvq/map-core/event';
```

- `EventClick` - Trình xử lý sự kiện click
- `EventContextMenu` - Trình xử lý chuột phải / `contextmenu`. Sử dụng `event_map_type: 'contextmenu'`, nên có thể chạy song song với `EventClick` (`click`). `ActionControl` (đã được `Map` mount sẵn) tự động gắn cả hai.
- `EventBboxRanger` - Trình xử lý chọn vùng bounding box
- `EventMouseMove` - Trình xử lý sự kiện di chuyển chuột

---

## Cách sử dụng Store, Hook và Events

### 1. Sử dụng Store

Event store quản lý trạng thái các sự kiện cho từng instance bản đồ. Bạn có thể truy cập store để lấy/đặt sự kiện hiện tại hoặc quản lý danh sách các sự kiện.

**Import:**

```ts
import { useMapEventStore } from '@hungpvq/vue-map-core';
```

**Ví dụ:**

```ts
const store = useMapEventStore(mapId);
// Truy cập sự kiện hiện tại
console.info(store.current);
// Truy cập tất cả các mục sự kiện
console.info(store.items);
```

### 2. Sử dụng Hook (`useEventMap`)

Hook `useEventMap` cung cấp cách thuận tiện để thêm, xóa và kiểm tra trạng thái của các sự kiện trên bản đồ.

**Import:**

```ts
import { useEventMap } from '@hungpvq/vue-map-core';
import { EventClick, EventContextMenu } from '@hungpvq/map-core/event';
```

**Cách dùng:**

```ts
const { add: addEventClick, remove: removeEventClick, isActive } = useEventMap(mapId, new EventClick().setHandler(onMapClick));

// Thêm sự kiện vào bản đồ
addEventClick();

// Xóa sự kiện khỏi bản đồ
removeEventClick();

// Kiểm tra xem sự kiện hiện có đang active không
console.info(isActive.value);
```

### 3. Các Event có sẵn

Bạn có thể sử dụng nhiều event model tích hợp sẵn do thư viện cung cấp:

**Import:**

```ts
import { EventClick, EventContextMenu, EventBboxRanger, EventMouseMove } from '@hungpvq/map-core/event';
```

**Các Event có sẵn:**

- `EventClick` - Trình xử lý sự kiện click
- `EventContextMenu` - Trình xử lý chuột phải / `contextmenu`
- `EventBboxRanger` - Trình xử lý chọn vùng bounding box
- `EventMouseMove` - Trình xử lý sự kiện di chuyển chuột

Mỗi sự kiện đều có thể được khởi tạo và gán hàm xử lý bằng `.setHandler(fn)`.

### 4. Tạo một Custom Event

Bạn có thể tự tạo sự kiện tùy chỉnh bằng cách kế thừa lớp event cơ sở hoặc tuân theo interface event.

**Ví dụ:**

```ts
import { IEvent } from '@hungpvq/map-core/event';

class CustomEvent implements IEvent {
  id = 'custom-event';
  name = 'Custom Event';
  from?: string;
  handler?: (e: any) => void;

  setHandler(fn: (e: any) => void) {
    this.handler = fn;
    return this;
  }
}

// Sử dụng với hook
const { add, remove } = useEventMap(
  mapId,
  new CustomEvent().setHandler((e) => {
    // Logic sự kiện tùy chỉnh tại đây
    console.info('Custom event triggered', e);
  }),
);

add();
```

---

#### Tóm tắt

- Dùng `useMapEventStore` để truy cập trực tiếp event store (sự kiện hiện tại, danh sách sự kiện).
- Dùng `useEventMap` để thêm, xóa và kiểm tra trạng thái sự kiện một cách thân thiện với component.
- Dùng các sự kiện tích hợp sẵn như `EventClick`, `EventContextMenu`, `EventBboxRanger`, và `EventMouseMove` từ `@hungpvq/map-core` cho các tương tác phổ biến.
- Tạo sự kiện tùy chỉnh bằng cách implement interface `IEvent` hoặc kế thừa lớp event cơ sở, sau đó đăng ký với hook.
