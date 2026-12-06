# Map Devtools

Các tab debug dùng chung (**Store**, **Live**, **Logs**, **Errors**) nằm trong `@hungpvq/shared-log` + `@hungpvq/vue-shared-log` / `@hungpvq/react-shared-log`. `useLiveHookDebug` / `LiveHookScope` nằm trên các gói UI đó — `@hungpvq/shared-log` chỉ là JS thuần. Các gói bản đồ chứa popup, thêm tab **Dataset**, và (khi có `*-draggable`) tab **Draggable** được khai báo trong gói đó.

Logs và Live dùng chung một cấu trúc envelope: `{ id, header, data }`. Các trường log đặc thù theo từng trường hợp nằm trong `data.extra`; payload của Live là `data` (`event`, `instanceId`, `component`, …). `uninstallDebug` / HMR không xóa log đã lưu trong IndexedDB — chỉ Clear mới xóa.

| Gói                           | Khởi tạo            | Panel                                    |
| ----------------------------- | ------------------- | ---------------------------------------- |
| `@hungpvq/vue-map-devtools`   | `installDevtools()` | Mount `<Devtools />` **bên trong** `<Map>` |
| `@hungpvq/react-map-devtools` | `installDevtools()` | Mount `<Devtools />` **bên trong** `<Map>` |

`installDevtools()` gọi `installDebug()` từ `@hungpvq/shared-log` (mặc định dùng IndexedDB trên `log:debug`), đăng ký các tab tích hợp sẵn, nối `errorHandler.onError` → `reportDebugError`, đăng ký tab Dataset khi có `map-dataset`, và tab **Draggable** khi có `*-draggable` (`registerDragDebugTab` được khai báo trong gói đó). F12: `window.__hungpvqDebug` (các tab) và `window.__hungpvqDatasetDebug` (kiểm tra dataset).

Chạy độc lập (không có bản đồ): mount `DevtoolsShell` từ `*-shared-log` và đăng ký thêm tab trên `globalThis.__hungpvqDebug` — xem [`@hungpvq/shared-log` README](../../../shared-log/core/README.md). Demo: `#/shared-log`.

## Tab Dataset

| Khung   | Vai trò                                         |
| ------- | ----------------------------------------------- |
| Roots   | Chọn / ghim một dataset từ cây store            |
| Inspect | Phân cấp node, các trường, tìm theo type        |
| Menus   | Các menu đã phân giải theo vị trí + JSON chi tiết |

Các menu không có `id` hiển thị khóa debug tự sinh (`anon:…:<index>`, `idGenerated`). CSS dùng chung cho dataset thuộc về `@hungpvq/map-debug` (`.dataset-viewer*`); giao diện khung chung là `@hungpvq/shared-log/style.css`.

Xem [`@hungpvq/map-debug` README](../../../map-devtools/core/README.md) để biết API console và mục menu Debug-dataset.

## Tab Draggable

Được khai báo trong `@hungpvq/vue-draggable` / `@hungpvq/react-draggable` (`registerDragDebugTab`). Liệt kê các item đã khai báo, bật/tắt hiển thị, di chuyển vị trí sidebar/drawer, và hiển thị xem mỗi item được tạo từ component hay hàm. Giao thức: `listDragDebugItems` / `applyDragDebugAction` trên `@hungpvq/draggable`.

## Mount (Chỉ dùng làm Map control)

`<Devtools />` là một map control (`DEVTOOLS_CONTROL.id` = `mapDevtools`) mở ra **`DraggableItemPopup`**. Hãy mount nó **bên trong** `<Map>` — không đặt ở app shell bên ngoài.

```vue
<Map>
  <Devtools position="bottom-right" />
</Map>
```

```tsx
<Map>
  <Devtools position="bottom-right" />
</Map>
```

`DevtoolsControl` cũng được export (cùng luồng UI).

Request Flow (tab Logs → Flow) là một lớp phủ độc lập trong `*-shared-log` (không cần modal của Map).

## Khởi tạo (Vue + React)

```ts
import { Devtools, installDevtools, uninstallDevtools } from '@hungpvq/vue-map-devtools';
import '@hungpvq/vue-map-devtools/style.css';

installDevtools();
// hoặc: installDevtools({ logStore: 'memory' })
// hoặc: installDevtools({ logStore: { kind: 'memory', limit: 5_000 } })
// hoặc: installDevtools({ logStore: myCustomLogDataStore })
```

Cấu hình log store nằm trên **`getLogDebugStore()`** (`LOG_DEBUG_STORE_KEY = 'log:debug'`) thông qua `configureDebugLogStore` từ `@hungpvq/shared-log` — không nằm trên `map:debug`.

```ts
import { configureDebugLogStore } from '@hungpvq/shared-log';

configureDebugLogStore({ kind: 'memory', limit: 2_000 });
installDevtools();
```

`map:debug` chỉ giữ ghim dataset + cờ `installed` (`getMapDebugStore()`).

## Quản lý & Đăng ký Tab

Devtools hỗ trợ đăng ký tab theo module, bật/tắt tab theo ID,
và một panel quản lý **Tabs** trực quan.

### Các Tab tích hợp sẵn

