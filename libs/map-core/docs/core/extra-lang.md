# Extra Lang – danh mục bản địa hóa & `useLang`

Các chuỗi giao diện bản đồ nằm trong **danh mục theo từng ngôn ngữ** trên `LANG` store (`MAP_STORE_KEY.LANG`). Các control đăng ký tiếng Anh vào `messages.en`; ứng dụng / `LanguageControl` đăng ký các ngôn ngữ khác (ví dụ `vi`) và gọi `setLanguage`.

## Model

```ts
type MapLocateStore = {
  language: string; // mã ngôn ngữ đang dùng
  fallbackLanguage: string; // mặc định 'en'
  messages: Record<string, MapLangLocale>;
  languageLabels: Record<string, string>;
  loadingLanguages: Record<string, boolean>;
  translate?: MapTranslateFunction;
};
```

`trans(key)` phân giải theo thứ tự: `messages[language]` → `messages[fallbackLanguage]` → key gốc.

## Hook (`useLang`)

```ts
import { useLang } from '@hungpvq/vue-map-core'; // hoặc @hungpvq/react-map-core

const { trans, language, fallbackLanguage, languages, registerLocale, registerLocaleFlat, registerLanguage, setLanguage, setFallbackLanguage, loadLocale, setTranslate } = useLang(mapId);
```

### Đăng ký (các control)

```ts
registerLocale('en', HOME_CONTROL_LOCALE);
```

### Ghi đè key

```ts
registerLocale('en', MAP_CORE_LOCALE_EN);
registerLocale('vi', MAP_CORE_LOCALE_VI);
registerLocale('vi', {
  map: { home: { title: 'Về trang chính (custom)' } },
});
```

### Thêm một ngôn ngữ

```ts
registerLanguage('fr', { label: 'Français' });
registerLocale('fr', MY_FR_PACK); // thiếu key vẫn ổn — các key thiếu sẽ dùng fallbackLanguage
setLanguage('fr');
```

### Ngôn ngữ mặc định

Thứ tự ưu tiên: **localStorage** (`hungpvq.map-language`) → `LanguageControl` `defaultLanguage` / `bootstrapMapLanguage` → `'en'`.

```ts
import { bootstrapMapLanguage } from '@hungpvq/map-core';

bootstrapMapLanguage('vi'); // lưu tùy chọn ban đầu
// hoặc
<LanguageControl defaultLanguage="vi" />
```

Thay đổi danh mục dự phòng (khi ngôn ngữ đang dùng bị thiếu key):

```ts
setFallbackLanguage('en'); // mặc định
```

### Key-value dạng phẳng (CMS / API)

```ts
registerLocaleFlat('vi', {
  'map.home.title': 'Về mặc định',
  'map.basemap.title': 'Nền bản đồ',
});
```

Các helper: `unflattenLocaleMessages` / `flattenLocaleMessages` / `isMapLangFlatMessages`.

### Tải qua API

```ts
await loadLocale('vi', async (lang) => {
  const res = await fetch(`/api/i18n/${lang}`);
  return res.json(); // KV phẳng hoặc cây lồng nhau
});
setLanguage('vi');
```

`loadLocale` gộp đè lên các gói `registerLocale` tích hợp sẵn. Nó bỏ qua lần fetch thứ hai cho cùng một ngôn ngữ trừ khi truyền `{ force: true }` (ví dụ LanguageControl `reloadOnSelect`).

### Bộ dịch tùy chỉnh (i18n bên ngoài)

Tích hợp vue-i18n, i18next, hoặc bất kỳ thư viện nào qua `setTranslate` / prop `translate` của LanguageControl.

Tham số thứ ba `fallback` sẽ phân giải từ danh mục tích hợp sẵn khi thư viện của bạn không có chuỗi dịch:

```ts
setTranslate((key, params, fallback) => {
  const fromLib = i18n.t(key, params);
  // vue-i18n / i18next thường trả về chính key đó khi bị thiếu:
  if (fromLib && fromLib !== key) return String(fromLib);
  return fallback?.() ?? key;
});
```

Hoặc thay thế hoàn toàn các danh mục:

```ts
setTranslate((key, params) => myI18n.t(key, params));
```

Xóa bằng `setTranslate(null)`.

Trên control:

```vue
<LanguageControl :translate="myTranslate" />
```

```tsx
<LanguageControl translate={myTranslate} />
```

`translateMapLangFromCatalog` cũng được export nếu bạn cần tra cứu danh mục bên ngoài hook.

## Các gói ngôn ngữ tích hợp sẵn

| Export                                                                | Gói                    |
| --------------------------------------------------------------------- | ---------------------- |
| `MAP_CORE_LOCALE_EN`, `MAP_CORE_LOCALE_VI`, `LANGUAGE_CONTROL_LOCALE` | `@hungpvq/map-core`    |
| `MAP_DATASET_LOCALE_EN`, `MAP_DATASET_LOCALE_VI`                      | `@hungpvq/map-dataset` |
| `MAP_DRAW_LOCALE_EN`, `MAP_DRAW_LOCALE_VI`                            | `@hungpvq/map-draw`    |

Các file gói: `locale/locale.en.ts` / `locale/locale.vi.ts` (danh mục đầy đủ). Các phần theo từng control nằm trong `<domain>/locale/locale.<lang>.ts` (tương thích EN: `locale/index.ts` → `locale.en`) và được gộp vào các gói. Xem skill `map-locale`.

Xem [LanguageControl](./module/LanguageControl.md) cho control trên thanh công cụ.
