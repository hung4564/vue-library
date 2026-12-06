# Map Legend

> Thư viện Vue.js để hiển thị và tùy chỉnh chú giải (legend) cho bản đồ nền tảng Mapbox

## 🚀 Giới thiệu

Map Legend là thư viện Vue.js cung cấp các component linh hoạt, có thể tùy chỉnh để hiển thị chú giải bản đồ trong các ứng dụng dùng Mapbox. Thư viện hỗ trợ nhiều loại chú giải khác nhau, cập nhật động và tích hợp mượt mà với các layer và style của bản đồ.

## 📦 Cài đặt

Chức năng Legend hiện là một phần của `@hungpvq/vue-map-core` / `@hungpvq/react-map-core`. Không cần cài đặt riêng.

### Vue

```bash
npm install @hungpvq/vue-map-core
```

```bash
yarn add @hungpvq/vue-map-core
```

### React

```bash
npm install @hungpvq/react-map-core
```

```bash
yarn add @hungpvq/react-map-core
```

## 🎯 Tính năng

- ✅ **Nhiều loại chú giải** – Hỗ trợ chú giải dạng ký hiệu (symbol), dải màu (gradient) và phân loại (categorical)
- ✅ **Cập nhật động** – Tự động phản ánh các thay đổi trong layer/style của bản đồ
- ✅ **Mục chú giải tùy chỉnh** – Thêm các mục chú giải và biểu tượng của riêng bạn
- ✅ **Legend controls** – Hiện/ẩn, mở rộng/thu gọn và đặt vị trí cho chú giải
- ✅ **Thiết kế responsive** – Thân thiện với thiết bị di động và bố cục thích ứng
- ✅ **Hỗ trợ TypeScript** – Hỗ trợ đầy đủ TypeScript
- ✅ **Vue 3 Composition API** – Sử dụng Vue 3 Composition API hiện đại

## 🚀 Cách sử dụng

### Legend Control cơ bản

#### Vue

```vue
<template>
  <Map @mapLoaded="onMapLoaded">
    <LegendControl position="bottom-right" />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { LegendControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';

function onMapLoaded(map: any) {
  console.info('Map loaded:', map);
}
</script>
```

#### React

```tsx
import { Map, LegendControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function onMapLoaded(map: any) {
  console.info('Map loaded:', map);
}

<Map onMapLoaded={onMapLoaded}>
  <LegendControl position="bottom-right" />
</Map>;
```

## 🚀 Cách sử dụng

### Kết hợp với Map Core

#### Vue

```vue
<template>
  <Map
    :mapId="mapId"
    @mapLoaded="onMapLoaded"
  >
    <!-- Các control lõi -->
    <ZoomControl position="top-right" />
    <HomeControl position="top-right" />

    <!-- Legend control -->
    <LegendControl position="bottom-right" />
  </Map>
</template>

<script setup lang="ts">
import { Map, ZoomControl, HomeControl } from '@hungpvq/vue-map-core';
import { LegendControl } from '@hungpvq/vue-map-core';
</script>
```

#### React

```tsx
import { Map, ZoomControl, HomeControl, LegendControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map
  mapId={mapId}
  onMapLoaded={onMapLoaded}
>
  <ZoomControl position="top-right" />
  <HomeControl position="top-right" />
  <LegendControl position="bottom-right" />
</Map>;
```

### Kết hợp với quản lý Layer

#### Vue

```vue
<template>
  <Map
    :mapId="mapId"
    @mapLoaded="onMapLoaded"
  >
    <LayerControl
      position="top-left"
      show
    >
      <template #endList="{ mapId }">
        <!-- MapLegendCard không khả dụng, hãy sử dụng LegendControl thay thế -->
      </template>
    </LayerControl>
    <LegendControl position="bottom-right" />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { LegendControl } from '@hungpvq/vue-map-core';
import { LayerControl } from '@hungpvq/vue-map-dataset';
</script>
```

#### React

```tsx
import { Map, LegendControl } from '@hungpvq/react-map-core';
import { LayerControl } from '@hungpvq/react-map-dataset';
import '@hungpvq/react-map-core/style.css';
import '@hungpvq/react-map-dataset/style.css';

<Map
  mapId={mapId}
  onMapLoaded={onMapLoaded}
>
  <LayerControl
    position="top-left"
    show
    endList={({ mapId }) => null}
  />
  <LegendControl position="bottom-right" />
</Map>;
```

---

## 📖 Giấy phép

MIT
