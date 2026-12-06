# Tài liệu Map Measurement

> Công cụ đo khoảng cách, diện tích, bán kính và góc cho ứng dụng bản đồ Vue và React

## Giới thiệu

Measurement nằm trong `@hungpvq/map-core/measurement` (`createMeasurementSession`, các layer MapView, hàm hỗ trợ tải xuống GeoJSON, đơn vị đo) cùng với các host mỏng `MeasurementControl` trên `@hungpvq/vue-map-core` và `@hungpvq/react-map-core`. Sử dụng nó để đo khoảng cách / diện tích / góc / bán kính có độ chính xác cao trên bản đồ MapLibre, thêm hành động tùy chỉnh, tùy chọn đơn vị đo và xuất GeoJSON.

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

- ✅ **Đo khoảng cách** – Đo khoảng cách giữa các điểm
- ✅ **Đo diện tích** – Tính diện tích của đa giác (polygon)
- ✅ **Đo bán kính** – Tâm + điểm biên (bán kính + chu vi)
- ✅ **Đo góc và góc phương vị (bearing)** – Đo góc phương vị và góc tạo bởi ba điểm
- ✅ **Tùy chọn đơn vị** – Khoảng cách (auto/m/km/ft/mi) và diện tích (auto/m²/km²/ha/acre) trong popup cài đặt
- ✅ **Hành động tùy chỉnh (Custom actions)** – Mở rộng công cụ đo lường với các hành động của riêng bạn
- ✅ **Độ chính xác cao** – Tính toán chính xác bằng Turf.js
- ✅ **Hỗ trợ xuất dữ liệu** – Tải xuống hình học đo đạc dưới dạng GeoJSON (`buildMeasurementGeojsonDownload`)
- ✅ **Hỗ trợ TypeScript** – Đầy đủ kiểu dữ liệu TypeScript
- ✅ **Vue + React** – Cùng control id; điều phối qua `createMeasurementSession` ổn định

## Cách sử dụng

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

    <!-- Measurement controls -->
    <MeasurementControl position="top-right" />
  </Map>
</template>

<script setup lang="ts">
import { Map, ZoomControl, HomeControl } from '@hungpvq/vue-map-core';
import { MeasurementControl } from '@hungpvq/vue-map-core';
</script>
```

#### React

```tsx
import { Map, ZoomControl, HomeControl, MeasurementControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map
  mapId={mapId}
  onMapLoaded={onMapLoaded}
>
  <ZoomControl position="top-right" />
  <HomeControl position="top-right" />
  <MeasurementControl position="top-right" />
</Map>;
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
        <MeasurementControl :mapId="mapId" />
      </template>
    </LayerControl>
    <MeasurementControl position="top-right" />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { MeasurementControl } from '@hungpvq/vue-map-core';
import { LayerControl } from '@hungpvq/vue-map-dataset';
</script>
```

#### React

```tsx
import { Map, MeasurementControl } from '@hungpvq/react-map-core';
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
    endList={({ mapId }) => <MeasurementControl mapId={mapId} />}
  />
  <MeasurementControl position="top-right" />
</Map>;
```

### Ghi chú sử dụng

- Các chế độ: điểm (point), khoảng cách (distance), diện tích (area), góc phương vị (azimuth), **góc (angle)** (3 điểm) và **bán kính (radius)** (hành động thanh công cụ `radius` / `angle`).
- Mở popup cài đặt đo lường để chọn đơn vị khoảng cách/diện tích ưu tiên (`setMeasurementDistanceUnit` / `setMeasurementAreaUnit` trên `@hungpvq/map-core/measurement`). Giá trị `auto` giữ nguyên ngưỡng m/km và m²/km² trước đây.
- Bạn có thể truyền các hành động tùy chỉnh qua prop `actions` để mở rộng quy trình đo lường (ví dụ: xuất dữ liệu, thêm vào layer).
- Phần điều phối nằm ở **`createMeasurementSession`** ổn định; việc khởi tạo source/layer lớp phủ sử dụng **`createMeasurementMapView`**. Các adapter đăng ký hình ảnh đo lường, kết nối EventClick + thanh công cụ/registry và host popup cài đặt. Xem [MeasurementControl](./module/MeasurementControl.md).

## Liên kết

- **[Kho lưu trữ GitHub](https://github.com/hung4564/vue-library)**
- **[Tài liệu](/)**
- **[Báo lỗi / Issues](https://github.com/hung4564/vue-library/issues)**
