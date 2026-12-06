| Prop             | Mô tả                                                                                                                               | Kiểu                                                           | Bắt buộc | Giá trị mặc định |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------- | ---------------- |
| `mapId`          |                                                                                                                                     | `string`                                                       | `false`  | --               |
| `dragId`         |                                                                                                                                     | `string`                                                       | `false`  | --               |
| `btnWidth`       |                                                                                                                                     | `number`                                                       | `false`  | 40               |
| `controlOrder`   | Thuộc tính CSS flex `order` cho nút độc lập                                                                                         | `number`                                                       | `false`  | 0                |
| `position`       |                                                                                                                                     | `'top-left'`, `'top-right'`, `'bottom-left'`, `'bottom-right'` | `false`  | `'bottom-right'` |
| `controlLayout`  | `'standalone'` (ở góc), `'toolbar'` (luôn trong toolbar), `'button'` (luôn ở góc; không tự nâng cấp trên thiết bị di động)         | `'standalone' \| 'toolbar' \| 'button'`                        | `false`  | `'standalone'`   |
| `controlVisible` |                                                                                                                                     | `boolean`                                                      | `false`  | `true`           |

`Map` cũng nhận `buttonInMobile` (`'button'` | `'toolbar'` | `'menu'`, mặc định `'button'`). Trên màn hình **≤640px**:

- `'button'` — giữ nguyên các nút ở góc
- `'toolbar'` — gom các nút control đã khai báo vào một `ToolbarControl` host duy nhất (trừ `controlLayout="button"`). Mount một `ToolbarControl` trong slot của bản đồ
- `'menu'` — ẩn nút ở góc của từng control; xòe các cụm nguyên vẹn theo `position` thành các ngăn xếp ở góc với nút More từ ngoài vào trong. Mount một `ToolbarControl`.

Xem [ToolbarControl](/map/core/module/ToolbarControl).
