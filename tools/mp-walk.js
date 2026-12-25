/* 自动把一节课从头点到尾：真的点元素、真的拖。返回走过的场景、报错、超出屏幕的地方。只用来测试。 */
window.walk = async (id, { voiced = false, limit = 55000, at: only } = {}) => {
  const out = { id, scenes: [], tall: {}, over: [], hit: [], cut: [], text: [], jump: [], back: [], late: 0, cheer: 0 }, t0 = Date.now(), nap = ms => new Promise(r => setTimeout(r, ms));
  const St = MP.req0('lib/store'), add = (k, v) => { if (!out[k].includes(v)) out[k].push(v); };
  St.data.mute = voiced ? 0 : 1; St.data.asked = 0;
  if (id === 'review') out.due = St.due().length; else St.data.lessons = {};
  MP.ended = MP.made = 0; MP.log.length = 0;
  wx.navigateTo({ url: '/pages/lesson/lesson?id=' + id });
  const page = MP.stack.at(-1), p = page.p; p.speed = voiced ? 1 : 40; if (only) p.go(only);
  const spoke = new Set();
  const pt = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y }));
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const drag = async (el, dx, dy) => { const [x, y] = mid(el); pt(el, 'pointerdown', x, y); for (let i = 1; i <= 4; i++) { pt(el, 'pointermove', x + dx * i / 4, y + dy * i / 4); await nap(4); } pt(el, 'pointerup', x + dx, y + dy); };
  const BAD = /undefined|NaN|\[object/;
  let last = '', n = 0, far = -1, seen = {};
  while (MP.stack.at(-1) === page && Date.now() - t0 < limit) {
    await nap(voiced ? 60 : 24);
    if (MP.stack.at(-1) !== page) break;
    const el = page.$el, q = s => $(s, el), at = p.scene;
    if (only && at !== only) { p.leave(); wx.navigateBack(); break; }
    if (at !== last) { out.scenes.push(at); last = at; }
    if (voiced && p.cur) { spoke.add(p.cur.id); continue; } /* 等这一句念完 */
    /* 检查这一屏 */
    const sv = q('.sv'), W = innerWidth;
    if (sv) { const end = q('.tail'), over = end && !page.data.top ? Math.round(end.getBoundingClientRect().bottom - innerHeight) : 0; if (over > -4) out.tall[at] = Math.max(out.tall[at] || 0, over); }
    if (!q('.fly')) $$('.scene wx-view, .foot wx-view', el).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && !e.closest('.tom,.deck,.blind,.loose,.dial') && (r.right > W + 1 || r.left < -1)) add('over', at + ':' + e.className); });
    $$('.back,.h1,.quit,.prog,.snd,.cap', el).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > W - 94 && r.bottom > 51 && r.top < 83) add('hit', at + ':' + e.className); });
    if (BAD.test(el.innerText)) add('text', at + ':' + el.innerText.match(/.{0,20}(undefined|NaN|\[object).{0,10}/)[0]);
    $$('.opt,.cap,.pane,.big,.side', el).forEach(e => { if (e.scrollWidth > e.clientWidth + 2) add('cut', at + ':' + e.className + ':' + e.innerText.slice(0, 20)); });
    if (page.data.lead < 0 && (p.h.opt || p.h.word || p.h.card) && (seen.w = (seen.w || 0) + 1) < 40) continue; /* 等这一屏定住再点，人没有这么快 */
    seen.w = 0;
    /* 进度条只往前走；提示条出来时题目和选项不动（真盖住了才滚，记下滚了多少） */
    const sg = page.data.segs || [], all = sg.reduce((s, x) => s + x.w, 0), pct = sg.reduce((s, x) => s + x.w * x.p, 0) / (all || 1);
    if (p.order.includes(at)) { if (pct < far - .01) add('back', `${at}:${far.toFixed(1)}>${pct.toFixed(1)}`); far = Math.max(far, pct); }
    const mark = q('.q,.words,.panes'), vn = page.data.v.n, foot = page.data.foot;
    if (foot && foot.c === 'late') out.late++; if (page.data.cheer) out.cheer++;
    if (mark && !q('.scene').getAnimations?.().length) { const y = Math.round(mark.getBoundingClientRect().top); if (seen.n === vn && seen.k === mark.className && Math.abs(seen.y - y) > 1) add('jump', `${at}:${y - seen.y}`); else if (seen.n !== vn || seen.k !== mark.className) seen = { n: vn, y, k: mark.className }; }
    /* 往下走 */
    const dial = q('.dial'), big = q('.foot .big');
    if (dial && p.h.dial && (!big || n % 2)) { n++; const r = dial.getBoundingClientRect(), x = r.left + 32 + (r.width - 64) * ((n >> 1) % 4) / 3, y = r.top + 30; pt(dial, 'pointerdown', x - 20, y); await nap(12); pt(dial, 'pointermove', x, y); await nap(4); pt(dial, 'pointerup', x, y); continue; }
    if (big) { n++; big.click(); continue; }
    if (p.h.shut) { await drag(q('.shut'), 0, n++ % 2 ? -90 : 0); continue; }
    if (p.h.block) { await drag(q('.block'), 10, n++ % 2 ? -120 : 0); continue; }
    if (p.h.who) { if (q('.tile.tap')) q('.tile.tap').click(); continue; }
    if (p.h.card) { if (n++ % 3 === 2) $$('.side', el)[n % 2].click(); else await drag(q('.flick'), n % 2 ? 110 : -110, 6); continue; }
    if (p.h.word) { const w = $$('.word', el); w[n++ % w.length].click(); continue; }
    if (p.h.opt) { const o = $$('.opt', el).filter(e => !['no', 'ok', 'off'].some(c => e.classList.contains(c))); if (o.length) o[n++ % o.length].click(); }
  }
  out.sec = Math.round((Date.now() - t0) / 1000); out.done = MP.stack.at(-1) !== page; if (!out.done) out.stuck = { scene: p.scene, h: Object.keys(p.h), foot: page.data.foot };
  await nap(200);
  if (id !== 'review') { const s = St.stat(id); out.stat = `${s.lit}/${s.all} finished=${s.finished}`; out.answered = Object.keys(St.lesson(id).ans).length; } else out.left = St.due().length;
  out.lines = spoke.size; out.modal = !!$('#modal'); out.log = MP.log.slice(0, 8); out.bad = [...(MP.bad || [])]; out.voices = [MP.made, MP.ended]; out.scenes = out.scenes.join(' ');
  return out;
};
