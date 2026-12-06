# Tham chiếu CSS Variables

Tất cả các biến CSS trong thư viện bản đồ đều dùng tiền tố `--map-` để cô lập phạm vi nhất quán và tránh xung đột tên. Các biến tuân theo cấu trúc phân cấp: **Global Theme** -> **Ánh xạ theo từng Component**.

## 🎨 Global Theme (Màu sắc chung)

Sử dụng các biến này để tùy chỉnh giao diện của toàn bộ thư viện bản đồ.

```css
:root {
  /* Brand / Primary — chrome, icon đang active, nhấn mạnh điều hướng */
  --map-primary-color: #004e98;
  --map-primary-hover-color: #003a72;
  --map-on-primary-color: #ffffff;

  /* Accent — nền CTA (`filled` / `tonal`), trạng thái active, highlight card */
  --map-accent-color: #1a73e8;

  /* Surfaces & Backgrounds */
  --map-surface-color: #ffffff;
  --map-surface-variant-color: #f5f5f5;
  --map-background-color: #ffffff;

  /* Text Colors */
  --map-text-primary: #333333;
  --map-text-secondary: #666666;
  --map-text-inverse: #ffffff;

  /* Borders & Outlines */
  --map-border-color: #cccccc;
  --map-divider-color: #eeeeee;

  /* States */
  --map-disabled-color: rgba(0, 0, 0, 0.25);
  --map-hover-color: #f5f5f5;
  --map-status-active-color: var(--map-accent-color);
  --map-status-inactive-color: var(--map-text-secondary);
}
```

### Primary và accent

| Token                       | Vai trò                                                                                                            | Mặc định (Light) |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------- |
| `--map-primary-color`       | Brand / chrome: icon thanh công cụ đang active (`--map-button-active-color`), nhấn mạnh điều hướng                | `#004e98`        |
| `--map-primary-hover-color` | Hover cho các bề mặt primary                                                                                       | `#003a72`        |
| `--map-on-primary-color`    | Màu chữ/icon trên nền primary/accent đặc (ví dụ nhãn `variant="filled"`)                                           | `#ffffff`        |
| `--map-accent-color`        | CTA và điểm nhấn tương tác: `MapControlButton` `filled`/`tonal`, `--map-status-active-color`, màu highlight card   | `#1a73e8`        |

Hãy ghi đè cả hai khi đổi nhận diện thương hiệu; nếu chỉ ghi đè `--map-primary-color` thì các nút CTA vẫn giữ màu accent mặc định. Các theme thiết lập cả hai trong [`themes.css`](../../core/src/style/themes.css) (ví dụ `.map-theme-light`).

GeoLocateControl cũng sử dụng `--map-geolocate-dot-color` và `--map-geolocate-accuracy-color` (theo từng theme).

```css
:root {
  --map-primary-color: #0b3d91;
  --map-accent-color: #2563eb;
}
```

## 🧩 Ánh xạ theo từng Component

Dưới đây là danh sách các biến riêng cho từng component và giá trị mặc định của chúng (thường trỏ ngược về Global Theme).

### Core - MapControlButton

Root ổn định: `MapControlButton` (Vue/React map-core), được cấu thành từ `BaseButton` + `Icon` của `@hungpvq/*-ui-core`.

**`variant`:** `icon` (mặc định, thanh công cụ dạng tròn) · `plain` (icon trong suốt) · `text` · `tonal` · `outlined` · `filled` (CTA chính; nhãn dùng `--map-on-primary-color`).

**`size`:** `small` (24px) · `medium` (32px, mặc định) · `large` (40px), hoặc giá trị số tính bằng px. Áp dụng cho **mọi** variant (`icon`/`plain` → vùng bấm hình vuông; các variant có nhãn → `min-height` + padding ngang + font).

```vue
<MapControlButton variant="plain" size="small" />
<MapControlButton variant="filled" size="large">Save</MapControlButton>
```

Các class CSS: `map-control-button--{variant}`, `map-control-button--size-{small|medium|large}`.

