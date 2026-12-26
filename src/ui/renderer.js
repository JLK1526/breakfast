/**
 * renderer.js：根据 state 渲染顾客、订单气泡、耐心条、设备、托盘与 HUD
 */
import { GAME, SCENES, FOODS, LEVEL, UPGRADES, UPGRADE_KEYS, xpForLevel } from '../config.js';
import { getUrgentRatio } from '../systems/customerSystem.js';
import { getScene, foundEggCount } from '../systems/sceneSystem.js';
import { drawerUsed, drawerCounts } from '../systems/drawerSystem.js';
import { unlockedFoods } from '../systems/progressSystem.js';
import { SCENE_SVG } from './scenes.js';
import { qs, create } from '../utils/dom.js';

const el = {
  scene: qs('#scene'),
  hudEggs: qs('#hud-eggs'),
  eggProgress: {
    street: qs('#egg-progress-street'),
    campus: qs('#egg-progress-campus'),
    night: qs('#egg-progress-night'),
  },
  coins: qs('#hud-coins'),
  satisfactionFill: qs('#hud-satisfaction-fill'),
  satisfactionText: qs('#hud-satisfaction-text'),
  goal: qs('#hud-goal'),
  time: qs('#hud-time'),
  customerCount: qs('#hud-customer-count'),
  customerZone: qs('#customer-zone'),
  hudLevel: qs('#hud-level'),
  hudWallet: qs('#hud-wallet'),
  drawerUsed: qs('#drawer-used'),
  drawerSummary: qs('#drawer-summary'),
  drawerSlots: Array.from(document.querySelectorAll('.drawer-slot')),
  board: qs('#tray-board'),
  menuProfile: qs('#menu-profile'),
  menuFoodList: qs('#menu-food-list'),
  shopProfile: qs('#shop-profile'),
  shopWallet: qs('#shop-wallet'),
  upgradeGrid: qs('#upgrade-grid'),
  shopFoodList: qs('#shop-food-list'),
  shopDrawer: qs('#shop-drawer'),
  resultTitle: qs('#result-title'),
  resultReason: qs('#result-reason'),
  resultStats: qs('#result-stats'),
  screens: {
    MENU: qs('#screen-menu'),
    SHOP: qs('#screen-shop'),
    PAUSED: qs('#screen-pause'),
    GAME_OVER: qs('#screen-result'),
    WIN: qs('#screen-result'),
  },
};

// 按 data-station 建立索引：DOM 顺序与 config.js 的 STATIONS 顺序不一致，
// 必须以 data-station 为准，否则豆浆机的制作动画会画到肠粉蒸炉上
const stationEls = Array.from(document.querySelectorAll('.station'))
  .sort((a, b) => Number(a.dataset.station) - Number(b.dataset.station));
let trayEls = [];
const customerNodes = new Map();
let lastPhase = null;
let lastScene = null;
let lastMenuSig = '';
let lastShopSig = '';
let lastDrawerSig = '';

