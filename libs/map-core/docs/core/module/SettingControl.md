# SettingControl

## Mục đích sử dụng

- Cung cấp panel cài đặt nhanh để bật/tắt các tùy chọn bản đồ (nhãn, 3D, style).
- Gom nhóm các control nâng cao vào một menu duy nhất để giảm rối giao diện.

## Props

<!--@include: ./props.md-->

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, SettingControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <SettingControl />
  </Map>
</template>
```

### React

```tsx
import { Map, SettingControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <SettingControl />
</Map>;
```
