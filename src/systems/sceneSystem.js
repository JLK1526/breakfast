/**
 * sceneSystem.js：营业场景切换与隐藏彩蛋触发
 */
import { SCENES, EGG_REWARD, GAME } from '../config.js';

// 会话内累计发现的彩蛋（file:// 下不依赖 localStorage）
const discovered = new Set();

export function getScene(key) {
  return SCENES[key] || SCENES.street;
}

export function isEggFound(id) {
  return discovered.has(id);
}

export function foundEggCount(sceneKey) {
  return getScene(sceneKey).eggs.filter(e => discovered.has(e.id)).length;
}

export function setScene(state, key) {
  if (!SCENES[key]) return false;
  state.sceneKey = key;
  state.scene = SCENES[key];
  return true;
}

export function triggerEgg(state, eggId, hooks = {}) {
  if (state.phase !== 'PLAYING') return false;
  const egg = getScene(state.sceneKey).eggs.find(e => e.id === eggId);
  if (!egg) return false;
  if (state.foundEggs.includes(eggId)) {
    hooks.onEggRepeat?.(egg);
    return false;
  }
  state.foundEggs.push(eggId);
  discovered.add(eggId);
  state.coins += EGG_REWARD.coins;
  state.satisfaction = Math.min(GAME.maxSatisfaction, state.satisfaction + EGG_REWARD.satisfaction);
  hooks.onEggFound?.(egg, { ...EGG_REWARD });
  return true;
}
