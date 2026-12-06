# Tạo một Dataset Leaf tùy chỉnh

Một leaf là node không có node con. Các loại tích hợp sẵn (`list`, `layer`, `source`, `identify`, `highlight`, `dataManagement`, `list-item`, `bound`, `menu`) đều đã được đặt trước — hãy chọn một `type` khác.

```typescript
import { createRootDataset, createDatasetLeaf } from '@hungpvq/map-dataset';

const root = createRootDataset('Root');
const leaf = {
  ...createDatasetLeaf('My leaf'),
  type: 'my-custom-type',
  addToMap(map) {
    // tùy chọn
  },
  removeFromMap(map) {
    // tùy chọn
  },
};
root.add(leaf);
```

`addToMap` / `removeFromMap` chạy khi dataset được thêm vào hoặc xóa khỏi bản đồ.

Menu và sự kiện (dùng cùng helper như list UI):

```typescript
import { createDatasetLeaf, createWithEventHelper } from '@hungpvq/map-dataset';
import { createWithMenuHelper, createMenuBuilder } from '@hungpvq/map-dataset/menu';

const menu = createWithMenuHelper();
const event = createWithEventHelper();

menu.addMenu(
  createMenuBuilder()
    .item()
    .setLocation('menu')
    .setName('Custom')
    .setClick(({ layer }) => {
      event.emit('customEvent', layer);
    })
    .build(),
);

const leaf = {
  ...createDatasetLeaf('My leaf'),
  type: 'my-custom-type',
  ...menu,
  ...event,
};
```

Xem [Menus](./with-helper-menu.md) và [Events](./with-helper-event.md).
