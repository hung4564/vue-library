# WorkerControl

Thanh sidebar bên trái dùng để kiểm tra **bất kỳ** web worker nào đã đăng ký: trạng thái hoạt động, tiến độ tác vụ, lỗi và lịch sử gần đây. Cùng mẫu panel với EventManagementControl. Các worker sẽ chưa xuất hiện cho đến khi client của chúng gọi `WorkerMonitor.register` (phân tích GeoJSON / CRS tự động làm việc này).

Khi có **nhiều hơn một** worker, sidebar hiển thị danh sách có thể tìm kiếm (các worker đang bận xếp trước). Chọn một worker để kiểm tra các tác vụ, nhật ký và lịch sử của nó. Nút Clear áp dụng cho worker đang chọn; **Clear all** xóa toàn bộ các worker.

Mỗi tác vụ đang chạy đều có nút **Cancel** gọi `WorkerMonitor.abortTask(workerId, taskId)` (gửi gói tin hủy tới worker; không kết thúc toàn bộ Worker trừ khi bạn gọi `terminate`).

**Chống nhấp nháy (Anti-flicker):** `useWorkerMonitor` lọc các snapshot thông qua `createWorkerUiDelayState` — giao diện busy / loading chỉ hiện sau một khoảng trễ ngắn (~200ms). Các tác vụ chạy nhanh hơn sẽ không bao giờ làm đổi huy hiệu trạng thái hoặc hiện loader tác vụ đang chạy. Một khi đã hiện, trạng thái busy được giữ lại một lát (~300ms) để UI không bị chớp nháy về idle.

## Mục đích sử dụng

- Xác nhận một tác vụ đang chạy ngoài luồng chính (trạng thái **Busy**, engine **Worker**).
- Theo dõi tiến độ khi đọc hoặc chuyển đổi hệ tọa độ cho một tệp GeoJSON lớn.
- Đọc **log từ luồng worker**: **task log** trực tiếp khi tác vụ đang chạy; khi hoàn tất các dòng đó được đẩy vào **Worker log**, và một bản sao gọn nhẹ được giữ lại trong **Recent tasks** (tối đa 5). Danh sách log xếp **mới nhất ở trên cùng** (`workerLogsForDisplay`) và tự ghim ở các dòng mới nhất khi bạn theo dõi đầu danh sách.
- Xem việc chuyển dự phòng về luồng chính (fallback) và lỗi gần nhất mà không cần mở DevTools.

## Props

<!--@include: ./props.md-->

và

| Prop   | Mô tả                    | Kiểu      | Bắt buộc | Giá trị mặc định |
| ------ | ------------------------ | --------- | -------- | ---------------- |
| `show` | Mở sẵn panel lúc ban đầu | `boolean` | `false`  | `false`          |

## Sự kiện

Không có.

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, WorkerControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <WorkerControl position="top-left" />
  </Map>
</template>
```

### React

```tsx
import { Map, WorkerControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <WorkerControl position="top-left" />
</Map>;
```

Tự đăng ký worker của bạn và báo cáo tiến độ: [Worker monitor](../extra-worker.md).
