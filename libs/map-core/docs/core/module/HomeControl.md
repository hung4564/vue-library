# HomeControl

## Mục đích sử dụng

- Đặt lại góc nhìn về tâm/mức zoom định sẵn để điều hướng nhất quán.
- Cung cấp nút “quay về vùng bao ban đầu” sau khi người dùng kéo/phóng to thu nhỏ bản đồ.

## Props

<!--@include: ./props.md-->

và

| Prop     | Mô tả | Kiểu              | Bắt buộc | Giá trị mặc định |
| -------- | ----- | ----------------- | -------- | ---------------- |
| `zoom`   |       | `number`          | `false`  | -                |
| `center` |       | `[number,number]` | `false`  | -                |

## Sự kiện

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, HomeControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <HomeControl />
  </Map>
</template>
```

### React

```tsx
import { Map, HomeControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <HomeControl />
</Map>;
```