const FOOD_SVG = {
  baozi: `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id="bunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f0dec0"/></linearGradient>
      <linearGradient id="plateG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c48c"/><stop offset="1" stop-color="#bd8549"/></linearGradient>
    </defs>
    <ellipse cx="36" cy="59" rx="29" ry="8" fill="url(#plateG)" stroke="#9e6b36" stroke-width="1.8"/>
    <ellipse cx="36" cy="56" rx="25" ry="5.5" fill="#f6e2bd" stroke="#cfa068" stroke-width="1.2"/>
    <g transform="translate(-11,0)">
      <path d="M20 50 Q19 34 33 32 Q47 34 46 50 Z" fill="url(#bunG)" stroke="#d9bd94" stroke-width="1.5"/>
      <path d="M27 33 Q33 25 39 33" fill="none" stroke="#d9bd94" stroke-width="1.5"/>
      <circle cx="33" cy="30" r="2" fill="#e5cb9f"/>
    </g>
    <g transform="translate(11,0)">
      <path d="M20 50 Q19 34 33 32 Q47 34 46 50 Z" fill="url(#bunG)" stroke="#d9bd94" stroke-width="1.5"/>
      <path d="M27 33 Q33 25 39 33" fill="none" stroke="#d9bd94" stroke-width="1.5"/>
      <circle cx="33" cy="30" r="2" fill="#e5cb9f"/>
    </g>
    <path d="M21 48 Q20 26 36 23 Q52 26 51 48 Z" fill="url(#bunG)" stroke="#d6b88d" stroke-width="1.8"/>
    <path d="M28 25 Q36 15 44 25" fill="none" stroke="#d6b88d" stroke-width="1.6"/>
    <path d="M32 26 L36 20 L40 26" fill="none" stroke="#d6b88d" stroke-width="1.3"/>
    <circle cx="36" cy="19" r="2.3" fill="#e6cca1"/>
    <ellipse cx="29" cy="35" rx="4" ry="7" fill="#fff" opacity=".55" transform="rotate(-12 29 35)"/>
    <path d="M29 14 Q26 10 29 6 M40 14 Q43 10 40 6" fill="none" stroke="#fff" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>
  </svg>`,
  soy: `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id="cupG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f4f6f5"/><stop offset="1" stop-color="#dbe2e0"/></linearGradient>
      <linearGradient id="cupRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f26d63"/><stop offset=".5" stop-color="#e54c44"/><stop offset="1" stop-color="#c93730"/></linearGradient>
    </defs>
    <rect x="38" y="5" width="4.5" height="23" rx="2" fill="#ffd54a" stroke="#e0ad24" stroke-width="1" transform="rotate(12 40 17)"/>
    <path d="M17 24 H55 L50 62 Q36 66 22 62 Z" fill="url(#cupG)" stroke="#d7dbd8" stroke-width="1.5"/>
    <path d="M19 38 H53 L50 62 Q36 66 22 62 Z" fill="url(#cupRed)"/>
    <path d="M22 42 H50" stroke="#fff5d6" stroke-width="1.4" opacity=".8"/>
    <ellipse cx="36" cy="24" rx="19" ry="4.5" fill="#fff9e6" stroke="#e2d6bd" stroke-width="1.4"/>
    <ellipse cx="36" cy="24" rx="14" ry="2.6" fill="#f8e3a8"/>
    <circle cx="36" cy="50" r="6" fill="#fff5d6" opacity=".95"/>
    <path d="M33 50 L40 50 M36 47 L36 53" stroke="#e54c44" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M23 28 L26 56" stroke="#fff" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>
    <ellipse cx="36" cy="64" rx="16" ry="2.5" fill="#000" opacity=".12"/>
  </svg>`,
  changfen: `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id="cfPlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e6d8c2"/></linearGradient>
      <linearGradient id="cfRoll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffef9"/><stop offset="1" stop-color="#f0e4ce"/></linearGradient>
    </defs>
    <ellipse cx="36" cy="54" rx="30" ry="10" fill="url(#cfPlate)" stroke="#cbb492" stroke-width="1.6"/>
    <ellipse cx="36" cy="52" rx="24" ry="7" fill="#f7ecd6" stroke="#e0c8a4" stroke-width="1.2"/>
    <g stroke="#d9c29d" stroke-width="1.3">
      <rect x="15" y="35" width="14" height="16" rx="6" fill="url(#cfRoll)"/>
      <rect x="29" y="32" width="14" height="19" rx="6" fill="url(#cfRoll)"/>
      <rect x="43" y="35" width="14" height="16" rx="6" fill="url(#cfRoll)"/>
    </g>
    <g fill="#d98842"><ellipse cx="22" cy="40" rx="3.5" ry="1.8"/><ellipse cx="36" cy="37" rx="3.5" ry="1.8"/><ellipse cx="50" cy="40" rx="3.5" ry="1.8"/></g>
    <g fill="#58b866"><circle cx="26" cy="45" r="1.8"/><circle cx="41" cy="43" r="1.8"/><circle cx="53" cy="45" r="1.8"/></g>
    <path d="M20 18 Q23 12 20 8 M36 16 Q39 10 36 6 M52 18 Q55 12 52 8" fill="none" stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"/>
  </svg>`,
  tangmian: `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true">
    <defs>
      <radialGradient id="tmBroth" cx="45%" cy="40%"><stop offset="0" stop-color="#f8c566"/><stop offset="1" stop-color="#d47a2c"/></radialGradient>
      <linearGradient id="tmBowl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f2f4f3"/><stop offset="1" stop-color="#d5dedd"/></linearGradient>
    </defs>
    <path d="M47 10 L60 34 M51 9 L64 33" stroke="#b97a3f" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M10 34 H62 Q60 60 36 62 Q12 60 10 34 Z" fill="url(#tmBowl)" stroke="#c3cfce" stroke-width="1.6"/>
    <ellipse cx="36" cy="34" rx="26" ry="7" fill="url(#tmBroth)" stroke="#c8924a" stroke-width="1.4"/>
    <g fill="none" stroke="#fff1c8" stroke-width="1.6" stroke-linecap="round">
      <path d="M20 33 Q26 28 32 33 Q38 38 44 33 Q50 29 54 33"/>
      <path d="M18 36 Q24 32 30 36 Q36 40 42 36 Q48 32 54 36"/>
    </g>
    <ellipse cx="26" cy="31" rx="5" ry="3" fill="#fff9e8" stroke="#e8d5b0" stroke-width="1"/>
    <circle cx="26" cy="31" r="1.8" fill="#f2a63b"/>
    <path d="M44 30 Q48 26 52 30" fill="none" stroke="#58b866" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="36" cy="63" rx="16" ry="2.5" fill="#000" opacity=".12"/>
  </svg>`,
};

