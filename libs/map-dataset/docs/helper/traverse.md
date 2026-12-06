# Các helper duyệt cây (Tree helpers)

Import từ `@hungpvq/map-dataset` hoặc `@hungpvq/vue-map-dataset`.

```typescript
import { traverseTree, findAllComponentsByType, findPartByType, findRoot } from '@hungpvq/map-dataset';

traverseTree(root, (node, level) => {
  console.info(node.getName(), level);
});

traverseTree(root, visitor, { strategy: 'bfs' });

const lists = findAllComponentsByType(root, 'list');
const source = findPartByType(listNode, 'source');
const root = findRoot(listNode);
```

Các tùy chọn của `traverseTree`: `strategy: 'dfs' | 'bfs'`, `direction: 'ltr' | 'rtl'`, `check(node, level)` để dừng sớm.
