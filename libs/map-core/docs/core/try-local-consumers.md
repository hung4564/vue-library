# Thử nghiệm các gói map trên ứng dụng consumer ngang hàng (cục bộ)

Dành cho các ứng dụng **bên ngoài** monorepo này sử dụng các gói `@hungpvq/*` đã build thông qua `file:` → `dist/libs/...`.

| Ứng dụng | Đường dẫn tuyệt đối                | Hướng dẫn trong repo đó |
| -------- | ---------------------------------- | ----------------------- |
| Vue      | `g:\code\0-library\vue-3-test-map` | `TRY-LOCAL.md`          |
| React    | `g:\code\0-library\react-demo-map` | `TRY-LOCAL.md`          |

Từ thư mục gốc của monorepo này:

```bash
npm run map:build

cd ../vue-3-test-map && npm install && npm run dev
cd ../react-demo-map && npm install && npm run dev
```

Cổng mặc định: Vue Vite `5173`, React Vite `5174`.

Các demo tập trung (hash): `/`, `/minimal`, `/draw`, `/measurement`, `/basemap`.

Các consumer dùng `file:` cần pin các peer mà npm không phải lúc nào cũng tự hoist từ dist được liên kết (`mitt`, turf, `proj4`, các peer của draw, `vue-draggable-resizable` / `react-rnd`, và đối với React cần thêm `vue` vì `@hungpvq/shared` khai báo peer với nó). Xem `package.json` và `TRY-LOCAL.md` của từng ứng dụng.

Tùy chọn dùng Verdaccio: `npm run map:release:local` sau đó trỏ `.npmrc` của ứng dụng về `http://localhost:4873/`.

Liên quan: [Cài đặt từ npm](./install-from-npm.md) · [Khởi tạo tối giản](./minimal-starter.md) · [Peers và dung lượng bundle](./peers-and-bundle.md)