export function foodIcon(food) {
  return FOOD_SVG[food] || '';
}

/** 4 款卡通顾客半身像：鸭舌帽、蓝发带、双丸子头、短发；含焦急表情 */
function avatarMarkup(variant, urgent) {
  const styles = [
    { hair: '#3e2b23', hairHi: '#604438', shirt: '#39a97c', shirtDark: '#268666', hat: 'cap', skin: '#f9d4b0' },
    { hair: '#432a20', hairHi: '#6b4534', shirt: '#4987dc', shirtDark: '#2f68b8', hat: 'band', skin: '#f8d1ad' },
    { hair: '#332521', hairHi: '#53403a', shirt: '#f09aa5', shirtDark: '#d67886', hat: 'buns', skin: '#fbd8b8' },
    { hair: '#583923', hairHi: '#7d5638', shirt: '#eba33d', shirtDark: '#cc8224', hat: 'bob', skin: '#f6cba4' },
  ];
  const s = styles[variant % styles.length];
  const brows = urgent
    ? '<path d="M21 29 L28 32 M43 32 L36 29" stroke="#5a3b2e" stroke-width="2" stroke-linecap="round"/>'
    : '<path d="M21 28 Q25 26 29 28 M35 28 Q39 26 43 28" stroke="#5a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  const mouth = urgent
    ? '<ellipse cx="32" cy="43" rx="4" ry="3.2" fill="#9c4b42"/><path d="M29 43 Q32 41 35 43" stroke="#fff" stroke-width="1" fill="none"/>'
    : '<path d="M27 40 Q32 45 37 40" fill="none" stroke="#9b4d3f" stroke-width="2" stroke-linecap="round"/>';
  const hat = s.hat === 'cap'
    ? `<path d="M15 21 Q17 6 32 5 Q47 6 49 21 Z" fill="#2f70c8" stroke="#2457a0" stroke-width="1.4"/>
       <path d="M13 20 H49 Q54 20 54 24 H31 Z" fill="#235aa8"/>
       <circle cx="32" cy="6" r="2.5" fill="#f5c84c"/>
       <path d="M21 13 Q30 9 38 12" stroke="#6ba5ee" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`
    : s.hat === 'band'
      ? `<path d="M17 20 Q32 9 47 20" fill="none" stroke="#3d82de" stroke-width="5.5" stroke-linecap="round"/>
         <circle cx="47" cy="19" r="4" fill="#2c6dc4"/>
         <circle cx="32" cy="12" r="3" fill="#fff9e6"/>
         <path d="M22 15 Q32 11 42 15" fill="none" stroke="#8cc4ff" stroke-width="1.3" opacity=".8"/>`
      : s.hat === 'buns'
        ? `<circle cx="15" cy="16" r="7.5" fill="${s.hair}" stroke="${s.hairHi}" stroke-width="1.2"/>
           <circle cx="49" cy="16" r="7.5" fill="${s.hair}" stroke="${s.hairHi}" stroke-width="1.2"/>
           <circle cx="13" cy="14" r="2.5" fill="#f6b9c4"/><circle cx="51" cy="14" r="2.5" fill="#f6b9c4"/>
           <path d="M18 21 Q32 10 46 21" fill="none" stroke="${s.hairHi}" stroke-width="2.2"/>`
        : `<path d="M12 42 Q10 14 32 13 Q54 14 52 42 Q49 30 45 26 Q32 20 19 26 Q15 30 12 42 Z" fill="${s.hair}"/>
           <rect x="43" y="24" width="6" height="9" rx="2" fill="#ffd35c" transform="rotate(18 46 28)"/>`;
  const sweat = urgent
    ? '<path d="M51 31 Q54 36 51 38 Q48 36 51 31 Z" fill="#8cd7ff" stroke="#fff" stroke-width=".7"/>'
    : '';
  return `<svg viewBox="0 0 64 88" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id="shirt${variant}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.shirt}"/><stop offset="1" stop-color="${s.shirtDark}"/></linearGradient>
      <radialGradient id="face${variant}" cx="40%" cy="35%"><stop offset="0" stop-color="${s.skin}"/><stop offset="1" stop-color="#eab38c"/></radialGradient>
    </defs>
    <path d="M6 88 Q8 60 32 60 Q56 60 58 88 Z" fill="url(#shirt${variant})" stroke="${s.shirtDark}" stroke-width="1.2"/>
    <path d="M24 61 L32 70 L40 61" fill="#fffdf5" opacity=".9"/>
    <path d="M28 52 H36 V63 Q32 67 28 63 Z" fill="#ebb58e"/>
    <ellipse cx="32" cy="36" rx="20" ry="21" fill="url(#face${variant})" stroke="#dfaa82" stroke-width="1"/>
    <ellipse cx="12" cy="38" rx="3" ry="4.5" fill="${s.skin}"/><ellipse cx="52" cy="38" rx="3" ry="4.5" fill="${s.skin}"/>
    <path d="M12 34 Q11 13 32 13 Q53 13 52 34 Q46 23 32 23 Q18 23 12 34 Z" fill="${s.hair}"/>
    <path d="M18 20 Q28 15 38 17" fill="none" stroke="${s.hairHi}" stroke-width="2" opacity=".75" stroke-linecap="round"/>
    ${hat}
    ${brows}
    <ellipse cx="25" cy="35" rx="2.6" ry="3" fill="#3b2a22"/><ellipse cx="39" cy="35" rx="2.6" ry="3" fill="#3b2a22"/>
    <circle cx="24" cy="34" r="1" fill="#fff"/><circle cx="38" cy="34" r="1" fill="#fff"/>
    <ellipse cx="18.5" cy="41" rx="4" ry="2.5" fill="#f29c95" opacity=".45"/><ellipse cx="45.5" cy="41" rx="4" ry="2.5" fill="#f29c95" opacity=".45"/>
    ${mouth}${sweat}
  </svg>`;
}

