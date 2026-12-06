# 📚 MeasurementControl

## Trường hợp sử dụng

- Đo khoảng cách/diện tích phục vụ công tác lập kế hoạch và báo cáo.
- Cung cấp công cụ đo đạc nhanh ngay trên màn hình mà không cần rời khỏi khung nhìn bản đồ.

Component `MeasurementControl` cung cấp giao diện người dùng để đo khoảng cách, diện tích và góc trên bản đồ. Component có khả năng cấu hình cao, hỗ trợ các hành động tùy chỉnh, nhiều đơn vị đo và event hook để tích hợp với logic ứng dụng của bạn.

## Kiến trúc (host mỏng)

Phần điều phối nằm trong **`createMeasurementSession`** ổn định (`@hungpvq/map-core/measurement`): chuyển đổi chế độ, các hành động Measure*, MapView / MarkerView / FormView, sự kiện click → tọa độ, destroy. Khởi tạo source/layer MapLibre sử dụng **`createMeasurementMapView`** / **`createMeasurementMapViewLayers`**. Các hàm hỗ trợ tải xuống GeoJSON (**`draftCoordinatesToFeature`**, **`buildMeasurementGeojsonDownload`**) được dùng bởi trường hình học trong phần cài đặt. Các adapter chỉ đăng ký hình ảnh đo lường, kết nối EventClick + thanh công cụ/registry và host popup cài đặt.

## Props

<!--@include: ../../core/module/props.md-->

và

| Prop      | Kiểu dữ liệu          | Mặc định | Mô tả                             |
| --------- | --------------------- | -------- | --------------------------------- |
| `actions` | `MeasureActionItem[]` | `[]`     | Các hành động đo lường tùy chỉnh  |

## Kiểu dữ liệu

```typescript
interface MeasureActionItem {
  title: string;
  handle: (data: { handler: MeasurementHandleType; measurementType?: string; coordinates?: CoordinatesNumber[]; clear: () => void; reset: () => void; onFlyTo: () => void }) => void;
  icon: any;
  type: string;
  show?: (data: { handler: MeasurementHandleType; measurementType?: string; status: 'select' | 'handle' }) => boolean;
  isActive?: () => boolean;
  disabled?: (data: { coordinates?: CoordinatesNumber[] }) => boolean;
  index?: number;
}
```

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { MeasurementControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <MeasurementControl />
  </Map>
</template>
```

### React

```tsx
import { Map, MeasurementControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <MeasurementControl />
</Map>;
```
