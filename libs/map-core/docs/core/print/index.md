# Map Print

> Thư viện Vue.js để in bản đồ với các tùy chọn có thể tùy chỉnh

## 🚀 Giới thiệu

Map Print là thư viện Vue.js cung cấp các component để in bản đồ với các tùy chọn có thể tùy chỉnh. Thư viện hỗ trợ in bản đồ ở nhiều định dạng khác nhau, bố cục tùy chỉnh và các tùy chọn in nâng cao.

## 📦 Cài đặt

Chức năng Print hiện là một phần của `@hungpvq/vue-map-core` / `@hungpvq/react-map-core`. Không cần cài đặt riêng.

### Vue

```bash
npm install @hungpvq/vue-map-core
```

```bash
yarn add @hungpvq/vue-map-core
```

### React

```bash
npm install @hungpvq/react-map-core
```

```bash
yarn add @hungpvq/react-map-core
```

## 🎯 Tính năng

- ✅ **Print controls** - Các nút điều khiển in dễ sử dụng
- ✅ **Bố cục tùy chỉnh** - Tùy chỉnh bố cục bản in
- ✅ **Nhiều định dạng** - Hỗ trợ nhiều định dạng in khác nhau
- ✅ **Xem trước khi in** - Xem trước bản in trước khi xuất
- ✅ **Tùy chọn nâng cao** - Các thiết lập in nâng cao
- ✅ **Hỗ trợ xuất tệp** - Xuất ra PDF và hình ảnh
- ✅ **Cắt vùng + DPR** - Xuất tệp tuân theo vùng cắt in được và `devicePixelRatio` (có giới hạn trần)
- ✅ **Hình ảnh Clipboard** - `copyImageDataUrl` / InfoControl “Copy image”
- ✅ **Hỗ trợ TypeScript** - Hỗ trợ đầy đủ TypeScript
- ✅ **Vue 3 Composition API** - Sử dụng Vue 3 Composition API hiện đại

## Ghi chú xuất tệp

- Ảnh chụp bản đồ chờ bản đồ ở trạng thái nghỉ (idle) và các tile đã tải xong thông qua `waitMapIdleAndTiles`.
- Các tiện ích in hỗ trợ văn bản watermark tùy chọn và kích thước xuất có nhận biết DPI.

## 🚀 Cách sử dụng cơ bản

### Print Control cơ bản

#### Vue

```vue
<template>
  <Map @mapLoaded="onMapLoaded">
    <PrintControl />
  </Map>
</template>

<script setup lang="ts">
import { Map } from '@hungpvq/vue-map-core';
import { PrintControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';

function onMapLoaded(map: any) {
  console.info('Map loaded:', map);
}
</script>
```

#### React

```tsx
import { Map, PrintControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

function onMapLoaded(map: any) {
  console.info('Map loaded:', map);
}

<Map onMapLoaded={onMapLoaded}>
  <PrintControl />
</Map>;
```

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Vui lòng thực hiện:

1. Fork kho lưu trữ
2. Tạo một nhánh tính năng (feature branch)
3. Commit các thay đổi của bạn
4. Push lên nhánh đó
5. Tạo một Pull Request

## 📄 Giấy phép

Giấy phép MIT

## 🔗 Liên kết

- **[Kho lưu trữ GitHub](https://github.com/hung4564/vue-library)**
- **[Tài liệu](/)**
- **[Báo lỗi / Issues](https://github.com/hung4564/vue-library/issues)**
