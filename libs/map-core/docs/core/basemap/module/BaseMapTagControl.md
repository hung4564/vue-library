# BaseMap Tag Control

## Trường hợp sử dụng

- Hiển thị các tag có thể nhấp để chuyển đổi bản đồ nền cùng hàng với các control khác.
- Sử dụng khi không gian bị giới hạn và cần một bộ chuyển đổi nhỏ gọn.

## Props

<!--@include: ../../module/props.md-->

và

| Prop             | Mô tả         | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định  |
| ---------------- | ------------- | ------------ | -------- | ----------------- |
| `defaultBaseMap` |               | `string`     | `false`  | `Open Street Map` |
| `baseMaps`       | BaseMapItem[] | `array`      | `false`  | ``                |

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Events

| Event            | Payload   | Mô tả                                  |
| ---------------- | --------- | -------------------------------------- |
| `basemap-change` | `Basemap` | Được kích hoạt khi bản đồ nền thay đổi |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { BaseMapTagControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
const baseMaps = [];
</script>

<template>
  <Map>
    <BaseMapTagControl :baseMaps="baseMaps" />
  </Map>
</template>
```

### React

```tsx
import { Map, BaseMapTagControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

const baseMaps = [];

<Map>
  <BaseMapTagControl baseMaps={baseMaps} />
</Map>;
```
