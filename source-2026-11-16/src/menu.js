// Minimal screen stack driven by pad / keyboard navigation.
import { sfx } from './audio.js';

const root = () => document.getElementById('menu');
const stack = [];
const esc = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/**
 * screen: { kicker, title, logo, body: () => html, items: () => [item], side: (item) => html,
 *           onBack, wide, dim, hint, focus }
 * item:   { label, sub, value, onLeft, onRight, onGo, disabled, head, onFocus }
 */
export const Menu = {
  get active() { return stack.length > 0; },
  get top() { return stack[stack.length - 1]; },
  open(screen) { screen.focus ??= 0; stack.push(screen); this.fixFocus(1); this.render(); },
  replace(screen) { stack.pop(); this.open(screen); },
  reset(screen) { stack.length = 0; if (screen) this.open(screen); else this.render(); },
  pop() { stack.pop(); this.render(); },
  back() {
    const s = this.top; if (!s) return;
    if (s.onBack === false) return;
    sfx.back();
    if (typeof s.onBack === 'function') s.onBack(); else this.pop();
  },
  fixFocus(dir) {
    const s = this.top; if (!s) return;
    const items = s.items ? s.items() : []; if (!items.length) return;
    let n = 0; s.focus = Math.max(0, Math.min(items.length - 1, s.focus));
    while (items[s.focus]?.head && n++ < items.length) s.focus = (s.focus + dir + items.length) % items.length;
  },
  handle(nav) {
    const s = this.top; if (!s) return;
    const items = s.items ? s.items() : [];
    const it = items[s.focus];
    if (nav.up || nav.down) {
      if (items.length > 1) { const dir = nav.up ? -1 : 1; let n = 0; do { s.focus = (s.focus + dir + items.length) % items.length; } while (items[s.focus].head && n++ < items.length); sfx.move(); this.render(); }
    } else if (nav.left && it?.onLeft) { it.onLeft(); sfx.move(); this.render(); }
    else if (nav.right && it?.onRight) { it.onRight(); sfx.move(); this.render(); }
    else if (nav.confirm) {
      if (!it) { if (s.onGo) { sfx.select(); s.onGo(); } }
      else if (it.disabled) sfx.deny();
      else if (it.onGo) { sfx.select(); it.onGo(); if (this.top === s) this.render(); }
      else if (it.onRight) { it.onRight(); sfx.move(); this.render(); }
    } else if (nav.back) this.back();
  },
  render() {
    const el = root(), s = this.top;
    if (!s) { el.className = ''; el.innerHTML = ''; return; }
    el.className = 'on' + (s.dim ? ' dim' : '');
    const items = s.items ? s.items() : [];
    const it = items[s.focus];
    if (it?.onFocus) it.onFocus();
    let h = `<div class="screen${s.wide ? ' wide' : ''}">`;
    if (s.logo) h += `<div class="logo">${s.logo}</div>`;
    if (s.kicker) h += `<div class="kicker">${esc(typeof s.kicker === 'function' ? s.kicker() : s.kicker)}</div>`;
    if (s.title) h += `<div class="title">${esc(typeof s.title === 'function' ? s.title() : s.title)}</div>`;
    if (s.body) h += `<div class="body">${s.body()}</div>`;
    h += '<div class="items">';
    items.forEach((x, i) => {
      h += `<div data-i="${i}" class="item${i === s.focus ? ' f' : ''}${x.disabled ? ' d' : ''}${x.head ? ' head' : ''}${x.onLeft ? ' cy' : ''}"><span class="l">${esc(x.label)}${x.sub ? `<span class="s">${esc(x.sub)}</span>` : ''}</span>${x.value != null ? `<span class="v">${esc(x.value)}</span>` : ''}</div>`;
    });
    h += '</div>';
    h += `<div class="hint">${esc(s.hint || (items.length ? 'A / Enter select · B / Esc back · Left / Right change' : 'A / Enter continue'))}</div></div>`;
    if (s.side) { const side = s.side(it); if (side) h += `<div class="side">${side}</div>`; }
    el.innerHTML = h;
  },
};
// mouse / trackpad: click an item to focus and select it; click its value to step it
export function initMenuPointer() {
  root().addEventListener('click', (e) => {
    const s = Menu.top; if (!s) return;
    const el = e.target.closest('.item');
    if (!el) { if (!(s.items && s.items().length)) Menu.handle({ confirm: true }); return; }
    const i = Number(el.dataset.i), it = s.items()[i]; if (!it || it.head) return;
    s.focus = i;
    if (e.target.closest('.v') && it.onRight) { const r = e.target.getBoundingClientRect(); Menu.handle(e.clientX < r.left + r.width / 2 ? { left: true } : { right: true }); }
    else Menu.handle({ confirm: true });
    if (Menu.top === s) Menu.render();
  });
}
export { esc };