| Token / class                 | Vai trò                                            | Mặc định                                      |
| ----------------------------- | -------------------------------------------------- | --------------------------------------------- |
| `--map-button-size`           | min-height cho variant có nhãn; đặt theo class size | `32px` (`medium`)                             |
| `--map-button-pad-x`          | Padding ngang cho variant có nhãn                  | `12px`                                        |
| `--map-button-font-size`      | Cỡ chữ cho variant có nhãn                         | `12px`                                        |
| `--map-button-bg`             | Nền cho nút dạng icon                              | `var(--map-surface-color, #ffffff)`           |
| `--map-button-active-color`   | Màu icon khi active                                | `var(--map-primary-color, #004e98)`           |
| `--map-button-hover-bg`       | Màu nền mặc định khi hover                         | `var(--map-hover-color, #f5f5f5)`             |
| `--map-button-disabled-color` | Màu icon khi bị vô hiệu hóa                        | `var(--map-disabled-color, rgba(0,0,0,0.25))` |
| `--map-on-primary-color`      | Nhãn `filled` trên nền accent                      | `var(--map-text-inverse, #fff)`               |

Hướng dẫn: danh sách dày đặc (các hàng layer) → `size="small"`; header / thanh công cụ cạnh chrome kéo thả → `medium` (khớp với `hungpvq-draggable-button` 32×32). Các helper về size/variant: `@hungpvq/map-core` (`resolveMapButtonSizePx`, `MAP_BUTTON_VARIANTS`, …).

### Core - CopyButton

`CopyButton` nằm trong `@hungpvq/vue-ui-core` / `@hungpvq/react-ui-core` (không nằm trong map-core). Sao chép vào clipboard kèm phản hồi ngắn bằng icon/title — **không dùng toast**.

Khi thành công: `mdiContentCopy` → `mdiCheck`, title → `copiedTitle` (“Copied”), sau đó trở lại bình thường (~1.5s).

| Prop          | Mặc định            | Ghi chú                              |
| ------------- | ------------------- | ------------------------------------ |
| `value`       | `''`                | Văn bản được ghi vào clipboard       |
| `title`       | `'Copy'`            | Tooltip / aria-label khi chờ         |
| `copiedTitle` | `'Copied'`          | Tooltip / aria-label phản hồi        |
| `variant`     | `'plain'`           | Cùng các token như `BaseButton`      |
| `size`        | `'small'`           | Cùng các token như `BaseButton`      |
| `iconSize`    | `14`                | Kích thước SvgIcon / @mdi/react (px) |
| `labeled`     | `false`             | Hiển thị thêm văn bản title          |
| `disabled`    | tự động khi rỗng/`—` | Hoặc ép buộc qua prop               |

```vue
<CopyButton :value="row.value" :title="trans('map.info-control.copy')" :copied-title="trans('map.info-control.copied')" />
```

```tsx
<CopyButton
  value={row.value}
  title={trans('map.info-control.copy')}
  copiedTitle={trans('map.info-control.copied')}
/>
```

**Quy tắc:** **không** tự viết lại một copy wrapper riêng trong map-core. Các hàm mức thấp `copyText` / `createCopyFeedback` vẫn là Stable trên `@hungpvq/map-core` cho các luồng không dùng nút bấm (menu, sao chép bằng code).

### Core - General (Map/Card)

- `--map-card-bg`: lớp phủ bán trong suốt theo theme (light = gần trắng; vibrant/ocean/forest/sunset = panel pha màu; dark/slate = lớp phủ tối)
- `--map-card-text`: theo màu chữ của theme
- `--map-card-highlight-bg`: màu nhấn accent / primary

Các class đặt tên sẵn: `map-theme-light`, `map-theme-dark`, `map-theme-vibrant`, `map-theme-ocean`, `map-theme-forest`, `map-theme-sunset`, `map-theme-slate`.

| Theme     | Phong cách                        |
| --------- | --------------------------------- |
| `light`   | Trắng trung tính + xanh dương     |
| `dark`    | Than chì + xanh da trời           |
| `vibrant` | Panel oải hương + tím/hồng cánh sen |
| `ocean`   | Panel xanh nước biển + xanh ngọc/cyan |
| `forest`  | Panel xô thơm + xanh lá           |
| `sunset`  | Panel màu đào + san hô/hổ phách   |
| `slate`   | Tối màu thép + điểm nhấn cyan     |

Các lớp phủ kéo thả (draggable) ánh xạ các biến này thành `--card-background-color` / `--card-color`. Áp dụng class theme lên thẻ `html` (hoặc dùng [`ThemeControl`](./module/ThemeControl.md) / `bootstrapMapTheme()`).

Khi `prefers-contrast: more` được bật, `html` cũng nhận thêm `map-theme-contrast` (`--map-border-color` / viền focus đậm hơn). Xem [`themes.css`](../../core/src/style/themes.css).

### Measurement - MeasurementControl

