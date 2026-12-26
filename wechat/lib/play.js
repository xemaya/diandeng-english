/* 通用玩法：点选项、左右拨卡、点错词、做题。每节课都用这几样。 */
const Store = require('./store'), voice = require('./voice'), { rich } = require('./rich'), { OPEN } = require('./catalog'), R = require('./report'), { fill } = R;
const never = () => new Promise(() => {});
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const flat = a => a.reduce((x, y) => x.concat(y), []);

/* 选一个大按钮。点错在底部给一句提示，可以接着点；返回是不是第一次就对 */
function choose(S, opts) {
  let first = true;
  S.slip = ''; /* 第一次点错的是哪个 */
  S.set({ opts: opts.map(o => ({ s: rich(o.t), z: o.z || '', st: '' })) });
  S.still();
  return new Promise(res => {
    S.h.opt = i => {
      if (!opts[i] || S.v.opts[i].st) return;
      if (opts[i].ok) { delete S.h.opt; S.set({ opts: S.v.opts.map((o, j) => Object.assign({}, o, { st: j === i ? 'ok' : o.st || 'off' })) }); res(first); }
      else { if (first) S.slip = opts[i].t; first = false; S.set({ [`opts[${i}].st`]: 'no' }); S.hint(opts[i].why || '再想想。'); }
    };
  });
}

/* 左右拨卡片：按住拖过去，或者直接点左右两边 */
async function swipe(S, lid, sides, cards, head) {
  let start = lid;
  for (let n = 0; n < cards.length; n++) {
    const c = cards[n];
    S.bar(n / (cards.length + 1));
    /* 还没拨过卡的人，卡片自己先晃给他看 */
    S.put({ demo: !n && !Store.data.swiped, card: { s: rich(c.en), z: c.zh || '', css: '', cls: '' }, more: n + 1 < cards.length, sides: sides.map(s => ({ a: rich(s[0]), z: s[1], hot: false })) });
    S.still();
    let shakes = 0, hot = -1;
    const heat = i => { if (i !== hot) { hot = i; S.set({ 'sides[0].hot': i === 0, 'sides[1].hot': i === 1 }); } };
    const right = new Promise(res => {
      const pick = i => {
        if (i !== c.b) { heat(-1); S.hint(c.why); S.set({ demo: false, 'card.css': '', 'card.cls': 'shake' + (shakes++ % 2) }); return; }
        delete S.h.side; delete S.h.card; heat(i);
        if (!Store.data.swiped) { Store.data.swiped = 1; Store.save(); }
        S.set({ 'card.cls': 'fly', 'card.css': `transform:translate(${i ? 130 : -130}%,30px) rotate(${i ? 14 : -14}deg)`, demo: false });
        res(!shakes);
      };
      S.h.side = pick;
      S.h.card = {
        start() { S.set({ 'card.cls': 'held', demo: false }); S.clear(); },
        move(x, y) { S.set({ 'card.css': `transform:translate(${x}px,${y * .4}px) rotate(${x / 18}deg)` }); heat(x > 60 ? 1 : x < -60 ? 0 : -1); },
        end(x) { S.set({ 'card.cls': '' }); if (Math.abs(x) > 60) pick(x > 0 ? 1 : 0); else { S.set({ 'card.css': '' }); heat(-1); } },
        tap() { S.set({ 'card.cls': '', 'card.css': '' }); },
      };
    });
    const first = await (start ? S.ask(start, right) : right);
    start = null;
    await S.wait(180);
    S.set({ card: null, more: false, done: rich(c.done) });
    S.bar((n + 1) / (cards.length + 1));
    await S.good(head(c), c.ok || '', null, first);
  }
}

/* 点出用错的词。返回是不是第一次就点对 */
async function fixOne(S, lid, q) {
  S.put({ words: q.w.map(w => ({ s: [{ t: w, c: '' }], cls: '' })) });
  S.still();
  let shakes = 0;
  const p = new Promise(res => {
    S.h.word = i => {
      if (i !== q.bad) { S.hint(q.no || '这个词没有错。'); S.set({ [`words[${i}].cls`]: 'shake' + (shakes++ % 2) }); return; }
      delete S.h.word;
      const d = {};
      Object.keys(q.good).forEach(k => { d[`words[${k}].s`] = [{ t: q.w[k], c: 'del' }].concat(q.good[k] ? [{ t: ' ' + q.good[k], c: 'ins' }] : []); });
      S.set(d);
      res(!shakes);
    };
  });
  return lid ? S.ask(lid, p) : p;
}

const ids = (c, ...ks) => flat(ks.map(k => c.BANK[k].map((_, i) => `${k}-${i}`)));
/* 做一串题，返回每题是不是第一次就对 */
async function quiz(S, list) {
  const COURSES = require('./courses'), got = [];
  for (let n = 0; n < list.length; n++) {
    S.bar(n / list.length);
    /* 复习时题号带着课名：modal/k1-0 */
    const [qid, les] = list[n].split('/').reverse(), [k, i] = qid.split('-'), q = (les ? COURSES[les] : S.c).BANK[k][i];
    S.put({ q: fill(q), deep: S.p.page.deep(q.why) });
    const first = await choose(S, shuffle(q.o).map(o => ({ t: o, ok: o === q.o[0], why: (q.bad && q.bad[o]) || '再想想。' })));
    if (!S.live()) return never();
    Store.answer(les || S.lesson.id, qid, first, !!les, S.slip);
    got.push(first);
    S.set({ q: fill(q, q.o[0]) });
    S.bar((n + 1) / list.length);
    await S.good('', q.why, null, first);
  }
  return got;
}

/* 一组知识点：名字和答对的比例 */
const point = (c, k, share) => ({ k, ask: c.POINTS[k].ask, name: c.POINTS[k].name, w: share == null ? -1 : Math.round(share * 100) });

