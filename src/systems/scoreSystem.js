/**
 * scoreSystem.js：计分、连击加成、满意度增减与胜负结算判定
 */
import { GAME, FOODS, LEVEL, UPGRADES } from '../config.js';
import { addXp } from './progressSystem.js';

export function applySuccess(state, customer, hooks = {}) {
  const food = FOODS[customer.food];
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const bonus = Math.min((state.combo - 1) * GAME.comboStep, GAME.comboMaxBonus);
  const coinBonus = UPGRADES.coins.bonusPerLevel * (state.upgrades.coins || 0);
  const coins = Math.round(food.coins * (1 + bonus)) + coinBonus;
  state.coins += coins;
  state.satisfaction = Math.min(GAME.maxSatisfaction, state.satisfaction + food.satisfaction);
  state.served += 1;
  addXp(state, LEVEL.xpPerServe, hooks);
  return { coins, bonus, combo: state.combo };
}

export function applyAngry(state) {
  state.combo = 0;
  state.lost += 1;
  state.satisfaction = Math.max(0, state.satisfaction - state.penalty);
}

export function evaluateOutcome(state) {
  if (state.satisfaction <= 0) return 'GAME_OVER';
  if (state.coins >= state.difficulty.targetCoins) return 'WIN';
  if (state.timeLeft <= 0) return 'GAME_OVER';
  return null;
}
