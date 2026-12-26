/* 在微信开发者工具的模拟器里自动走课。先开自动化：
   cli auto --project <项目目录> --auto-port 9420
   再跑：node tools/dt-walk.js            五节课，也可以只写课名：modal agree
         node tools/dt-walk.js net        登录、同步、配音，连的是真服务器。空账号才会写，写完删掉；已有内容的账号不动 */
const ws = new WebSocket('ws://127.0.0.1:9420'), wait = new Map(), logs = [], nap = ms => new Promise(r => setTimeout(r, ms));
let n = 0;
const send = (method, params = {}) => new Promise((ok, no) => { const id = String(++n); wait.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => wait.delete(id) && no(new Error('超时 ' + method)), 58000); });
ws.onmessage = m => {
  const d = JSON.parse(m.data), w = d.id && wait.get(d.id);
  if (w) { wait.delete(d.id); if (d.error) w.no(new Error(d.error.message)); else w.ok(d.result); }
  else if (d.method === 'App.exceptionThrown') logs.push('异常 ' + JSON.stringify(d.params).slice(0, 300));
  else if (d.method === 'App.logAdded' && /error|warn/.test(d.params.type)) logs.push(d.params.type + ' ' + JSON.stringify(d.params.args).slice(0, 300));
};
const run = async (f, ...args) => (await send('App.callFunction', { functionDeclaration: f.toString(), args })).result;

/* 自动化接口一次调用只等十来秒：长的先启动，再来问结果 */
const long = async (f, ...args) => {
  await run(`function () { const g = getApp(); g.walked = null; (${f.toString()}).apply(null, arguments).then(r => { g.walked = r; }, e => { g.walked = { crash: String(e && e.stack) }; }); return 1; }`, ...args);
  for (let i = 0; i < 100; i++) { await nap(500); const r = await run(function () { return getApp().walked; }); if (r) return r; }
  return { crash: '等不到结果' };
};

