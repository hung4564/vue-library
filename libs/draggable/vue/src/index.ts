import '@hungpvq/draggable';
import './style.css';
/** Ensure Vue `configureDragStore` runs before shell/hook consumers. */
import { ensureDragStoreConfigured } from './store';
ensureDragStoreConfigured();


/**
 * Root barrel is an **explicit Stable allowlist** (+ experimental re-exports).
 * Do not reintroduce `export *`. See `libs/draggable/docs/stable-api.md`.
 */
import {
  DraggableContainer,
  DraggableItemBottom,
  DraggableItemDrawer,
  DraggableItemFloat,
  DraggableItemModal,
  DraggableItemPopup,
  DraggableItemSideBar,
} from './components/draggable';

export {
  DraggableContainer,
  DraggableItemBottom,
  DraggableItemDrawer,
  DraggableItemFloat,
  DraggableItemModal,
  DraggableItemPopup,
  DraggableItemSideBar,
};

// --- Stable: HOC ---
export { WithMobileHandle } from './hoc/mobile-handle';

// --- Stable: hooks ---
export {
  useBottomContainer,
  useComponent,
  useExpand,
  useHighlight,
  useIcon,
  useInitAction,
  useInitBottom,
  useInitDrawer,
  useInitItem,
  useInitSidebar,
  useShow,
  useSideBarContainer,
  withExpandEmit,
  withExpandProps,
  withShareComponent,
  withShareProps,
  withShowEmit,
  withShowProps,
} from './hook';
export type {
  PropsShareComponent,
  ShareCardComponent,
  ShareHeaderComponent,
} from './hook/useComponent';
export {
  useContainerOrder,
  useContainerSize,
  useManagement,
} from './hook/useInitItem';

// --- Experimental (also available as named imports; may change in a minor) ---
export {
  ContextMenu,
  ContextMenuItem,
  DragDebugViewer,
  Item,
  ItemList,
  ManagementControl,
  registerDragDebugTab,
  ShowStatusDragItem,
  ShowStatusDrawer,
  ShowStatusSideBar,
} from './experimental';
