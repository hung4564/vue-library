# Tạo Custom Control với `useMapControl`

Mẫu chuẩn cho tác giả ứng dụng / thư viện: **`useMap` + `useMapControl` + `ModuleContainer`**.

Liên quan: [UniversalRegistry controls](../../registry-controls.md), [Các loại Toolbar](../../toolbar.md).

## Danh sách kiểm tra

1. **Control id** ổn định (`myFooControl`) — được dùng bởi registry + layout store.
2. `from: props` (+ `order` từ `useMap`) để tự áp dụng vị trí / `buttonInMobile` / cấu hình popup mặc định.
3. Khai báo độc lập **`host.button`** và **`toolbar`** (có thể dùng cùng một object cho giao diện đơn giản).
4. Ưu tiên dùng khung giao diện host **tự động** (bỏ qua `#btn` / `btn`). Chỉ dùng `host.buttonSlot: 'custom'` cho giao diện không theo chuẩn chung.
5. `setShow` phải nhận `true` / `false` (không truyền hàm chỉ đảo trạng thái) khi control có panel.

| Loại giao diện         | Host (góc màn hình)             | Dải nút (`toolbar` / `menu`)     |
| ---------------------- | ------------------------------- | -------------------------------- |
| `single`               | Một nút tự động                 | Cùng nút đó trên dải toolbar     |
| `module`               | Tất cả nút trong một nhóm       | Cùng nhóm đó trên dải toolbar    |
| `module-expandable`    | Nút mở; các tùy chọn sang L/R   | Nút mở + hàng thứ cấp            |
| `buttonSlot: 'custom'` | `#btn` / `btn` của riêng bạn    | Vẫn dùng `toolbar` nếu cần       |

Import (Vue): `@hungpvq/vue-map-core` + `@hungpvq/map-core/toolbar`.  
Import (React): `@hungpvq/react-map-core` + `@hungpvq/map-core/toolbar`.

---

## 1. `single` — nút hành động (tự động)

Giống Home: bấm một lần, không có panel.

### Vue

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { ModuleContainer, defaultMapProps, useMap, useMapControl } from '@hungpvq/vue-map-core';
import { mdiStar } from '@mdi/js';

const props = withDefaults(defineProps<WithMapPropType>(), {
  ...defaultMapProps,
});
const { mapId, order, callMap } = useMap(props);

function onPing() {
  callMap((map) => {
    map.flyTo({ center: map.getCenter(), zoom: map.getZoom() + 1 });
  });
}

const chrome = {
  kind: 'single' as const,
  getState: () => mdiButtonState(mdiStar, { title: 'Ping', order: order.value }),
  onClick: () => onPing(),
};

const { moduleContainerProps } = useMapControl(mapId, {
  id: 'myPingControl',
  panelKind: 'button',
  from: props,
  order,
  host: { button: chrome },
  toolbar: chrome,
  actions: [{ type: 'myPingControl', run: () => onPing() }],
});
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps" />
</template>
```

### React

```tsx
import type { WithMapPropType } from '@hungpvq/map-core';
import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { ModuleContainer, defaultMapProps, useMap, useMapControl } from '@hungpvq/react-map-core';
import { mdiStar } from '@mdi/js';

export function PingControl(props: WithMapPropType) {
  const merged = { ...defaultMapProps, ...props };
  const { mapId, order, callMap } = useMap(merged);

  function onPing() {
    callMap((map) => {
      map.flyTo({ center: map.getCenter(), zoom: map.getZoom() + 1 });
    });
  }

  const chrome = {
    kind: 'single' as const,
    getState: () => mdiButtonState(mdiStar, { title: 'Ping', order }),
    onClick: () => onPing(),
  };

  const { moduleContainerProps } = useMapControl(mapId, {
    id: 'myPingControl',
    panelKind: 'button',
    from: merged,
    order,
    host: { button: chrome },
    toolbar: chrome,
    actions: [{ type: 'myPingControl', run: () => onPing() }],
  });

  return <ModuleContainer {...moduleContainerProps} />;
}
```

---

## 2. `single` + popup panel

Giống Info: nút bấm bật/tắt một popup có thể kéo thả. Dùng `useShow` + `panelBind` + `#draggable`.

### Vue

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { DraggableItemPopup } from '@hungpvq/vue-draggable';
import { ModuleContainer, defaultMapProps, useMap, useMapControl, useShow } from '@hungpvq/vue-map-core';
import { mdiCog } from '@mdi/js';
import { watch } from 'vue';