/* 下面的函数在小程序里执行 */
async function lesson(id, limit) {
  const nap = ms => new Promise(r => setTimeout(r, ms)), out = { id, scenes: [] }, t0 = Date.now(), top = () => getCurrentPages().slice(-1)[0];
  wx.navigateTo({ url: '/pages/lesson/lesson?id=' + id });
  for (let i = 0; i < 50 && !(top().p && top().p.scene); i++) await nap(50);
  const page = top(), p = page.p; if (!p) return { id, crash: '没有进到课里' };
  if (wx.getStorageSync('diandeng-token')) { wx.navigateBack(); return { id, crash: '模拟器里登录着账号，先退出，别把测试记录写进去' }; }
  p.speed = 40; Object.assign(p.state, { done: {}, ans: {}, re: 0 }); p.go('home'); /* 从没学过的样子开始 */
  let k = 0;
  while (top() === page && Date.now() - t0 < limit) {
    await nap(40);
    if (top() !== page) break;
    const h = p.h, v = page.data.v, foot = page.data.foot, at = p.scene;
    if (out.scenes[out.scenes.length - 1] !== at) out.scenes.push(at);
    const drag = (o, x, y) => { if (o.start) o.start(); o.move(x / 2, y / 2); o.move(x, y); o.end(x, y); };
    if (h.dial && (!foot || k % 2)) { k++; const a = ((k >> 1) % 4) / 3; h.dial.start(a); h.dial.move(a); h.dial.end(); continue; }
    if (foot && foot.b) { k++; page.ev({ currentTarget: { dataset: { e: 'big' } } }); await nap(30); continue; }
    if (h.shut) { drag(h.shut, 0, -90); continue; }
    if (h.block) { drag(h.block, 10, -120); continue; }
    if (h.who) { h.who(); continue; }
    if (h.card) { drag(h.card, k++ % 2 ? 110 : -110, 6); continue; }
    if (h.word) { h.word(k++ % v.words.length); continue; }
    if (h.opt) { const o = v.opts.map((x, i) => (x.st ? -1 : i)).filter(i => i >= 0); if (o.length) h.opt(o[k++ % o.length]); }
  }
  out.done = top() !== page; out.sec = Math.round((Date.now() - t0) / 1000);
  if (!out.done) { out.stuck = { scene: p.scene, h: Object.keys(p.h) }; wx.navigateBack(); }
  await nap(500);
  const s = wx.getStorageSync('diandeng-1'); out.answered = Object.keys(((s.lessons || {})[id] || {}).ans || {}).length; out.scenes = out.scenes.join(' ');
  return out;
}
async function setup() {
  const nap = ms => new Promise(r => setTimeout(r, ms));
  await new Promise(r => wx.switchTab({ url: '/pages/me/me', complete: r })); await nap(400);
  const me = getCurrentPages()[0]; if (!me.data.mute) me.sound();
  await new Promise(r => wx.switchTab({ url: '/pages/learn/learn', complete: r })); await nap(300);
  return { sdk: wx.getAppBaseInfo().SDKVersion, muted: me.data.mute, first: getCurrentPages()[0].route };
}
async function net(host) {
  const nap = ms => new Promise(r => setTimeout(r, ms)), out = {};
  out.audio = await new Promise(r => wx.downloadFile({ url: host + '/audio/modal/d1.mp3', success: x => r(x.statusCode), fail: e => r(e.errMsg) }));
  out.health = await new Promise(r => wx.request({ url: host + '/api/health', success: x => r(x.data), fail: e => r(e.errMsg) }));
  await new Promise(r => wx.switchTab({ url: '/pages/me/me', complete: r })); await nap(300);
  const had = wx.getStorageSync('diandeng-1') || {}; if (had.cleared || Object.keys(had.lessons || {}).length) { out.skip = '模拟器里有测试记录，登录会并进账号。先 cli close，再 cli cache --clean storage，再开'; return out; }
  const me = getCurrentPages()[0]; await me.login(); await nap(300);
  const token = wx.getStorageSync('diandeng-token'); out.login = !!me.data.user && !!token; out.asksName = !!me.data.sheet;
  if (!token) return out;
  /* 这个微信号已经在用了：只看能不能登录，不改名，更不删 */
  if (me.data.user.name || me.data.user.avatar || Object.keys(wx.getStorageSync('diandeng-1').lessons || {}).length) { out.inUse = '账号里已有内容，后面的不测'; await me.out(); return out; }
  me.name({ detail: { value: '测试' } }); me.choose({ currentTarget: { dataset: { id: 'fox' } } }); await me.done(); out.name = me.data.user.name; out.face = me.data.me.id;
  const call = (method, path) => new Promise(r => wx.request({ url: host + path, method, header: { authorization: 'Bearer ' + token }, success: x => r(x), fail: e => r({ statusCode: e.errMsg, data: {} }) }));
  await nap(4500); const d = await call('GET', '/api/doc'); out.saved = d.statusCode + ' rev ' + d.data.rev; await me.login(); out.faceBack = me.data.user.avatar; if (me.data.sheet) me.shut();
  out.removed = (await call('DELETE', '/api/me')).statusCode; await me.out(); out.loggedOut = !me.data.user;
  return out;
}

ws.onerror = () => { console.log('连不上 9420，先开自动化'); process.exit(1); };
ws.onopen = async () => {
  try {
    await send('App.enableLog').catch(() => {});
    console.log(JSON.stringify(await run(setup)));
    if (process.argv[2] === 'net') console.log(JSON.stringify(await long(net, 'https://english.findu.work'), null, 1));
    else for (const id of process.argv.length > 2 ? process.argv.slice(2) : ['tense', 'passive', 'modal', 'verbals', 'agree']) console.log(JSON.stringify(await long(lesson, id, 40000)));
    await nap(300);
  } catch (e) { console.log('出错', e.message); }
  console.log(logs.length ? '日志：\n' + [...new Set(logs)].slice(0, 12).join('\n') : '没有报错和警告'); process.exit(0);
};
