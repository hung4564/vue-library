# Trình theo dõi Worker

`WorkerMonitor` là một registry độc lập với framework trong `@hungpvq/map-core`. Bất kỳ web worker client nào cũng có thể **kết nối**, sau đó báo cáo **trạng thái**, **tiến độ**, **logs**, và **lỗi**. `WorkerControl` (Vue / React) liệt kê mọi worker đã đăng ký. Khi có nhiều worker được đăng ký, hãy chọn một worker từ danh sách (tìm kiếm + ưu tiên đang bận) để kiểm tra.

Trạng thái bận/đang tải của giao diện WorkerControl được làm trễ thông qua Stable `createWorkerUiDelayState` (xem [WorkerControl](./module/WorkerControl.md)) để các tác vụ dưới 200ms không làm nhấp nháy huy hiệu trạng thái hay thanh tiến độ.

Hủy một tác vụ đang chạy bằng `WorkerMonitor.abortTask(workerId, taskId)` (hoặc `abortWorkerMonitorTask`) — gửi một gói tin abort; `post(..., { signal })` cũng hủy khi `AbortSignal` kích hoạt. Các worker xây dựng với `runWorkerMonitor` tuân thủ `ctx.throwIfAborted()`.

GIS parse / CRS worker trong `@hungpvq/map-dataset` đã được nối sẵn (`id: 'geojson'`).
Việc mở kho lưu trữ vector-tile / tải tile cho CreateControl sử dụng worker `id: 'vectortile'` (xem `@hungpvq/map-dataset/vector-tile`).

Demo trực tuyến (tác vụ tính tổng khoảng + `WorkerControl`): Vue `#/worker-sample/`, React `#/worker-sample` — xem `apps/vue/demo-map/src/workers/` và `apps/react/demo-map/src/workers/`.

## Kết nối một worker (main thread)

Ưu tiên dùng Stable `connectWorkerMonitor` (không chỉ dựa vào `WorkerMonitor.connect` — nó được gắn qua side-effect mà tree-shaking có thể loại bỏ):

```ts
import { connectWorkerMonitor } from '@hungpvq/map-core';

export const MY_WORKER_ID = 'my-worker';

const client = connectWorkerMonitor({
  id: MY_WORKER_ID,
  name: 'My worker',
  createWorker: () => new Worker(new URL('./my.worker.ts', import.meta.url), { type: 'module' }),
});

export async function runHeavyTask(payload: unknown) {
  return client.runTask(
    'heavy-task',
    {
      engine: 'worker',
      run: async (taskId) => {
        const response = await client.post({
          id: taskId,
          type: 'heavy-task',
          payload,
        });
        if (!response.ok) throw new Error(response.error);
        return response.result;
      },
    },
    {
      engine: 'main',
      run: async () => runOnMainThread(payload),
    },
  );
}
```

`connectWorkerMonitor` đăng ký worker, khởi tạo `Worker` theo kiểu lazy, áp dụng các gói tin theo dõi từ `postMessage`, theo dõi các tác vụ đang chờ, và bọc `runMonitoredTask` (tùy chọn fallback về main-thread). `WorkerMonitor.connect` là một alias được gán khi module client được tải.

Bạn vẫn có thể gọi thủ công `runMonitoredTask` / `handle.startTask` nếu cần một client tùy chỉnh.

## Gắn kết bên trong worker thread

Sử dụng entry **chỉ dành cho worker** — nó không tải CSS/DOM từ barrel `@hungpvq/map-core` chính:

```ts
import { runWorkerMonitor } from '@hungpvq/map-core/worker';

runWorkerMonitor(
  async (message, ctx) => {
    ctx.log(`heavy-task start detail`);
    ctx.report(0, 100, 'work');
    const result = await doWork(message.payload, ctx.report);
    return { result };
  },
  { readyMessage: 'My worker ready' },
);
```