function createCustomerNode(customer) {
  const node = create('div', 'customer');
  node.dataset.action = 'customer';
  node.dataset.customerId = String(customer.id);

  const avatar = create('div', 'avatar');
  avatar.innerHTML = avatarMarkup(customer.avatar, false);

  const bubble = create('div', 'order-bubble');
  const track = create('div', 'patience-track');
  const fill = create('div', 'patience-fill');
  track.appendChild(fill);
  const icon = create('div', 'order-icon');
  icon.innerHTML = foodIcon(customer.food);
  bubble.append(track, icon);
  node.append(avatar, bubble);
  el.customerZone.appendChild(node);

  return { node, avatar, fill, food: customer.food };
}

function renderCustomers(state) {
  const active = new Set(state.customers.map(c => c.id));
  for (const [id, entry] of customerNodes) {
    if (!active.has(id)) {
      entry.node.remove();
      customerNodes.delete(id);
    }
  }

  const count = state.customers.length;
  const slots = count <= 1 ? [1] : count === 2 ? [0, 2] : [0, 1, 2];

  state.customers.forEach((customer, index) => {
    let entry = customerNodes.get(customer.id);
    if (!entry) {
      entry = createCustomerNode(customer);
      customerNodes.set(customer.id, entry);
    }
    const ratio = Math.max(0, customer.patience / customer.maxPatience);
    const urgent = ratio < getUrgentRatio();
    entry.node.style.setProperty('--slot', String(slots[index]));
    entry.node.classList.toggle('is-urgent', urgent);
    entry.node.classList.toggle('is-angry', urgent);
    entry.fill.style.height = `${ratio * 100}%`;
    if (urgent && !entry.urgent) {
      entry.avatar.innerHTML = avatarMarkup(customer.avatar, true);
    } else if (!urgent && entry.urgent) {
      entry.avatar.innerHTML = avatarMarkup(customer.avatar, false);
    }
    entry.urgent = urgent;
  });
}

