/* 不用界面就能测的部分：node tools/test-mp.js
   记录合并、复习规则、题库检查、小程序文件检查（路径、体积、不支持的写法）。 */
const fs = require('fs'), path = require('path'), assert = require('assert');
const box = {}, W = path.join(__dirname, '../wechat');
global.wx = { getStorageSync: k => box[k], setStorageSync: (k, v) => { box[k] = JSON.parse(JSON.stringify(v)); }, removeStorageSync: k => delete box[k] };
const Store = require(W + '/lib/store'), COURSES = require(W + '/lib/courses'), { OPEN } = require(W + '/lib/catalog'), { rich } = require(W + '/lib/rich');
const M = Store.mergeDocs, T = 1.8e12, E = { cleared: 0, lessons: {}, days: [], review: {} };
const les = (done, ans, re = 0) => ({ at: null, re, done, ans });

/* 合并：两台手机各做一部分，都留下；同一题听更新的 */
let a = { ...E, days: [1, 2], lessons: { tense: les({ find: T }, { 'k1-0': { ok: true, at: T }, 'k1-1': { ok: false, at: T + 9 } }) }, review: { 'tense/k1-1': { step: 0, due: 1, at: T + 9 } } };
let b = { ...E, days: [2, 3], lessons: { tense: les({ sort1: T + 1 }, { 'k1-1': { ok: true, at: T + 5 } }), modal: les({}, { 'k1-0': { ok: true, at: T } }) }, review: { 'tense/k1-1': { step: 2, due: 0, at: T + 5 } } };
let m = M(a, b);
assert.deepStrictEqual(m.days, [1, 2, 3]); assert.deepStrictEqual(Object.keys(m.lessons.tense.done).sort(), ['find', 'sort1']);
assert.strictEqual(m.lessons.tense.ans['k1-1'].ok, false); assert.strictEqual(m.review['tense/k1-1'].step, 0); assert(m.lessons.modal.ans['k1-0'].ok);
assert.deepStrictEqual(M(b, a).lessons.tense.ans, m.lessons.tense.ans); assert.deepStrictEqual(M(m, m), m); assert.deepStrictEqual(M(m, {}), m);
/* 一台清空以后，另一台的旧记录不会又冒出来；清空后新做的留下 */
m = M({ ...E, cleared: T + 100, days: [] }, { ...a, lessons: { tense: les({ find: T, fix: T + 200 }, { 'k1-0': { ok: true, at: T }, 'k2-0': { ok: true, at: T + 200 } }) } });
assert.deepStrictEqual(Object.keys(m.lessons.tense.done), ['fix']); assert.deepStrictEqual(Object.keys(m.lessons.tense.ans), ['k2-0']); assert.deepStrictEqual(m.days, []);
/* 再学一遍：旧的“演过哪几屏”作废，答题记录还在 */
m = M({ ...E, lessons: { tense: les({}, {}, T + 50) } }, a); assert.deepStrictEqual(m.lessons.tense.done, {}); assert(m.lessons.tense.ans['k1-0'].ok);

/* 复习：答错 → 当天考；改对 → 两天后；再对才算过 */
const day = Store.today(); let t = day; Store.today = () => t;
Store.answer('tense', 'k1-0', false); assert.deepStrictEqual(Store.due(), ['tense/k1-0']);
Store.answer('tense', 'k1-0', true, true); assert.deepStrictEqual(Store.due(), []); t = day + 2; assert.deepStrictEqual(Store.due(), ['tense/k1-0']);
Store.answer('tense', 'k1-0', true, true); t = day + 9; assert.deepStrictEqual(Store.due(), []); Store.answer('tense', 'k1-0', false); assert.strictEqual(Store.due().length, 1);

/* 错题本：记下选了什么，改对、过关以后也还在；报告和小结从同一份记录里出 */
const R = require(W + '/lib/report');
Store.clear(); t = day;
Store.answer('modal', 'k3-0', false, false, "mustn't"); Store.answer('modal', 'k3-1', true); Store.answer('modal', 'k3-2', true); Store.answer('modal', 'k3-3', true);
let r = R.section('modal', ['k3']); assert.strictEqual(r.right, 3); assert.strictEqual(r.all, 4); assert.strictEqual(r.slips.length, 1); assert.strictEqual(r.slips[0].pick, "mustn't"); assert(r.slips[0].why.includes('不许今天写完')); assert(!r.ok.some(x => x.b === "needn't"));
r = R.report('modal'); assert.deepStrictEqual([r.right, r.all, r.wrong, r.past, r.due], [3, 4, 1, 0, '今天']); assert.deepStrictEqual(r.todo, ['k3-0']);
Store.answer('modal', 'k3-0', true); r = R.report('modal'); assert.deepStrictEqual([r.right, r.wrong, r.due, r.todo.length], [3, 1, '后天', 0]); assert.strictEqual(r.map[1].list.find(x => x.b === "needn't").st, 're'); assert.deepStrictEqual(R.book().next, { day: '后天', n: 1 });
t = day + 2; Store.answer('modal', 'k3-0', true, true); r = R.report('modal'); assert.deepStrictEqual([r.right, r.wrong, r.past], [3, 1, 1]); assert.strictEqual(R.slips('modal')[0].pick, "mustn't"); assert.strictEqual(R.book().list[0].past, 1); assert.strictEqual(R.book().next, null);
/* 旧记录没有 pick，也能出报告；学完的人不会因为课里加了新的几屏变成没学完 */
Store.data.review['tense/k1-1'] = { step: 0, due: t, at: T }; assert.strictEqual(R.slips('tense')[0].pick, ''); assert(R.slips('tense')[0].why);
Store.lesson('tense').done = { find: T, sort1: T }; assert.strictEqual(Store.stat('tense').next, 'quiz1'); Store.lesson('tense').done.end = T; assert(Store.stat('tense').finished); assert(Store.stat('tense').segs.every(x => x.p === 100));
Store.clear(); t = day;

