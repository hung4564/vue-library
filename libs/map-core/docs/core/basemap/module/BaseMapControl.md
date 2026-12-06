# BaseMap Control

## Trường hợp sử dụng

- Cho phép người dùng cuối chuyển đổi nhanh các lớp nền (đường phố/vệ tinh/tối).
- Cấu hình sẵn danh sách bản đồ nền được tuyển chọn để đồng nhất giữa các ứng dụng.

## Props

<!--@include: ../../module/props.md-->

và

| Prop              | Mô tả                                                                                                                        | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------ | -------- | ----------------- |
| `title`           |                                                                                                                              | `string`     | `false`  | ``                |
| `defaultBaseMap`  |                                                                                                                              | `string`     | `false`  | `Open Street Map` |
| `controlIcon`     |                                                                                                                              | `string`     | `false`  | ``                |
| `baseMaps`        | BaseMapItem[]                                                                                                                | `array`      | `false`  | ``                |
| `showOpacity`     | Hiển thị thanh trượt độ mờ (opacity) trong popup cài đặt                                                                     | `boolean`    | `false`  | `false`           |
| `allowAddBasemap` | Hiển thị ô **Add** trong lưới bản đồ nền (mở form nhập URL). Các ô tùy chỉnh sẽ hiển thị nút xóa trên ảnh thu nhỏ.            | `boolean`    | `false`  | `false`           |

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Events

| Event            | Payload   | Mô tả                              |
| ---------------- | --------- | ---------------------------------- |
| `basemap-change` | `Basemap` | Được kích hoạt khi bản đồ nền thay đổi |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { BaseMapControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
const baseMaps = [];
</script>

<template>
  <Map>
    <BaseMapControl :baseMaps="baseMaps" />
  </Map>
</template>
```

### React

```tsx
import { Map, BaseMapControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

const baseMaps = [];

<Map>
  <BaseMapControl baseMaps={baseMaps} />
</Map>;
```