const props = withDefaults(defineProps<WithMapPropType>(), {
  ...defaultMapProps,
});
const { mapId, order } = useMap(props);
const [show, setShow] = useShow(props.show);

const chrome = {
  kind: 'single' as const,
  getState: () =>
    mdiButtonState(mdiCog, {
      title: 'Notes',
      active: show.value,
      order: order.value,
    }),
  onClick: () => setShow(!show.value),
};

const { moduleContainerProps, panelBind, control } = useMapControl(mapId, {
  id: 'myNotesControl',
  panelKind: 'popup',
  title: () => 'Notes',
  from: props,
  order,
  show,
  setShow,
  defaultPanelSize: { width: 320, height: 240 },
  host: { button: chrome },
  toolbar: chrome,
  actions: [{ type: 'myNotesControl', run: () => setShow(true) }],
});

watch(show, () => control.sync());
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps">
    <template #draggable="bind">
      <DraggableItemPopup
        v-if="show"
        v-bind="{ ...bind, ...panelBind }"
        v-model:show="show"
        title="Notes"
      >
        <div class="p-3">Nội dung panel của bạn</div>
      </DraggableItemPopup>
    </template>
  </ModuleContainer>
</template>
```

React: các tùy chọn giống hệt; dùng `draggable={(bind) => show ? <DraggableItemPopup … /> : null}` và `useEffect(() => control.sync(), [show, control])`.

---

## 3. `module` — nhiều nút ở góc

Giống Zoom: một nhóm cố định. Cơ chế render tự động sẽ hiển thị mọi nút đang bật `visible`.

### Vue

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { ModuleContainer, defaultMapProps, useMap, useMapControl } from '@hungpvq/vue-map-core';
import { mdiMinus, mdiPlus } from '@mdi/js';

const props = withDefaults(defineProps<WithMapPropType>(), {
  ...defaultMapProps,
});
const { mapId, order, callMap } = useMap(props);

const chrome = {
  kind: 'module' as const,
  moduleId: 'myZoomLite',
  order: order.value,
  buttons: [
    {
      id: 'in',
      getState: () => mdiButtonState(mdiPlus, { title: 'In' }),
      onClick: () => callMap((m) => m.zoomIn()),
    },
    {
      id: 'out',
      getState: () => mdiButtonState(mdiMinus, { title: 'Out' }),
      onClick: () => callMap((m) => m.zoomOut()),
    },
  ],
};

const { moduleContainerProps } = useMapControl(mapId, {
  id: 'myZoomLiteControl',
  panelKind: 'button',
  from: props,
  order,
  host: { button: chrome },
  toolbar: chrome,
  defaultActionType: 'in',
  actions: [
    { type: 'in', run: () => callMap((m) => m.zoomIn()) },
    { type: 'out', run: () => callMap((m) => m.zoomOut()) },
  ],
});
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps" />
</template>
```

---

## 4. `module-expandable` — nút mở + các tùy chọn

Giống Theme / Language: một nút mở; các tùy chọn mở ra bên cạnh ở góc (`*-left` → sang phải, `*-right` → sang trái) và trên hàng thứ cấp của dải toolbar.

Dùng **cùng một** object tùy chọn cho `host.button` và `toolbar` (host tự động — không cần `#btn`).

### Vue

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { ModuleContainer, defaultMapProps, useMap, useMapControl } from '@hungpvq/vue-map-core';
import { mdiPalette, mdiWeatherNight, mdiWeatherSunny } from '@mdi/js';
import { computed, ref, watch } from 'vue';

const props = withDefaults(defineProps<WithMapPropType>(), {
  ...defaultMapProps,
});
const { mapId, order } = useMap(props);
const mode = ref<'light' | 'dark'>('light');

const modeButtons = [
  {
    id: 'light',
    getState: () =>
      mdiButtonState(mdiWeatherSunny, {
        title: 'Light',
        active: mode.value === 'light',
      }),
    onClick: () => {
      mode.value = 'light';
    },
  },
  {
    id: 'dark',
    getState: () =>
      mdiButtonState(mdiWeatherNight, {
        title: 'Dark',
        active: mode.value === 'dark',
      }),
    onClick: () => {
      mode.value = 'dark';
    },
  },
];

