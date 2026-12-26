/* 学习报告：从答题记录自动算出每个知识点会没会、错在哪儿。
   小结、报告、错题本都从这里取，学生不用自己填。 */
const Store = require('./store'), { OPEN } = require('./catalog');
const flat = a => a.reduce((x, y) => x.concat(y), []);
const course = id => require('./courses')[id];
const ask = (id, qid) => { const [k, i] = qid.split('-'); return course(id).BANK[k][i]; };

/* 把 ___ 换成横线，或者填上答案。横线按最长的选项留宽（字是透明的），填上以后不会多出一行 */
function fill(q, answer) {
  const opts = q.o.map(o => o.split('; ')), p = answer ? answer.split('; ') : opts[0].map((_, i) => opts.map(o => o[i]).sort((a, b) => b.length - a.length)[0]);
  let j = 0;
  return q.q.split('\n').map(l => flat(l.split(/(___)/).filter(Boolean).map(x => (x === '___' ? [{ t: p[j++], c: answer ? 'u ok' : 'u gap' }] : [{ t: x, c: '' }]))));
}

/* 哪天再考 */
function when(day) {
  const n = day - Store.today(), d = new Date(day * 864e5);
  return n <= 0 ? '今天' : n === 1 ? '明天' : n === 2 ? '后天' : `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

/* 一道错题：填好答案的句子、当时选了什么、为什么不对 */
function slip(id, qid) {
  const q = ask(id, qid), r = Store.data.review[`${id}/${qid}`] || {}, pick = q.o.includes(r.pick) ? r.pick : '';
  return { key: qid, s: fill(q, q.o[0]), pick: pick.replace('; ', ' … '), why: (q.bad && q.bad[pick]) || q.why, past: r.step === 2, when: r.step === 2 ? '已过关' : when(r.due) };
}

/* 知识地图上的一条。st：no 还没掌握，re 错过、改对了、等着再考，ok 会了，un 还没做到 */
function leaf(id, m, only) {
  const [, a, b, all] = m, ans = (Store.data.lessons[id] || {}).ans || {}, rev = q => Store.data.review[`${id}/${q}`];
  const qs = all.filter(q => ans[q] && (!only || only.includes(q.split('-')[0]))), no = qs.filter(q => !ans[q].ok), re = qs.filter(q => ans[q].ok && rev(q) && rev(q).step < 2);
  return { id: course(id).MAP.indexOf(m), a, b, qs, no, re, st: !qs.length ? 'un' : no.length ? 'no' : re.length ? 're' : 'ok' };
}
const row = (id, l) => {
  const q = l.no.concat(l.re)[0], s = q && slip(id, q);
  return { id: l.id, a: l.a, b: l.b, st: l.st, sub: s ? `${s.pick ? `选过 ${s.pick}，` : ''}${s.when}再考` : '' };
};

/* 一小节学完：错的排前面，带句子和原因；对的只列出来 */
function section(id, groups) {
  const ls = course(id).MAP.filter(m => m[3].some(q => groups.includes(q.split('-')[0]))).map(m => leaf(id, m, groups)), all = flat(ls.map(l => l.qs)), wrong = flat(ls.map(l => l.no.map(q => Object.assign(slip(id, q), { a: l.a, b: l.b }))));
  return { right: all.length - wrong.length, all: all.length, slips: wrong, ok: ls.filter(l => !l.no.length && l.qs.length).map(l => ({ id: l.id, a: l.a, b: l.b, st: 'ok', sub: '' })) };
}

/* 整节课的报告 */
function report(id) {
  const c = course(id), ans = (Store.data.lessons[id] || {}).ans || {}, wrong = slips(id), open = wrong.filter(w => !w.past), ls = c.MAP.map(m => [m[0], leaf(id, m)]);
  const due = open.map(w => Store.data.review[`${id}/${w.key}`].due).sort((a, b) => a - b)[0];
  return {
    all: flat(ls.map(([, l]) => l.qs)).length, right: Object.keys(ans).filter(q => ans[q].ok && !Store.data.review[`${id}/${q}`]).length,
    wrong: wrong.length, past: wrong.length - open.length, todo: Object.keys(ans).filter(q => !ans[q].ok), due: open.length ? when(due) : '',
    map: Object.keys(c.ASKS).map(k => ({ ask: k, name: c.ASKS[k].name, list: ls.filter(([a]) => a === k).map(([, l]) => row(id, l)) })),
  };
}
/* 一行话：错了几道，过关几道，哪天再考 */
const note = r => (!r.wrong ? '' : [`错题 ${r.wrong} 道`, r.past ? `过关 ${r.past} 道` : '', r.due ? `${r.due}再考` : ''].filter(Boolean).join('，'));

/* 一节课的全部错题，没过关的在前 */
function slips(id) {
  const c = course(id), pre = id + '/', has = q => { const [k, i] = q.split('-'); return c.BANK[k] && c.BANK[k][i]; };
  return Object.keys(Store.data.review).filter(k => k.startsWith(pre) && has(k.slice(pre.length))).map(k => slip(id, k.slice(pre.length))).sort((a, b) => a.past - b.past);
}
/* 错题本：每节课一本，下一次什么时候考 */
function book() {
  const list = OPEN.map(l => { const s = slips(l.id), left = s.filter(x => !x.past).length; return { id: l.id, name: l.name, wall: l.wall, left, past: s.length - left, all: s.length }; }).filter(l => l.all);
  const r = Store.data.review, wait = Object.keys(r).filter(k => r[k].step < 2 && r[k].due > Store.today()).map(k => r[k].due), next = Math.min(...wait);
  return { list, next: wait.length ? { day: when(next), n: wait.filter(d => d === next).length } : null };
}
module.exports = { fill, section, report, note, slips, slip, book, when };
