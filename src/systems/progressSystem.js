/**
 * progressSystem.js：持久档案（钱包、等级、经验、商店升级、抽屉）与结算入账
 */
import { GAME, LEVEL, UPGRADES, UPGRADE_KEYS, FOODS, xpForLevel } from '../config.js';

const STORAGE_KEY = 'breakfast-shop-save-v1';

function defaultProfile() {
  return {
    wallet: 0,
    level: 1,
    xp: 0,
    upgrades: { speed: 0, trays: 0, coins: 0 },
    drawer: Array.from({ length: GAME.drawerCapacity }, () => null),
  };
}

function sanitize(raw) {
  const base = defaultProfile();
  if (!raw || typeof raw !== 'object') return base;
  base.wallet = Math.max(0, Math.floor(Number(raw.wallet) || 0));
  base.level = Math.min(LEVEL.maxLevel, Math.max(1, Math.floor(Number(raw.level) || 1)));
  base.xp = Math.max(0, Math.floor(Number(raw.xp) || 0));
  if (raw.upgrades && typeof raw.upgrades === 'object') {
    for (const key of UPGRADE_KEYS) {
      const lv = Math.floor(Number(raw.upgrades[key]) || 0);
      base.upgrades[key] = Math.min(UPGRADES[key].maxLevel, Math.max(0, lv));
    }
  }
  if (Array.isArray(raw.drawer)) {
    base.drawer = base.drawer.map((_, i) => (FOODS[raw.drawer[i]] ? raw.drawer[i] : null));
  }
  return base;
}

let profile = defaultProfile();

/** 读取持久化档案；file:// 或隐私模式下失败时退回内存档案 */
export function loadProfile() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) profile = sanitize(JSON.parse(raw));
    }
  } catch (_) {
    // 忽略存储不可用，保持内存档案
  }
  return profile;
}

export function saveProfile() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }
  } catch (_) {
    // 忽略存储不可用
  }
  return profile;
}

export function getProfile() {
  return profile;
}

/** 把持久档案同步到当前 state（每局开始与加载时调用） */
export function syncState(state) {
  state.wallet = profile.wallet;
  state.level = profile.level;
  state.xp = profile.xp;
  state.upgrades = { ...profile.upgrades };
  state.drawer = [...profile.drawer];
  return state;
}

export function syncDrawer(state) {
  profile.drawer = [...state.drawer];
  saveProfile();
}

export function unlockedFoods(level) {
  return Object.keys(FOODS).filter(key => FOODS[key].unlockLevel <= level);
}

/** 成功出餐获得经验；达到阈值自动升级并持久化 */
export function addXp(state, amount, hooks = {}) {
  if (state.level >= LEVEL.maxLevel) {
    state.xp = 0;
    return 0;
  }
  state.xp += amount;
  let levels = 0;
  while (state.level < LEVEL.maxLevel && state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    levels += 1;
  }
  if (state.level >= LEVEL.maxLevel) state.xp = 0;
  profile.level = state.level;
  profile.xp = state.xp;
  saveProfile();
  if (levels > 0) hooks.onLevelUp?.(state.level, unlockedFoods(state.level));
  return levels;
}

/** 商店购买升级；金币不足或满级均不扣款 */
export function buyUpgrade(state, key, hooks = {}) {
  const def = UPGRADES[key];
  if (!def) return false;
  const level = state.upgrades[key] || 0;
  if (level >= def.maxLevel) {
    hooks.onHint?.(`${def.name}已达最高等级`);
    return false;
  }
  const cost = def.costs[level];
  if (state.wallet < cost) {
    hooks.onNoCoins?.(def.name, cost - state.wallet);
    return false;
  }
  state.wallet -= cost;
  state.upgrades[key] = level + 1;
  if (key === 'trays') state.trays.push(null);
  profile.wallet = state.wallet;
  profile.upgrades = { ...state.upgrades };
  saveProfile();
  hooks.onUpgraded?.(def, level + 1, cost);
  return true;
}

/** 单局结束把本局金币并入持久钱包，只结算一次 */
export function settleRun(state) {
  if (state.settled) return 0;
  state.settled = true;
  state.wallet += state.coins;
  profile.wallet = state.wallet;
  saveProfile();
  return state.coins;
}

loadProfile();
