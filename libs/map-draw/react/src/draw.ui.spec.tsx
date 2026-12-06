import { MapInitializer, UniversalRegistry } from '@hungpvq/map-core';
import { Map } from '@hungpvq/react-map-core';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DOM_PARITY } from './dom-parity.fixture';
import { DrawControl } from './modules/DrawControl/DrawControl';
import { useMapDraw } from './store';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  vi.spyOn(MapInitializer, 'validateWebglSupport').mockImplementation(
    () => undefined,
  );
  vi.spyOn(MapInitializer, 'isWebglSupported').mockReturnValue(true);
  vi.spyOn(MapInitializer, 'setupMapEvents').mockImplementation((map, cb) => {
    if (map && typeof (map as { getStyle?: unknown }).getStyle !== 'function') {
      Object.assign(map, {
        getStyle: () => ({ layers: [], sources: {} }),
        setStyle: () => undefined,
        hasControl: () => false,
        addControl: () => undefined,
        removeControl: () => undefined,
      });
    }
    queueMicrotask(() => cb.onLoad?.(map));
    return () => undefined;
  });
});

const MAP_ID = 'ui-react-map-draw';

afterEach(() => {
  UniversalRegistry.clearMap(MAP_ID);
  vi.restoreAllMocks();
  cleanup();
  document.body.innerHTML = '';
});

describe('DrawControl UI smoke', () => {
  it('registers mapDrawDraftList when DrawControl is mounted', async () => {
    render(
      <Map mapId={MAP_ID}>
        <DrawControl />
      </Map>,
    );

    await waitFor(() =>
      expect(
        UniversalRegistry.getControl('mapDrawDraftList', MAP_ID),
      ).toBeTruthy(),
    );

    const draftTable = document.querySelector(
      `.${DOM_PARITY.draftTable.tableClass}`,
    );
    if (draftTable) {
      expect(
        draftTable.classList.contains(DOM_PARITY.draftTable.tableClass),
      ).toBe(true);
    }
  });

  it('removes MapboxDraw control on unmount when still attached', async () => {
    const removeControl = vi.fn();
    const hasControl = vi.fn(() => true);
    let mapLoaded = false;
    vi.spyOn(MapInitializer, 'setupMapEvents').mockImplementation((map, cb) => {
      Object.assign(map, {
        getStyle: () => ({ layers: [], sources: {} }),
        setStyle: () => undefined,
        hasControl,
        addControl: vi.fn(),
        removeControl,
        on: vi.fn(),
        off: vi.fn(),
      });
      queueMicrotask(() => {
        mapLoaded = true;
        cb.onLoad?.(map);
      });
      return () => undefined;
    });

    const { rerender } = render(
      <Map mapId={MAP_ID}>
        <DrawControl />
      </Map>,
    );

    await waitFor(() => {
      expect(mapLoaded).toBe(true);
      expect(
        UniversalRegistry.getControl('mapDrawDraftList', MAP_ID),
      ).toBeTruthy();
    });

    rerender(<Map mapId={MAP_ID} />);
    expect(removeControl).toHaveBeenCalled();
  });

  it('stays open after useMapDraw().start() instead of closing on re-render', async () => {
    const addControl = vi.fn((ctrl: { changeMode?: () => void }) => {
      ctrl.changeMode = vi.fn();
    });
    const removeControl = vi.fn();
    const hasControl = vi.fn(() => addControl.mock.calls.length > 0);
    vi.spyOn(MapInitializer, 'setupMapEvents').mockImplementation((map, cb) => {
      const canvas = document.createElement('canvas');
      Object.assign(map, {
        getStyle: () => ({ layers: [], sources: {} }),
        setStyle: () => undefined,
        getCanvas: () => canvas,
        hasControl,
        addControl,
        removeControl,
        on: vi.fn(),
        off: vi.fn(),
      });
      queueMicrotask(() => cb.onLoad?.(map));
      return () => undefined;
    });

    render(
      <Map mapId={MAP_ID}>
        <DrawControl />
      </Map>,
    );

    await waitFor(() =>
      expect(
        UniversalRegistry.getControl('mapDrawControl', MAP_ID),
      ).toBeTruthy(),
    );

    act(() => {
      useMapDraw(MAP_ID).start({
        drawSupports: ['point'],
        save: vi.fn(),
      });
    });

    await waitFor(() => {
      expect(addControl).toHaveBeenCalled();
    });

    expect(removeControl).not.toHaveBeenCalled();
    expect(
      document.querySelectorAll('.mapDrawControl-btn-module-container button')
        .length,
    ).toBeGreaterThan(0);
  });
});
