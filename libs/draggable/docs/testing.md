# Kiểm thử (Testing)

Cách `@hungpvq/draggable` / Vue / React adapters được khóa kiểm soát trong CI.

## Các câu lệnh

Từ thư mục gốc của monorepo:

```bash
npm run draggable:test          # all packages tagged `draggable` (excl. demos)
npx nx test @hungpvq/draggable
npx nx test @hungpvq/vue-draggable
npx nx test @hungpvq/react-draggable
```

Bước kiểm tra trước khi phát hành cũng dùng `npm run draggable:build` (lint + build).

## Phạm vi của từng tầng

| Tầng            | Vị trí                                   | Trọng tâm                                                                                                         |
| --------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Core unit       | `libs/draggable/core/src/**/*.spec.ts`   | Store (`drag:core`), debug inspect/origin, factories, bounds, focus/a11y helpers, menu keyboard                   |
| Public API lock | `*/src/public-api.spec.ts`               | Root runtime exports = tập hợp Stable ∪ Experimental allowlists                                                   |
| Vue adapter     | `libs/draggable/vue/src/**/*.spec.ts`    | Khởi tạo container, các phần chrome (`Drag*`), hooks, ContextMenu. `vitest.setup.ts` chạy `configureDragStore` của Vue |
| React adapter   | `libs/draggable/react/src/**/*.spec.tsx` | Cùng contract như Vue (+ context / reactive store)                                                                |

Hiện **chưa** có dự án Playwright e2e cho demo-draggable. Ưu tiên unit test + khóa `public-api`; kiểm tra nhanh bản demo với `npm run draggable:dev-vue` / `draggable:dev-react` trước khi phát hành.

## Khi nào bạn phải cập nhật test

1. **Thêm/xóa root runtime export** → cập nhật `public-api.spec.ts` của package đó + [stable-api.md](./stable-api.md).
2. **Giao thức Store / item** → mở rộng `store/index.spec.ts` (notify paths, tính độc quyền, `useDragLayout`).
3. **Focus / Escape / bàn phím menu** → mở rộng `utils/focus.spec.ts` / `utils/menu.spec.ts` và ghi chú vào [a11y.md](./a11y.md).
4. **Đổi tên chrome nội bộ** → `components.spec` của adapter vẫn phải bao phủ `DragButton` / `DragHeader` / `DragCard` / `DragSidebarToggle` (không phải public export).

## Ghi chú SemVer

Các thay đổi chỉ liên quan đến tài liệu và test là **patch** trên dòng đã phát hành hiện tại (`<!-- docs-ver:draggable.line -->1.x.x<!-- /docs-ver:draggable.line -->`). Việc thay đổi hành vi a11y/store đã tài liệu hóa cần một quyết định SemVer — xem [danh sách kiểm tra README](../README.md#checklist-semver--breaking-change).

Chuẩn bị bản minor tiếp theo: [releases/v1.2.md](./releases/v1.2.md). Quy trình phát hành: `npm run draggable:release` (`scripts/release-group.js`).