Được phát hành dưới dạng `exports["./worker"]` → `worker.js` (build tách biệt khỏi `index.js`). Trong monorepo này, `tsconfig` ánh xạ `@hungpvq/map-core/worker` tới `in-worker.ts`.

`ctx`:

| API                                     | Vai trò                                                    |
| --------------------------------------- | ---------------------------------------------------------- |
| `ctx.taskId`                            | Giống với `message.id`                                     |
| `ctx.log(message, { level? })`          | Ghi log **kèm** `taskId`                                   |
| `ctx.report(current, total?, message?)` | Tiến độ có điều tiết (~80ms; luôn gửi khi hoàn tất)        |

Runtime cũng sẽ:

- Chuyển tiếp `console.*` thành log **cấp worker** (**không** có `taskId`)
- Gửi `{type} start` / `done` / `error` kèm `taskId`
- Trả lời `{ id, ok: true, ...result }` hoặc `{ id, ok: false, error }`

## Gói tin tiến độ / log

Vẫn khả dụng nếu bạn post thủ công. Trình xử lý `onmessage` ở main-thread (bên trong `connect`) gọi `applyWorkerMonitorMessage` **trước** khi coi sự kiện là kết quả tác vụ.

```ts
self.postMessage({
  __workerMonitor: true,
  kind: 'progress',
  taskId: message.id,
  current: 12,
  total: 100,
  message: 'reproject',
});
```

```ts
self.postMessage({
  __workerMonitor: true,
  kind: 'log',
  level: 'info',
  taskId: message.id,
  message: 'reproject 12000 features from EPSG:3405',
});
```

## Kiểm tra không cần control

```ts
import { WorkerMonitor } from '@hungpvq/map-core';

WorkerMonitor.get('geojson');
WorkerMonitor.list();
const stop = WorkerMonitor.subscribe(() => {
  console.info(WorkerMonitor.list());
});
```

| API                                                        | Vai trò                                                              |
| ---------------------------------------------------------- | -------------------------------------------------------------------- |
| `connectWorkerMonitor({ id, name, createWorker, … })`      | Đăng ký + nối một Worker instance (alias `WorkerMonitor.connect`)    |
| `client.post` / `client.runTask` / `client.terminate`      | Giao tiếp với worker                                                 |
| `runWorkerMonitor(handler, options?)`                      | Gắn kết bên trong worker thread                                      |
| `register(id, { name })`                                   | Chỉ tạo hoặc tái sử dụng một handle                                  |
| `handle.startTask / setProgress / completeTask / failTask` | Vòng đời thủ công                                                    |
| `handle.setStatus / setLastError`                          | Trạng thái runtime của Worker instance                               |
| `runMonitoredTask(id, type, primary, fallback?)`           | Bọc một công việc + tùy chọn fallback trên main-thread               |
| `applyWorkerMonitorMessage(id, data)`                      | Áp dụng `postMessage` tiến độ **hoặc** log                           |
| `handle.log({ level, message, taskId })`                   | Nối thêm một dòng log trên main thread                               |
| `clearHistory(id?)`                                        | Xóa log/lịch sử cho một worker, hoặc tất cả nếu bỏ trống             |
| `subscribe(listener)`                                      | Cập nhật giao diện                                                   |

`WorkerControl` hiển thị:

- **Task log** — các dòng trực tiếp chỉ dành cho tác vụ **đang chạy** (`taskId` khi đang chờ)
- **Worker log** — lịch sử đã ghi nhận (các dòng cấp worker không có `taskId`, cộng với các dòng của tác vụ **sau khi** nó hoàn tất và được xả ra)
- **Recent tasks** — **5** tác vụ hoàn tất gần nhất (các tác vụ cũ hơn và log của chúng được xóa khỏi bộ nhớ), mỗi tác vụ kèm một đoạn log thu gọn

Map control: [WorkerControl](./module/WorkerControl.md). Cấu hình GeoJSON Vite: [GeoJSON worker](/map/dataset/worker).
