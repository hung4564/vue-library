# Các helper cho Legend

Gắn một khối legend vào một node list UI. Các component được đăng ký bởi `installMapApp` (hoặc `createDatasetRegistryPlugin`).

UI legend tích hợp sẵn nằm trong các module **lá (leaf)** của adapter (`Legend/parts/*`, `Legend/MultiLegend`) — các plugin import trực tiếp các đường dẫn đó (không có barrel `modules/Legend/index`).

**Events:** không có (dữ liệu thuần túy + UI).

## `createLegend(type, value)`

| `type`     | `value`                                                       |
| ---------- | ------------------------------------------------------------- |
| `'color'`  | `{ text: string, color: string }`                             |
| `'text'`   | `{ text: string, value: string }`                             |
| `'linear'` | `{ text: string, items: { color: string, value: string }[] }` |

```ts
import { createLegend } from '@hungpvq/map-dataset/menu';

createLegend('color', { text: 'Fill', color: '#4ecdc4' });
createLegend('text', { text: 'Class', value: 'urban' });
createLegend('linear', {
  text: 'Density',
  items: [
    { value: 'low', color: '#fff' },
    { value: 'high', color: '#000' },
  ],
});
```

Trả về `{ componentKey: 'legend-color' | 'legend-text' | 'legend-linear', attr: { value } }`.

## `createMultiLegend(items)`

Nhiều legend xếp chồng lên nhau.

```ts
import { createMultiLegend } from '@hungpvq/map-dataset/menu';
import { createDatasetPartListViewUiComponentBuilder } from '@hungpvq/map-dataset';

const list = createDatasetPartListViewUiComponentBuilder('Layer')
  .configInitShowLegend()
  .setLegend(
    createMultiLegend([
      { type: 'color', value: { text: 'Fill', value: '#4ecdc4' } },
      { type: 'text', value: { text: 'Name', value: 'District' } },
      {
        type: 'linear',
        value: {
          text: 'Scale',
          items: [
            { value: '1', color: '#fff' },
            { value: '2', color: '#000' },
          ],
        },
      },
    ]),
  )
  .build();
```

`createLegend('color', …)` có kiểu `{ text, color }`. Ô màu đọc `color`; một chuỗi `value` tùy chọn sẽ được hiển thị bên cạnh nó. Các bản demo thường truyền `{ text, value: '#hex' }` trong `createMultiLegend`.
