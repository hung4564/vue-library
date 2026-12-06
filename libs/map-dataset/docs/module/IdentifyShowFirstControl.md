# Identify Show First Control

Khi nhấp vào bản đồ, nhận diện kết quả trúng đầu tiên và chạy identify resolver (mặc định: show-detail / attribute-table khi khả dụng). Không có nút trên thanh công cụ. Cần có các node identify trên dataset (xem [Identify](../create-dataset/identify.md)).

**Chính sách hủy (giống với phiên Identify):** mỗi lần nhấp sẽ hủy `runIdentifyShowFirst` đang chạy trước đó thông qua `AbortController` và truyền vào một `requestId` mới. Lần nhấp mới hơn sẽ thắng; các lần chạy bị hủy không cập nhật result panel. Khi unmount sẽ hủy và xóa trạng thái loading.

UI khi trúng kết quả tuân theo `onSingle` / `onMultiple` của từng node identify (xem resolver của [IdentifyControl](./IdentifyControl.md)). Hãy mount [`IdentifyControl`](./IdentifyControl.md) / result panel khi chính sách mở result panel.

## Props

<!--@include: ../../core/module/props.md-->

Không có props riêng cho control ngoài các map props dùng chung.

**Events:** không có.

## Vue

```vue
<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { IdentifyShowFirstControl, ComponentManagementControl } from '@hungpvq/vue-map-dataset';
</script>

<template>
  <Map>
    <IdentifyShowFirstControl />
    <ComponentManagementControl />
  </Map>
</template>
```

## React

```tsx
<IdentifyShowFirstControl />
<ComponentManagementControl />
```
