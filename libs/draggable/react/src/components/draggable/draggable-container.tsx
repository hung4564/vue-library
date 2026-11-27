import { LiveHookScope, useLiveHookDebug } from '@hungpvq/react-shared-log';
import { getUUIDv4 } from '@hungpvq/shared';
import {
  CSSProperties,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useDragContainer, useDragStore } from '@hungpvq/draggable';
import { ContainerProvider } from '../../context/ContainerContext';
import { ensureDragStoreConfigured } from '../../store';
import { useContainerReactive } from '../../store/useStoreReactive';
import { BottomContainer } from './bottom/bottom-container';
import { SidebarContainer } from './sidebar/sidebar-container';

ensureDragStoreConfigured();

/** Local debounce (avoids lodash CJS default-export issues in Vite consumers). */
function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  waitMs: number,
): ((...args: TArgs) => void) & { cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const debounced = ((...args: TArgs) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      fn(...args);
    }, waitMs);
  }) as ((...args: TArgs) => void) & { cancel: () => void };
  debounced.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  return debounced;
}

type ResultShow = {
  sidebar?: {
    leftCount: number;
    rightCount: number;
  };
  [key: string]: number | Record<string, number> | undefined;
};

export interface DraggableContainerProps {
  containerId?: string;
  className?: string;
  mobileBreakpoint?: number;
  /** `plain` drops map-heavy card chrome (transparent/inherit). */
  variant?: 'default' | 'plain';
  children?: ReactNode;
  onInit?: (id: string) => void;
  onDestroy?: (id: string) => void;
  onChangeShow?: (options: { show: ResultShow; idsShow: string[] }) => void;
}

export function DraggableContainer({
  containerId: propContainerId,
  className,
  mobileBreakpoint = 600,
  variant = 'default',
  children,
  onInit,
  onDestroy,
  onChangeShow,
}: DraggableContainerProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [containerId] = useState(
    propContainerId || `draggable-container-${getUUIDv4()}`,
  );
  const [initDone, setInitDone] = useState(false);
  const store = useDragContainer(containerId);
  const storeRef = useRef(store);
  storeRef.current = store;
  const onInitRef = useRef(onInit);
  onInitRef.current = onInit;
  const onDestroyRef = useRef(onDestroy);
  onDestroyRef.current = onDestroy;
  const onChangeShowRef = useRef(onChangeShow);
  onChangeShowRef.current = onChangeShow;
  const mobileBreakpointRef = useRef(mobileBreakpoint);
  mobileBreakpointRef.current = mobileBreakpoint;

  const liveId = useLiveHookDebug('draggable-container');
  useContainerReactive(containerId);
  const dragStore = useDragStore();
  const drawer = dragStore.container[containerId]?.drawer;
  const itemShows = store.getItemShows();

  const drawerStyle = useMemo(() => {
    const style: CSSProperties & Record<string, string> = {
      '--drawer-left-size': `${drawer?.left.size || 0}px`,
      '--drawer-right-size': `${drawer?.right.size || 0}px`,
      '--drawer-top-size': `${drawer?.top.size || 0}px`,
      '--drawer-bottom-size': `${drawer?.bottom.size || 0}px`,
    };
    return style;
  }, [
    drawer?.left.size,
    drawer?.right.size,
    drawer?.top.size,
    drawer?.bottom.size,
  ]);

  const onResize = useCallback(() => {
    const clientWidth = boxRef.current?.clientWidth || 0;
    const layoutWidth = rootRef.current?.clientWidth || clientWidth;
    storeRef.current.setParentProps({
      width: clientWidth,
      height: boxRef.current?.clientHeight || 0,
      isMobile: layoutWidth < mobileBreakpointRef.current,
    });
  }, []);

  const handleResize = useMemo(
    () =>
      debounce(() => {
        onResize();
      }, 200),
    [onResize],
  );

  useEffect(() => {
    const options = itemShows;
    const show = options.reduce<ResultShow>((acc, id) => {
      const item = storeRef.current.getItemAction(id);
      if (!item?.type) return acc;
      const baseType = item.type.replace(/^item-/, '');

      if ('location' in item && typeof item.location === 'string') {
        const key = `${item.location}Count`;
        const group =
          (acc[baseType] as Record<string, number> | undefined) ?? {};
        group[key] = (group[key] || 0) + 1;
        acc[baseType] = group;
      } else {
        const key = `${baseType}Count`;
        acc[key] = ((acc[key] as number | undefined) || 0) + 1;
      }

      return acc;
    }, {});
    onChangeShowRef.current?.({ show, idsShow: options });
  }, [itemShows]);

  useEffect(() => {
    const box = boxRef.current;
    const root = rootRef.current;
    storeRef.current.initContainer();
    window.addEventListener('resize', onResize);
    onResize();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        handleResize();
      });
      if (root) observer.observe(root);
      if (box) observer.observe(box);
    }

    setInitDone(true);
    onInitRef.current?.(containerId);

    return () => {
      storeRef.current.removeContainer();
      window.removeEventListener('resize', onResize);
      onDestroyRef.current?.(containerId);
      handleResize.cancel();
      observer?.disconnect();
    };
  }, [containerId, handleResize, onResize]);

  useEffect(() => {
    onResize();
  }, [mobileBreakpoint, onResize]);

  return (
    <LiveHookScope id={liveId}>
      <ContainerProvider containerId={containerId}>
        <div
          ref={rootRef}
          className={[
            'draggable-root',
            variant === 'plain' ? 'draggable-variant-plain' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          style={drawerStyle}
        >
          <div
            className="drawer-slot drawer-slot-top"
            id={`drawer-top-${containerId}`}
          />
          <div
            className="drawer-slot drawer-slot-left"
            id={`drawer-left-${containerId}`}
          />
          <div
            className="draggable-container"
            ref={boxRef}
            id={containerId}
          >
            {initDone && (
              <>
                <SidebarContainer location="left" />
                <SidebarContainer location="right" />
                <SidebarContainer location="top" />
                <SidebarContainer location="bottom" />
                <BottomContainer />
                {children}
              </>
            )}
          </div>
          <div
            className="drawer-slot drawer-slot-right"
            id={`drawer-right-${containerId}`}
          />
          <div
            className="drawer-slot drawer-slot-bottom"
            id={`drawer-bottom-${containerId}`}
          />
          <div
            className="draggable-modal-layer"
            id={`modal-layer-${containerId}`}
          />
        </div>
      </ContainerProvider>
    </LiveHookScope>
  );
}
