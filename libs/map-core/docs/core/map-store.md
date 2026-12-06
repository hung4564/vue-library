# Map store & `getMap`

Mỗi **`mapId`** giữ **một** MapLibre instance tại một thời điểm (một shell / một bản đồ đang hoạt động). Có thể tái sử dụng lại id sau khi gọi `removeMap` thông qua một lần `initMap` mới; gọi `initMap` trong khi một instance khác đang sở hữu id đó sẽ ném lỗi `MapInitializationError`.

## Gói nào export gì

| Nhiệm vụ                                                                                                                                                                                                                                         | Gói / entry                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `getMap`, `subscribeMapReady`, `registerMapAccessor`, `registerMapReadySubscriber`, `registerMapStoreCleanup`, `MAP_PLATFORM_HOST`, `listMapPlatformHosts`, `MAP_PLATFORM_REGISTRY_METHOD`, `MapStoreManager`, `MAP_STORE_KEY`, `hasMapInstance` | `@hungpvq/map-core`                                 |
| Tính năng theo domain (basemap, crs, event, image, legend, measurement, menu, print, theme, toolbar)                                                                                                                                             | `@hungpvq/map-core/<domain>`                        |
| Helper chạy trong worker                                                                                                                                                                                                                         | `@hungpvq/map-core/worker`                          |
| `createMapScopedStore`, `destroyMapScopedStore`, `getStore`, `addStore`, `useMapContainer`                                                                                                                                                       | `@hungpvq/vue-map-core` / `@hungpvq/react-map-core` |

Các adapter **không** re-export `getMap` hay giao thức domain. Ứng dụng import các platform API từ `@hungpvq/map-core` và feature API từ subpath tương ứng (xem [Stable API](./stable-api.md)).

## Truy cập bản đồ

```ts
import { getMap, subscribeMapReady } from '@hungpvq/map-core';
import type { MapSimple } from '@hungpvq/map-core';

const map = getMap('map-1'); // MapSimple | undefined

getMap('map-1', (map: MapSimple) => {
  // Chạy ngay nếu đã sẵn sàng, hoặc khi MapStoreManager phát sự kiện READY
});

// Ưu tiên dùng khi bạn cần hủy chờ (unmount / destroy):
const unsubscribe = subscribeMapReady('map-1', (map) => {
  // …
});
unsubscribe();
```

Shell `Map` của Vue / React đăng ký accessor qua `registerMapAccessor` / `registerMapReadySubscriber` và gọi `initMap` / `removeMap` thông qua `useMapContainer`.

Các platform accessor được lưu dưới dạng **phương thức toàn cục của UniversalRegistry** dưới các khóa dành riêng (`MAP_PLATFORM_REGISTRY_METHOD.*`, ví dụ `__platform.getMap`). Chúng nằm trong túi `map:registry:global` dùng chung — `clearMap` / `removeMap` **không** xóa chúng — nên các bản sao gói bị trùng lặp vẫn dùng chung một kết nối.

**`registerMapAccessor` / `registerMapReadySubscriber` / `registerMapStoreCleanupRegistrar`:** nhận tùy chọn `{ hostId }` (ví dụ `MAP_PLATFORM_HOST.VUE_MAP_CORE` / `REACT_MAP_CORE`). Cùng `hostId` chỉ thay thế chính host đó (tăng version); các host khác nhau **cùng tồn tại** — `getMap` / READY tổng hợp sẽ duyệt qua các host cho đến khi tìm thấy bản đồ. Trả về `{ hostId, version, unregister }`. Nên dùng một framework host cho mỗi ứng dụng; các trang đa host sẽ không còn bị ghi đè ngầm theo kiểu last-writer-wins.

## Scoped stores

**Nguồn chân lý duy nhất (Source of truth):** các túi theo từng `mapId` nằm dưới khóa tiến trình `map:core` (`getMapCoreRootStore`). Trạng thái giao thức domain được tạo qua **`registerMapDomainStoreFactory` + `ensureMap*Store`** (khởi tạo lazy ở lần dùng đầu tiên). Các adapter **không** được `addStore` / tự tạo factory thứ hai cho các khóa đã có domain factory.

Sử dụng các giá trị `MAP_STORE_KEY` đã tài liệu hóa cho trạng thái tính năng của **map-core**:

