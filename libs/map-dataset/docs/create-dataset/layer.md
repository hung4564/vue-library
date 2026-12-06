# Layer

Các layer vẽ của MapLibre. Ghép cặp với một [source](./source.md) trên cùng dataset cha.

**Sự kiện:** không có (bật/tắt hiển thị và độ mờ đi qua [List UI](./list.md)).

## Factory

```ts
createMultiMapboxLayerComponent(name: string, layers?: BaseLayerSpec[])
```

`BaseLayerSpec` là `LayerSpecification` của MapLibre nhưng không bắt buộc `id` (nếu thiếu sẽ tự động gán id).

```ts
import { createMultiMapboxLayerComponent } from '@hungpvq/map-dataset';
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';

const layer = createMultiMapboxLayerComponent('cities', [new LayerSimpleMapboxBuild().setStyleType('point').setColor('#ff6b6b').build()]);

const multi = createMultiMapboxLayerComponent('mixed', [new LayerSimpleMapboxBuild().setStyleType('point').setColor('#ff6b6b').build(), new LayerSimpleMapboxBuild().setStyleType('line').setColor('#4ecdc4').build()]);
```

Hoặc truyền spec thô:

```ts
createMultiMapboxLayerComponent('fill', [
  {
    type: 'fill',
    paint: { 'fill-color': '#4ecdc4', 'fill-opacity': 0.4 },
  },
]);
```

Các phương thức trên node: `getAllLayerIds()`, `getLayers()`, `moveLayer(map, beforeId)`, `updateValue(map, value)`.

Trình chỉnh style từ menu ⋮ của danh sách dùng `getComponentUpdate()` → khóa registry `style-control`. Cần gắn [`ComponentManagementControl`](../module/ComponentManagementControl.md) để hộp thoại chỉnh style có thể mở ra.

Xem [`LayerSimpleMapboxBuild`](../module/LayerSimpleMapboxBuild.md) cho các kiểu `point` / `line` / `area` / `symbol`.
