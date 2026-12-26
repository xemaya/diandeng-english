/* 在浏览器里跑 wechat/ 里的小程序代码（只用来开发和自动测试，不发布）。
   只实现了用到的那部分；和真微信有差别，上线前还要在开发者工具和真手机上看。
   地址后面加 #demo 填一份示例记录，#still 去掉动画。 */
const ROOT = '/wechat/', TAB = 56, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = p => { const x = new XMLHttpRequest(); x.open('GET', ROOT + p + '?' + Date.now(), false); x.send(); if (x.status !== 200) throw new Error('没有这个文件 ' + p); return x.responseText; };
const MP = window.MP = { stack: [], log: [], req: [], app: null, toast: [] };
addEventListener('error', e => MP.log.push('error ' + e.message)); addEventListener('unhandledrejection', e => MP.log.push('reject ' + ((e.reason && e.reason.stack) || JSON.stringify(e.reason)).slice(0, 300)));

/* ---------- wx ---------- */
const later = (f, ...a) => f && setTimeout(() => f(...a), 0), PRE = 'mp' + (new URLSearchParams(location.search).get('s') || '') + ':';
const SAB = (+new URLSearchParams(location.search).get('sab') || 0) + 'px'; /* 全面屏底部那条，地址里写 ?sab=34 */
const local = u => u.replace(/^https:\/\/english\.findu\.work/, '');
const cfg = JSON.parse(get('app.json'));
const wx = window.wx = {
  getStorageSync: k => { const v = localStorage.getItem(PRE + k); return v == null ? '' : JSON.parse(v); },
  setStorageSync: (k, v) => localStorage.setItem(PRE + k, JSON.stringify(v)), removeStorageSync: k => localStorage.removeItem(PRE + k),
  getWindowInfo: () => ({ windowWidth: innerWidth, windowHeight: innerHeight - ($('#tabbar').hidden ? 0 : TAB), /* 和微信一样：有标签栏的页面要减掉它 */ screenHeight: innerHeight, safeArea: { bottom: innerHeight } }),
  getMenuButtonBoundingClientRect: () => ({ top: 51, bottom: 83, height: 32, width: 87, left: innerWidth - 94, right: innerWidth - 7 }),
  setInnerAudioOption() {}, vibrateShort() {}, nextTick: f => requestAnimationFrame(() => f()),
  createInnerAudioContext() {
    const a = new Audio(), on = {}; MP.made = (MP.made || 0) + 1; let dead = false;
    a.onended = () => { MP.ended = (MP.ended || 0) + 1; !dead && on.end && on.end(); }; a.onerror = () => { if (!dead) { MP.log.push('audio ' + a.src); on.err && on.err(); } };
    return { set src(s) { a.src = s[0] === '/' && !s.startsWith('/audio') ? ROOT + s.slice(1) : local(s); }, get src() { return a.src; }, get currentTime() { return a.currentTime; }, get duration() { return a.duration; },
      play() { a.play().catch(() => {}); }, pause() { a.pause(); }, stop() { a.pause(); try { a.currentTime = 0; } catch {} }, destroy() { dead = true; a.pause(); }, onEnded: f => on.end = f, onError: f => on.err = f };
  },
  downloadFile: o => { MP.req.push('download ' + local(o.url)); fetch(local(o.url)).then(async r => { const u = URL.createObjectURL(await r.blob()); later(o.success, { statusCode: r.status, tempFilePath: u }); later(o.complete); }, () => { later(o.fail); later(o.complete); }); },
  request: o => { MP.req.push(o.method + ' ' + local(o.url)); if (MP.offline) return later(o.fail, {}); fetch(local(o.url), { method: o.method, headers: o.header, body: o.method === 'GET' || o.data == null ? undefined : JSON.stringify(o.data) }).then(async r => { let d = await r.text(); try { d = JSON.parse(d); } catch {} later(o.success, { statusCode: r.status, data: d }); }, () => later(o.fail, {})); },
  login: o => later(o.success, { code: 'dev-' + (MP.who || 'a') }),
  showLoading() {}, hideLoading() {}, showToast: o => MP.toast.push(o.title),
  showModal: o => { document.body.insertAdjacentHTML('beforeend', `<div id="modal"><div><p>${o.title}</p><button class="n">${o.cancelText}</button><button class="y">${o.confirmText}</button></div></div>`); const c = v => { $('#modal').remove(); o.success({ confirm: v }); }; $('#modal .y').onclick = () => c(true); $('#modal .n').onclick = () => c(false); },
  hideTabBar() { MP.noTab = 1; bar(); }, showTabBar() { MP.noTab = 0; bar(); },
  setTabBarBadge: o => { MP.badge = o.text; bar(); }, removeTabBarBadge: () => { MP.badge = ''; bar(); },
  navigateTo: o => { const [p, q] = o.url.split('?'); hide(cur()); mount(p.slice(1), Object.fromEntries(new URLSearchParams(q))); },
  navigateBack: () => { const p = MP.stack.pop(); p.onUnload && p.onUnload(); p.$el.remove(); p.$css.remove(); show(cur()); },
  switchTab: o => tab(o.url.slice(1)),
  getFileSystemManager: () => ({ readFile: o => later(o.success, { data: btoa('fake') }) }), compressImage: o => later(o.fail),
};