| Khóa                  | Giá trị               | Truy cập                                              |
| --------------------- | --------------------- | ----------------------------------------------------- |
| `MITT`                | `mitt`                | `ensureMapMitt`                                       |
| `EVENT`               | `event`               | `ensureMapEventStore`                                 |
| `IMAGE`               | `image`               | `ensureMapImageStore`                                 |
| `TOOLBAR`             | `toolbar`             | `ensureMapToolbarStore`                               |
| `LANG`                | `lang`                | `ensureMapLangStore` / `ensureMapLocaleApi`           |
| `CRS`                 | `crs`                 | `ensureMapCrsStore`                                   |
| `PRINT`               | `print`               | `ensureMapPrintStore`                                 |
| `BASEMAP`             | `basemap`             | `ensureMapBaseMapStore`                               |
| `RESOLVER`            | `resolver`            | ghi đè theo từng bản đồ qua `createMapCoreMetaRegistry` |
| `CONTROLS`            | `controls`            | `UniversalRegistry.registerControl` / `getControl`    |
| `CONTROL_LAYOUT`      | `control-layout`      | `ensureControlLayout` / `setControlLayout` / …        |
| `CONTROL_AUTO_BUTTON` | `control-auto-button` | `registerControlAutoButton` / `getControlAutoButton`  |
| `REGISTRY_MAPS`       | `registry-maps`       | `UniversalRegistry.register*ForMap` / `getMethod` / … |

Các gói domain sở hữu thêm các khóa khác trên **cùng** túi `map:core[mapId]`:

| Khóa        | Chủ sở hữu             | Hằng số / truy cập                                |
| ----------- | ---------------------- | ------------------------------------------------- |
| `'dataset'` | `@hungpvq/map-dataset` | `MAP_DATASET_STORE_KEY` / `ensureMapDatasetStore` |
| `'draw'`    | `@hungpvq/map-draw`    | `MAP_DRAW_STORE_KEY` / `ensureMapDrawStore`       |

Túi Dataset (`MapDatasetStore`) là một object **thuần** (`datasets`, `datasetIds: { value }`, `allLayerShow`, `version`, `listeners`). **Không** đặt Vue/React refs vào bên trong nó. Sau khi thay đổi dữ liệu, hãy gọi `notifyMapDatasetStore(store)`; `useMapDataset` của Vue/React cung cấp `datasetVersion` cho UI — xem [useMapDataset](/map/dataset/helper/useMapDataset).

```ts
import { ensureMapCrsStore } from '@hungpvq/map-core/crs';
import { ensureMapDatasetStore } from '@hungpvq/map-dataset';
import { ensureMapDrawStore } from '@hungpvq/map-draw';

const crs = ensureMapCrsStore(mapId);
const datasets = ensureMapDatasetStore(mapId);
const draw = ensureMapDrawStore(mapId);
```

Các adapter Vue/React cung cấp các hook mỏng (`useMapBaseMapStore`, `useMapDrawStore`, …) gọi tới `ensure*`. Hãy ưu tiên chúng hoặc các API `ensure*` của core — không dùng `createMapScopedStore` cho các khóa giao thức.

`createMapScopedStore` (trong các adapter) vẫn được giữ cho các túi **chỉ dành cho UI** (ví dụ trạng thái portal của component dataset) và làm cầu nối: nếu một domain factory đã được đăng ký cho khóa đó, nó sẽ ủy quyền cho `ensureMapDomainStore`.

**Dọn dẹp (Cleanup):** domain factory có thể cung cấp `cleanup`; nếu không, hãy dùng `registerMapStoreCleanup(mapId, key, fn)`. **Không** gọi `useMap*Store(mapId)` bên trong hàm cleanup (gây suy luận vòng lặp / tái nhập). Hãy lấy bằng `getStore` / tham chiếu đã giữ sẵn, hoặc dựa vào `cleanup` của factory.

Việc thay đổi **giá trị chuỗi** của một khóa store đã tài liệu hóa là một thay đổi SemVer **major**.

## Khai báo một domain store mới theo từng bản đồ

**Mặc định cho mọi trạng thái giao thức mới theo `mapId`:** đặt nó vào `map:core[mapId][key]` thông qua các helper domain-store. **Không** tự tạo túi `getOrCreateStore('map:…').maps[mapId]` toàn tiến trình.

### Danh sách kiểm tra

1. **Khóa** — thêm vào `MAP_STORE_KEY` trong `libs/map-core/core/src/types/constants.ts` (các domain của map-core) **hoặc** export một hằng số gói (ví dụ `MAP_DATASET_STORE_KEY` / `MAP_DRAW_STORE_KEY`) cho các gói domain. Giá trị chuỗi là Stable; đổi tên là **major**.
2. **Factory** — `registerMapDomainStoreFactory(key, { create, cleanup? })` trong `register-domain-store.ts` (hoặc đăng ký lazy bên trong `ensure*` nếu module tham gia vào vòng lặp import với `UniversalRegistry` / `map-platform-registry`).
3. **Accessors** — export `ensureMap*Store(mapId)` (tạo mới) và, khi việc đọc không được cấp phát bộ nhớ, `peek` qua `peekMapDomainStore`. Xóa bằng `deleteMapDomainStore` hoặc `cleanup` của factory / `registerMapStoreCleanup`.
4. **Import side-effect** — đảm bảo module factory được import từ entry của gói (hoặc được gọi lazy ở lần `ensure` đầu tiên) để factory tồn tại trước khi sử dụng lần đầu.
5. **Tài liệu / khóa API** — cập nhật bảng khóa của trang này, `stable-api.md` nếu là Stable, và `public-api.spec.ts` khi export các helper mới.
6. **Adapters** — Vue/React có thể thêm một `useMap*Store` mỏng gọi tới `ensure*`. **Không** dùng `createMapScopedStore` / `addStore` cho các khóa đã có domain factory.

