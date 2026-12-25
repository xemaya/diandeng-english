const { Player } = require('../../lib/player'), { shuffle } = require('../../lib/play'), Store = require('../../lib/store');
const ROUND = 10; /* 复习一轮最多几题 */

Page({
  data: { mode: 'cover', ask: '', wall: '#0E4F55', wall2: '#176B70', segs: [], sp: '', cap: [], again: false, v: { n: 0 }, foot: null, sheet: null, pad: 0, top: 0, lead: -1, mate: -1, qh: 0, glide: false, me: Store.look(), mood: '', cheer: 0, mute: Store.data.mute, bar: 40, capw: 96, safe: 0, head: 0 },
  onLoad({ id }) {
    const { bar, capw, safe } = getApp().bars();
    this.setData({ bar, capw, safe, mute: Store.data.mute });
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
  sound() { this.p.sound(); },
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

  /* 一屏的内容摆好以后，把上面的空白定住：后面句子变长、选项收起来，已经在看的东西都不会动 */
  still() {
    const n = this.data.v.n;
    wx.nextTick(() => {
      const q = this.createSelectorQuery();
      q.select('.lead').boundingClientRect(); q.select('.mate').boundingClientRect(); q.select('.q').boundingClientRect();
      q.exec(([a, m, t]) => { if (a && this.data.v.n === n && this.data.lead < 0) this.setData({ lead: Math.round(a.height), mate: m ? Math.round(m.height) : -1, qh: t ? Math.ceil(t.height) : 0 }); });
    });
  },
  /* 答完以后的提示条有多高：标题、按钮是固定的，解释按字数估行数（中文一个字 18px，英文约一半） */
  deep(why) {
    const w = wx.getWindowInfo(), low = w.screenHeight <= 700, px = Array.from(why || '').reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 9.6 : 18), 0);
    return (low ? 121 : 137) + 6 + 26 * Math.ceil(px / (w.windowWidth - 37));
  },
  /* 底部的提示出来时，画面不动；真的盖住了内容，才滚上去差的那一截。
     有空地方，答对时自己的形象从提示后面冒出来（做题时它已经在题目上面了） */
  fit() {
    const { foot, mode, mood } = this.data;
    if (!foot) { if (this.data.pad) this.setData({ pad: 0 }); return; }
    if (foot.c === 'plain') return;
    wx.nextTick(() => {
      const q = this.createSelectorQuery();
      q.select('.foot').boundingClientRect(); q.select('.tail').boundingClientRect(); q.select('.lesson').boundingClientRect(); q.select('.stage').scrollOffset();
      q.exec(([f, t, all, now]) => {
        if (!f || !t || !all || this.data.foot !== foot) return;
        this.fitted = 1;
        const room = all.bottom - f.height - t.bottom; /* 内容最下面离提示条还有多远 */
        if (room < -6) { this.setData({ pad: 80, glide: true }); this.setData({ top: Math.round(((now && now.scrollTop) || 0) + 12 - room) }); }
        else if (mode === 'lesson' && mood !== 'oops0' && mood !== 'oops1' && room > 72) this.setData({ cheer: f.height });
      });
    });
  },
});
