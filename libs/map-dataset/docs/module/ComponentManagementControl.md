# Component Management Control

Render lớp UI phủ (overlay) mà các menu mở ra thông qua `addComponent` (trình chỉnh sửa style, chi tiết layer, chi tiết dataset, bảng thuộc tính, xuất dữ liệu, …). **Bắt buộc** phải có bên cạnh `LayerControl` / `IdentifyControl` / `DatasetControl` nếu các menu đó cần hiển thị hộp thoại.

**Events:** không có. Khi đóng hộp thoại, component sẽ tự gọi `removeComponent` của store ở bên trong.

## Props

<!--@include: ../../core/module/props.md-->

Không có props bổ sung. Chỉ cần `mapId` là đủ (được kế thừa từ `<Map>`).

## Vue

```vue
<template>
  <Map>
    <LayerControl
      position="top-left"
      show
    />
    <IdentifyControl position="top-right" />
    <DatasetControl position="top-left" />
    <ComponentManagementControl />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { LayerControl, IdentifyControl, DatasetControl, ComponentManagementControl } from '@hungpvq/vue-map-dataset';
</script>
```

## React

```tsx
<LayerControl position="top-left" show />
<ComponentManagementControl />
```

Cần `installMapApp` (hoặc `createDatasetRegistryPlugin`) để các key như `style-control`, `layer-detail`, `dataset-detail`, `attribute-table`, `layer-action-export-geo` có thể phân giải được.