function renderStations(state) {
  const unlocked = unlockedFoods(state.level || 1);
  state.stations.forEach((station, i) => {
    const node = stationEls[i];
    if (!node) return;
    const locked = !unlocked.includes(station.type);
    node.classList.toggle('is-locked', locked);
    const lock = qs('.station-lock', node);
    if (lock) lock.textContent = `🔒 Lv.${FOODS[station.type].unlockLevel}`;
    node.classList.toggle('is-cooking', station.status === 'cooking');
    node.classList.toggle('is-ready', station.status === 'ready');
    const fill = qs('.station-progress-fill', node);
    if (fill) fill.style.width = `${Math.min(1, station.progress) * 100}%`;
  });
}

/**
 * 托盘排布：案板内区约 31.6×14.6cqw（扣除 padding/border），间隙 0.6cqw。
 * 按托盘数量决定每行列数，行高均分；托盘尺寸由 JS 算出后写入 CSS 变量，
 * 保证托盘变多时既不撑破案板、也不压到顾客区，最后一行自动居中。
 */
const TRAY_BOARD = { w: 31.6, h: 14.6, gap: 0.6 };

function trayLayout(total) {
  if (total <= 0) return { cols: 1, rows: 1, w: TRAY_BOARD.w, h: TRAY_BOARD.h };
  let cols, rows;
  if (total <= 2) { cols = total; rows = 1; }
  else if (total === 3) { cols = 3; rows = 1; }
  else if (total === 4) { cols = 2; rows = 2; }
  else if (total <= 6) { cols = 3; rows = 2; }
  else { cols = 4; rows = 2; }

  const w = (TRAY_BOARD.w - (cols - 1) * TRAY_BOARD.gap) / cols;
  const h = (TRAY_BOARD.h - (rows - 1) * TRAY_BOARD.gap) / rows;
  return { cols, rows, w, h };
}

/** 动态托盘：数量随「餐盘数量」升级增加 */
function renderTrays(state) {
  while (trayEls.length > state.trays.length) trayEls.pop().remove();
  while (trayEls.length < state.trays.length) {
    const i = trayEls.length;
    const node = create('div', 'tray');
    node.dataset.action = 'tray';
    node.dataset.tray = String(i);
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', `托盘 ${i + 1}`);
    const icon = create('span', 'tray-food');
    const store = create('span', 'tray-store');
    store.dataset.action = 'store';
    store.dataset.tray = String(i);
    store.textContent = '🗄️ 存入';
    node.append(icon, store);
    el.board.appendChild(node);
    trayEls.push(node);
  }
  // 案板按托盘数量排布，托盘尺寸写入 CSS 变量保证不溢出案板
  const total = state.trays.length;
  const { cols, rows, w, h } = trayLayout(total);
  el.board.style.setProperty('--tray-cols', String(cols));
  el.board.style.setProperty('--tray-rows', String(rows));
  el.board.style.setProperty('--tray-w', `${w.toFixed(2)}cqw`);
  el.board.style.setProperty('--tray-h', `${h.toFixed(2)}cqw`);
  state.trays.forEach((tray, i) => {
    const node = trayEls[i];
    const food = tray ? tray.food : '';
    if (node.dataset.food !== food) {
      node.dataset.food = food;
      qs('.tray-food', node).innerHTML = food ? foodIcon(food) : '';
    }
  });
}

