/* 学习记录。先存在手机里，登录后再和服务器同步；没有网也能上课。
   每条记录都带时间，两台手机的记录按“谁更新听谁的”合并。 */
const { OPEN } = require('./catalog'), { face } = require('./faces'), { segs } = require('./steps');
const KEY = 'diandeng-1';
const EMPTY = { user: null, face: '', asked: 0, swiped: 0, mute: 0, cleared: 0, lessons: {}, days: [], review: {} };
const now = () => Date.now();
const dayOf = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 6e4) / 864e5);
const read = () => { try { return wx.getStorageSync(KEY) || {}; } catch (e) { return {}; } };

const Store = {
  data: Object.assign({}, EMPTY, read()),
  onSave: null, /* sync.js 接在这里 */
  save() { try { wx.setStorageSync(KEY, this.data); } catch (e) {} if (this.onSave) this.onSave(); },
  today: () => dayOf(now()),
  /* 用户的形象。没登录时先记在手机里 */
  look() { const d = this.data; return face((d.user && d.user.avatar) || d.face); },

  lesson(id) { return this.data.lessons[id] = Object.assign({ at: null, re: 0, done: {}, ans: {} }, this.data.lessons[id]); },
  /* 再学一遍：场景从头来，答题记录留着 */
  again(id) { const l = this.lesson(id); l.done = {}; l.re = now(); this.save(); },

  /* 记一次答题。答错的进错题本，记下选了什么（pick）、错过几次（n）；改对以后隔两天再考一次，再对才算过关（step 2），记录一直留着 */
  answer(id, qid, ok, reviewing, pick) {
    const d = this.data, key = `${id}/${qid}`, t = this.today(), r = d.review[key], at = now();
    this.lesson(id).ans[qid] = { ok, at };
    if (!ok) d.review[key] = { step: 0, due: t, at, pick: pick || '', n: ((r && r.n) || (r ? 1 : 0)) + 1 };
    else if (r && r.step === 0) d.review[key] = Object.assign({}, r, { step: 1, due: t + 2, at });
    else if (r && r.step === 1 && reviewing) d.review[key] = Object.assign({}, r, { step: 2, due: 0, at });
    if (!d.days.includes(t)) d.days.push(t);
    this.save();
  },
  due() { const t = this.today(), r = this.data.review; return Object.keys(r).filter(k => r[k].step < 2 && r[k].due <= t); },

  /* 一节课的进度，全部从答题记录算出来 */
  stat(id) {
    const c = require('./courses')[id], s = this.data.lessons[id] || { done: {}, ans: {} };
    const right = k => c.BANK[k].filter((_, i) => (s.ans[`${k}-${i}`] || {}).ok).length, groups = Object.keys(c.POINTS);
    /* 看过报告就算学完；以后课里加了新的几屏，不会让学完的人又变成没学完 */
    const order = c.PARTS.reduce((a, p) => a.concat(p.ids), []), end = !!s.done.end, next = end ? undefined : order[Math.max(...order.map((x, i) => (s.done[x] ? i : -1))) + 1];
    const sum = f => groups.reduce((n, k) => n + f(k), 0);
    return {
      all: sum(k => c.BANK[k].length), lit: sum(right), next, finished: !next,
      begun: Object.keys(s.done).length > 0 || Object.keys(s.ans).length > 0,
      share: k => right(k) / c.BANK[k].length, segs: segs(c, i => (end || order.indexOf(i) < order.indexOf(next) ? 1 : 0)),
    };
  },
  totals() {
    const st = OPEN.map(l => this.stat(l.id));
    return { days: this.data.days.length, lit: st.reduce((n, s) => n + s.lit, 0), finished: st.filter(s => s.finished).length };
  },
  clear() { Object.assign(this.data, { lessons: {}, days: [], review: {}, cleared: now() }); this.save(); },

  /* 要同步的那部分。登录状态、静音只跟着手机走 */
  doc() { const { cleared, lessons, days, review } = this.data; return { cleared, lessons, days, review }; },
  merge(doc) { Object.assign(this.data, merge(this.doc(), doc)); try { wx.setStorageSync(KEY, this.data); } catch (e) {} },
};

function merge(a, b) {
  a = Object.assign({}, EMPTY, a); b = Object.assign({}, EMPTY, b);
  const cleared = Math.max(a.cleared, b.cleared), keep = x => x && x.at > cleared;
  const newer = (p = {}, q = {}) => {
    const o = {};
    Object.keys(Object.assign({}, p, q)).forEach(k => { const x = [p[k], q[k]].filter(keep).sort((m, n) => n.at - m.at)[0]; if (x) o[k] = x; });
    return o;
  };
  const lessons = {};
  Object.keys(Object.assign({}, a.lessons, b.lessons)).forEach(id => {
    const x = a.lessons[id] || {}, y = b.lessons[id] || {}, re = Math.max(x.re || 0, y.re || 0), done = {};
    [x.done, y.done].forEach(d => Object.keys(d || {}).forEach(s => { if (d[s] > re && d[s] > cleared) done[s] = Math.max(done[s] || 0, d[s]); }));
    lessons[id] = { at: x.at || y.at || null, re, done, ans: newer(x.ans, y.ans) };
  });
  const from = cleared ? dayOf(cleared) : 0;
  const clean = x => x.days.filter(d => x.cleared === cleared || d > from);
  return { cleared, lessons, review: newer(a.review, b.review), days: Array.from(new Set(clean(a).concat(clean(b)))).sort((m, n) => m - n) };
}
Store.mergeDocs = merge;
module.exports = Store;
