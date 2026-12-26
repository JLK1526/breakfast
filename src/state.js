/**
 * state.js：全局游戏状态管理（金币、满意度、时间、顾客列表、场景、制作槽与托盘）
 */
import { GAME, DIFFICULTIES, SCENES, STATIONS, SCORE, UPGRADES } from './config.js';
import { syncState } from './systems/progressSystem.js';

let state = null;

export function createState(difficultyKey = 'normal', phase = 'MENU', sceneKey = 'street') {
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.normal;
  const scene = SCENES[sceneKey] || SCENES.street;
  const fresh = {
    phase,
    menuScene: scene.key,
    menuDifficulty: diff.key,
    sceneKey: scene.key,
    scene,
    difficulty: diff,
    coins: 0,                // 本局金币（用于胜负判定，结束后并入钱包）
    wallet: 0,               // 持久钱包（用于商店消费）
    level: 1,
    xp: 0,
    upgrades: { speed: 0, trays: 0, coins: 0 },
    drawer: Array.from({ length: GAME.drawerCapacity }, () => null),
    settled: false,
    shopReturn: 'MENU',
    satisfaction: GAME.startSatisfaction,
    combo: 0,
    maxCombo: 0,
    served: 0,
    lost: 0,
    foundEggs: [],
    elapsed: 0,
    timeLeft: GAME.stageDuration,
    spawnTimer: GAME.firstSpawnDelay,
    nextCustomerId: 1,
    customers: [],
    stations: STATIONS.map(s => ({ ...s, status: 'idle', progress: 0 })),
    trays: [],
    resultReason: '',
    penalty: SCORE.angryPenalty,
  };
  syncState(fresh);
  fresh.trays = Array.from({ length: UPGRADES.trays.trayCount(fresh.upgrades.trays) }, () => null);
  return fresh;
}

export function resetState(difficultyKey = 'normal', phase = 'PLAYING', sceneKey = null) {
  const keepScene = sceneKey || state?.menuScene || 'street';
  state = createState(difficultyKey, phase, keepScene);
  return state;
}

export function getState() {
  return state;
}
