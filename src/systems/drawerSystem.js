/**
 * drawerSystem.js：抽屉餐品暂存（存入、取出、容量校验与持久保存）
 */
import { syncDrawer } from './progressSystem.js';

export function drawerUsed(state) {
  return state.drawer.filter(Boolean).length;
}

export function drawerCounts(state) {
  const counts = {};
  for (const food of state.drawer) {
    if (food) counts[food] = (counts[food] || 0) + 1;
  }
  return counts;
}

/** 把托盘成品存入抽屉第一个空槽 */
export function storeFromTray(state, trayIndex, hooks = {}) {
  const tray = state.trays[trayIndex];
  if (!tray) {
    hooks.onHint?.('这个托盘还是空的');
    return false;
  }
  const slot = state.drawer.findIndex(item => !item);
  if (slot === -1) {
    hooks.onDrawerFull?.(tray.food);
    return false;
  }
  state.drawer[slot] = tray.food;
  state.trays[trayIndex] = null;
  syncDrawer(state);
  hooks.onStored?.(tray.food, slot, trayIndex);
  return true;
}

/** 从抽屉取出一份到空托盘，取出后可继续售卖 */
export function takeFromDrawer(state, slotIndex, hooks = {}) {
  const food = state.drawer[slotIndex];
  if (!food) {
    hooks.onHint?.('这个抽屉是空的');
    return false;
  }
  const trayIndex = state.trays.findIndex(tray => !tray);
  if (trayIndex === -1) {
    hooks.onTrayFull?.(food);
    return false;
  }
  state.trays[trayIndex] = { food };
  state.drawer[slotIndex] = null;
  syncDrawer(state);
  hooks.onTaken?.(food, slotIndex, trayIndex);
  return true;
}