function renderDrawer(state) {
  const used = drawerUsed(state);
  const counts = drawerCounts(state);
  const sig = JSON.stringify(state.drawer);
  if (sig === lastDrawerSig) return;
  lastDrawerSig = sig;

  el.drawerUsed.textContent = `${used}/${state.drawer.length}`;
  const chips = Object.keys(counts).map(key => `<span class="drawer-chip">${FOODS[key].icon}×${counts[key]}</span>`);
  el.drawerSummary.innerHTML = chips.length ? chips.join('') : '暂无暂存';
  el.drawerSlots.forEach((slot, i) => {
    const food = state.drawer[i];
    slot.classList.toggle('is-filled', !!food);
    slot.innerHTML = food
      ? `<span class="drawer-slot-icon">${foodIcon(food)}</span><span class="drawer-slot-label">${FOODS[food].name}</span>`
      : '<span class="drawer-slot-empty">空</span>';
  });
  if (el.shopDrawer) {
    el.shopDrawer.innerHTML = `<span>已占用 <b>${used}/${state.drawer.length}</b></span>` +
      (chips.length ? chips.join('') : '<span>暂无暂存餐品</span>');
  }
}

function foodListMarkup(state) {
  const unlocked = unlockedFoods(state.level || 1);
  return Object.keys(FOODS).map(key => {
    const food = FOODS[key];
    const locked = !unlocked.includes(key);
    return `<div class="food-item ${locked ? 'is-locked' : ''}" data-food="${key}">
      <span class="food-ico">${locked ? '🔒' : food.icon}</span>
      <span class="food-name">${food.name}</span>
      <span class="food-meta">${locked ? `Lv.${food.unlockLevel} 解锁` : `${food.coins} 金币 · ${food.cookTime}s`}</span>
    </div>`;
  }).join('');
}

function upgradeGridMarkup(state) {
  return UPGRADE_KEYS.map(key => {
    const def = UPGRADES[key];
    const level = state.upgrades[key] || 0;
    const maxed = level >= def.maxLevel;
    const cost = maxed ? 0 : def.costs[level];
    const afford = !maxed && state.wallet >= cost;
    const pips = Array.from({ length: def.maxLevel }, (_, i) =>
      `<span class="upgrade-pip ${i < level ? 'is-on' : ''}"></span>`).join('');
    return `<div class="upgrade-card" data-upgrade="${key}">
      <div class="upgrade-top"><span class="upgrade-icon">${def.icon}</span><span class="upgrade-name">${def.name}</span><span class="upgrade-lv">Lv.${level}/${def.maxLevel}</span></div>
      <div class="upgrade-pips">${pips}</div>
      <div class="upgrade-effect">当前：<b>${def.effectText(level)}</b><br>${maxed ? '已达最高等级' : `下一级：<b>${def.effectText(level + 1)}</b>`}</div>
      <button class="upgrade-buy ${afford ? '' : 'is-disabled'}" data-action="buy-upgrade" data-upgrade="${key}">
        ${maxed ? '✅ 已满级' : afford ? `升级 · ${cost} 💰` : `金币不足 · ${cost} 💰`}
      </button>
    </div>`;
  }).join('');
}

function renderProgress(state) {
  const xpNeed = state.level >= LEVEL.maxLevel ? 0 : xpForLevel(state.level);
  const profileText = state.level >= LEVEL.maxLevel
    ? `Lv.${state.level} MAX · 💰${state.wallet}`
    : `Lv.${state.level} · 经验 ${state.xp}/${xpNeed} · 💰${state.wallet}`;
  el.hudLevel.textContent = `Lv.${state.level}`;
  el.hudWallet.textContent = `💰${state.wallet}`;
  el.menuProfile.textContent = profileText;
  el.shopWallet.textContent = String(state.wallet);
  el.shopProfile.textContent = `${profileText} · 可制作 ${unlockedFoods(state.level).length} 种餐品`;

  const menuSig = `${state.level}|${state.xp}|${state.wallet}`;
  if (state.phase === 'MENU' && menuSig !== lastMenuSig) {
    lastMenuSig = menuSig;
    el.menuFoodList.innerHTML = foodListMarkup(state);
  }
  if (state.phase === 'SHOP') {
    const shopSig = menuSig + '|' + UPGRADE_KEYS.map(k => state.upgrades[k]).join(',');
    if (shopSig !== lastShopSig) {
      lastShopSig = shopSig;
      el.upgradeGrid.innerHTML = upgradeGridMarkup(state);
      el.shopFoodList.innerHTML = foodListMarkup(state);
    }
    renderDrawer(state);
  }
}

