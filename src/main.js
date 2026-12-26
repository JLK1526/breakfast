/**
 * main.js：游戏入口、主循环、状态机切换与统一事件委托
 */
import { GAME, FOODS, DIFFICULTIES } from './config.js';
import { getState, resetState } from './state.js';
import * as customerSystem from './systems/customerSystem.js';
import * as cookingSystem from './systems/cookingSystem.js';
import * as scoreSystem from './systems/scoreSystem.js';
import * as sceneSystem from './systems/sceneSystem.js';
import * as drawerSystem from './systems/drawerSystem.js';
import * as progressSystem from './systems/progressSystem.js';
import { render, foodIcon, getCustomerNode, getStationNode, getTrayNode, getDrawerNode, getEggNode } from './ui/renderer.js';
import { floatText, shake, pop, showToast } from './ui/effects.js';
import { qs, delegate } from './utils/dom.js';

const hooks = {
  onCookStart(station) {
    pop(getStationNode(station.id));
  },
  onCooked(station, slot) {
    floatText(`${FOODS[station.type].name}出炉`, getStationNode(station.id), 'info');
    pop(getTrayNode(slot));
  },
  onNoCustomer(food) {
    showToast(`暂时没有顾客点${FOODS[food].name}，先等等吧`);
  },
  onDelivered(customer, trayIndex) {
    const state = getState();
    const { coins, combo } = scoreSystem.applySuccess(state, customer, hooks);
    const label = combo > 1 ? `+${coins} 🪙 ${combo}连击` : `+${coins} 🪙`;
    floatText(label, getCustomerNode(customer.id));
    pop(getTrayNode(trayIndex));
  },
  onWrongFood(customer) {
    shake(getCustomerNode(customer.id));
    showToast('食物不对，再看下订单哦');
  },
  onMissingFood(customer) {
    shake(getCustomerNode(customer.id));
    showToast(`先做一份${FOODS[customer.food].name}吧`);
  },
  onCustomerAngry(customer) {
    const state = getState();
    scoreSystem.applyAngry(state);
    floatText(`满意度 -${state.penalty}`, getCustomerNode(customer.id), 'bad');
    showToast('顾客等不及生气离开了！');
  },
  onHint(message) {
    showToast(message);
  },
  onEggFound(egg, reward) {
    render(getState());
    floatText(`✨ ${egg.name} +${reward.coins}🪙`, getEggNode(egg.id));
    pop(getEggNode(egg.id));
    showToast(`发现彩蛋「${egg.name}」：${egg.message} +${reward.coins}金币 +${reward.satisfaction}满意度`);
  },
  onEggRepeat(egg) {
    showToast(`「${egg.name}」已经发现过啦`);
  },
  onLocked(food, level) {
    showToast(`🔒 ${food.name}未解锁：需达到 Lv.${food.unlockLevel}（当前 Lv.${level}）`);
  },
  onDrawerFull() {
    const state = getState();
    showToast(`抽屉已满（${state.drawer.length}/${state.drawer.length}），先取出或出餐吧`);
  },
  onTrayFull() {
    showToast('托盘已满，先出餐或存入抽屉再取出');
  },
  onStored(food, slot, trayIndex) {
    floatText('已存入抽屉', getTrayNode(trayIndex), 'info');
    pop(getDrawerNode(slot));
  },
  onTaken(food, slot, trayIndex) {
    floatText('已取出', getDrawerNode(slot), 'info');
    pop(getTrayNode(trayIndex));
  },
  onNoCoins(name, lack) {
    showToast(`金币不足：还差 ${lack} 金币升级${name}`);
  },
  onUpgraded(def, level, cost) {
    showToast(`✨ ${def.name}升到 Lv.${level}（花费 ${cost} 金币）`);
  },
  onLevelUp(level, foods) {
    const fresh = foods.filter(key => FOODS[key].unlockLevel === level).map(key => FOODS[key].name);
    showToast(fresh.length ? `🎉 升到 Lv.${level}！解锁${fresh.join('、')}` : `🎉 升到 Lv.${level}！`);
  },
};

function setPhase(phase) {
  const state = getState();
  if (phase === 'WIN' || phase === 'GAME_OVER') progressSystem.settleRun(state);
  state.phase = phase;
  render(state);
}

function startGame(difficultyKey, sceneKey) {
  resetState(difficultyKey, 'PLAYING', sceneKey);
  render(getState());
}

let suppressClick = false;

