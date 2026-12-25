/* 通用玩法：点选项、左右拨卡、点错词、做题。每节课都用这几样。 */
const Store = require('./store'), voice = require('./voice'), { rich } = require('./rich');
const never = () => new Promise(() => {});
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const flat = a => a.reduce((x, y) => x.concat(y), []);

/* 选一个大按钮。点错在底部给一句提示，可以接着点；返回是不是第一次就对 */
function choose(S, opts) {
  let first = true;
  S.set({ opts: opts.map(o => ({ s: rich(o.t), z: o.z || '', st: '' })) });
  return new Promise(res => {
    S.h.opt = i => {
      if (!opts[i] || S.v.opts[i].st) return;
      if (opts[i].ok) { delete S.h.opt; S.set({ opts: S.v.opts.map((o, j) => Object.assign({}, o, { st: j === i ? 'ok' : o.st || 'off' })) }); res(first); }
      else { first = false; S.set({ [`opts[${i}].st`]: 'no' }); S.hint(opts[i].why || '再想想。'); }
    };
  });
}

/* 左右拨卡片：按住拖过去，或者直接点左右两边 */
async function swipe(S, lid, sides, cards, head) {
  let start = lid;
  for (let n = 0; n < cards.length; n++) {
    const c = cards[n];
    S.bar(n / (cards.length + 1));
    S.put({ card: { s: rich(c.en), z: c.zh || '', css: '', cls: '' }, more: n + 1 < cards.length, sides: sides.map(s => ({ a: rich(s[0]), z: s[1], hot: false })) });
    let shakes = 0, hot = -1;
    const heat = i => { if (i !== hot) { hot = i; S.set({ 'sides[0].hot': i === 0, 'sides[1].hot': i === 1 }); } };
    const right = new Promise(res => {
      const pick = i => {
        if (i !== c.b) { heat(-1); S.hint(c.why); S.set({ 'card.css': '', 'card.cls': 'shake' + (shakes++ % 2) }); return; }
        delete S.h.side; delete S.h.card; heat(i);
        S.set({ 'card.cls': 'fly', 'card.css': `transform:translate(${i ? 130 : -130}%,30px) rotate(${i ? 14 : -14}deg)` });
        res();
      };
      S.h.side = pick;
      S.h.card = {
        start() { S.set({ 'card.cls': 'held' }); S.clear(); },
        move(x, y) { S.set({ 'card.css': `transform:translate(${x}px,${y * .4}px) rotate(${x / 18}deg)` }); heat(x > 60 ? 1 : x < -60 ? 0 : -1); },
        end(x) { S.set({ 'card.cls': '' }); if (Math.abs(x) > 60) pick(x > 0 ? 1 : 0); else { S.set({ 'card.css': '' }); heat(-1); } },
        tap() { S.set({ 'card.cls': '', 'card.css': '' }); },
      };
    });
    await (start ? S.ask(start, right) : right);
    start = null;
    await S.wait(180);
    S.set({ card: null, more: false, done: rich(c.done) });
    await S.good(head(c), c.ok || '');
  }
}

/* 点出用错的词 */
async function fixOne(S, lid, q) {
  S.put({ words: q.w.map(w => ({ s: [{ t: w, c: '' }], cls: '' })) });
  let shakes = 0;
  const p = new Promise(res => {
    S.h.word = i => {
      if (i !== q.bad) { S.hint(q.no || '这个词没有错。'); S.set({ [`words[${i}].cls`]: 'shake' + (shakes++ % 2) }); return; }
      delete S.h.word;
      const d = {};
      Object.keys(q.good).forEach(k => { d[`words[${k}].s`] = [{ t: q.w[k], c: 'del' }].concat(q.good[k] ? [{ t: ' ' + q.good[k], c: 'ins' }] : []); });
      S.set(d);
      res();
    };
  });
  await (lid ? S.ask(lid, p) : p);
}