- `--map-measurement-primary`: `var(--map-primary-color, #004e98)`

### Dataset - LayerList / Menu

- `--map-layer-menu-bg`: `#ecf0f1` (Xám nhạt đặc trưng)
- `--map-layer-menu-text`: `var(--map-text-primary, #333)`
- `--map-layer-menu-hover-bg`: `var(--map-primary-color, #004e98)`
- `--map-layer-menu-hover-text`: `var(--map-text-inverse, #fff)`

### Dataset - IdentifyControl

- `--map-identify-box-bg`: `rgba(255, 255, 255, 0.19)`
- `--map-identify-primary`: `var(--map-primary-color, #1a73e8)`

### Dataset - ListItem

- `--map-list-item-active-bg`: `var(--map-primary-color, #1a73e8)`
- `--map-list-item-active-text`: `var(--map-text-inverse, #fff)`
- `--map-list-item-active-outline`: `var(--map-primary-color, #1a73e8)`

### Draw - InspectControl

- `--map-inspect-text`: `var(--map-text-primary, #333)`
- `--map-inspect-border`: `var(--map-border-color, #ccc)`

### Draw - DrawControl (Nâng cao)

- `primaryColor`: Màu chính khởi tạo cho các layer vẽ.
- `activeColor`: Màu active/được chọn khởi tạo cho các layer vẽ.

### Draw - DrawToolbar

- `--map-draw-badge-bg`: `var(--map-primary-color, #004e98)`
- `--map-draw-badge-text`: `var(--map-text-inverse, white)`

### Basemap Module

- `--map-basemap-active-color`: `var(--map-primary-color, #1a73e8)`
- `--map-basemap-tag-bg`: `var(--map-primary-color, #1a73e8)`

## 🎨 Sử dụng Theme chuẩn

Các token theme được đóng gói trong `@hungpvq/map-core` (`src/style/themes.css`, được kéo vào qua `style.css` của gói). Hãy ưu tiên **`bootstrapMapTheme` / `ThemeControl`** thay vì tự tay import file CSS đó.

### Cách sử dụng:

1. **Import styles của map-core** (bao gồm các token theme) trong file entry của bạn:

```typescript
import '@hungpvq/map-core/style.css';
// + CSS của framework adapter nếu cần, ví dụ '@hungpvq/vue-map-core/style.css'
```

2. **Khởi tạo hoặc dùng ThemeControl** (mặc định áp dụng toàn cục trên `html`):

```typescript
import { bootstrapMapTheme } from '@hungpvq/map-core/theme';

bootstrapMapTheme('auto');
```

3. **Tùy chọn:** áp dụng class lên thẻ cha để ghi đè giao diện cục bộ một lần (xem [ThemeControl — ghi đè theo từng bản đồ](./module/ThemeControl.md#optional-per-map-theme-override-advanced)):

```html
<!-- Dark Theme -->
<div class="map-theme-dark">...</div>
```

## 📦 Box model (`box-sizing`)

Các gói giao diện bản đồ đặt sẵn `box-sizing: border-box` trên root của chính chúng để ứng dụng chủ **không** cần một rule toàn cục kiểu Tailwind:

```css
*, *::before, *::after { box-sizing: border-box; border-width: 0; … }
```

| Package CSS                                    | Phạm vi bao phủ                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `@hungpvq/map-core/style.css`                  | `.map-container` (+ phần tử con), `.module__container`, `.map-context-menu`, `.map-error-toast` |
| `@hungpvq/draggable` / `*-draggable/style.css` | Popup / modal / drawer / float / sidebar / card / context-menu portals                          |
| `@hungpvq/map-debug/style.css`                 | Khung Devtools nổi + các trình xem                                                              |

Nếu không có `border-box`, các bố cục như `width: 100%` + padding ngang (ví dụ các hàng chi tiết layer trong `.table-show-info`) sẽ bị tràn phần tử cha có `overflow: auto` và hiện thanh cuộn không mong muốn.

**Không** dựa vào `border-width: 0` từ reset của ứng dụng chủ — các component bản đồ tự thiết lập viền một cách tường minh.

## 🚀 Tùy chỉnh thủ công

```css
/* Ghi đè màu sắc toàn cục */
:root {
  --map-primary-color: #ff5722;
  --map-text-primary: #212121;
}

/* Hỗ trợ Dark Mode */
[data-theme='dark'] {
  --map-surface-color: #1e1e1e;
  --map-text-primary: #e0e0e0;
  --map-border-color: #424242;
}
```
