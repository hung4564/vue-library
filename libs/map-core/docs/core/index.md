# Tài liệu Map Core

> Chức năng bản đồ cốt lõi và các component được xây dựng trên MapLibre GL

## 🚀 Giới thiệu

Map Core cung cấp các component và tiện ích nền tảng để xây dựng bản đồ tương tác: `Map` container, các control điều hướng, cài đặt, hiển thị tọa độ, toàn màn hình, định vị và nhiều tính năng khác.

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

- ✅ **Map container** - Component bọc MapLibre GL chính (mỗi `mapId` một instance)
- ✅ **Control điều hướng** - Zoom, Home, Fullscreen, Geolocate
- ✅ **Control thông tin** - Tọa độ chuột, Cài đặt, bảng INFO bản đồ, theo dõi worker, menu ngữ cảnh chuột phải
- ✅ **Mở rộng CRS** - Tùy chọn CRS control và cài đặt hiển thị
- ✅ **Store / `getMap`** - Scoped stores + truy cập bản đồ từ `@hungpvq/map-core` — [map-store](./map-store.md)
- ✅ **Composable hooks** - `useMap`, `useShow` và nhiều hook khác
- ✅ **Hỗ trợ TypeScript** - Đầy đủ kiểu TypeScript
- ✅ **Vue 3 / React** - Framework wrapper trên nền `@hungpvq/map-core`

## Styles

Import CSS một lần ở entry của ứng dụng. Nếu chỉ dùng map-core, hãy import **cả** shared core và framework adapter:

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/vue-map-core/style.css';
```

```ts
import '@hungpvq/map-core/style.css';
import '@hungpvq/react-map-core/style.css';
```

Ứng dụng dùng Dataset cần bộ đầy đủ (`map-core` + `map-dataset` + framework adapters + `*-draggable`) — xem [Bắt đầu](../index.md).

## 🚀 Cách sử dụng

### Vue

```vue
<template>
  <Map
    :mapId="mapId"
    @mapLoaded="onMapLoaded"
  >
    <ZoomControl position="top-right" />
    <HomeControl position="top-right" />
    <FullScreenControl position="top-right" />
    <MouseCoordinatesControl position="bottom-right" />
    <WorkerControl position="top-left" />
    <MapContextMenuControl />
  </Map>

  <!-- Tùy chọn mở rộng -->
  <!-- <CrsControl position="bottom-right" /> -->
  <!-- <EventManagementControl position="top-right" /> -->
  <!-- <ActionControl position="top-right" /> -->
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Map, ZoomControl, HomeControl, FullScreenControl, MouseCoordinatesControl, MapContextMenuControl, WorkerControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';

const mapId = ref('map-core');

function onMapLoaded(map: any) {
  console.info('Map loaded:', map);
}
</script>
```

### React

```tsx
import { Map, ZoomControl, HomeControl, FullScreenControl, MouseCoordinatesControl, MapContextMenuControl, WorkerControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function App() {
  return (
    <Map
      mapId="map-core"
      onMapLoaded={(map) => console.info('Map loaded:', map)}
    >
      <ZoomControl position="top-right" />
      <HomeControl position="top-right" />
      <FullScreenControl position="top-right" />
      <MouseCoordinatesControl position="bottom-right" />
      <WorkerControl position="top-left" />
      <MapContextMenuControl />
    </Map>
  );
}
```

Mở / di chuyển / chạy các control từ code: [UniversalRegistry controls](./registry-controls.md).  
Đăng ký menu / UI components: [UniversalRegistry components](./registry-components.md).  
Thanh công cụ (loại, mở rộng, tràn): [Toolbar](./toolbar.md).  
Danh sách API ổn định: [Stable API](./stable-api.md).

Demo (Vue / React): [Vue `#/registry-control`](https://hung4564.github.io/demo-map/vue/#/registry-control) · [React `#/registry-control`](https://hung4564.github.io/demo-map/react/#/registry-control).
