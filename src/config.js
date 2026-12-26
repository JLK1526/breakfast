/**
 * config.js：集中管理难度、食物、设备与计分等全部数值参数
 */

export const GAME = {
  stageDuration: 90,       // 单局时长（秒）
  maxTrays: 2,             // 托盘基础数量（升级可增加）
  drawerCapacity: 4,       // 抽屉储物槽位上限
  startSatisfaction: 100,  // 初始满意度
  maxSatisfaction: 100,    // 满意度上限
  firstSpawnDelay: 1.0,    // 首位顾客出现延迟（秒）
  comboStep: 0.2,          // 每连击一层加成比例
  comboMaxBonus: 1.0,      // 连击加成上限（+100%）
  urgentRatio: 0.3,        // 耐心低于该比例时变黄
};

export const DIFFICULTIES = {
  easy:   { key: 'easy',   label: '简单', spawnInterval: 4,   patience: 20, targetCoins: 100, maxCustomers: 2 },
  normal: { key: 'normal', label: '普通', spawnInterval: 2.5, patience: 12, targetCoins: 200, maxCustomers: 3 },
  hard:   { key: 'hard',   label: '困难', spawnInterval: 1.5, patience: 8,  targetCoins: 300, maxCustomers: 3 },
};

export const FOODS = {
  baozi:    { id: 'baozi',    name: '包子', icon: '🥟', cookTime: 2.0, coins: 10, satisfaction: 6, unlockLevel: 1 },
  soy:      { id: 'soy',      name: '豆浆', icon: '🥛', cookTime: 2.4, coins: 12, satisfaction: 6, unlockLevel: 1 },
  changfen: { id: 'changfen', name: '肠粉', icon: '🍥', cookTime: 2.8, coins: 18, satisfaction: 8, unlockLevel: 2 },
  tangmian: { id: 'tangmian', name: '汤面', icon: '🍜', cookTime: 3.2, coins: 22, satisfaction: 9, unlockLevel: 3 },
};

export const STATIONS = [
  { id: 0, type: 'baozi',    name: '蒸笼 1' },
  { id: 1, type: 'baozi',    name: '蒸笼 2' },
  { id: 2, type: 'soy',      name: '豆浆机' },
  { id: 3, type: 'changfen', name: '肠粉蒸炉' },
  { id: 4, type: 'tangmian', name: '汤面锅' },
];

export const SCORE = {
  angryPenalty: 18,        // 顾客等不及离开扣除的满意度
};

/** 玩家等级与经验：每级所需经验 = baseXp + (level - 1) * growth */
export const LEVEL = {
  maxLevel: 5,
  xpPerServe: 10,          // 每次成功出餐获得经验
  baseXp: 30,              // 1 → 2 级所需经验
  growth: 20,              // 每级经验需求增量
};

export function xpForLevel(level) {
  return LEVEL.baseXp + (level - 1) * LEVEL.growth;
}

/** 商店升级项：每项 5 级，costs[i] 为升到 i+1 级的价格 */
export const UPGRADES = {
  speed: {
    key: 'speed', name: '出餐速度', icon: '⚡', maxLevel: 5,
    costs: [20, 40, 70, 110, 160],
    factors: [1, 0.85, 0.72, 0.6, 0.5, 0.42], // 制作耗时倍率
    effectText(level) {
      return `制作耗时 ×${this.factors[level].toFixed(2)}`;
    },
  },
  trays: {
    key: 'trays', name: '餐盘数量', icon: '🍽️', maxLevel: 5,
    costs: [25, 50, 85, 130, 190],
    trayCount(level) {
      return GAME.maxTrays + level;
    },
    effectText(level) {
      return `托盘 ${this.trayCount(level)} 个`;
    },
  },
  coins: {
    key: 'coins', name: '出餐金额', icon: '🪙', maxLevel: 5,
    costs: [30, 60, 100, 150, 220],
    bonusPerLevel: 2,
    effectText(level) {
      return `每单额外 +${this.bonusPerLevel * level} 金币`;
    },
  },
};

export const UPGRADE_KEYS = Object.keys(UPGRADES);

export const EGG_REWARD = { coins: 3, satisfaction: 2 };

/** 营业场景与隐藏彩蛋（每个场景 2~3 个） */
export const SCENES = {
  street: {
    key: 'street', label: '街角早餐铺', icon: '🏙️', desc: '阳光、公交与老街坊',
    eggs: [
      { id: 'street-bus',    name: '早班公交', hint: '点一点马路上的公交车', message: '滴——公交向你鸣笛致意！' },
      { id: 'street-qr',     name: '隐藏菜单', hint: '点一点柱子上的二维码牌', message: '扫码解锁老板私藏小料！' },
      { id: 'street-cat',    name: '橘猫店长', hint: '绿篱里好像藏着什么…',   message: '喵~ 橘猫蹭了蹭你的裤腿！' },
    ],
  },
  campus: {
    key: 'campus', label: '校园门口', icon: '🎒', desc: '朗朗书声与下课铃',
    eggs: [
      { id: 'campus-bell',  name: '上课铃',   hint: '校门上挂着一口铜铃', message: '叮铃铃~ 同学们围过来了！' },
      { id: 'campus-bike',  name: '单车铃',   hint: '门口停着一辆自行车', message: '叮！车铃清脆地响了一声。' },
      { id: 'campus-board', name: '今日特价', hint: '留意门口的公告栏',   message: '黑板写着：豆浆加料不加价！' },
    ],
  },
  night: {
    key: 'night', label: '夜市灯火', icon: '🏮', desc: '灯笼、霓虹与晚风',
    eggs: [
      { id: 'night-lantern', name: '点亮灯笼', hint: '屋檐下挂着一串红灯笼', message: '灯笼亮了，夜市更热闹啦！' },
      { id: 'night-moon',    name: '许愿月亮', hint: '抬头看看夜空',       message: '对月亮许愿，生意更红火！' },
      { id: 'night-sign',    name: '霓虹招牌', hint: '闪亮的招牌能点吗？', message: '霓虹闪烁：深夜早餐不打烊！' },
    ],
  },
};
