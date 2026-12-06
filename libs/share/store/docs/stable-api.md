# Stable API (`@hungpvq/shared-store`)

Danh sách cho phép lúc runtime được khóa bởi `src/public-api.spec.ts`.

## Root (`.`)

| Biểu tượng                  | Vai trò                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| `GlobalStoreService`        | Singleton path store + subscribe (`globalThis.$_hungpv_store`)                                   |
| `defineStore`               | Store factory khởi tạo trễ (lazy) theo id/path (trả về hàm getter)                               |
| `getOrCreateStore`          | Get-or-create tức thì (cùng backing store; dùng cho service / class static / process singleton)  |
| `createStoreRegistryPlugin` | Plugin `app.use` cho Vue                                                                         |
| `useStoreRegistry`          | Lấy instance registry                                                                            |

**SoT:** toàn bộ store của process / ứng dụng đi qua `getOrCreateStore` / `defineStore` / `GlobalStoreService` trên `globalThis.$_hungpv_store` (trình duyệt + SSR Node, phạm vi toàn process — không phải ALS theo từng request).

## `./react`

Các React hook (`useStoreValue`, `useStoreSubscribe`, `defineStoreReact`) — là entry riêng; không nằm trong phần khóa của root.
