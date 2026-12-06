# Map

## Props

| Prop                | Mô tả | Kiểu     | Bắt buộc | Giá trị mặc định |
| ------------------- | ----- | -------- | -------- | ---------------- |
| `mapboxAccessToken` |       | `string` | `false`  | --               |
| `initOptions`       |       | `object` | `false`  | --               |
| `dragId`            |       | `string` | `false`  | --               |
| `mapId`             |       | `string` | `false`  | --               |

## Sự kiện

| Tên          | Mô tả                      |
| ------------ | -------------------------- |
| `mapLoaded`  | `(map: MapSimple) => void` |
| `mapDestroy` | `(map: MapSimple) => void` |

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

##### Cơ bản

###### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
</script>

<template>
  <Map />
</template>
```

###### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map />;
```

##### Tùy chỉnh initOptions

###### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map } from '@hungpvq/vue-map-core';

const initOptions = ref({
  center: [105.8342, 21.0285],
  zoom: 10,
  style: 'https://demotiles.maplibre.org/style.json',
  attributionControl: false,
});
</script>

<template>
  <Map :initOptions="initOptions" />
</template>
```

###### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

const initOptions = {
  center: [105.8342, 21.0285] as [number, number],
  zoom: 10,
  style: 'https://demotiles.maplibre.org/style.json',
  attributionControl: false,
};

<Map initOptions={initOptions} />;
```

##### Xử lý sự kiện

###### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';

function onMapLoaded(map) {
  console.info('loaded', map);
}
function onMapDestroy(map) {
  console.info('destroy', map);
}
</script>

<template>
  <Map
    @mapLoaded="onMapLoaded"
    @mapDestroy="onMapDestroy"
  />
</template>
```

###### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function onMapLoaded(map) {
  console.info('loaded', map);
}
function onMapDestroy(map) {
  console.info('destroy', map);
}

<Map
  onMapLoaded={onMapLoaded}
  onMapDestroy={onMapDestroy}
/>;
```

##### Nhiều bản đồ

###### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map } from '@hungpvq/vue-map-core';

const ids = [ref('map-1'), ref('map-2')];
</script>

<template>
  <div class="grid grid-cols-2 gap-4">
    <Map :mapId="ids[0].value" />
    <Map :mapId="ids[1].value" />
  </div>
</template>
```

###### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<div className="grid grid-cols-2 gap-4">
  <Map mapId="map-1" />
  <Map mapId="map-2" />
</div>;
```

##### Chuyển đổi style động

###### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map } from '@hungpvq/vue-map-core';

const options = ref({
  style: 'https://demotiles.maplibre.org/style.json',
});

function useDark() {
  options.value = { ...options.value, style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json' };
}
</script>

<template>
  <div>
    <button @click="useDark">Use dark style</button>
    <Map :initOptions="options" />
  </div>
</template>
```

###### React

```tsx
import { useState } from 'react';
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function StyleSwitch() {
  const [options, setOptions] = useState({
    style: 'https://demotiles.maplibre.org/style.json',
  });

  function useDark() {
    setOptions((prev) => ({
      ...prev,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    }));
  }

  return (
    <div>
      <button onClick={useDark}>Use dark style</button>
      <Map initOptions={options} />
    </div>
  );
}
```

##### Điều hướng bằng code (flyTo)

###### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map, useMap } from '@hungpvq/vue-map-core';

const mapId = ref('example-map');
const { callMap } = useMap(mapId.value);

function flyToHanoi() {
  callMap((map) => {
    map?.flyTo({ center: [105.8342, 21.0285], zoom: 12 });
  });
}
</script>

<template>
  <div>
    <button @click="flyToHanoi">Fly to Hà Nội</button>
    <Map :mapId="mapId" />
  </div>
</template>
```

###### React

```tsx
import { Map, useMap } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function FlyToExample() {
  const { callMap } = useMap({ mapId: 'example-map' });

  function flyToHanoi() {
    callMap((map) => {
      map?.flyTo({ center: [105.8342, 21.0285], zoom: 12 });
    });
  }

  return (
    <div>
      <button onClick={flyToHanoi}>Fly to Hà Nội</button>
      <Map mapId="example-map" />
    </div>
  );
}
```

## Theme và Style

Thư viện bản đồ hỗ trợ tùy biến sâu rộng thông qua các biến CSS. Mọi biến đều có tiền tố `--map-` để tránh xung đột.

### Bắt đầu nhanh với Theme

1.  **Import style của map-core** (đã bao gồm các theme token):

    ```typescript
    import '@hungpvq/map-core/style.css';
    // + '@hungpvq/vue-map-core/style.css' hoặc bản React tương ứng
    ```

2.  **Áp dụng lớp theme** vào `html` (khuyên dùng để các menu được teleport kế thừa token), hoặc dùng ThemeControl:

    ```html
    <!-- Các theme đặt tên sẵn -->
    <html class="map-theme-dark">
      <html class="map-theme-vibrant">
        <html class="map-theme-ocean"></html>
      </html>
    </html>
    ```

    ```ts
    import { bootstrapMapTheme } from '@hungpvq/map-core/theme';
    bootstrapMapTheme('auto'); // auto | light | dark | vibrant | ocean | forest | sunset | slate
    ```

Xem thêm [ThemeControl](../ThemeControl.md).

Để xem danh sách đầy đủ các biến CSS hiện có và tùy chọn nâng cao, hãy xem [Tài liệu tham chiếu Biến CSS](../../css-variables.md).

## Các Core Hook

Để xem tài liệu đầy đủ về các core hook bao gồm `useMap`, `useShow` và các mẫu sử dụng nâng cao, xem [Hướng dẫn Core Hooks](../../hook/index.md).

## Tạo Custom Controls

Để xem các ví dụ đầy đủ về cách tạo custom control bằng ModuleContainer, xem [Hướng dẫn Custom Controls](./custom-controls.md).
