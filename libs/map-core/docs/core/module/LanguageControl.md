# LanguageControl

## Mục đích sử dụng

- Chuyển đổi ngôn ngữ giao diện bản đồ (`en` / `vi` mặc định; hỗ trợ mọi mã chuỗi).
- Ở trạng thái **thu gọn**, mặt nút luôn hiển thị mã ngôn ngữ **đang kích hoạt** (`VI`, `EN`, …).
- **Hover** để mở rộng giống ThemeControl: các thẻ ngôn ngữ + mặt hiện tại (`fr | vi | en | <current>` theo hướng hiển thị ở các góc bên phải).
- **Bấm vào một thẻ** để chọn ngôn ngữ đó; **bấm vào `<current>`** để xoay vòng sang mã tiếp theo trong `languages`.
- Tùy chọn **API loader** gộp JSON dạng phẳng hoặc lồng nhau vào danh mục đang hoạt động.

Danh mục mặc định tích hợp sẵn: `MAP_CORE_LOCALE_EN` (khởi tạo một lần cho mỗi bản đồ). Các ngôn ngữ bổ sung do ứng dụng tự quản lý — truyền các gói ngôn ngữ qua `locales[code]` cho từng mã trong `languages` (ví dụ `locales.vi = MAP_CORE_LOCALE_VI`, kèm thêm bản VI của dataset/draw). Tùy chọn được lưu trong `localStorage` dưới khóa `hungpvq.map-language`.

## Props

| Prop               | Kiểu                                | Mặc định             | Mô tả                                                                          |
| ------------------ | ----------------------------------- | -------------------- | ------------------------------------------------------------------------------ |
| `labels`           | `Record<string, string>`            | —                    | Tiêu đề tooltip (các thẻ vẫn hiển thị mã viết hoa `EN` / `VI`)                 |
| `languages`        | `string[]`                          | `['en','vi']`        | Các mã hiển thị dưới dạng thẻ chữ (ví dụ `['en','vi','fr']`)                   |
| `defaultLanguage`  | `string`                            | `'vi'`               | Dùng khi chưa lưu gì / mã đã lưu không nằm trong `languages`                   |
| `fallbackLanguage` | `string`                            | `'en'` mặc định store| Danh mục dùng khi thiếu khóa dịch                                              |
| `localeLoader`     | `(lang) => Promise<flat \| nested>` | —                    | Tải khi mount (ban đầu) và khi chọn một ngôn ngữ                               |
| `reloadOnSelect`   | `boolean`                           | `false`              | Ép tải lại mỗi lần chọn                                                        |
| `translate`        | `MapTranslateFunction \| null`      | —                    | i18n bên ngoài (`(key, params, fallback) => string`); truyền `null` để xóa     |

<!--@include: ./props.md-->

## Ví dụ

### Vue

```vue
<script setup lang="ts">
import { deepMergeLocale, MAP_CORE_LOCALE_VI } from '@hungpvq/map-core';
import { MAP_DATASET_LOCALE_VI } from '@hungpvq/map-dataset';
import { LanguageControl, Map, HomeControl } from '@hungpvq/vue-map-core';

async function localeLoader(lang: string) {
  const res = await fetch(`/demo-i18n/${lang}.json`);
  return res.ok ? res.json() : null;
}
</script>

<template>
  <Map>
    <LanguageControl
      default-language="vi"
      :languages="['en', 'vi']"
      :locales="{ vi: deepMergeLocale(MAP_CORE_LOCALE_VI, MAP_DATASET_LOCALE_VI) }"
      :locale-loader="localeLoader"
    />
    <HomeControl />
  </Map>
</template>
```

### React

```tsx
import { LanguageControl, Map, HomeControl } from '@hungpvq/react-map-core';
import { deepMergeLocale, MAP_CORE_LOCALE_VI } from '@hungpvq/map-core';
import { MAP_DATASET_LOCALE_VI } from '@hungpvq/map-dataset';

<Map>
  <LanguageControl
    defaultLanguage="vi"
    languages={['en', 'vi']}
    locales={{ vi: deepMergeLocale(MAP_CORE_LOCALE_VI, MAP_DATASET_LOCALE_VI) }}
    localeLoader={async (lang) => {
      const res = await fetch(`/demo-i18n/${lang}.json`);
      return res.ok ? res.json() : null;
    }}
  />
  <HomeControl />
</Map>;
```

Demo: `/#/language` (demo-map của Vue & React).

## Liên quan

- [Extra Lang](../extra-lang.md) — `registerLocale`, `loadLocale`, ghi đè & thêm ngôn ngữ
- Registry id: `mapLanguageControl`