/* 撒彩纸 */
const party = on => (on ? Array.from({ length: 16 }, (_, i) => ({ c: ['a1', 'a2', 'a3', ''][i % 4], x: (i * 37 + 6) % 100, d: (i * 7 % 10) / 10, r: i % 2 ? 260 : -200 })) : null);

/* 开头：课本上的一大片知识点铺满，再换成三个问题。学过一遍的人不用再看 */
const intro = { async play(S) {
  if (S.state.re) return;
  S.put({ old: S.c.OLD });
  await S.say('o0');
  const [gone, ...at] = S.c.BEAT || [0, 1620, 2520, 3420];
  S.say('o1');
  await S.wait(gone);
  S.set({ gone: true });
  await S.wait(420);
  S.put({ slow: true, three: Object.keys(S.c.ASKS).map((k, i) => ({ c: k, a: S.c.ASKS[k].name, z: S.c.ASKS[k].hint, d: at[i] - gone - 420 })) });
  await S.wait(at[2] - gone - 120); /* 三个都出来了再给按钮 */
  await S.next('开始');
} };
/* 每小节学完自动出的小结：错的带上原因，会的列出来 */
const recap = (ask, groups) => ({ ask, mode: 'quiet', async play(S) {
  const r = R.section(S.lesson.id, groups), many = r.slips.slice(3).map((x, i) => ({ id: 's' + i, a: x.a, b: x.b, st: 'no', sub: x.pick ? `选了 ${x.pick}` : '' })), list = many.concat(r.ok);
  S.put({ h2: S.c.ASKS[ask].name, count: `${r.right} / ${r.all}`, slips: r.slips.slice(0, 3), map: list.length ? [{ ask, name: '', list }] : null });
  await S.next();
} });
/* 一节课的报告。看到就存下了，以后在课程页随时能看 */
async function result(S) {
  const r = R.report(S.lesson.id);
  S.bar(1);
  S.put({ score: `${r.right} / ${r.all}`, unit: '一次做对', note: R.note(r), map: r.map, party: party(r.right) });
  S.h.leaf = i => about(S, i);
  if (r.right) voice.ding(true);
  await S.next('完成');
}
/* 一轮复习的结果：每节课的错题这次对了几成 */
async function again(S) {
  const list = S.arg || [];
  if (!list.length) return;
  const got = await quiz(S, list), by = {};
  list.forEach((q, i) => { const id = q.split('/')[0]; (by[id] = by[id] || []).push(got[i]); });
  S.mode('quiet');
  const right = got.filter(Boolean).length, next = R.book().next;
  S.bar(1);
  S.put({ score: `${right} / ${list.length}`, unit: '答对', note: next ? `${next.day}再考 ${next.n} 道` : '', small: 'small', party: party(right), pts: OPEN.filter(l => by[l.id]).map(l => ({ k: l.id, ask: '', name: l.name, w: Math.round(by[l.id].filter(Boolean).length / by[l.id].length * 100) })) });
  if (right) voice.ding(true);
  await S.next('完成');
}

/* ---------- 每节课都有的几屏：课程页、单独练一组、错题再做 ---------- */
const baseScenes = () => ({
  intro,
  home: { mode: 'cover', async play(S) {
    const st = Store.stat(S.lesson.id);
    /* 学完过一遍，这一页就是学习报告；没学完，看每组的进度 */
    const r = st.finished || S.state.re ? R.report(S.lesson.id) : null;
    S.put(r ? { h1: S.lesson.name, note: [`一次做对 ${r.right} / ${r.all}`, R.note(r)].filter(Boolean).join('　'), map: r.map } : { h1: S.lesson.name, tap: true, pts: Object.keys(S.c.POINTS).map(k => point(S.c, k, st.begun ? st.share(k) : null)) });
    S.h.point = i => detail(S, Object.keys(S.c.POINTS)[i]);
    S.h.leaf = i => about(S, i);
    const todo = r && st.finished ? r.todo : [], full = !st.begun ? '开始' : st.next ? '继续' : '再学一遍';
    if (await (todo.length ? S.next(`再练 ${todo.length} 道错题`, full) : S.next(full)) === 'big' && todo.length) { S.p.go('drill', todo); await never(); }
    if (!st.next) Store.again(S.lesson.id);
    S.p.state = Store.lesson(S.lesson.id);
    S.p.go(st.next || S.p.order[0]);
    await never();
  } },
  drill: { mode: 'quizzing', play: S => quiz(S, Array.isArray(S.arg) ? shuffle(S.arg) : ids(S.c, S.arg)) },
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
/* 点一组，看要点；做错过的题放在最前面。qs 是只看哪几道 */
function detail(S, k, qs) {
  const p = S.c.POINTS[k], id = S.lesson.id;
  S.p.page.setData({ sheet: { ask: p.ask, name: p.name, core: p.core, easy: p.easy, slips: R.slips(id).filter(x => (qs ? qs.includes(x.key) : x.key.split('-')[0] === k)) } });
  S.p.drill = () => S.p.go('drill', k);
}
/* 点知识地图上的一条 */
function about(S, i) { const m = S.c.MAP[i]; if (m) detail(S, m[3].map(q => q.split('-')[0]).find(k => S.c.POINTS[k]), m[3]); }

/* 复习：把各节课到期的错题串成一轮 */
const review = {
  lesson: { id: 'review', no: 0, name: '复习', wall: '#176B70', wall2: '#0E4F55' },
  LINES: {}, POINTS: {}, BANK: {}, PARTS: [],
  SCENES: { home: { mode: 'quizzing', play: again } },
};
module.exports = { choose, swipe, fixOne, quiz, ids, result, recap, baseScenes, shuffle, review, rich };