### Ví dụ tối giản

```ts
import { ensureMapDomainStore, peekMapDomainStore, registerMapDomainStoreFactory } from '@hungpvq/map-core';

/** Ưu tiên dùng `MAP_STORE_KEY.*` hoặc hằng số gói — giá trị chuỗi là Stable. */
const MY_FEATURE_STORE_KEY = 'my-feature';

registerMapDomainStoreFactory(MY_FEATURE_STORE_KEY, {
  create: () => ({ items: [] as string[] }),
  // cleanup: (mapId, store) => { … },
});

export function ensureMapMyFeatureStore(mapId: string) {
  return ensureMapDomainStore<{ items: string[] }>(mapId, MY_FEATURE_STORE_KEY);
}

export function peekMapMyFeatureStore(mapId: string) {
  return peekMapDomainStore<{ items: string[] }>(mapId, MY_FEATURE_STORE_KEY);
}
```

Các triển khai tham khảo: `libs/map-core/core/src/basemap/register-domain-store.ts`, `libs/map-core/core/src/registry/controls-store.ts`, `libs/map-dataset/core/src/register-domain-store.ts`.

**Vẫn mang tính toàn tiến trình (không theo từng bản đồ):** `map:registry:global`, theme `localStorage`, `map:core:meta`, GIS worker URL — chỉ sử dụng `getOrCreateStore` của `@hungpvq/shared-store` cho các singleton thực sự toàn tiến trình.

## Các singleton toàn tiến trình

Các khóa này nằm trên `@hungpvq/shared-store` (`globalThis.$_hungpv_store`) trừ khi có ghi chú khác. Các bản sao gói trùng lặp và adapter Vue/React phải dùng chung chúng — **không** tự tạo các túi song song hay `Map` tĩnh trên class.

| Khóa / export                                    | Loại                                                                      | Mục đích                                                                                                                                                                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `__hungpvq_gis_worker__`                         | `getOrCreateStore`                                                        | Ghi đè URL của GIS Web Worker (`configureGisWorker`)                                                                                                                                                                                      |
| `map:registry:global`                            | `getOrCreateStore`                                                        | Các phương thức / component / trình xử lý menu **toàn cục** của UniversalRegistry                                                                                                                                                         |
| `hungpvq.map-theme-mode` (+ tùy chọn `:<mapId>`) | `localStorage` (`MAP_THEME_STORAGE_KEY` / `getMapThemeStorageKey(mapId)`) | Tùy chọn theme. Mặc định **toàn tiến trình**; `ThemeControl scope="map"` dùng khóa theo từng bản đồ.                                                                                                                                        |
| `map:core`                                       | `getMapCoreRootStore` / `getOrCreateStore`                                | Các mục store theo từng `mapId` (instance, tính năng có phạm vi, cleanups); resolver; registry-maps / controls / control-layout / control-auto-button dưới `[mapId].*`                                                                    |
| `map:core:meta`                                  | `getOrCreateStore`                                                        | Bia mộ `removedMapIds`; khe cài đặt `errorCapture`; singleton `errorHandler`; mặc định tiến trình `registries` (`createMapCoreMetaRegistry`); tập listener của control-layout / auto-button                                                |
| `map:debug`                                      | `getMapDebugStore` / `getOrCreateStore`                                   | `@hungpvq/map-debug`: chỉ chứa ghim dataset + cờ `installed`. Alias console: `window.__hungpvqDatasetDebug`. Logs/lỗi chung nằm trên `log:debug` (`getLogDebugStore` trong `@hungpvq/shared-log`). Tab registry: `globalThis.__hungpvqDebug`. |

Các ghim toàn tiến trình liên quan ngoài bảng này: `LoggerFactory` trên khóa `globalThis` riêng của `@hungpvq/shared-log`.

## `mapId` rỗng / trì hoãn

