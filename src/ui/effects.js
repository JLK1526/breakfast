/**
 * effects.js：金币飘字、点击反馈、气泡抖动与提示条等轻量动画
 */
import { qs } from '../utils/dom.js';

const layer = qs('#effect-layer');
const stage = qs('#stage');
const toast = qs('#toast');
let toastTimer = null;

export function floatText(text, target, variant = '') {
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const base = stage.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = `float-text ${variant}`.trim();
  node.textContent = text;
  node.style.left = `${rect.left - base.left + rect.width / 2}px`;
  node.style.top = `${rect.top - base.top + rect.height / 2}px`;
  layer.appendChild(node);
  node.addEventListener('animationend', () => node.remove(), { once: true });
}

function replayClass(node, className) {
  if (!node) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  node.addEventListener('animationend', () => node.classList.remove(className), { once: true });
}

export function shake(node) {
  replayClass(node, 'shake');
}

export function pop(node) {
  replayClass(node, 'pop');
}

export function showToast(text) {
  toast.textContent = text;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 1400);
}
