# MapLegend Control

## Trường hợp sử dụng

- Hiển thị chú giải động dựa trên các layer đang bật và hệ thống ký hiệu (symbology).
- Cung cấp hướng dẫn theo ngữ cảnh cho màu sắc, đường nét và ký hiệu trên bản đồ.

## Props

<!--@include: ../../core/module/props.md-->

## Slots

| Tên       | Mô tả                              |
| --------- | ---------------------------------- |
| `default` | Slot nội dung chú giải tùy chỉnh   |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { LegendControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <LegendControl />
  </Map>
</template>
```

### React

```tsx
import { Map, LegendControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <LegendControl />
</Map>;
```
