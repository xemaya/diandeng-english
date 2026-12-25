/* 自动把一节课从头点到尾（仅测试用，不发布）。
   页面控制台：eval(await (await fetch('/tools/walk.js')).text()); await walk('tense')
   返回走过的场景、报错、横向溢出、竖向超出的像素。不设 VOICED 就去掉配音、40 倍速。 */
window.walk = (id, order) => new Promise(done => {
  if (!window.__still) { window.__still = 1; document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{animation:none!important;transition:none!important}</style>'); }
  const out = { id, scenes: [], err: [], over: [], tall: {}, hit: [], answered: 0 }, voice = COURSES[id].VOICE;
  const onErr = e => out.err.push(e.message || String(e.reason && e.reason.message));
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  COURSES[id].VOICE = {}; SPEED = 40;
  if (id === 'review') { const due = Store.due(); out.due = due.length; enter(id); go(id, due); }
  else { Store.data.lessons[id] = undefined; enter(id); go(ORDER[0]); }
  let last = '', i = 0, d = 0;
  const t0 = Date.now(), key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const iv = setInterval(() => {
    const at = document.body.dataset.scene;
    if (document.body.classList.contains('app') || Date.now() - t0 > 28000) {
      clearInterval(iv); SPEED = 1; COURSES[id].VOICE = voice;
      removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
      out.endedAt = at; out.sheet = $('#sheet h3')?.textContent; out.sec = Math.round((Date.now() - t0) / 1000);
      if (id !== 'review') { const s = Store.stat(id); out.stat = `${s.lit}/${s.all} finished=${s.finished}`; out.answered = Object.keys(Store.lesson(id).ans).length; }
      out.scenes = out.scenes.join(' '); return done(JSON.stringify(out));
    }
    if (at !== last) { out.scenes.push(at); last = at; }
    const st = $('#stage');
    if (st.scrollWidth > st.clientWidth + 1 && !out.over.includes(at)) out.over.push(at);
    const tall = st.scrollHeight - st.clientHeight; if (tall > 4) out.tall[at] = Math.max(out.tall[at] || 0, tall);
    /* #wx 时：有没有文字或按钮钻到胶囊底下 */
    if (document.documentElement.classList.contains('wx')) $$('#lesson button, #lesson h1, #lesson h2, #lesson p, #prog, #cap').forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.width && r.right > innerWidth - 94 && r.left < innerWidth - 7 && r.bottom > 51 && r.top < 83) { const t = at + ':' + (e.id || e.className || e.tagName); if (!out.hit.includes(t)) out.hit.push(t); }
    });
    const dial = $('.dial'), f = $('#foot button');
    if (dial && (!f || f.textContent === '确定')) { if (d++ % 2 && f) return f.click(); return key(dial, Math.floor(d / 6) % 2 ? 'ArrowLeft' : 'ArrowRight'); }
    if (f) return f.click();
    const b = $('.block') || $('.shut:not(.up)'); if (b) return key(b, 'Enter');
    const bs = $$('.opts button:not(:disabled), .sides button:not(:disabled), .words button:not(:disabled), button.tile', st);
    if (bs.length) bs[i++ % bs.length].click();
  }, 30);
});
/* 每道题答案不重复、恰好四个选项，每句台词都存在 */
window.lint = () => {
  const bad = [];
  for (const [id, c] of Object.entries(COURSES)) for (const [k, qs] of Object.entries(c.BANK)) qs.forEach((q, i) => {
    if (new Set(q.o).size !== 4) bad.push(`${id}/${k}-${i} 选项数 ${new Set(q.o).size}`);
    const n = (q.q.match(/___/g) || []).length; if (q.o.some(o => o.split('; ').length !== n)) bad.push(`${id}/${k}-${i} 空格数不符`);
    Object.keys(q.bad || {}).forEach(o => { if (!q.o.slice(1).includes(o)) bad.push(`${id}/${k}-${i} 提示对不上：${o}`); });
    if (!q.why) bad.push(`${id}/${k}-${i} 没有解释`);
  });
  return bad;
};
