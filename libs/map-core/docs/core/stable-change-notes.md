# Ghi chú thay đổi Stable (dành cho ứng dụng sử dụng)

Ghi chú ngắn cho tác giả ứng dụng theo dõi các bề mặt **Stable** của bộ `@hungpvq` map. Các tệp `CHANGELOG.md` của gói được tạo bởi công cụ phát hành — không xem trang này là sự thay thế cho release notes theo SemVer.

## Cách sử dụng trang này

- Sau khi nâng cấp phiên bản nhóm gói map, hãy xem lướt qua trang này để nắm các hành vi Stable **bổ sung thêm** có thể chưa rõ ràng nếu chỉ đọc changelog.
- Các thay đổi xóa bỏ gây phá vỡ (breaking) vẫn yêu cầu tăng phiên bản **major** và tuân thủ danh sách kiểm tra SemVer tại [`libs/map-core/README.md`](https://github.com/hung4564/vue-library/blob/main/libs/map-core/README.md#checklist-semver--breaking-change).
- Danh sách cho phép chuẩn: [Stable API](./stable-api.md).

## Các cải thiện gần đây (tài liệu / DX)

| Khu vực           | Ghi chú                                                                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bảng thuộc tính   | Bộ lọc văn bản **contains** tùy chọn theo cột; toán tử lọc **số** / **ngày**; bật/tắt **hiển thị cột** (các helper tại `@hungpvq/map-dataset/attribute-table` + thanh công cụ Vue/React). Bổ sung thêm trên subpath attribute-table. |
| LayerControl      | Hỗ trợ bàn phím / ARIA dạng cây (`role="tree"` / `treeitem`); phím `/` vẫn focus vào ô tìm kiếm layer.                                                                                                                           |
| Kết quả Identify  | Thuộc tính `aria-live` mức polite trên vùng hiển thị kết quả (khung kết quả Identify của Vue/React).                                                                                                                              |
| Thanh công cụ Draw| `role="toolbar"`; nhấn Esc để hủy khi đang vẽ nếu focus đang nằm trong khung Draw (DrawControl của Vue/React).                                                                                                                   |
| InputSelect (Vue) | Hỗ trợ generic `TItem` / `TValue` để mảng `{ value, text }[]` hoạt động với `v-model` kiểu string-union.                                                                                                                        |
| Story telling     | Demo React `#/story-telling` / `#/story-telling-gps` dùng chung engine hành động theo chương với Vue (tương đồng tính năng).                                                                                                      |
| Demo              | Các route tập trung: `#/print`, `#/crs`, `#/devtools`, `#/theme`. Hướng dẫn kitchen-sink liệt kê các control chính.                                                                                                              |
| Kiểm tra dist     | `npm run map:smoke:dist` kiểm tra đầu ra dist / các export đã khai báo của các gói bản đồ (core, dataset, draw, vue/react adapters).                                                                                              |

## Liên quan

- [Khởi tạo tối giản](./minimal-starter.md)
- [Cài đặt từ npm](./install-from-npm.md)
- [Xử lý lỗi](./error-handling.md)
- [Peers và dung lượng bundle](./peers-and-bundle.md)
