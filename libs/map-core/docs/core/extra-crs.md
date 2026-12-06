# Extra CRS

## CrsControl

### Props

<!--@include: ./module/props.md-->

#### Events

#### Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

#### Cách sử dụng

##### Vue

```vue
<script setup lang="ts">
import { Map, CrsControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <CrsControl />
  </Map>
</template>
```

##### React

```tsx
import { Map, CrsControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <CrsControl />
</Map>;
```

---

## Cách sử dụng Store, Hook và thêm CRS

### 1. Sử dụng Store

CRS store quản lý danh sách các hệ quy chiếu tọa độ (CRS) khả dụng và lựa chọn hiện tại cho từng instance bản đồ.

**Import:**

```ts
// Vue
import { useMapCrsStore } from '@hungpvq/vue-map-core';

// React
import { useMapCrsStore } from '@hungpvq/react-map-core';
```

**Ví dụ:**

```ts
const store = useMapCrsStore(mapId);
// Lấy CRS hiện tại
console.info(store.crs);
// Lấy tất cả các mục CRS
console.info(store.items);
// Đặt CRS hiện tại
store.crs = '4326';
```

### 2. Sử dụng Hook

Các hook cung cấp cách tiếp cận reactive để làm việc với danh sách CRS và CRS hiện tại.

**Import:**

```ts
// Vue
import { useMapCrsItems, useMapCrsCurrent } from '@hungpvq/vue-map-core';

// React
import { useMapCrsItems, useMapCrsCurrent } from '@hungpvq/react-map-core';
```

**Cách dùng:**

```ts
// Làm việc với danh sách CRS
const { items, setItems } = useMapCrsItems(mapId);
// Làm việc với CRS hiện tại
const { item, setItem, isCrsDegree } = useMapCrsCurrent(mapId);

// Đặt CRS hiện tại theo mã EPSG
setItem('4326');

// Thêm một CRS mới vào danh sách
setItems([
  ...(Array.isArray(items) ? items : items.value),
  {
    name: 'Custom CRS',
    epsg: '9999',
    unit: 'meter',
    proj4js: '+proj=utm +zone=48 +datum=WGS84 +units=m +no_defs',
  },
]);
```

### 3. Thêm một CRS mới

Để thêm một CRS mới, chỉ cần thêm một đối tượng CRS mới vào mảng items và cập nhật store bằng `setItems`.

**Ví dụ:**

```ts
const newCrs = {
  name: 'Custom CRS',
  epsg: '9999',
  unit: 'meter',
  proj4js: '+proj=utm +zone=48 +datum=WGS84 +units=m +no_defs',
};
setItems([...(Array.isArray(items) ? items : items.value), newCrs]);
```

---

#### Tóm tắt

- Dùng `useMapCrsStore` để truy cập trực tiếp vào CRS store (CRS hiện tại, danh sách CRS).
- Dùng các hook `useMapCrsItems` và `useMapCrsCurrent` để quản lý CRS dạng reactive trong component.
- Thêm CRS mới bằng cách cập nhật mảng items với `setItems`.
