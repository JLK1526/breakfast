/**
 * utils/dom.js：DOM 查询、创建与事件委托辅助函数
 */

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function create(tag, className = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

/** 在 root 上只绑定一次监听器，通过 selector 匹配实际点击目标 */
export function delegate(root, type, selector, handler) {
  root.addEventListener(type, event => {
    const target = event.target.closest(selector);
    if (target && root.contains(target)) handler(target, event);
  });
}
