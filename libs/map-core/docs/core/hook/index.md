# Core Hooks

Các core hook cung cấp những chức năng thiết yếu để tương tác với bản đồ và quản lý state của component.

## useMap

Hook `useMap` cung cấp quyền truy cập vào instance bản đồ và các thuộc tính container cho một `mapId` cụ thể.

### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useMap } from '@hungpvq/vue-map-core';

const mapId = ref('my-map');
const { callMap, mapId: mapIdRef, moduleContainerProps } = useMap(mapId.value);

function handleClick() {
  callMap((map: MapSimple) => {
    map.flyTo({ center: [0, 0], zoom: 2 });
  });
}

console.info('mapId:', mapIdRef.value);
</script>
```

### React

```tsx
import { useMap } from '@hungpvq/react-map-core';

function FlyToButton() {
  const { callMap, mapId } = useMap({ mapId: 'my-map' });

  function handleClick() {
    callMap((map) => {
      map.flyTo({ center: [0, 0], zoom: 2 });
    });
  }

  return <button onClick={handleClick}>Fly to origin ({mapId})</button>;
}
```

### Giá trị trả về của useMap

| Thuộc tính             | Kiểu dữ liệu                                   | Mô tả                                       |
| ---------------------- | ---------------------------------------------- | ------------------------------------------- |
| `callMap()`            | `(callback: (map: MapSimple) => void) => void` | Hàm thực thi callback với instance bản đồ   |
| `mapId`                | `string` (React) / `Ref<string>` (Vue)         | ID bản đồ                                   |
| `dragId`               | `string` (React) / `Ref<string>` (Vue)         | ID host của container có thể kéo thả        |
| `moduleContainerProps` | `object`                                       | Các props dùng để định vị ModuleContainer   |

## useShow

Hook `useShow` cung cấp khả năng quản lý trạng thái hiển thị cho các control trên bản đồ.

### Vue

```vue
<script setup lang="ts">
import { useShow } from '@hungpvq/vue-map-core';

const { isShow, toggle, show, hide } = useShow();
</script>

<template>
  <div
    v-if="isShow"
    class="map-control"
  >
    <button @click="toggle">Toggle</button>
    <button @click="show">Show</button>
    <button @click="hide">Hide</button>
  </div>
</template>
```

### React

```tsx
import { useShow } from '@hungpvq/react-map-core';

function Panel() {
  const [isShow, toggleShow] = useShow(false);

  return (
    <div>
      <button onClick={() => toggleShow()}>Toggle</button>
      <button onClick={() => toggleShow(true)}>Show</button>
      <button onClick={() => toggleShow(false)}>Hide</button>
      {isShow && <div className="map-control">Panel content</div>}
    </div>
  );
}
```

### Giá trị trả về của useShow

| Framework | Giá trị trả về                   | Mô tả                                                                                    |
| --------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| Vue       | `{ isShow, toggle, show, hide }` | Các hàm hỗ trợ trạng thái hiển thị reactive                                              |
| React     | `[show, toggleShow]`             | Tuple kiểu `useState`; `toggleShow()` đảo trạng thái, `toggleShow(true\|false)` đặt giá trị |

## Ví dụ sử dụng Hook

### Điều khiển bản đồ nâng cao với Hooks

#### Vue

```vue
<script setup lang="ts">
import { ref, watch } from 'vue';
import { useMap, useShow } from '@hungpvq/vue-map-core';

const mapId = ref('advanced-map');
const { callMap, mapId: mapIdRef } = useMap(mapId.value);
const { isShow, toggle } = useShow();

watch(mapIdRef, (id) => {
  if (id) {
    callMap((map: MapSimple) => {
      // Thêm các layer, source tùy chỉnh, v.v.
    });
  }
});

function addCustomLayer() {
  callMap((map: MapSimple) => {
    map.addSource('custom-data', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addLayer({
      id: 'custom-layer',
      type: 'circle',
      source: 'custom-data',
      paint: { 'circle-radius': 6, 'circle-color': '#ff0000' },
    });
  });
}
</script>

<template>
  <div>
    <button @click="toggle">{{ isShow ? 'Hide' : 'Show' }} Controls</button>
    <div v-if="isShow">
      <button @click="addCustomLayer">Add Custom Layer</button>
    </div>
  </div>
</template>
```

#### React

```tsx
import { useEffect } from 'react';
import { useMap, useShow } from '@hungpvq/react-map-core';

function AdvancedControls() {
  const { callMap, mapId } = useMap({ mapId: 'advanced-map' });
  const [isShow, toggleShow] = useShow(false);

  useEffect(() => {
    if (!mapId) return;
    callMap(() => {
      // Bản đồ đã sẵn sàng
    });
  }, [mapId, callMap]);

  function addCustomLayer() {
    callMap((map) => {
      map.addSource('custom-data', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'custom-layer',
        type: 'circle',
        source: 'custom-data',
        paint: { 'circle-radius': 6, 'circle-color': '#ff0000' },
      });
    });
  }

  return (
    <div>
      <button onClick={() => toggleShow()}>{isShow ? 'Hide' : 'Show'} Controls</button>
      {isShow && <button onClick={addCustomLayer}>Add Custom Layer</button>}
    </div>
  );
}
```

### Sử dụng Hook với nhiều bản đồ

#### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useMap } from '@hungpvq/vue-map-core';

const mapIds = ref(['map-1', 'map-2', 'map-3']);
const mapInstances = mapIds.value.map((id) => useMap(id));

function syncMaps() {
  let center: any, zoom: any;
  mapInstances[0].callMap((firstMap: MapSimple) => {
    center = firstMap.getCenter();
    zoom = firstMap.getZoom();
  });
  if (!center || !zoom) return;
  mapInstances.forEach(({ callMap }) => {
    callMap((map: MapSimple) => {
      map.flyTo({ center: center.toArray(), zoom });
    });
  });
}
</script>
```

#### React

```tsx
import { useMap } from '@hungpvq/react-map-core';

function SyncMapsButton() {
  const a = useMap({ mapId: 'map-1' });
  const b = useMap({ mapId: 'map-2' });
  const c = useMap({ mapId: 'map-3' });
  const maps = [a, b, c];

  function syncMaps() {
    let center: any, zoom: any;
    maps[0].callMap((firstMap) => {
      center = firstMap.getCenter();
      zoom = firstMap.getZoom();
    });
    if (!center || zoom == null) return;
    maps.forEach(({ callMap }) => {
      callMap((map) => {
        map.flyTo({ center: center.toArray(), zoom });
      });
    });
  }

  return <button onClick={syncMaps}>Sync maps</button>;
}
```

## Thực hành tốt nhất (Best Practices)

1. **Luôn kiểm tra sự tồn tại của bản đồ** trước khi gọi các phương thức của bản đồ
2. **Truyền `mapId` ổn định** (string prop / context)
3. **Kết hợp các hook** cho những chức năng phức tạp thay vì tạo một hook nguyên khối
4. **Dọn dẹp các listener** khi component unmount
5. **Sử dụng state dẫn xuất (derived state)** (`useMemo` / `computed`) cho các giá trị được tính toán từ state của hook
