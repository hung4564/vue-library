# LayerSimpleMapboxBuild

Đặc tả layer MapLibre dạng fluent: `point` (circle), `line`, `area` (fill), `symbol`.

```typescript
import { LayerSimpleMapboxBuild } from '@hungpvq/map-dataset/style';
import { createMultiMapboxLayerComponent, createRootDataset } from '@hungpvq/map-dataset';

const spec = new LayerSimpleMapboxBuild().setStyleType('point').setColor('#ff6b6b').setOpacity(0.8).build();

const layer = createMultiMapboxLayerComponent('sample-layer', [spec]);
createRootDataset('Sample').add(layer);
```

| Phương thức                                             | Vai trò                |
| ------------------------------------------------------- | ---------------------- |
| `setStyleType('point' \| 'line' \| 'area' \| 'symbol')` | Loại layer             |
| `setColor`                                              | Màu tô (paint color)   |
| `setOpacity`                                            | Độ mờ (paint opacity)  |
| `setFilter`                                             | Bộ lọc MapLibre        |
| `build()`                                               | Đặc tả không có `id`   |

Raster: `new LayerRasterMapboxBuild().build()` → `{ type: 'raster' }`.

Truyền đặc tả vào `createMultiMapboxLayerComponent` (xem [layer](../create-dataset/layer.md)).
