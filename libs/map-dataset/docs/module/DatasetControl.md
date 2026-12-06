# Dataset Control

Thanh bên (sidebar) hiển thị các root dataset: mở chi tiết, xóa một dataset.

**Không** phát ra các sự kiện Vue/React. UI chi tiết được mở thông qua `ComponentManagementControl` (`dataset-detail`).

Các dòng trong danh sách root tự làm mới thông qua `useMapDataset().datasetVersion` — xem [useMapDataset](../helper/useMapDataset.md).

## Props

<!--@include: ../../core/module/props.md-->

| Prop   | Kiểu      | Mặc định | Tác dụng   |
| ------ | --------- | -------- | ---------- |
| `show` | `boolean` | —        | Mở panel   |

**Events:** không có.

## Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { DatasetControl, ComponentManagementControl } from '@hungpvq/vue-map-dataset';
import '@hungpvq/map-core/style.css';
import '@hungpvq/map-dataset/style.css';
import '@hungpvq/vue-map-core/style.css';
import '@hungpvq/vue-map-dataset/style.css';
import '@hungpvq/vue-draggable/style.css';
</script>

<template>
  <Map>
    <DatasetControl
      position="top-left"
      show
    />
    <ComponentManagementControl />
  </Map>
</template>
```

## React

```tsx
<DatasetControl position="top-left" show />
<ComponentManagementControl />
```