/* ---------- 模块 ---------- */
const cache = {};
function load(path) {
  path = path.replace(/(\.js)?$/, '.js');
  if (cache[path]) return cache[path].exports;
  const m = cache[path] = { exports: {} };
  new Function('module', 'exports', 'require', 'wx', 'App', 'Page', 'getApp', get(path) + '\n//# sourceURL=wechat/' + path)(m, m.exports, r => { const out = path.split('/').slice(0, -1); r.split('/').forEach(s => (s === '..' ? out.pop() : s !== '.' && out.push(s))); return load(out.join('/')); }, wx, o => { MP.app = o; }, o => { MP.def = o; }, () => MP.app);
  return m.exports;
}

/* ---------- WXSS ---------- */
const TAGS = 'page|view|text|image|button|input|scroll-view';
const css = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{/g, (m, sel) => (/^\s*@/.test(sel) ? m : sel.replace(new RegExp(`(^|[\\s>+~,])(${TAGS})(?![\\w-])`, 'g'), '$1wx-$2') + '{'))
  .replace(/env\(safe-area-inset-bottom\)/g, SAB).replace(/([\d.]+)rpx/g, (_, n) => `calc(${n} * 100vw / 750)`).replace(/([\d.]+)vh/g, (_, n) => `calc(var(--vh) * ${n / 100})`);

/* ---------- WXML ---------- */
function parse(src) {
  src = src.replace(/<!--[\s\S]*?-->/g, '');
  const root = { tag: 'root', at: {}, kids: [] }, st = [root]; let i = 0;
  while (i < src.length) {
    if (src[i] !== '<') { const j = src.indexOf('<', i), t = src.slice(i, j < 0 ? undefined : j); if (t.trim()) st.at(-1).kids.push({ text: st.at(-1).tag === 'text' ? t : t.trim() }); i = j < 0 ? src.length : j; continue; }
    if (src[i + 1] === '/') { const j = src.indexOf('>', i), n = src.slice(i + 2, j).trim(), top = st.pop(); if (top.tag !== n) throw new Error(`WXML 标签没配对：<${top.tag}> 遇到 </${n}>`); i = j + 1; continue; }
    const m = /^<([\w-]+)/.exec(src.slice(i)), node = { tag: m[1], at: {}, kids: [] }; i += m[0].length;
    for (;;) {
      const a = /^\s+([\w:\-.]+)(?:="([^"]*)")?/.exec(src.slice(i)); if (!a) break;
      node.at[a[1]] = a[2] === undefined ? true : a[2]; i += a[0].length;
    }
    const e = /^\s*(\/?)>/.exec(src.slice(i)); if (!e) throw new Error('WXML 写法不对：' + src.slice(i, i + 60)); i += e[0].length;
    st.at(-1).kids.push(node); if (!e[1]) st.push(node);
  }
  if (st.length > 1) throw new Error('WXML 有标签没关：' + st.at(-1).tag);
  return root;
}
const fns = {};
const ev = (x, sc) => { const f = fns[x] = fns[x] || new Function('s', `with(s){return (${/^\s*(\.\.\.|[\w$]+\s*[:,])/.test(x) ? `{${x}}` : x})}`); try { return f(sc); } catch (e) { if (e instanceof TypeError || e instanceof ReferenceError) return undefined; throw e; } };
const val = (t, sc) => { if (t === true) return true; const one = /^\{\{([\s\S]*)\}\}$/.exec(t); if (one && !one[1].includes('}}')) return ev(one[1], sc); return t.replace(/\{\{([\s\S]*?)\}\}/g, (_, x) => String(ev(x, sc))); };
const str = v => (v == null ? '' : String(v));