function renderScene(state) {
  if (state.sceneKey !== lastScene) {
    const svg = SCENE_SVG[state.sceneKey] || SCENE_SVG.street;
    el.scene.innerHTML = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    lastScene = state.sceneKey;
  }
  el.scene.querySelectorAll?.('.egg').forEach(node => {
    node.classList.toggle('is-found', state.foundEggs.includes(node.dataset.egg));
  });
  const scene = getScene(state.sceneKey);
  el.hudEggs.textContent = `✨${state.foundEggs.filter(id => scene.eggs.some(e => e.id === id)).length}/${scene.eggs.length}`;
}

function renderMenu(state) {
  document.querySelectorAll('.scene-card').forEach(card => {
    card.classList.toggle('is-active', card.dataset.scene === state.menuScene);
  });
  document.querySelectorAll('.btn-difficulty').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.difficulty === state.menuDifficulty);
  });
  Object.entries(el.eggProgress).forEach(([key, node]) => {
    if (node) node.textContent = `彩蛋 ${foundEggCount(key)}/${SCENES[key].eggs.length}`;
  });
}

function renderResult(state) {
  const win = state.phase === 'WIN';
  el.resultTitle.textContent = win ? '营业成功！' : '营业结束';
  el.resultReason.textContent = win
    ? '达成目标金币，早餐店人气爆棚！'
    : state.satisfaction <= 0
      ? '满意度归零，店铺提前打烊了…'
      : '时间到，未达成目标金币';
  el.resultStats.innerHTML = [
    `<div>金币 <b>${state.coins} / ${state.difficulty.targetCoins}</b></div>`,
    `<div>已出餐 <b>${state.served}</b></div>`,
    `<div>流失顾客 <b>${state.lost}</b></div>`,
    `<div>最高连击 <b>${state.maxCombo}</b></div>`,
    `<div>发现彩蛋 <b>${state.foundEggs.length}</b></div>`,
  ].join('');
}

export function render(state) {
  if (!state) return;
  renderScene(state);
  el.coins.textContent = String(state.coins);
  const sat = Math.round(state.satisfaction);
  el.satisfactionFill.style.width = `${(sat / GAME.maxSatisfaction) * 100}%`;
  el.satisfactionText.textContent = `${sat}/${GAME.maxSatisfaction}`;
  el.goal.textContent = `目标 ${state.coins}/${state.difficulty.targetCoins}`;
  el.time.textContent = `${Math.ceil(state.timeLeft)}s`;
  el.customerCount.textContent = String(state.customers.length);

  renderCustomers(state);
  renderStations(state);
  renderTrays(state);
  renderDrawer(state);
  renderProgress(state);

  if (state.phase === 'MENU') renderMenu(state);
  if (state.phase !== lastPhase) {
    Object.values(el.screens).forEach(screen => screen.classList.add('hidden'));
    el.screens[state.phase]?.classList.remove('hidden');
    if (state.phase === 'WIN' || state.phase === 'GAME_OVER') renderResult(state);
    lastPhase = state.phase;
  }
}

export function getEggNode(eggId) {
  return el.scene.querySelector?.(`[data-egg="${eggId}"]`) || null;
}

export function getCustomerNode(id) {
  return customerNodes.get(id)?.node || null;
}

export function getStationNode(index) {
  return stationEls[index] || null;
}

export function getTrayNode(index) {
  return trayEls[index] || null;
}

export function getDrawerNode(index) {
  return el.drawerSlots[index] || null;
}

export function getStage() {
  return qs('#stage');
}
