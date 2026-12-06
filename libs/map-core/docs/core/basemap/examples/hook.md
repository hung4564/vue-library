### Sử dụng Basemap Hooks

#### Vue

```vue
<script setup lang="ts">
import { useBaseMap } from '@hungpvq/vue-map-core';
import { useMap } from '@hungpvq/vue-map-core';

const props = defineProps({
  mapId: { type: String, required: true },
});
const { mapId } = useMap(props);
const { currentBaseMap, setCurrent, baseMaps } = useBaseMap(mapId.value);

// Lấy bản đồ nền hiện tại
function getCurrent() {
  const current = currentBaseMap.value;
  console.info('Current basemap:', current);
}

// Đặt bản đồ nền mới
function changeBasemap(basemap: BaseMapItem) {
  setCurrent(basemap);
}

// Lấy tất cả bản đồ nền hiện có
function getBasemaps() {
  const basemaps = baseMaps.value;
  console.info('Available basemaps:', basemaps);
}
</script>
```

#### React

```tsx
import type { BaseMapItem } from '@hungpvq/map-core/basemap';
import { useBaseMap, useMap } from '@hungpvq/react-map-core';

function BasemapTools({ mapId: mapIdProp }: { mapId: string }) {
  const { mapId } = useMap({ mapId: mapIdProp });
  const { currentBaseMap, setCurrent, baseMaps } = useBaseMap(mapId);

  function getCurrent() {
    console.info('Current basemap:', currentBaseMap);
  }

  function changeBasemap(basemap: BaseMapItem) {
    setCurrent(basemap);
  }

  function getBasemaps() {
    console.info('Available basemaps:', baseMaps);
  }

  return null;
}
```
