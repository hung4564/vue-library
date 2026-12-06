# Extra Image

## Cách sử dụng

```ts
import { useMapImage } from '@hungpvq/vue-map-core';
```

## imageStore

```ts
import { useMapImage } from '@hungpvq/vue-map-core';
const imageHandle = useMapImage()
imageHandle.addImage(
  mapId: string,
  key: string,
  image_url: string,
  option: any = {}
): Promise<void>
```

---

## Cách sử dụng Store & Hook

### 1. Sử dụng Store (`useMapImage`)

Store `useMapImage` cung cấp các phương thức để quản lý hình ảnh cho từng instance bản đồ thông qua `mapId`.

**Import:**

```ts
import { useMapImage } from '@hungpvq/vue-map-core';
```

**API:**

```ts
const imageHandle = useMapImage();

imageHandle.addImage(
  mapId: string,
  key: string,
  image_url: string,
  option: any = {}
): Promise<void>
```

**Ví dụ:**

```ts
const imageHandle = useMapImage();
await imageHandle.addImage('map1', 'custom-marker', 'https://example.com/marker.png', { pixelRatio: 2 });
```

### 2. Sử dụng Hook (`useMapImages`)

Hook `useMapImages` cung cấp cách tiếp cận reactive để làm việc với tất cả hình ảnh của một bản đồ cụ thể.

**Import:**

```ts
import { useMapImages } from '@hungpvq/vue-map-core';
```

**Cách dùng:**

```ts
const { images, reload, toDataURL } = useMapImages(mapId);

// `images` là một reactive object chứa tất cả hình ảnh của bản đồ
// Có thể gọi `reload()` để làm mới danh sách hình ảnh
// `toDataURL(id, imageData)` chuyển đổi một hình ảnh sang data URL
```

**Ví dụ:**

```ts
import { useMapImages } from '@hungpvq/vue-map-core';

const { images, reload, toDataURL } = useMapImages('map1');

// Truy cập tất cả hình ảnh
console.info(images.value);

// Tải lại danh sách hình ảnh khi cần
reload();

// Chuyển đổi một hình ảnh sang data URL
const dataUrl = toDataURL('custom-marker', images.value['custom-marker']);
```

**Giải thích:**

- `useMapImage(mapId)` cung cấp các phương thức để thêm hình ảnh vào bản đồ.
- `useMapImages(mapId)` cung cấp danh sách reactive tất cả hình ảnh và các phương thức tiện ích để xử lý hình ảnh.

---

#### Tóm tắt

- Dùng `useMapImage` cho các thao tác store trực tiếp (thêm hình ảnh vào bản đồ).
- Dùng `useMapImages` để xử lý hình ảnh dạng reactive trong component (liệt kê, tải lại, chuyển đổi hình ảnh).