function tree(nodes, sc, page) {
  const out = []; let hit = false;
  for (const n of nodes) {
    if (n.text !== undefined) { out.push(str(val(n.text, sc))); continue; }
    const a = n.at;
    if (n.tag === 'template' && a.name) { page.$tpl[a.name] = n; continue; }
    if ('wx:for' in a) {
      let l = val(a['wx:for'], sc); if (typeof l === 'number') l = Array.from({ length: l }, (_, i) => i);
      (l || []).forEach((item, index) => { const s2 = Object.assign(Object.create(sc), { [a['wx:for-item'] || 'item']: item, [a['wx:for-index'] || 'index']: index }); const k = a['wx:key']; out.push(...one(n, s2, page, k === '*this' ? item : k === 'index' ? index : item && item[k] !== undefined ? item[k] : index)); });
      continue;
    }
    if ('wx:if' in a) { hit = !!val(a['wx:if'], sc); if (!hit) continue; }
    else if ('wx:elif' in a) { if (hit || !(hit = !!val(a['wx:elif'], sc))) continue; }
    else if ('wx:else' in a) { if (hit) continue; }
    out.push(...one(n, sc, page));
  }
  return out;
}
function one(n, sc, page, key) {
  const a = n.at;
  if (n.tag === 'block') return tree(n.kids, sc, page);
  if (n.tag === 'template') { const t = page.$tpl[a.is]; if (!t) throw new Error('没有模板 ' + a.is); return tree(t.kids, val(a.data || '{{ {} }}', sc) || {}, page); }
  if ('wx:if' in a && 'wx:for' in a && !val(a['wx:if'], sc)) return [];
  const v = { tag: 'wx-' + n.tag, key, at: {}, on: {}, data: {}, id: n };
  for (const k in a) {
    if (k.startsWith('wx:')) continue;
    const b = /^(bind|catch):?(\w+)$/.exec(k);
    if (b) v.on[b[2]] = [b[1] === 'catch', a[k]];
    else if (k.startsWith('data-')) { v.data[k.slice(5)] = val(a[k], sc); v.at[k] = str(v.data[k.slice(5)]); }
    else v.at[k] = val(a[k], sc);
  }
  v.kids = tree(n.kids, sc, page);
  return [v];
}
function patch(el, kids, page) {
  const old = [...el.childNodes], used = new Set(); let at = 0;
  kids.forEach(k => {
    let d;
    if (typeof k === 'string') { d = old.find(o => !used.has(o) && o.nodeType === 3) || document.createTextNode(''); if (d.data !== k) d.data = k; }
    else { d = old.find(o => !used.has(o) && o.$id === k.id && o.$key === k.key) || make(k); d.$id = k.id; d.$key = k.key; attrs(d, k, page); patch(d.$in || d, k.kids, page); }
    used.add(d);
    if (el.childNodes[at] !== d) el.insertBefore(d, el.childNodes[at] || null); at++;
  });
  old.forEach(o => { if (!used.has(o) && !o.$keep) o.remove(); });
}
function make(k) {
  const d = document.createElement(k.tag);
  if (k.tag === 'wx-image') { const i = d.appendChild(new Image()); i.$keep = 1; i.draggable = false; i.onerror = () => MP.log.push('image ' + i.src.slice(0, 80)); }
  if (k.tag === 'wx-input') { const i = d.appendChild(document.createElement('input')); i.$keep = 1; ['input', 'blur'].forEach(t => i.addEventListener(t, () => fire(d, t, { detail: { value: i.value } }))); }
  if (k.tag === 'wx-scroll-view') { d.$in = d.appendChild(document.createElement('div')); d.$in.className = 'sv'; d.$in.$keep = 1; }
  return d;
}
function attrs(d, k, page) {
  d.$on = k.on; d.$data = k.data; d.$page = page;
  for (const a in k.at) {
    const v = k.at[a], s = v === true ? '' : a === 'style' ? str(v).replace(/env\(safe-area-inset-bottom\)/g, SAB) : str(v);
    if (a === 'src' && d.firstChild) { const u = s[0] === '/' ? ROOT + s.slice(1) : s; if (d.$src !== u) { d.$src = u; d.firstChild.src = u; } continue; }
    if (a === 'value') { if (d.$val !== s) { d.$val = s; d.firstChild.value = s; } continue; }
    if (a === 'scroll-top') { if (d.$top !== v) { d.$top = v; const go = () => d.$in.scrollTop = v; go(); requestAnimationFrame(go); } continue; }
    if (d.getAttribute(a) !== s) { d.setAttribute(a, s); if (/undefined|NaN|\[object/.test(s)) (MP.bad = MP.bad || new Set()).add(`${a}="${s}"`); }
  }
}
/* 事件：从里往外冒，catch 就停 */
function fire(from, type, more = {}) {
  for (let d = from; d && d !== document; d = d.parentNode) {
    const h = d.$on && d.$on[type]; if (!h) continue;
    const f = d.$page[h[1]]; if (!f) MP.log.push('没有处理函数 ' + h[1]); else f.call(d.$page, { type, currentTarget: { dataset: d.$data }, target: { dataset: from.$data || {} }, detail: {}, ...more });
    if (h[0]) return;
  }
}
let hold = null;
document.addEventListener('click', e => fire(e.target.closest('[class],wx-view') || e.target, 'tap'));
const touch = e => ({ touches: [{ pageX: e.clientX, pageY: e.clientY }], changedTouches: [{ pageX: e.clientX, pageY: e.clientY }] });
document.addEventListener('pointerdown', e => { hold = e.target; const h = e.target.closest('[hover-class]'); if (h && h.getAttribute('hover-class')) h.classList.add(h.getAttribute('hover-class')); fire(hold, 'touchstart', touch(e)); });
document.addEventListener('pointermove', e => hold && fire(hold, 'touchmove', touch(e)));
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { if (hold) fire(hold, t === 'pointerup' ? 'touchend' : 'touchcancel', touch(e)); hold = null; $$('.down,.dim').forEach(x => x.classList.remove('down', 'dim')); }));

