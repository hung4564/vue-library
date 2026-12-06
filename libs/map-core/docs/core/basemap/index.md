# Tài liệu Map Basemap

> Thư viện Vue.js để quản lý và chuyển đổi giữa các loại bản đồ nền (basemap) khác nhau

## 🚀 Giới thiệu

Map Basemap là một thư viện Vue.js cung cấp các component để quản lý và chuyển đổi giữa các loại bản đồ nền khác nhau. Thư viện hỗ trợ nhiều loại bản đồ nền bao gồm bản đồ vệ tinh, đường phố, địa hình và bản đồ tùy chỉnh.

## 📦 Cài đặt

### Vue

```bash
npm install @hungpvq/vue-map-core
```

### React

```bash
npm install @hungpvq/react-map-core
```

## 🎯 Tính năng

- ✅ **Nhiều bản đồ nền** - Hỗ trợ nhiều loại bản đồ nền khác nhau
- ✅ **Basemap controls** - Chuyển đổi dễ dàng giữa các bản đồ nền
- ✅ **Bản đồ nền tùy chỉnh** - Thêm bản đồ nền tùy chỉnh của riêng bạn
- ✅ **Thẻ bản đồ nền (Basemap cards)** - Thẻ chọn bản đồ nền trực quan
- ✅ **Thẻ tag bản đồ nền (Basemap tags)** - Phân loại bản đồ nền bằng các tag
- ✅ **Thiết kế responsive** - Giao diện thân thiện với thiết bị di động
- ✅ **Hỗ trợ TypeScript** - Hỗ trợ đầy đủ TypeScript
- ✅ **Vue 3 Composition API** - Sử dụng Vue 3 Composition API hiện đại
- ✅ **React** - Các component và hook thông qua `@hungpvq/react-map-core`

## 🚀 Cách sử dụng

<!--@include: ./examples/simple.md -->
<!--@include: ./examples/custom.md -->
<!--@include: ./examples/hook.md -->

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

    <!-- Các control bản đồ nền -->
    <BaseMapControl position="bottom-left" />
    <BaseMapTagControl position="bottom-left" />
  </Map>
</template>

<script setup lang="ts">
import { Map, ZoomControl, HomeControl } from '@hungpvq/vue-map-core';
import { BaseMapControl, BaseMapTagControl } from '@hungpvq/vue-map-core';
</script>
```

#### React

```tsx
import { Map, ZoomControl, HomeControl, BaseMapControl, BaseMapTagControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function App() {
  return (
    <Map
      mapId={mapId}
      onMapLoaded={onMapLoaded}
    >
      <ZoomControl position="top-right" />
      <HomeControl position="top-right" />
      <BaseMapControl position="bottom-left" />
      <BaseMapTagControl position="bottom-left" />
    </Map>
  );
}
```

### Kết hợp với quản lý Dataset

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
        <BaseMapCard :mapId="mapId" />
      </template>
    </LayerControl>
    <BaseMapControl position="bottom-left" />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { BaseMapControl, BaseMapCard } from '@hungpvq/vue-map-core';
import { LayerControl } from '@hungpvq/vue-map-dataset';
</script>
```

#### React

```tsx
import { Map, BaseMapControl, BaseMapCard } from '@hungpvq/react-map-core';
import { LayerControl } from '@hungpvq/react-map-dataset';
import '@hungpvq/react-map-core/style.css';

function App() {
  return (
    <Map
      mapId={mapId}
      onMapLoaded={onMapLoaded}
    >
      <LayerControl
        position="top-left"
        show
        endList={({ mapId }) => <BaseMapCard mapId={mapId} />}
      />
      <BaseMapControl position="bottom-left" />
    </Map>
  );
}
```