function handleAction(target) {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const action = target.dataset.action;
  const state = getState();

  switch (action) {
    case 'choose-scene':
      state.menuScene = target.dataset.scene;
      sceneSystem.setScene(state, state.menuScene);
      render(state);
      break;
    case 'choose-difficulty':
      state.menuDifficulty = target.dataset.difficulty;
      state.difficulty = DIFFICULTIES[state.menuDifficulty] || DIFFICULTIES.normal;
      render(state);
      break;
    case 'start':
      startGame(state.menuDifficulty, state.menuScene);
      break;
    case 'pause':
      if (state.phase === 'PLAYING') setPhase('PAUSED');
      else if (state.phase === 'PAUSED') setPhase('PLAYING');
      break;
    case 'resume':
      if (state.phase === 'PAUSED') setPhase('PLAYING');
      break;
    case 'to-menu':
      setPhase('MENU');
      break;
    case 'restart':
      startGame(state.difficulty.key, state.sceneKey);
      break;
    case 'egg':
      if (state.phase === 'PLAYING') {
        sceneSystem.triggerEgg(state, target.dataset.egg, hooks);
      }
      break;
    case 'cook':
      if (state.phase === 'PLAYING') {
        cookingSystem.startCooking(state, Number(target.dataset.station), hooks);
      }
      break;
    case 'tray':
      if (state.phase === 'PLAYING') {
        cookingSystem.serveFromTray(state, Number(target.dataset.tray), hooks);
      }
      break;
    case 'customer':
      if (state.phase === 'PLAYING') {
        cookingSystem.deliver(state, Number(target.dataset.customerId), hooks);
      }
      break;
    case 'store':
      if (state.phase === 'PLAYING') {
        drawerSystem.storeFromTray(state, Number(target.dataset.tray), hooks);
      }
      break;
    case 'drawer':
      if (state.phase === 'PLAYING') {
        drawerSystem.takeFromDrawer(state, Number(target.dataset.slot), hooks);
      }
      break;
    case 'open-shop':
      state.shopReturn = state.phase;
      setPhase('SHOP');
      break;
    case 'close-shop':
      setPhase(state.shopReturn || 'MENU');
      break;
    case 'buy-upgrade':
      progressSystem.buyUpgrade(state, target.dataset.upgrade, hooks);
      render(state);
      break;
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  const state = getState();
  if (state.phase === 'PLAYING') {
    state.elapsed += dt;
    state.timeLeft = Math.max(0, GAME.stageDuration - state.elapsed);
    customerSystem.updateCustomers(state, dt, hooks);
    cookingSystem.updateCooking(state, dt, hooks);
    const outcome = scoreSystem.evaluateOutcome(state);
    if (outcome) setPhase(outcome);
  }

  render(state);
  requestAnimationFrame(loop);
}

// 托盘成品拖拽出餐（鼠标/触屏通用，所有监听仅绑定一次）
let drag = null;

delegate(qs('#app'), 'pointerdown', '.tray[data-food]', (target, event) => {
  const state = getState();
  if (state.phase !== 'PLAYING' || event.button !== 0) return;
  if (event.target.closest?.('[data-action="store"]')) return;
  const trayIndex = Number(target.dataset.tray);
  if (!state.trays[trayIndex]) return;
  drag = { trayIndex, food: state.trays[trayIndex].food, x: event.clientX, y: event.clientY, active: false, ghost: null, hover: null };
});

window.addEventListener('pointermove', event => {
  if (!drag) return;
  if (!drag.active) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.active = true;
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.innerHTML = foodIcon(drag.food);
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    getTrayNode(drag.trayIndex)?.classList.add('is-dragging');
  }
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
  const dropEl = document.elementFromPoint(event.clientX, event.clientY)?.closest('.customer, .drawer-slot');
  if (dropEl !== drag.hover) {
    drag.hover?.classList.remove('is-drop-hover');
    drag.hover = dropEl || null;
    dropEl?.classList.add('is-drop-hover');
  }
});

function endDrag(event) {
  if (!drag) return;
  const current = drag;
  drag = null;
  current.hover?.classList.remove('is-drop-hover');
  current.ghost?.remove();
  getTrayNode(current.trayIndex)?.classList.remove('is-dragging');
  if (!current.active) return;

  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  if (getState().phase !== 'PLAYING') return;
  const dropEl = event && document.elementFromPoint(event.clientX, event.clientY)?.closest('.customer, .drawer-slot');
  if (!dropEl) return;
  if (dropEl.classList.contains('customer')) {
    cookingSystem.deliver(getState(), Number(dropEl.dataset.customerId), hooks, current.trayIndex);
  } else if (dropEl.classList.contains('drawer-slot')) {
    drawerSystem.storeFromTray(getState(), current.trayIndex, hooks);
  }
}

window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', () => endDrag(null));

// 所有事件在启动时绑定一次，重开游戏不会重复注册
delegate(qs('#app'), 'click', '[data-action]', handleAction);
window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' && event.key.toLowerCase() !== 'p') return;
  const state = getState();
  if (state.phase === 'PLAYING') setPhase('PAUSED');
  else if (state.phase === 'PAUSED') setPhase('PLAYING');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && getState().phase === 'PLAYING') setPhase('PAUSED');
});

resetState('normal', 'MENU');
qs('#app').dataset.ready = '1';
requestAnimationFrame(loop);
