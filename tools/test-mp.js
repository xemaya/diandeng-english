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

/* 题库：四个不同选项，空格数对得上，提示对得上选项，有解释；场景和台词都存在 */
const bad = [];
OPEN.forEach(({ id }) => {
  const c = COURSES[id]; assert(c, '没有登记 ' + id);
  for (const k in c.BANK) c.BANK[k].forEach((q, i) => {
    const at = `${id}/${k}-${i}`, n = (q.q.match(/___/g) || []).length;
    if (q.o.length !== 4 || new Set(q.o).size !== 4) bad.push(at + ' 选项'); if (q.o.some(o => o.split('; ').length !== n)) bad.push(at + ' 空格数');
    Object.keys(q.bad || {}).forEach(o => { if (!q.o.slice(1).includes(o)) bad.push(at + ' 提示对不上 ' + o); }); if (!q.why) bad.push(at + ' 没有解释');
  });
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
