const { Player } = require('../../lib/player'), { shuffle } = require('../../lib/play'), Store = require('../../lib/store');
const ROUND = 10; /* 复习一轮最多几题 */

Page({
  data: { mode: 'cover', ask: '', part: '', wall: '#0E4F55', wall2: '#176B70', prog: 4, sp: '', cap: [], v: { n: 0 }, foot: null, sheet: null, pad: 0, top: 0, bar: 40, capw: 96, safe: 0, head: 0 },
  onLoad({ id }) {
    const { bar, capw, safe } = getApp().bars();
    this.setData({ bar, capw, safe });
    this.p = new Player(this);
    this.p.enter(id);
    this.p.go('home', id === 'review' ? shuffle(Store.due()).slice(0, ROUND) : null);
  },
  onHide() { this.p.pause(true); },
  onShow() { if (this.p) this.p.pause(false); },
  onUnload() { this.p.leave(); },

  /* 左上角：上课时回课程页，在课程页和复习里就退出 */
  quit() { if (this.p.lesson.id === 'review' || this.data.mode === 'cover') wx.navigateBack(); else this.p.go('home'); },
  finish() { getApp().finished = true; wx.navigateBack(); },

  ev(e) { const { e: name, i } = e.currentTarget.dataset, f = this.p.h[name]; if (f) f(i); },
  replay() { this.p.replay(); },
  skip() { this.p.skip(); },
  shut() { this.setData({ sheet: null }); },
  drill() { this.p.drill(); },
  none() {},

  /* 手指拖动。tap：几乎没动就松手 */
  ts(e) { const h = this.p.h[e.currentTarget.dataset.e], t = e.touches[0]; if (!h) return; this.g = { h, x: t.pageX, y: t.pageY, far: 0 }; if (h.start) h.start(); },
  tm(e) { const g = this.g, t = e.touches[0]; if (!g) return; const x = t.pageX - g.x, y = t.pageY - g.y; g.far = Math.max(g.far, Math.abs(x) + Math.abs(y)); g.h.move(x, y); },
  te(e) { const g = this.g, t = e.changedTouches[0]; this.g = null; if (!g) return; if (e.type === 'touchcancel') g.h.end(0, 0); else if (g.far < 8) g.h.tap(); else g.h.end(t.pageX - g.x, t.pageY - g.y); },

  /* 滑块：先量出滑槽在哪儿，再把手指位置换成 0 到 1 */
  ds(e) {
    const h = this.p.h.dial, x = e.touches[0].pageX;
    if (!h) return;
    const g = this.d = { h, x, r: null };
    this.createSelectorQuery().select('.dial').boundingClientRect(r => { if (!r) return; g.r = r; h.start(this.at(g)); if (g.up) h.end(); }).exec();
  },
  at: g => Math.max(0, Math.min(1, (g.x - g.r.left - 32) / (g.r.width - 64))),
  dm(e) { const g = this.d; if (!g) return; g.x = e.touches[0].pageX; if (g.r) g.h.move(this.at(g)); },
  de() { const g = this.d; this.d = null; if (!g) return; if (g.r) g.h.end(); else g.up = true; },

  /* 底部的提示会盖住内容：留出它的高度，放不下就往上滚 */
  fit() {
    const foot = this.data.foot;
    if (!foot) { if (this.data.pad) this.setData({ pad: 0 }); return; }
    wx.nextTick(() => this.createSelectorQuery().select('.foot').boundingClientRect(f => {
      if (!f || this.data.foot !== foot) return;
      this.setData({ pad: f.height + 12 });
      if (foot.c !== 'plain') this.setData({ top: this.data.top === 9999 ? 9998 : 9999 });
    }).exec());
  },
});
