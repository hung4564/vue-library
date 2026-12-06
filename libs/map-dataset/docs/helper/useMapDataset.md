# useMapDataset

Store cho các dataset trên một bản đồ.

## Vue: truyền vào một map id dạng reactive

```ts
const { mapId } = useMap(props);
// ✅ theo dõi inject / props.mapId khi sẵn sàng
const { addDataset, datasetVersion } = useMapDataset(mapId);

// ❌ đóng băng id tại lúc setup — LayerControl vẫn ở trên store rỗng
const { addDataset } = useMapDataset(mapId.value);
```

Hãy ưu tiên truyền ref/computed/`() => mapId` (cùng ý tưởng với việc React rebind khi `mapId` thay đổi). Chỉ dùng chuỗi map id thực tế cho các lời gọi mệnh lệnh một lần từ `@mapLoaded` / `onMapLoaded` (không có Vue effect scope — chúng không đăng ký listener dài hạn cho store; các UI host trong `setup()` subscribe thông qua `datasetVersion`).

## Reactivity (Vue + React)

Domain bag (`MapDatasetStore` trên `map:core[mapId].dataset`) là một **plain object** — không phải Vue `ref` / React state. Các thay đổi đi qua `DatasetService` + `notifyMapDatasetStore(store)` (tăng `store.version` và gọi `store.listeners`).

`useMapDataset` subscribe vào các listener đó và expose **`datasetVersion`**. Các List UI phải phụ thuộc vào giá trị đó — **không** `watch(getDatasetIds())` hoặc mặc định rằng `getDatasetIds().value` là một Vue Ref (các id thường bị thay đổi trực tiếp trên cùng một tham chiếu mảng).

| Framework | `datasetVersion` | Cách dùng điển hình                                                                                               |
| --------- | ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| Vue       | `Ref<number>`    | `watch([datasetVersion, mapId], refresh, { immediate: true })` hoặc `void datasetVersion.value` bên trong `computed` |
| React     | `number`         | `useEffect(..., [datasetVersion])` hoặc đọc nó trong lúc render                                                   |

Các host tích hợp sẵn (`LayerControl` / `LayerList`, `DatasetControl`, `IdentifyControl`, …) đã tuân theo cơ chế này. Các List UI tùy chỉnh cũng nên làm tương tự.

## API

```ts
const { addDataset, removeDataset, removeComponent, getDatasets, getDatasetIds, getAllComponentsByType, getStoreDataset, setMapId, datasetVersion } = useMapDataset(mapId);
```

| Phương thức                       | Vai trò                                                                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `addDataset(dataset)`             | Thêm cây vào bản đồ (tuân thủ `dependsOn`); thông báo cho các listener                                                      |
| `removeDataset(dataset)`          | Xóa cây khỏi bản đồ; thông báo cho các listener                                                                             |
| `removeComponent(node)`           | Xóa một node (ví dụ một dòng trong danh sách); tuân thủ `deletePolicy` của component (xem [DeletePolicy](./delete-policy.md)); thông báo cho các listener |
| `getDatasets()`                   | Các root dataset (snapshot)                                                                                                 |
| `getDatasetIds()`                 | Box plain `{ value: string[] }` chứa các root id (không reactive theo framework)                                            |
| `getAllComponentsByType<T>(type)` | ví dụ `'list'`, `'identify'`                                                                                                |
| `getStoreDataset()`               | `MapDatasetStore` hiện tại hoặc `undefined`                                                                                 |
| `setMapId(id)`                    | Gắn (bind) sau khi mount                                                                                                    |
| `datasetVersion`                  | Tăng khi gọi `notifyMapDatasetStore` — dùng để kích hoạt cập nhật List UI                                                   |

```ts
function onMapLoaded(map: MapSimple) {
  const { addDataset } = useMapDataset(map.id);
  addDataset(createRootDataset('Sample'));
}
```

### Vue — làm mới một danh sách tùy chỉnh

```ts
const { mapId } = useMap(props);
const { getDatasets, datasetVersion } = useMapDataset(mapId);
watch(
  [datasetVersion, mapId],
  () => {
    views.value = getDatasets();
  },
  { immediate: true },
);
```

### React — làm mới một danh sách tùy chỉnh

```ts
const { getDatasets, datasetVersion } = useMapDataset(mapId);
useEffect(() => {
  setViews(getDatasets());
}, [datasetVersion, getDatasets]);
```

**Events:** không có. Đăng ký lắng nghe các sự kiện của list-node (`toggleShow`, `changeOpacity`) — xem [Events](../create-dataset/with-helper-event.md).

Xem thêm [Map store](/map/core/map-store) (`MAP_DATASET_STORE_KEY` / `ensureMapDatasetStore` / `notifyMapDatasetStore`).
