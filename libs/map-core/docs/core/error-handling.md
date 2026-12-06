# Xử lý lỗi

Cơ chế xử lý lỗi tập trung nằm trong **`@hungpvq/map-core`**. Các adapter Vue / React **không** re-export `errorHandler` (và không cung cấp hàm `handleError` riêng).

## Hành vi mặc định

Singleton `errorHandler` đã ghi log sẵn thông qua `@hungpvq/shared-log` (`map:core` → `ErrorHandler`):

- **Development** — `logError` (ghi log lỗi có cấu trúc)
- **Production** — `logToService` (mặc định cảnh báo rằng chưa có dịch vụ bên ngoài nào được nối)

`isDevelopment` được phát hiện từ Vite `import.meta.env` / `NODE_ENV`.

## Cách sử dụng

```ts
import { errorHandler, MapError, MapInitializationError } from '@hungpvq/map-core';

errorHandler.handle(new Error('Something went wrong'), { mapId: 'map-1' });

const off = errorHandler.onError((error: MapError) => {
  // Tab Errors của Devtools, toasts, v.v.
});
```

Map shell (`useMapInstance`) đã tự động gọi `errorHandler.handle` khi khởi tạo hoặc bản đồ gặp sự cố.

## Cấu hình ứng dụng tùy chọn

Ghi đè việc ghi log (ví dụ gửi lên Sentry) mà không cần thay thế singleton:

```ts
import { errorHandler } from '@hungpvq/map-core';

errorHandler.configure({
  logToService: (error) => {
    // Gửi tới dịch vụ theo dõi lỗi của bạn
  },
});
```

Hoặc tạo một instance `MapErrorHandler` tùy chỉnh nếu bạn cần một trình xử lý tách biệt (nâng cao).

## Devtools

[`vue-map-devtools` / `react-map-devtools`](./devtools.md) đăng ký lắng nghe cùng `errorHandler` này cho tab Errors.

Xem thêm [Stable API](./stable-api.md) · [Map store](./map-store.md) · mục ErrorHandler trong README của gói.
