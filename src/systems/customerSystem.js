/**
 * customerSystem.js：顾客生成、点单、耐心倒计时与离场逻辑
 */
import { FOODS, GAME } from '../config.js';
import { unlockedFoods } from './progressSystem.js';

export function spawnCustomer(state) {
  const id = state.nextCustomerId++;
  const foodKeys = unlockedFoods(state.level || 1);
  const food = foodKeys[Math.floor(Math.random() * foodKeys.length)];
  const customer = {
    id,
    food,
    patience: state.difficulty.patience,
    maxPatience: state.difficulty.patience,
    avatar: id % 4,
  };
  state.customers.push(customer);
  return customer;
}

export function removeCustomer(state, id) {
  const index = state.customers.findIndex(c => c.id === id);
  if (index === -1) return null;
  return state.customers.splice(index, 1)[0];
}

export function updateCustomers(state, dt, hooks = {}) {
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    if (state.customers.length < state.difficulty.maxCustomers) spawnCustomer(state);
    state.spawnTimer = state.difficulty.spawnInterval;
  }

  for (let i = state.customers.length - 1; i >= 0; i--) {
    const customer = state.customers[i];
    customer.patience -= dt;
    if (customer.patience <= 0) {
      removeCustomer(state, customer.id);
      hooks.onCustomerAngry?.(customer);
    }
  }
}

export function getUrgentRatio() {
  return GAME.urgentRatio;
}