/* ---------- 页面 ---------- */
const cur = () => MP.stack.at(-1), hide = p => { if (p) { p.onHide && p.onHide(); p.$el.hidden = true; p.$css.disabled = true; } };
const show = p => { p.$el.hidden = false; p.$css.disabled = false; bar(); p.onShow && p.onShow(); };
function setPath(o, path, v) { const ks = path.replace(/\[(\d+)\]/g, '.$1').split('.'), last = ks.pop(); for (const k of ks) o = o[k] == null ? (o[k] = {}) : o[k]; o[last] = v; }
function mount(path, q = {}) {
  load(path); const def = MP.def; delete cache[path + '.js'];
  const p = Object.assign(Object.create({
    setData(d, f) { for (const k in d) { if (d[k] === undefined) MP.log.push(`setData ${k} 是 undefined`); setPath(this.data, k, d[k] && typeof d[k] === 'object' ? JSON.parse(JSON.stringify(d[k])) : d[k]); } MP.sets = (MP.sets || 0) + 1; this.$draw(); f && f(); },
    $draw() { if (this.$el.isConnected) patch(this.$el, tree(this.$wxml.kids, this.data, this), this); },
    createSelectorQuery() { const el = this.$el, jobs = []; let cur; const api = { select: s => { cur = s; return api; }, boundingClientRect: f => { const s = cur; jobs.push(() => { const d = $(s, el), r = d && d.getBoundingClientRect(); const v = r && { left: r.left, top: r.top, width: r.width, height: r.height, bottom: r.bottom, right: r.right }; f && f(v || null); return v; }); return api; }, scrollOffset: () => { const s = cur; jobs.push(() => { const d = $(s, el); return d && { scrollTop: (d.$in || d).scrollTop }; }); return api; }, exec: f => setTimeout(() => { const r = jobs.map(j => j()); f && f(r); }, 0) }; return api; },
  }), def);
  p.data = JSON.parse(JSON.stringify(def.data || {})); p.route = path; p.$tpl = {}; p.$wxml = parse(get(path + '.wxml'));
  p.$css = document.head.appendChild(document.createElement('style')); p.$css.textContent = css(get(path + '.wxss'));
  p.$el = $('#pages').appendChild(document.createElement('wx-page'));
  MP.stack.push(p); bar(); p.$draw(); p.onLoad && p.onLoad(q); show(p); return p;
}
const isTab = p => cfg.tabBar.list.some(t => t.pagePath === p);
function tab(path) { while (MP.stack.length) { const p = MP.stack.pop(); if (p.onUnload && !isTab(p.route)) p.onUnload(); p.$el.remove(); p.$css.remove(); } mount(path); }
function bar() {
  const p = cur(), on = p && isTab(p.route) && !MP.noTab, b = $('#tabbar'); b.hidden = !on; b.style.display = on ? '' : 'none';
  document.documentElement.style.setProperty('--vh', (innerHeight - (on ? TAB : 0)) + 'px');
  if (on) { b.innerHTML = cfg.tabBar.list.map((t, i) => `<div data-p="${t.pagePath}" style="color:${t.pagePath === p.route ? cfg.tabBar.selectedColor : cfg.tabBar.color}"><img src="${ROOT}${t.pagePath === p.route ? t.selectedIconPath : t.iconPath}">${t.text}${i === 1 && MP.badge ? `<i>${MP.badge}</i>` : ''}</div>`).join(''); $$('div', b).forEach(d => d.onclick = () => tab(d.dataset.p)); }
}
const base = document.head.appendChild(document.createElement('style')); base.textContent = css(get('app.wxss'));
if (/still/.test(location.hash)) document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{animation:none!important;transition:none!important}</style>');
load('app'); Object.keys(cfg.pages); MP.app.onLaunch();
document.addEventListener('visibilitychange', () => { const p = cur(); if (document.hidden) p.onHide && p.onHide(); else p.onShow && p.onShow(); });
MP.req0 = n => load(n); window.$ = $; window.$$ = $$;
if (/demo/.test(location.hash)) {
  const St = load('lib/store'), C = load('lib/courses'), t = St.today(), at = Date.now(); Object.assign(St.data, { lessons: {}, review: {}, asked: 1, days: [t - 9, t - 8, t - 6, t - 3, t - 2, t - 1] });
  const fill = (id, upto, wrong, only) => { const c = C[id], L = St.lesson(id), o = c.PARTS.flatMap(p => p.ids), n = o.indexOf(upto); o.slice(0, n < 0 ? o.length : n).forEach(i => L.done[i] = at); Object.keys(c.BANK).forEach(k => { if (!only || only.includes(k)) c.BANK[k].forEach((_, i) => { const q = `${k}-${i}`, ok = !wrong.includes(q); L.ans[q] = { ok, at }; if (!ok) St.data.review[`${id}/${q}`] = { step: 0, due: t, at, pick: _.o[1], n: 1 }; }); }); };
  fill('tense', '', ['k3-2']); fill('passive', 'sort3', ['k1-2', 'k2-0'], ['k1', 'k2']); fill('modal', 'push', ['k1-3', 'k2-1'], ['k1', 'k5', 'k2']);
  Object.assign(St.data.review, { 'tense/k1-3': { step: 1, due: t + 2, at, pick: 'will rain', n: 1 }, 'tense/k2-1': { step: 2, due: 0, at, pick: 'am taking', n: 2 } }); St.save();
}
tab(cfg.pages[0]);
