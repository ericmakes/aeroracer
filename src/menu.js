import { sfx } from "./audio.js";

const Ep = () => document.getElementById("menu");
const Da = [];
export const esc = (s) =>
  String(s).replace(
    /[&<>]/g,
    (e) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
      })[e],
  );
export const Menu = {
  get active() {
    return Da.length > 0;
  },
  get top() {
    return Da[Da.length - 1];
  },
  open(i) {
    ((i.focus ??= 0), Da.push(i), this.fixFocus(1), this.render());
  },
  replace(i) {
    (Da.pop(), this.open(i));
  },
  reset(i) {
    ((Da.length = 0), i ? this.open(i) : this.render());
  },
  pop() {
    (Da.pop(), this.render());
  },
  back() {
    const i = this.top;
    i && i.onBack !== false && (sfx.back(), typeof i.onBack == "function" ? i.onBack() : this.pop());
  },
  fixFocus(i) {
    const e = this.top;
    if (!e) return;
    const t = e.items ? e.items() : [];
    if (!t.length) return;
    let n = 0;
    for (e.focus = Math.max(0, Math.min(t.length - 1, e.focus)); t[e.focus]?.head && n++ < t.length;) e.focus = (e.focus + i + t.length) % t.length;
  },
  handle(i) {
    const e = this.top;
    if (!e) return;
    const t = e.items ? e.items() : [],
      n = t[e.focus];
    if (i.up || i.down) {
      if (t.length > 1) {
        const s = i.up ? -1 : 1;
        let a = 0;
        do e.focus = (e.focus + s + t.length) % t.length;
        while (t[e.focus].head && a++ < t.length);
        (sfx.move(), this.render());
      }
    } else
      i.left && n?.onLeft
        ? (n.onLeft(), sfx.move(), this.render())
        : i.right && n?.onRight
          ? (n.onRight(), sfx.move(), this.render())
          : i.confirm
            ? n
              ? n.disabled
                ? sfx.deny()
                : n.onGo
                  ? (sfx.select(), n.onGo(), this.top === e && this.render())
                  : n.onRight && (n.onRight(), sfx.move(), this.render())
              : e.onGo && (sfx.select(), e.onGo())
            : i.back && this.back();
  },
  render() {
    const i = Ep(),
      e = this.top;
    if (!e) {
      ((i.className = ""), (i.innerHTML = ""));
      return;
    }
    i.className = "on" + (e.dim ? " dim" : "");
    const t = e.items ? e.items() : [],
      n = t[e.focus];
    n?.onFocus && n.onFocus();
    let s = `<div class="screen${e.wide ? " wide" : ""}">`;
    if (
      (e.logo && (s += `<div class="logo">${e.logo}</div>`),
      e.kicker && (s += `<div class="kicker">${esc(typeof e.kicker == "function" ? e.kicker() : e.kicker)}</div>`),
      e.title && (s += `<div class="title">${esc(typeof e.title == "function" ? e.title() : e.title)}</div>`),
      e.body && (s += `<div class="body">${e.body()}</div>`),
      (s += '<div class="items">'),
      t.forEach((o, l) => {
        s += `<div data-i="${l}" class="item${l === e.focus ? " f" : ""}${o.disabled ? " d" : ""}${o.head ? " head" : ""}${o.onLeft ? " cy" : ""}"><span class="l">${esc(o.label)}${o.sub ? `<span class="s">${esc(o.sub)}</span>` : ""}</span>${o.value != null ? `<span class="v">${esc(o.value)}</span>` : ""}</div>`;
      }),
      (s += "</div>"),
      (s += `<div class="hint">${esc(e.hint || (t.length ? "A / Enter select \xB7 B / Esc back \xB7 Left / Right change" : "A / Enter continue"))}</div></div>`),
      e.side)
    ) {
      const o = e.side(n);
      o && (s += `<div class="side">${o}</div>`);
    }
    ((i.innerHTML = s), e.onRender && e.onRender(i));
    const a = i.querySelector(".items"),
      r = i.querySelector(".item.f");
    if (a && r) {
      const o = r.offsetTop - a.offsetTop,
        l = o + r.offsetHeight;
      (l > a.clientHeight ? (a.scrollTop = l - a.clientHeight + 8) : (a.scrollTop = 0),
        o < a.scrollTop && (a.scrollTop = o),
        a.classList.toggle("more", a.scrollHeight - a.scrollTop - a.clientHeight > 4));
    }
  },
};
export function initMenuPointer() {
  Ep().addEventListener("click", (i) => {
    const e = Menu.top;
    if (!e) return;
    const t = i.target.closest(".item");
    if (!t) {
      (e.items && e.items().length) ||
        Menu.handle({
          confirm: true,
        });
      return;
    }
    const n = Number(t.dataset.i),
      s = e.items()[n];
    if (!(!s || s.head)) {
      if (((e.focus = n), i.target.closest(".v") && s.onRight)) {
        const a = i.target.getBoundingClientRect();
        Menu.handle(
          i.clientX < a.left + a.width / 2
            ? {
                left: true,
              }
            : {
                right: true,
              },
        );
      } else
        Menu.handle({
          confirm: true,
        });
      Menu.top === e && Menu.render();
    }
  });
}
