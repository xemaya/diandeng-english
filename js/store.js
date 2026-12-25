/* 学习记录。这里不碰页面，只通过 KV 读写：搬到小程序时把 KV 换成 wx.getStorageSync / wx.setStorageSync，
   登录后再把 data 整个同步到服务器就行。 */
const DEMO = /demo/.test(location.hash);
const KV = {
  key: DEMO ? 'light-english-demo' : 'light-english-1',
  get() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } },
  set(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch {} },
};
const Store = {
  data: Object.assign({ user: null, asked: 0, lessons: {}, days: [], review: {}, mute: 0 }, DEMO ? null : KV.get()),
  save() { KV.set(this.data); },
  today: () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5),

  lesson(id) { return this.data.lessons[id] = Object.assign({ at: null, done: {}, ans: {} }, this.data.lessons[id]); },

  /* 记一次答题。答错的进复习，改对以后隔两天再考一次，再对才算过 */
  answer(id, qid, ok, reviewing) {
    const d = this.data, key = `${id}/${qid}`, t = this.today(), r = d.review[key];
    this.lesson(id).ans[qid] = { ok };
    if (!ok) d.review[key] = { step: 0, due: t };
    else if (r && !r.step) d.review[key] = { step: 1, due: t + 2 };
    else if (r && reviewing) d.review = Object.fromEntries(Object.entries(d.review).filter(([k]) => k !== key));
    if (!d.days.includes(t)) d.days.push(t);
    this.save();
  },
  due() { const t = this.today(); return Object.keys(this.data.review).filter(k => this.data.review[k].due <= t); },

  /* 一节课的进度，全部从答题记录算出来 */
  stat(id) {
    const c = COURSES[id], s = this.data.lessons[id] || { done: {}, ans: {} };
    const right = k => c.BANK[k].filter((_, i) => s.ans[`${k}-${i}`]?.ok).length, groups = Object.keys(c.POINTS);
    const order = c.PARTS.flatMap(p => p.ids), next = order.find(i => !s.done[i]);
    return {
      all: groups.reduce((n, k) => n + c.BANK[k].length, 0),
      lit: groups.reduce((n, k) => n + right(k), 0),
      begun: Object.keys(s.done).length > 0 || Object.keys(s.ans).length > 0,
      finished: !next,
      share: k => right(k) / c.BANK[k].length,
    };
  },
  totals() {
    const st = OPEN.map(l => this.stat(l.id));
    return { days: this.data.days.length, lit: st.reduce((n, s) => n + s.lit, 0), finished: st.filter(s => s.finished).length };
  },
  restart() { Object.assign(this.data, { lessons: {}, days: [], review: {} }); this.save(); },
};
