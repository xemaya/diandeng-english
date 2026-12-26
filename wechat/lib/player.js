/* 播放引擎：配音、老师的话、进度、场景切换。
   一个场景是一个 async 函数，用 S 一步步往下演；画面是一份数据 v，由 lesson.wxml 画出来。 */
const Store = require('./store'), COURSES = require('./courses'), voice = require('./voice');
const { lessonOf } = require('./catalog'), { rich, bold } = require('./rich'), { segs } = require('./steps');
const never = () => new Promise(() => {});
const weight = t => Array.from(t).reduce((n, c) => n + (/[a-z' ]/i.test(c) ? .38 : /[，。？！：、,.?!…]/.test(c) ? 1.1 : 1), 0);
const TICK = 80;

class Player {
  constructor(page) { this.page = page; this.run = 0; this.h = {}; this.n = 0; this.cur = null; this.last = null; this.paused = false; this.speed = 1; /* speed 只给自动测试用 */ }

  enter(id) {
    const c = this.c = COURSES[id] || require('./play').review;
    this.lesson = lessonOf(id) || c.lesson;
    this.order = c.PARTS.reduce((a, p) => a.concat(p.ids), []);
    this.state = this.lesson.id === 'review' ? { done: {}, ans: {} } : Store.lesson(id);
    this.page.setData({ wall: this.lesson.wall, wall2: this.lesson.wall2, me: Store.look() });
  }
  /* 离开课堂：停掉正在演的场景和声音 */
  leave() { this.run++; this.hush(); voice.stop(); this.h = {}; }
  pause(on) { this.paused = on; const c = this.cur; if (c && c.a) on ? c.a.pause() : c.a.play(); }

  /* ---------- 声音 ---------- */
  hush() {
    const c = this.cur;
    if (!c) return;
    clearInterval(c.tick);
    if (c.a) { c.a.stop(); c.a.destroy(); }
    this.cur = null;
    this.page.setData({ sp: '' });
  }
  /* 念一句。老师的话一次只显示正在念的那一小句；同学的话显示在他自己的气泡里 */
  say(id) {
    this.hush();
    const c = this.c, line = c.LINES[id], t = line.v === 't', page = this.page, long = (c.VOICE || {})[id];
    if (t) this.last = id;
    const heard = long && !Store.data.mute;
    const parts = line.text.match(/[^。？！?!]+[。？！?!…]*\s*/g) || [line.text], ws = parts.map(weight), sum = ws.reduce((a, b) => a + b, 0);
    const guess = Math.max(1.2, sum / 4.6);
    /* 有声音，或者话长到要分几次显示，才给“再听一遍” */
    page.setData(t ? { sp: 't', again: !!heard || (parts.length > 1 && sum > 12) } : { sp: line.v });
    let shown = -1;
    const show = p => {
      if (!t) return;
      let acc = 0, k = 0;
      ws.forEach((w, i) => { if (p >= acc / sum - .004) k = i; acc += w; });
      if (k === shown) return;
      shown = k;
      /* 太短的小句和下一句放在一起，免得一闪而过 */
      page.setData({ cap: bold(weight(parts[k]) < 5 && parts[k + 1] ? parts[k] + parts[k + 1] : k && weight(parts[k - 1]) < 5 ? parts[k - 1] + parts[k] : parts[k]) });
    };
    show(0);
    return new Promise(res => {
      const me = this.cur = { id, t: 0, a: null, res };
      const mute = () => { if (me.a) { me.a.destroy(); me.a = null; me.t = 0; } };
      me.mute = mute;
      me.end = () => { if (this.cur !== me) return; this.hush(); show(1); res(); };
      if (heard) {
        const a = me.a = wx.createInnerAudioContext();
        a.src = voice.src(this.lesson.id, id);
        a.onEnded(me.end); a.onError(mute);
        if (!this.paused) a.play();
      }
      me.tick = setInterval(() => {
        if (this.paused) return;
        me.t += TICK / 1000 * this.speed;
        if (me.a && !me.a.currentTime && me.t > 5) mute(); /* 网太慢，五秒还没声音就先走字幕 */
        const p = me.a ? me.a.currentTime / long : me.t / guess;
        show(Math.min(p, 1));
        if (me.a ? me.t > long + 8 : p >= 1) me.end();
      }, TICK);
    });
  }
  /* 重听时，等着上一句念完的那一屏要接着等这一遍，不然会停在原地 */
  replay(id = this.last) { const c = this.cur; if (id) this.say(id).then(() => c && c.res()); }
  /* 课堂里的声音开关。关掉时正在念的这句改走字幕，打开时从头念 */
  sound() {
    const d = Store.data; d.mute = d.mute ? 0 : 1; Store.save();
    this.page.setData({ mute: d.mute });
    if (this.cur) d.mute ? this.cur.mute() : this.replay(this.cur.id);
  }
  /* 点空白处跳过这一句 */
  skip() { if (this.cur) this.cur.end(); }

  /* ---------- 场景 ---------- */
  bar(id, f = 0) {
    const at = this.order.indexOf(id), now = Math.min(f, 1);
    if (at < 0) return [{ c: '', w: 1, p: Math.round(now * 100) }]; /* 单独练一组、复习：就一段 */
    return segs(this.c, x => { const i = this.order.indexOf(x); return id === 'end' || i < at ? 1 : i === at ? now : 0; });
  }
  foot(foot) { this.page.setData({ foot: foot || null, cheer: 0 }); this.page.fit(); }

  async go(id, arg) {
    const page = this.page, c = this.c;
    if (!c.SCENES[id]) id = 'home';
    const tok = ++this.run, sc = c.SCENES[id];
    this.hush(); this.h = {}; this.last = null; this.scene = id;
    if (this.order.includes(id)) { this.state.at = id; if (id === 'end') this.state.done.end = Date.now(); Store.save(); } /* 看到结果就算学完 */
    page.setData({ mode: sc.mode || 'lesson', ask: sc.ask || '', cap: [], again: false, foot: null, cheer: 0, mood: '', sheet: null, glide: false, top: 0, lead: -1, mate: -1, qh: 0, pad: 0, segs: this.bar(id), v: { n: ++this.n } });
    if (c.VOICE && !Store.data.mute && id !== 'home') {
      const ids = Object.keys(c.LINES), from = ids.findIndex(l => c.LINES[l].scene === id);
      voice.prefetch(this.lesson.id, ids.slice(Math.max(0, from)).filter(l => c.VOICE[l]));
    }
    const on = () => tok === this.run;
    const live = f => (...a) => (on() ? f(...a) : never());
    const hold = p => p.then(v => (on() ? v : never()));
    const press = () => hold(new Promise(r => { this.h.big = () => r('big'); this.h.alt = () => r('alt'); })).then(w => { delete this.h.big; delete this.h.alt; this.hush(); this.foot(); return w; });
    const S = {
      p: this, c, arg, state: this.state, lesson: this.lesson, h: this.h, rich, live: on,
      get v() { return page.data.v; },
      mode: live(m => page.setData({ mode: m })),
      /* 换一屏 */
      put: live(v => { Object.keys(this.h).forEach(k => delete this.h[k]); page.setData({ v: Object.assign({ n: ++this.n }, v), mood: '', glide: false, top: 0, lead: -1, mate: -1, qh: 0 }); }),
      /* 这一屏摆好了，别再挪 */
      still: live(() => page.still()),
      /* 改这一屏上的几样，键可以写成 'opts[1].st' */
      set: live(o => { const d = {}; Object.keys(o).forEach(k => { d['v.' + k] = o[k]; }); page.setData(d); }),
      say: live(l => hold(this.say(l))),
      ask: live((lid, p) => { this.say(lid); return hold(p).then(v => { if (this.cur && this.cur.id === lid) this.hush(); return v; }); }),
      wait: live(ms => hold(new Promise(r => setTimeout(r, ms / this.speed)))),
      bar: live(f => page.setData({ segs: this.bar(id, f) })),
      hint: live(t => { voice.ding(false); page.setData({ mood: page.data.mood === 'oops0' ? 'oops1' : 'oops0' }); this.foot({ c: 'bad', p: t }); }),
      clear: live(() => this.foot()),
      /* 等用户点大按钮；alt 是下面另一个次要的按钮。返回点了哪个 */
      next: live((label = '继续', alt = '') => { this.foot({ c: 'plain', b: label, b2: alt }); return press(); }),
      /* 答对：绿色条，一句话说清为什么，同时老师讲解。first 是 false 说明前面点错过，换成黄色条 */
      good: live((h, p = '', rid, first = true) => {
        voice.ding(true); page.setData({ mood: first ? 'yay' : 'fine' });
        this.foot({ c: first ? 'good' : 'late', h: h || (first ? '答对了' : '这次对了'), p, b: '继续' });
        if (rid) this.say(rid);
        return press();
      }),
    };
    await sc.play(S);
    if (!on()) return;
    if (!this.order.includes(id)) return this.lesson.id === 'review' ? page.quit() : this.go('home');
    this.state.done[id] = Date.now(); Store.save();
    const next = this.order[this.order.indexOf(id) + 1];
    next ? this.go(next) : page.finish();
  }
}
module.exports = { Player, never };
