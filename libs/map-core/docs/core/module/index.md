# Map

## Props

| Prop                | Mô tả                                                              | Kiểu     | Bắt buộc | Giá trị mặc định |
| ------------------- | ------------------------------------------------------------------ | -------- | -------- | ---------------- |
| `mapboxAccessToken` |                                                                    | `string` | `false`  | --               |
| `initOptions`       |                                                                    | `object` | `false`  | --               |
| `dragId`            |                                                                    | `string` | `false`  | --               |
| `mapId`             |                                                                    | `string` | `false`  | --               |
| `buttonInMobile`    | Khung control trên di động (≤640px): `button` \| `toolbar` \| `menu` | `string` | `false`  | `'button'`       |

Xem [props của control](./props.md) và [ToolbarControl](./ToolbarControl.md) để biết hành vi của `buttonInMobile` / `controlLayout`.

## Sự kiện

| Tên          | Mô tả                                              |
| ------------ | -------------------------------------------------- |
| `mapLoaded`  | `(map: MapSimple) => void` — React: `onMapLoaded`  |
| `mapDestroy` | `(map: MapSimple) => void` — React: `onMapDestroy` |
| `error`      | `(error: Error) => void` — React: `onError`        |

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Cơ bản

#### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
</script>

<template>
  <Map />
</template>
```

#### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map />;
```

### Tùy chỉnh initOptions

#### Vue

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

#### React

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

### Xử lý sự kiện

#### Vue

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

#### React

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

### Nhiều bản đồ

#### Vue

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

#### React

```tsx
import { Map } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<div className="grid grid-cols-2 gap-4">
  <Map mapId="map-1" />
  <Map mapId="map-2" />
</div>;
```

### Chuyển đổi style động

#### Vue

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

#### React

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

### Điều hướng bằng code (flyTo)

#### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Map, useMap } from '@hungpvq/vue-map-core';

const mapId = ref('example-map');
const { getMap } = useMap(mapId.value);

function flyToHanoi() {
  const map = getMap();
  map?.flyTo({ center: [105.8342, 21.0285], zoom: 12 });
}
</script>

<template>
  <div>
    <button @click="flyToHanoi">Fly to Hà Nội</button>
    <Map :mapId="mapId" />
  </div>
</template>
```

#### React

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

## Các Core Hook

Để xem tài liệu đầy đủ về các core hook bao gồm `useMap`, `useShow` và các mẫu sử dụng nâng cao, xem [Hướng dẫn Core Hooks](../hook/index.md).

## Tạo Custom Controls

Để xem các ví dụ đầy đủ về cách tạo custom control bằng ModuleContainer, xem [Hướng dẫn Custom Controls](./core/custom-controls.md).