const chrome = computed(() => ({
  kind: 'module-expandable' as const,
  moduleId: 'myThemeLite',
  orientation: 'row' as const,
  order: order.value,
  expandableButton: ({ active }: { active: boolean }) => mdiButtonState(mdiPalette, { title: 'Theme', active }),
  buttons: modeButtons,
}));

const { moduleContainerProps, control } = useMapControl(mapId, {
  id: 'myThemeLiteControl',
  panelKind: 'button',
  from: props,
  order,
  host: { button: chrome },
  toolbar: chrome,
  actions: () => [
    {
      type: 'myThemeLiteControl',
      run: () => {
        mode.value = mode.value === 'light' ? 'dark' : 'light';
      },
    },
    {
      type: 'myThemeLiteControl:light',
      run: () => {
        mode.value = 'light';
      },
    },
    {
      type: 'myThemeLiteControl:dark',
      run: () => {
        mode.value = 'dark';
      },
    },
  ],
});

watch(mode, () => control.sync());
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps" />
</template>
```

Hãy mount một `ToolbarControl` trên bản đồ khi có bất kỳ control nào sử dụng `controlLayout: 'toolbar'` hoặc `buttonInMobile: 'toolbar' | 'menu'` trên di động.

---

## 5. Giao diện kép (host ≠ dải toolbar)

Host có thể hiển thị đầy đủ dạng `module` trong khi dải toolbar dùng `module-expandable` (hoặc ngược lại). **Không tự gộp / fallback** — hãy khai báo cả hai.

```ts
const buttons = [/* … */];

host: {
  button: {
    kind: 'module',
    moduleId: 'myTools',
    orientation: 'row',
    buttons,
  },
},
toolbar: {
  kind: 'module-expandable',
  moduleId: 'myTools',
  expandableButton: ({ active }) =>
    mdiButtonState(mdiTools, { title: 'Tools', active }),
  orientation: 'row',
  buttons,
},
```

---

## 6. `buttonSlot: 'custom'` — `#btn` tùy biến riêng

Chỉ dùng khi giao diện tự động không đáp ứng được (thẻ ảnh thu nhỏ, thanh công cụ Draw tùy chỉnh, …). Bạn vẫn truyền `host.button` / `toolbar` nếu cần trạng thái trên dải toolbar hoặc strategy; nếu chỉ dùng góc tùy chỉnh hoàn toàn mà không có giao diện trên dải toolbar, chỉ cần `host: { buttonSlot: 'custom' }` là đủ.

### Vue

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { ModuleContainer, MapControlButton, defaultMapProps, useMap, useMapControl } from '@hungpvq/vue-map-core';

const props = withDefaults(defineProps<WithMapPropType>(), {
  ...defaultMapProps,
});
const { mapId, order } = useMap(props);

const { moduleContainerProps } = useMapControl(mapId, {
  id: 'myBadgeControl',
  panelKind: 'button',
  from: props,
  order,
  host: { buttonSlot: 'custom' },
});

function onClick() {
  /* … */
}
</script>

<template>
  <ModuleContainer v-bind="moduleContainerProps">
    <template #btn>
      <MapControlButton @click="onClick">
        <span class="text-xs font-bold">OK</span>
      </MapControlButton>
    </template>
  </ModuleContainer>
</template>
```

---

## Đăng ký phía ứng dụng

```ts
import { UniversalRegistry } from '@hungpvq/map-core';

UniversalRegistry.openControl(mapId, 'myNotesControl');
UniversalRegistry.closeControl(mapId, 'myNotesControl');
UniversalRegistry.setControlLayout(mapId, 'myPingControl', {
  controlLayout: 'toolbar',
});
UniversalRegistry.runControlAction(mapId, 'myPingControl');
UniversalRegistry.runControlAction(mapId, 'myThemeLiteControl', 'dark');
```

## Mẹo

- Sau khi trạng thái UI cục bộ ảnh hưởng tới nút thay đổi, hãy gọi `control.sync()`.
- Ưu tiên dùng `mdiButtonState` / `textButtonState` từ `@hungpvq/map-core/toolbar`.
- Không đặt đồng thời `:width` trên popup và `defaultPanelSize` — chỉ dùng `defaultPanelSize` (hoặc `panelBind`).
- Với popup song song: đặt thuộc tính `id` tường minh **sau** `{...panelBind}`.
