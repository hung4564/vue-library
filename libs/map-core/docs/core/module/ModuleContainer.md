# ModuleContainer

## Mục đích sử dụng

- Bao bọc các custom control với hành vi kéo thả và đóng/mở nhất quán.
- Chuẩn hóa khung giao diện control (nút bấm, tiêu đề) giữa các module.

## Props

<!--@include: ./props.md-->

## Sự kiện

## Slots

| Tên          | Mô tả                                                                                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `btn`        | Khung giao diện control bên trong `.btn-module-container` (CSS flex `order` áp dụng tại đây)                                                                                                            |
| `btnOutside` | Cùng đích Teleport ở góc như `btn`, nhưng là **phần tử anh em bên ngoài** `.btn-module-container` — dùng cho các panel absolute cần neo vào host góc bản đồ (ví dụ nút More của toolbar/menu). React: prop `btnOutside` |
| `draggable`  |                                                                                                                                                                                                          |

## Cách sử dụng

### Vue

```vue
<script setup lang="ts">
import { MapControlButton, ModuleContainer, withMapProps } from '@hungpvq/vue-map-core';
const props = defineProps({
  ...withMapProps,
  title: {
    type: String,
    default: '',
  },
});
const { moduleContainerProps } = useMap(props);
</script>
<template>
  <ModuleContainer v-bind="moduleContainerProps">
    <template #btn>
      <MapControlButton>
        <SvgIcon
          :size="18"
          type="mdi"
          :path="mdiHome"
        />
      </MapControlButton>
    </template>
    <slot />
  </ModuleContainer>
</template>
```

```vue
<script setup lang="ts">
import type { WithMapPropType } from '@hungpvq/map-core';
import { MapControlButton, ModuleContainer, defaultMapProps } from '@hungpvq/vue-map-core';
const props = withDefaults(
  defineProps<
    WithMapPropType & {
      title: string;
    }
  >(),
  {
    ...defaultMapProps,
    title: '',
  },
);
const { moduleContainerProps } = useMap(props);
</script>
<template>
  <ModuleContainer v-bind="moduleContainerProps">
    <template #btn>
      <MapControlButton>
        <SvgIcon
          :size="18"
          type="mdi"
          :path="mdiHome"
        />
      </MapControlButton>
    </template>
    <slot />
  </ModuleContainer>
</template>
```

### React

```tsx
import { MapControlButton, ModuleContainer, defaultMapProps, useMap } from '@hungpvq/react-map-core';
import type { WithMapPropType } from '@hungpvq/map-core';
import { Icon } from '@mdi/react';
import { mdiHome } from '@mdi/js';
import type { ReactNode } from 'react';

type Props = WithMapPropType & {
  title?: string;
  children?: ReactNode;
};

function HomeModule(props: Props) {
  const merged = { ...defaultMapProps, title: '', ...props };
  const { moduleContainerProps } = useMap(merged);

  return (
    <ModuleContainer
      {...moduleContainerProps}
      btn={
        <MapControlButton>
          <Icon
            path={mdiHome}
            size="18px"
          />
        </MapControlButton>
      }
    >
      {props.children}
    </ModuleContainer>
  );
}
```
