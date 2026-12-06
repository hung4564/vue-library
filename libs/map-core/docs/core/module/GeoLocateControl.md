# GeoLocateControl

Định vị người dùng bằng Geolocation API của trình duyệt, tương thích với **mapboxgl.GeolocateControl**.

Giá trị mặc định của adapter bật **theo dõi vị trí** (`trackUserLocation: true`) và **hiển thị hướng** (`showUserHeading: true`). Truyền `track-user-location={false}` / `trackUserLocation={false}` nếu muốn chế độ định vị một lần kinh điển.

Khi bật theo dõi, nút bấm sẽ bật/tắt việc theo dõi, chuyển sang trạng thái **nền (background)** nếu người dùng di chuyển bản đồ (toolbar vẫn giữ trạng thái trực quan “đã mở khóa theo dõi”), và bấm lại sẽ bay về vị trí người dùng. Các lỗi mềm (hết thời gian chờ / không khả dụng) vẫn giữ nút **bật** để người dùng có thể dừng hoặc thử lại; chỉ khi bị từ chối quyền mới vô hiệu hóa hoàn toàn control. Phiên sẽ **tự kết nối lại** khi quyền được cấp lại hoặc lỗi mềm được xóa.

## Mục đích sử dụng

- Căn giữa bản đồ về vị trí người dùng trên thiết bị di động.
- Cung cấp nút định vị cho quy trình khảo sát thực địa hoặc điều hướng.

## Props

<!--@include: ./props.md-->

Tên tùy chọn giống hệt mapboxgl.GeolocateControl:

| Prop                 | Mặc định của Core                              | Mặc định của Adapter | Ghi chú                                                                           |
| -------------------- | ---------------------------------------------- | -------------------- | --------------------------------------------------------------------------------- |
| `fitBoundsOptions`   | `{ maxZoom: 15 }`                              | giống                | Truyền vào `Map#fitBounds` khi camera di chuyển tới người dùng.                   |
| `followUserLocation` | `true`                                         | `true`               | Nếu `false`, chấm vị trí vẫn cập nhật nhưng không di chuyển camera. Bấm vẫn căn giữa. |
| `geolocation`        | `navigator.geolocation`                        | giống                | Truyền một object có hình dạng Geolocation (cho kiểm thử / xử lý tùy chỉnh).      |
| `positionOptions`    | `{ enableHighAccuracy: false, timeout: 6000 }` | giống                | Geolocation `PositionOptions`.                                                    |
| `showAccuracyCircle` | `true`                                         | `true`               | Vòng tròn độ chính xác. Luôn tắt khi `showUserLocation` là `false`.               |
| `showUserHeading`    | `false`                                        | `true`               | Mũi tên hướng. Chỉ áp dụng khi `trackUserLocation` là `true`.                     |
| `showUserLocation`   | `true`                                         | `true`               | Điểm đánh dấu vị trí có hiệu ứng nhấp nháy.                                       |
| `trackUserLocation`  | `false`                                        | `true`               | Bật/tắt + cập nhật trực tiếp khi là `true`.                                       |

Control id / action type: `mapGeoLocateControl`.

## Sự kiện

Các sự kiện theo chuẩn Mapbox từ control (và `GeoLocateSession` ở mức Experimental):

| Sự kiện                  | Payload                              | Khi nào                                                               |
| ------------------------ | ------------------------------------ | --------------------------------------------------------------------- |
| `geolocate`              | `GeolocationPosition`                | Mỗi lần lấy tọa độ thành công.                                        |
| `error`                  | `{ message: string; code?: number }` | Định vị thất bại (từ chối quyền / hết giờ / không khả dụng).          |
| `trackuserlocationstart` | —                                    | Bắt đầu theo dõi vị trí (`trackUserLocation`).                        |
| `trackuserlocationend`   | —                                    | Dừng theo dõi vị trí.                                                 |

Toolbar dùng trạng thái `loading` trong khi `GeoLocateUiState.locating` là true (`WAITING_ACTIVE`).

## Slots

| Tên       | Mô tả     |
| --------- | --------- |
| `default` | id:string |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { Map, GeoLocateControl } from '@hungpvq/vue-map-core';
import '@hungpvq/vue-map-core/style.css';
</script>

<template>
  <Map>
    <GeoLocateControl
      @geolocate="onGeolocate"
      @error="onError"
      @trackuserlocationstart="onTrackStart"
      @trackuserlocationend="onTrackEnd"
    />
  </Map>
</template>
```

### React

```tsx
import { Map, GeoLocateControl } from '@hungpvq/react-map-core';
import '@hungpvq/react-map-core/style.css';

<Map>
  <GeoLocateControl
    onGeolocate={onGeolocate}
    onError={onError}
    onTrackUserLocationStart={onTrackStart}
    onTrackUserLocationEnd={onTrackEnd}
  />
</Map>;
```
