# Events

Các node dataset có thể phát ra sự kiện định kiểu sẵn. List UI đã có sẵn helper này; các leaf tùy chỉnh cũng có thể thêm vào.

**Không có Vue `emit` / React callback prop** trên các map control cho dữ liệu layer. Hãy lắng nghe trực tiếp trên **node dataset**.

## Sự kiện của List UI

```ts
type EventIListViewUI = {
  toggleShow: { show: boolean; dataset: IListViewUI; mapId: string };
  changeOpacity: { opacity: number; dataset: IListViewUI; mapId: string };
};
```

```ts
const list = createDatasetPartListViewUiComponentBuilder('Layer').build();

list.on('toggleShow', ({ show, dataset, mapId }) => {
  console.log(mapId, dataset.getName(), show);
});

list.on('changeOpacity', ({ opacity, mapId }) => {
  console.log(mapId, opacity);
});

list.off('toggleShow', handler); // hủy lắng nghe tùy chọn
```

`LayerControl` khi bật/tắt hiển thị hoặc kéo thanh độ mờ sẽ gọi các sự kiện này bên trong.

## Leaf tùy chỉnh

```ts
import { createDatasetLeaf, createWithEventHelper } from '@hungpvq/map-dataset';

type MyEvents = { saved: { id: string } };

const event = createWithEventHelper<MyEvents>();

const leaf = {
  ...createDatasetLeaf('My leaf'),
  type: 'my-custom-type',
  ...event,
};

leaf.on('saved', ({ id }) => console.log(id));
leaf.emit('saved', { id: '1' });
```

`addDatasetWithEvent(parent)` sao chép các hàm `on` / `off` / `emit` tương tự lên một node có sẵn.

Xem [Custom leaf](./custom-leaf.md).
