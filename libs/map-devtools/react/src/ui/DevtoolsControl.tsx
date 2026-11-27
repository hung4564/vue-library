import type { WithMapPropType } from '@hungpvq/map-core';
import { DEVTOOLS_CONTROL } from '@hungpvq/map-debug';
import { DraggableItemPopup } from '@hungpvq/react-draggable';
import {
  defaultMapProps,
  MapControlButton,
  ModuleContainer,
  ModuleContainerProps,
  useMap,
  useMapControl,
} from '@hungpvq/react-map-core';
import { setDebugOpen, toggleDebugOpen } from '@hungpvq/shared-log';
import { mdiTools } from '@mdi/js';
import { Icon } from '@mdi/react';

import { useCallback } from 'react';

import { mdiButtonState } from '@hungpvq/map-core/toolbar';
import { DevtoolsShell } from '@hungpvq/react-shared-log';
import { useDevtoolState } from '../store';

export type DevtoolsControlProps = WithMapPropType & {
  show?: boolean;
};

export function DevtoolsControl(props: DevtoolsControlProps) {
  const merged = {
    ...defaultMapProps,
    position: 'bottom-right' as const,
    ...props,
  };
  const { mapId, order } = useMap(merged);
  const { isOpen } = useDevtoolState();

  const setOpen = (value: boolean) => {
    setDebugOpen(value);
  };

  const singleButton = {
    kind: 'single' as const,
    getState: () =>
      mdiButtonState(mdiTools, {
        visible: true,
        active: isOpen,
        title: 'Map Devtools',
        order,
      }),
    onClick: () => toggleDebugOpen(),
  };
  const { panelBind, moduleContainerProps } = useMapControl(mapId, {
    id: DEVTOOLS_CONTROL.id,
    panelKind: 'popup',
    title: 'Map Devtools',
    from: merged,
    order,
    show: isOpen,
    setShow: setOpen,
    defaultPanelSize: { width: 600, height: 400 },
    host: {
      button: singleButton,
    },
    toolbar: singleButton,
    actions: [
      {
        type: DEVTOOLS_CONTROL.id,
        run: () => {
          toggleDebugOpen();
        },
      },
    ],
  });

  const renderDraggable = useCallback<
    NonNullable<ModuleContainerProps['draggable']>
  >(
    (bind) => (
      <DraggableItemPopup
        {...bind}
        {...panelBind}
        show={isOpen}
        title="Map Devtools"
        onClose={() => setOpen(false)}
        onUpdateShow={setOpen}
      >
        <div className="devtools-popup-body">
          <DevtoolsShell />
        </div>
      </DraggableItemPopup>
    ),
    [isOpen, panelBind],
  );
  return (
    <ModuleContainer
      {...moduleContainerProps}
      draggable={renderDraggable}
    />
  );
}