- **Không bao giờ** tạo scoped store dưới `mapId === ''` — `MapStoreManager` từ chối id rỗng và dọn sạch `map:core[""]` cũ.
- Sử dụng Stable `isUsableMapId(mapId)` trước `createMapScopedStore` / các thao tác thay đổi dataset.
- **`useMapDataset`:** ứng dụng có thể gọi hook trước khi bản đồ tồn tại, sau đó gọi `setMapId(map.id)` tại `@mapLoaded` / `onMapLoaded`.
  - Vue: không cấp phát túi dataset cho đến khi `mapId` hợp lệ.
  - React: sử dụng bản tạm trong bộ nhớ cho đến khi gọi `setMapId` (không bao giờ ghi vào `map:core[""]`).

## Giá trị mặc định `initOptions` của Shell

`MapInitializer.createDefaultOptions` là nguồn duy nhất cho các giá trị mặc định của shell (`attributionControl: false`, center/zoom, …). `Map` của Vue/React chỉ nên truyền các phần ghi đè từ ứng dụng — không rẽ nhánh giá trị mặc định trong các adapter. MapLibre không có tùy chọn `zoomControl`; hãy dùng `ZoomControl` / `NavigationControl` cho giao diện zoom.

## Lưu ý DOM đa bản đồ

| Bề mặt                                           | Phạm vi                                                       |
| ------------------------------------------------- | ------------------------------------------------------------- |
| Theme (`applyMapTheme` → `html` và/hoặc map shell) | `document` (mặc định) = toàn tiến trình; `map` = theo `mapId` |
| Tìm kiếm layer (phím tắt `/`)                     | Theo `mapId` qua `[data-map-layer-search][data-map-id]`       |
| Drag host của Devtools                            | `containerId` và/hoặc `mapId` — không lấy khớp đầu tiên       |

### Lưu ý đa bản đồ (ứng dụng có Map A + Map B) {#multi-map-caveats-apps-with-map-a--map-b}

- **Trạng thái theo từng bản đồ là an toàn** khi được đánh khóa bằng `mapId` (`MapStoreManager`, scoped stores, túi registry `map:core[mapId]`).
- **Theme:** `ThemeControl` / `bootstrapMapTheme` mặc định dùng `scope: 'document'` (một theme khung `html` duy nhất). Để có theme độc lập hãy dùng `<ThemeControl scope="map" />` hoặc `applyMapTheme(resolved, { scope: 'map', mapId })` / `bootstrapMapTheme(mode, { scope: 'map', mapId })`.
- Các platform accessor hỗ trợ **đa host** (`hostId`); Vue/React đăng ký riêng và `getMap` tổng hợp sẽ phân giải qua các host.
- Ưu tiên `subscribeMapReady(mapId, cb)` thay cho `getMap(id, cb)` kiểu gọi-rồi-quên để mỗi shell có thể hủy đăng ký khi unmount mà không tranh chấp READY với bản đồ khác.
- **Quy tắc cho người dùng:** gọi `bootstrapMapTheme` một lần cho khung document (hoặc bỏ qua và để ThemeControl tự áp dụng); dùng `scope="map"` khi các bản đồ cần giao diện khác nhau.

## Vòng đời (engine)

`MapStoreManager` (được sử dụng bởi các adapter):

- `initMap(mapId, map)` — thiết lập instance duy nhất và phát `MAP_CORE_EVENT.READY` (thất bại nếu một bản đồ đang sống khác đã sở hữu `mapId`); xóa bia mộ toàn tiến trình của id đó
- `removeMap(mapId)` — chạy các cleanup đã đăng ký, xóa phạm vi registry, xóa mục store, và đánh dấu bia mộ cho id để `getMap(id, cb)` / `subscribeMapReady` **không** chờ READY hoặc tạo lại mục
- `getMap(mapId, cb?)` — `MapSimple | undefined`; khi có `cb`, chỉ chờ READY nếu id chưa bị đánh dấu bia mộ (bên trong dùng chung logic chờ với `subscribeMapReady`)
- `subscribeMapReady(mapId, cb)` — trả về `() => void` để hủy đăng ký; đồng bộ nếu đang sống, chờ nếu đang pending, không làm gì nếu đã bị đánh dấu bia mộ
- `registerCleanup` / hàm công khai `registerMapStoreCleanup(mapId, key, fn)` — dọn dẹp theo phạm vi bản đồ khi `removeMap`

**Bia mộ (Tombstones)** nằm trong túi `@hungpvq/shared-store` toàn tiến trình (`map:core:meta.removedMapIds`), nên các instance `MapStoreManager` tách biệt của Vue và React (hoặc các bản sao gói bị trùng lặp) dùng chung một tập id đã xóa.

Xem thêm [Stable API](./stable-api.md) · [Xử lý lỗi](./error-handling.md) · [Minimal starter](./minimal-starter.md).