| Tab ID | Hàm đăng ký | Gói nguồn | Ghi chú |
| --- | --- | --- | --- |
| `store` | `registerStoreDebugTab` | `*-shared-log` | Trình kiểm tra store |
| `live` | `registerLiveDebugTab` | `*-shared-log` | Trình theo dõi event & hook trực tiếp |
| `logs` | `registerLogsDebugTab` | `*-shared-log` | Bản ghi log & trình xem flow |
| `errors` | `registerErrorsDebugTab` | `*-shared-log` | Trình xem lỗi đã bắt |
| `tabs` | `registerTabsDebugTab` | `*-shared-log` | Panel quản lý tab trực quan |
| `draggable` | `registerDragDebugTab` | `*-draggable` | Các item kéo thả & vị trí |
| `dataset` | `registerDatasetDebugTab` | `*-map-devtools` | Dataset roots, inspect & menus |

### Cấu hình Tab khi Khởi tạo

`installDevtools` cung cấp cấu hình tab linh hoạt:

```ts
import { installDevtools } from '@hungpvq/vue-map-devtools';
import {
  registerLogsDebugTab,
  registerStoreDebugTab,
} from '@hungpvq/vue-shared-log';
import { registerDragDebugTab } from '@hungpvq/vue-draggable';

// Cách 1: Truyền các hàm đăng ký cụ thể
installDevtools({
  tabs: [registerStoreDebugTab, registerLogsDebugTab, registerDragDebugTab],
});

// Cách 2: Truyền mảng chuỗi ID của tab
installDevtools({
  tabs: ['store', 'logs', 'draggable'],
});

// Cách 3: Bật/tắt các tab cụ thể bằng boolean map
installDevtools({
  tabs: {
    live: false,
    errors: false,
    draggable: true,
  },
});

// Cách 4: Dùng bộ lọc disabledTabs hoặc enabledTabs
installDevtools({
  disabledTabs: ['live', 'errors'],
});
```

### Đăng ký đa vị trí

Có thể đăng ký tab từ bất kỳ đâu trong codebase bằng `registerDebugTab`
(hoặc global pin `window.__hungpvqDebug.registerTab`):

```ts
import { registerDebugTab } from '@hungpvq/vue-shared-log';
import CustomPluginPanel from './CustomPluginPanel.vue';

registerDebugTab({
  id: 'my-plugin',
  label: 'My Plugin',
  order: 50,
  component: CustomPluginPanel,
});
```

Mọi tab đã đăng ký (tích hợp sẵn, đặc thù bản đồ hoặc tùy chỉnh) đều có thể bật/tắt
linh hoạt theo ID của nó.

### API Bật/Tắt Tab tại Runtime

Các tab có thể được bật, tắt hoặc truy vấn tại runtime:

```ts
import {
  isDebugTabEnabled,
  listAllDebugTabs,
  setDebugTabEnabled,
  toggleDebugTab,
} from '@hungpvq/shared-log';

// Kiểm tra xem tab hiện có đang bật không
const isStoreEnabled = isDebugTabEnabled('store');

// Tắt một tab
setDebugTabEnabled('store', false);

// Đảo trạng thái bật/tắt của một tab
toggleDebugTab('draggable');

// Liệt kê tất cả các tab đã đăng ký (cả đang bật và đang tắt)
const allTabs = listAllDebugTabs();
```

### Panel Quản lý Tab trực quan

Mặc định, tab `tabs` được đăng ký (`registerTabsDebugTab`). Nó render
một panel giao diện trực quan (`PanelTabManager`) cho phép lập trình viên:
- Xem tất cả các tab đã đăng ký trên mọi thư viện.
- Bật/tắt hiển thị cho bất kỳ tab nào theo thời gian thực.
- Nhanh chóng "Enable All" hoặc "Disable All" tất cả các tab.

## Stable API

| Export                                  | Ghi chú                                                    |
| --------------------------------------- | ---------------------------------------------------------- |
| `Devtools`                              | Map control + `DraggableItemPopup` (mount bên trong `<Map>`) |
| `DevtoolsControl`                       | Popup map-control tường minh (giống `Devtools`)            |
| `DEVTOOLS_CONTROL`                      | `{ id: 'mapDevtools' }` (từ `@hungpvq/map-debug`)          |
| `installDevtools` / `uninstallDevtools` | Khởi tạo (`installDevtools({ logStore })` là tùy chọn)     |

Các helper dùng chung (`configureDebugLogStore`, `reportDebugError`, `openDebugTab`, `setDebugOpen`, …) đến từ `@hungpvq/shared-log`. Khóa API runtime: `public-api.spec.ts` trong từng gói adapter.

## Demo

- Bản đồ toàn màn hình: `installDevtools()` + `<DevtoolsControl />` trong `apps/vue/demo-map` và `apps/react/demo-map`
- Log độc lập: `#/shared-log` mount `DevtoolsShell` và pin-register `app:demo` (vendor `ensure-debug-host`, không import `registerDebugTab`)

Xem thêm [Stable API](./stable-api.md) · [Các khóa Map store](./map-store.md) · [Xử lý lỗi](./error-handling.md) · [`@hungpvq/shared-log` README](../../../shared-log/core/README.md).