/* 题库：四个不同选项，空格数对得上，提示对得上选项，有解释；场景和台词都存在 */
const bad = [];
OPEN.forEach(({ id }) => {
  const c = COURSES[id]; assert(c, '没有登记 ' + id);
  for (const k in c.BANK) c.BANK[k].forEach((q, i) => {
    const at = `${id}/${k}-${i}`, n = (q.q.match(/___/g) || []).length;
    if (q.o.length !== 4 || new Set(q.o).size !== 4) bad.push(at + ' 选项'); if (q.o.some(o => o.split('; ').length !== n)) bad.push(at + ' 空格数');
    Object.keys(q.bad || {}).forEach(o => { if (!q.o.slice(1).includes(o)) bad.push(at + ' 提示对不上 ' + o); }); if (!q.why) bad.push(at + ' 没有解释');
  });
  /* 知识地图：每道题正好归一条，每条都有题；每个问题有提示语 */
  const on = c.MAP.reduce((a, m) => a.concat(m[3]), []), qs = Object.keys(c.BANK).reduce((a, k) => a.concat(c.BANK[k].map((_, i) => `${k}-${i}`)), []);
  if (on.slice().sort().join() !== qs.sort().join()) bad.push(`${id} 地图和题目对不上`); c.MAP.forEach(m => { if (!c.ASKS[m[0]] || !m[1] || !m[2] || !m[3].length) bad.push(`${id} 地图 ${m[1]}`); });
  Object.keys(c.ASKS).forEach(k => { if (!c.ASKS[k].hint) bad.push(`${id} ${k} 没有提示`); }); if (new Set(c.OLD).size !== c.OLD.length) bad.push(id + ' 开头有重复'); if (!c.LINES.o0 || !c.LINES.o1) bad.push(id + ' 没有开头的话');
  c.PARTS.forEach(p => p.ids.forEach(s => { if (!c.SCENES[s]) bad.push(`${id} 没有场景 ${s}`); }));
  Object.keys(c.VOICE || {}).forEach(v => { if (!c.LINES[v]) bad.push(`${id} 多余配音 ${v}`); if (!fs.existsSync(path.join(__dirname, `../audio/${id}/${v}.mp3`))) bad.push(`${id} 没有音频 ${v}`); });
});
assert.deepStrictEqual(bad, []);
assert.deepStrictEqual(rich('He <mark>may</mark> be <u class="ok">x</u>&emsp;<'), [{ t: 'He ', c: '' }, { t: 'may', c: 'mark' }, { t: ' be ', c: '' }, { t: 'x', c: 'u ok' }, { t: '\u2003<', c: '' }]);

/* 进度条：一节课从头到尾只往前走，最后是满的 */
const { segs } = require(W + '/lib/steps');
OPEN.forEach(({ id }) => {
  const c = COURSES[id], order = c.PARTS.reduce((a, p) => a.concat(p.ids), []), all = at => segs(c, x => (at === 'end' || order.indexOf(x) < order.indexOf(at) ? 1 : 0)), sum = s => s.reduce((n, x) => n + x.w * x.p, 0);
  order.reduce((far, at) => { const now = sum(all(at)); assert(now >= far, `${id} 进度条倒退 ${at}`); return now; }, 0);
  assert(all('end').every(x => x.p === 100 && x.w > 0), id + ' 学完进度条没满');
});

/* 小程序文件 */
const files = []; (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(f => (f.isDirectory() ? walk(path.join(d, f.name)) : files.push(path.join(d, f.name)))); })(W);
const app = JSON.parse(fs.readFileSync(W + '/app.json')), size = files.reduce((n, f) => n + fs.statSync(f).size, 0);
app.pages.forEach(p => ['js', 'json', 'wxml', 'wxss'].forEach(x => assert(fs.existsSync(`${W}/${p}.${x}`), `${p}.${x}`)));
app.tabBar.list.forEach(x => [x.iconPath, x.selectedIconPath].forEach(i => assert(fs.statSync(`${W}/${i}`).size < 40960, i)));
files.forEach(f => {
  const s = /\.(js|json|wxml|wxss)$/.test(f) ? fs.readFileSync(f, 'utf8') : '', n = path.relative(W, f);
  if (f.endsWith('.json')) JSON.parse(s);
  if (f.endsWith('.wxss')) s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{/g, (_, sel) => assert(sel.trim().startsWith('@') || !/(^|[\s,>+~])\*/.test(sel), `${n} 用了 WXSS 不支持的 *：${sel}`));
  if (f.endsWith('.js')) { assert(!/\b(document|window|localStorage|navigator)\./.test(s), n + ' 用了浏览器才有的东西'); (s.match(/require\('([^']+)'\)/g) || []).forEach(r => { const q = path.resolve(path.dirname(f), r.slice(9, -2)); assert(fs.existsSync(q + '.js'), `${n} ${r}`); }); }
  if (f.endsWith('.wxml')) (s.match(/src="(\/images\/[^"{]+)"/g) || []).forEach(r => assert(fs.existsSync(W + r.slice(5, -1)), `${n} ${r}`));
});
assert(size < 2 * 1024 * 1024);
console.log(`通过。小程序包 ${(size / 1024).toFixed(0)} KB，${files.length} 个文件`);
