/**
 * cookingSystem.js：蒸笼/豆浆机制作、托盘出餐与食材交互
 */
import { FOODS, UPGRADES } from '../config.js';
import { removeCustomer } from './customerSystem.js';
import { unlockedFoods } from './progressSystem.js';

export function startCooking(state, stationIndex, hooks = {}) {
  const station = state.stations[stationIndex];
  if (!station || station.status !== 'idle') return false;
  const food = FOODS[station.type];
  if (!unlockedFoods(state.level || 1).includes(station.type)) {
    hooks.onLocked?.(food, state.level || 1);
    return false;
  }
  if (state.trays.every(Boolean)) {
    hooks.onHint?.('托盘已满，先出餐吧');
    return false;
  }
  station.status = 'cooking';
  station.progress = 0;
  hooks.onCookStart?.(station);
  return true;
}

export function updateCooking(state, dt, hooks = {}) {
  const speedFactor = UPGRADES.speed.factors[state.upgrades.speed || 0] || 1;
  for (const station of state.stations) {
    if (station.status !== 'cooking') continue;
    station.progress += dt / (FOODS[station.type].cookTime * speedFactor);
    if (station.progress < 1) continue;

    const slot = state.trays.findIndex(tray => !tray);
    if (slot === -1) {
      station.progress = 1;
      station.status = 'ready';
      continue;
    }
    state.trays[slot] = { food: station.type };
    station.status = 'idle';
    station.progress = 0;
    hooks.onCooked?.(station, slot);
  }
}

/** 点击托盘成品：自动出餐给点这份食物且最着急的顾客 */
export function serveFromTray(state, trayIndex, hooks = {}) {
  const tray = state.trays[trayIndex];
  if (!tray) {
    hooks.onHint?.('这个托盘还是空的');
    return false;
  }
  const target = state.customers
    .filter(c => c.food === tray.food)
    .sort((a, b) => a.patience - b.patience)[0];
  if (!target) {
    hooks.onNoCustomer?.(tray.food);
    return false;
  }
  return deliver(state, target.id, hooks, trayIndex);
}

/** 出餐：指定托盘（拖拽）或自动匹配托盘中对应食物（点击顾客） */
export function deliver(state, customerId, hooks = {}, trayIndex = null) {
  const customer = state.customers.find(c => c.id === customerId);
  if (!customer) return false;

  let slot = trayIndex;
  if (slot !== null && state.trays[slot]) {
    if (state.trays[slot].food !== customer.food) {
      hooks.onWrongFood?.(customer);
      return false;
    }
  } else {
    slot = state.trays.findIndex(tray => tray && tray.food === customer.food);
    if (slot === -1) {
      hooks.onMissingFood?.(customer);
      return false;
    }
  }

  state.trays[slot] = null;
  removeCustomer(state, customerId);
  hooks.onDelivered?.(customer, slot);
  return true;
}