const ids = (c, ...ks) => flat(ks.map(k => c.BANK[k].map((_, i) => `${k}-${i}`)));
/* 把 ___ 换成横线，或者填上答案 */
function fill(q, answer) {
  const p = answer ? answer.split('; ') : [];
  let j = 0;
  return q.q.split('\n').map(l => flat(l.split(/(___)/).filter(Boolean).map(x => (x === '___' ? [{ t: p[j++] || '\u2003\u2003', c: answer ? 'u ok' : 'u' }] : [{ t: x, c: '' }]))));
}
async function quiz(S, list) {
  const COURSES = require('./courses');
  for (let n = 0; n < list.length; n++) {
    S.bar(n / list.length);
    /* 复习时题号带着课名：modal/k1-0 */
    const [qid, les] = list[n].split('/').reverse(), [k, i] = qid.split('-'), q = (les ? COURSES[les] : S.c).BANK[k][i];
    S.put({ q: fill(q) });
    const first = await choose(S, shuffle(q.o).map(o => ({ t: o, ok: o === q.o[0], why: (q.bad && q.bad[o]) || '再想想。' })));
    if (!S.live()) return never();
    Store.answer(les || S.lesson.id, qid, first, !!les);
    S.set({ q: fill(q, q.o[0]) });
    await S.good('答对了', q.why);
  }
}

/* 一组知识点：名字和答对的比例 */
const point = (c, k, share) => ({ k, ask: c.POINTS[k].ask, name: c.POINTS[k].name, w: share == null ? -1 : Math.round(share * 100) });

/* 一节课的结果 */
async function result(S) {
  const st = Store.stat(S.lesson.id);
  S.bar(1);
  S.put({ me: Store.look(), score: `${st.lit} / ${st.all}`, small: 'small', pts: Object.keys(S.c.POINTS).map(k => point(S.c, k, st.share(k))) });
  if (st.lit) voice.ding(true);
  await S.next('完成');
}

/* ---------- 每节课都有的几屏：课程页、单独练一组、错题再做 ---------- */
const baseScenes = () => ({
  home: { mode: 'cover', async play(S) {
    const st = Store.stat(S.lesson.id);
    S.put({ h1: S.lesson.name, tap: true, pts: Object.keys(S.c.POINTS).map(k => point(S.c, k, st.begun ? st.share(k) : null)) });
    S.h.point = i => detail(S, Object.keys(S.c.POINTS)[i]);
    await S.next(!st.begun ? '开始' : st.next ? '继续' : '再学一遍');
    if (!st.next) Store.again(S.lesson.id);
    S.p.state = Store.lesson(S.lesson.id);
    S.p.go(st.next || S.p.order[0]);
    await never();
  } },
  drill: { mode: 'quizzing', play: S => quiz(S, ids(S.c, S.arg)) },
  redo: { mode: 'quizzing', async play(S) {
    const a = S.state.ans, w = Object.keys(a).filter(id => !a[id].ok);
    if (!w.length) return;
    S.mode('quiet');
    S.put({ h2: `${w.length} 道错题` });
    await S.next('再做一遍');
    S.mode('quizzing');
    await quiz(S, shuffle(w));
  } },
});
/* 点一组，看要点 */
function detail(S, k) {
  const p = S.c.POINTS[k];
  S.p.page.setData({ sheet: { ask: p.ask, name: p.name, core: p.core, easy: p.easy } });
  S.p.drill = () => S.p.go('drill', k);
}

/* 复习：把各节课到期的错题串成一轮 */
const review = {
  lesson: { id: 'review', no: 0, name: '复习', wall: '#176B70', wall2: '#0E4F55' },
  LINES: {}, POINTS: {}, BANK: {}, PARTS: [],
  SCENES: { home: { mode: 'quizzing', play: S => quiz(S, S.arg || []) } },
};
module.exports = { choose, swipe, fixOne, quiz, ids, result, baseScenes, shuffle, review, rich };
