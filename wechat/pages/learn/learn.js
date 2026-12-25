/* 上课：课程列表 */
const Store = require('../../lib/store'), COURSES = require('../../lib/courses'), { CATALOG, OPEN } = require('../../lib/catalog');
Page({
  data: { me: Store.look(), up: false, list: [], soon: CATALOG.filter(l => !l.open), under: 90 },
  onLoad() { this.setData({ under: getApp().bars().under }); },
  onShow() {
    const st = OPEN.map(l => [l, Store.stat(l.id)]);
    const now = st.filter(([, s]) => s.begun && !s.finished).pop() || st.find(([, s]) => !s.finished) || [], seat = now[0] || OPEN[OPEN.length - 1];
    const bars = (l, s) => ['a1', 'a2', 'a3'].map(a => {
      const P = COURSES[l.id].POINTS, ks = Object.keys(P).filter(k => P[k].ask === a);
      return { c: a, w: Math.round(ks.reduce((n, k) => n + s.share(k), 0) / ks.length * 100) };
    });
    this.setData({ me: Store.look(), up: true, list: st.map(([l, s]) => ({ id: l.id, no: l.no, name: l.name, wall: l.wall, wall2: l.wall2, bars: s.begun ? bars(l, s) : null, pal: l === seat, mark: l === now[0] ? 'play' : s.finished ? 'tick' : '' })) });
    getApp().badge();
    if (getApp().finished) { getApp().finished = false; this.askLogin(); }
  },
  /* 每次回来重新冒出来 */
  onHide() { this.setData({ up: false }); },
  open(e) { wx.navigateTo({ url: '/pages/lesson/lesson?id=' + e.currentTarget.dataset.id }); },
  /* 上完第一节课，问一次要不要登录 */
  askLogin() {
    const d = Store.data;
    if (d.user || d.asked) return;
    d.asked = 1; Store.save();
    wx.showModal({ title: '登录后保存进度', confirmText: '登录', cancelText: '以后', success: r => { if (r.confirm) { getApp().wantLogin = true; wx.switchTab({ url: '/pages/me/me' }); } } });
  },
  onShareAppMessage: () => ({ title: '点灯英语', path: '/pages/learn/learn' }),
});
