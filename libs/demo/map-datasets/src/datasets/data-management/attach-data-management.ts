import { findAllComponentsByType, type IDataset } from '@hungpvq/map-dataset';
import {
  createMenuBuilder,
  createMenuClickBuilder,
  createMenuItemToBoundActionForList,
  type WithMenuHelper,
} from '@hungpvq/map-dataset/menu';
import { mdiPencil } from '@mdi/js';

import { startMapDrawForDataset } from './draw-session';
import { createMenuItemDataManagement } from './index';

const LIST_TYPES = ['list', 'list-item'] as const;

/** List item / extra button: activate DrawControl for the target dataset */
export function createMenuItemDrawForDataset(options?: {
  title?: string;
  targetDataset?: IDataset;
  location?: 'menu' | 'extra';
}) {
  const loc = options?.location ?? 'extra';
  return createMenuBuilder()
    .item()
    .setId(loc === 'extra' ? 'demo-dataset-draw-btn' : 'demo-dataset-draw')
    .setLocation(loc)
    .setName('Vẽ (DrawControl)')
    .setIcon(mdiPencil)
    .setClick(
      createMenuClickBuilder()
        .addCommand(({ mapId, layer }) => {
          const target = options?.targetDataset || layer;
          if (target && mapId) {
            startMapDrawForDataset(mapId, target);
          }
        })
        .build(),
    )
    .build();
}

/**
 * Attach Data Management, DrawControl activation, and fillBound to lists under a dataset.
 * Safe to call multiple times (menu id is deduped by addMenus).
 */
export function attachDataManagementMenuToLists(
  dataset: IDataset,
  options?: { enableDraw?: boolean },
): IDataset {
  const enableDraw = options?.enableDraw ?? true;
  const menu = createMenuItemDataManagement({
    targetDataset: dataset,
    location: 'menu',
  });
  const btn = createMenuItemDataManagement({
    targetDataset: dataset,
    location: 'extra',
  });
  const fillBound = createMenuItemToBoundActionForList();

  const menuItems = [btn, menu, fillBound];

  if (enableDraw) {
    const drawBtn = createMenuItemDrawForDataset({
      targetDataset: dataset,
      location: 'extra',
    });
    const drawMenu = createMenuItemDrawForDataset({
      targetDataset: dataset,
      location: 'menu',
    });
    menuItems.splice(1, 0, drawBtn);
    menuItems.splice(3, 0, drawMenu);
  }

  for (const type of LIST_TYPES) {
    const lists = findAllComponentsByType(dataset, type);
    for (const list of lists) {
      if (list.getName?.().startsWith('Draft Changes')) {
        continue;
      }
      const withMenus = list as IDataset & Partial<WithMenuHelper>;
      if (typeof withMenus.addMenus === 'function') {
        withMenus.addMenus(menuItems);
      }
    }
  }
  return dataset;
}
