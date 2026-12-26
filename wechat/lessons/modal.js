/* 第 3 课：情态动词，每一屏怎么演。文字和题目在 modal-data.js */
const { ASKS, OLD, BEAT, MAP, LINES, POINTS, BANK, PARTS, VOICE } = require('./modal-data');
const { choose, swipe, fixOne, quiz, ids, result, recap, baseScenes, shuffle, rich } = require('../lib/play');
const voice = require('../lib/voice');
const SCENES = baseScenes();

/* ================= 开场 ================= */
SCENES.find = { async play(S) {
  const names = ['意思不一样', '把握不一样', '有一句写错了'];
  const R = [
    { a: 'd1', r: 'd1r', s: ['I <mark>can</mark> swim.', '<mark>Can</mark> I use your pen?'], zh: ['我会游泳。', '我可以用你的笔吗？'], ask: 'a1', no: ['', '两句都没有在猜，不是把握的问题。', '两句都没写错，再读读意思。'] },
    { a: 'd2', r: 'd2r', s: ['He <mark>must</mark> be at home.', 'He <mark>may</mark> be at home.'], zh: ['他一定在家。', '他也许在家。'], ask: 'a2', no: ['说的都是“他在家”这件事，再看看语气。', '', '两句都没写错，再看看语气。'] },
    { a: 'd3', r: 'd3r', s: ['He can <mark>swim</mark>.', 'He can <mark>swims</mark>.'], zh: ['对', '错'], ask: 'a3', no: ['意思没变，看看 swim 后面。', '两句都没有在猜，看看 swim 后面。', ''] },
  ];
  for (let n = 0; n < R.length; n++) {
    const q = R[n];
    S.bar(n / 3);
    S.put({ ask: q.ask, panes: q.s.map(s => ({ s: rich(s), z: '', gap: true })) });
    const first = await S.ask(q.a, choose(S, names.map((t, i) => ({ t, ok: i === n, why: q.no[i] }))));
    S.set({ 'panes[0].z': q.zh[0], 'panes[1].z': q.zh[1], opts: null, chip: `第${'一二三'[n]}问：${ASKS[q.ask].name}` });
    await S.good('', '', q.r, first);
  }
} };

/* ================= 主线一 ================= */
SCENES.intent = { ask: 'a1', async play(S) {
  const K = [['能力', '会、能', 'can、could'], ['请求', '可以吗', 'could、may、would'], ['推测', '可能', 'may、might、must'], ['义务', '必须、应该', 'must、have to、should'], ['建议', '最好、该', 'should、ought to、had better']];
  const R = [['i1', 'I <mark>can</mark> swim.', 0, [1, 4]], ['i2', '<mark>Could</mark> I use your pen?', 1, [0, 3]], ['i3', 'He <mark>may</mark> be at home.', 2, [1, 3]], ['i4', 'You <mark>must</mark> go now!', 3, [2, 4]], ['i5', 'You <mark>should</mark> see a doctor.', 4, [0, 2]]];
  S.put({ rows: K.map(k => ({ a: k[0], z: k[1] })) });
  await S.say('i0');
  await S.next('开始');
  for (let n = 0; n < R.length; n++) {
    const [id, s, ok, other] = R[n];
    S.bar((n + 1) / 7);
    S.put({ talk: rich(s) });
    const o = [ok].concat(other).sort((a, b) => a - b);
    const first = await S.ask(id, choose(S, o.map(i => ({ t: K[i][0], z: K[i][1], ok: i === ok, why: '不是这个。他说完这句，希望你明白什么？' }))));
    await S.good(`${K[ok][0]}：${K[ok][1]}`, `常用 ${K[ok][2]}`, null, first);
  }
  S.bar(6 / 7);
  S.put({ full: true, rows: K.map(k => ({ a: k[0], z: k[1], e: k[2] })) });
  await S.say('i9');
  await S.next();
} };

async function dialogue(S, first, rounds) {
  for (let n = 0; n < rounds.length; n++) {
    const r = rounds[n];
    S.bar(n / rounds.length);
    S.put({ talk: rich(r.s), hush: !n, pic: r.pic || '', aside: r.aside || '' });
    if (!n) { await S.say(first); S.set({ hush: false }); }
    const once = await S.ask(r.id, choose(S, shuffle(r.o)));
    S.set({ go: true });
    await S.good('', r.zh, r.r, once);
  }
}

SCENES.reply = { ask: 'a1', play: S => dialogue(S, 'c0', [
  { id: 'c1', r: 'c1r', s: 'Hi! <mark>Can I</mark> use your pen?', pic: 'pen', zh: '行。给你。', o: [{ t: 'Sure. Here you are.', ok: 1 }, { t: 'Yes, I can.', why: '你说的是“是的，我会用笔”。可他是想借笔。' }] },
  { id: 'c2', r: 'c2r', s: 'Excuse me, <mark>could you</mark> help me with the box?', pic: 'box', zh: '行，我能帮。', o: [{ t: 'Yes, I can.', ok: 1 }, { t: 'Yes, I could.', why: '你说的是“是的，我以前能”。箱子还在地上呢。' }] },
]) };

SCENES.could = { ask: 'a1', async play(S) {
  await swipe(S, 'f0', [['过去会', '从前的本事'], ['现在请求', '眼前的客气话']], [
    { en: 'I could swim when I was five.', b: 0, why: '看看 when I was five，说的是什么时候？', done: 'I could swim <mark>when I was five</mark>.', ok: '我五岁的时候就会游泳。' },
    { en: 'Could you pass me the salt?', b: 1, why: '他在问你要盐，是眼前的事。', done: '<mark>Could you</mark> pass me the salt?', ok: '能把盐递给我吗？' },
    { en: 'She could read at the age of three.', b: 0, why: '看看 at the age of three，说的是什么时候？', done: 'She could read <mark>at the age of three</mark>.', ok: '她三岁就会认字。' },
    { en: 'Could I open the window?', b: 1, why: '他在问可不可以开窗，是眼前的事。', done: '<mark>Could I</mark> open the window?', ok: '我可以开窗吗？' },
  ], c => (c.b ? '现在客气地请求' : '过去会'));
  S.bar(.85);
  S.put({ panes: [{ s: rich('I could swim <mark>when I was five</mark>.'), z: '有过去的时间：过去会' }, { s: rich('<mark>Could you</mark> pass me the salt?'), z: '用 Could you 来问：现在客气地请求' }] });
  await S.say('f1');
  await S.next();
  const first = await fixOne(S, 'f2', { w: ['I', 'could', 'swim', 'now.'], bad: 1, good: { 1: 'can' }, no: '看看句尾的 now，说的是什么时候？' });
  await S.good('改对了', '', 'f3', first);
} };

/* 往上拉开百叶窗 */
SCENES.four = { ask: 'a1', async play(S) {
  const W = [
    ['g1', 'would', '<mark>Would</mark> you like another cup of tea?', '客气地邀请', '固定说法，不说 Will you like…?'],
    ['g2', 'used to', 'My father <mark>used to</mark> get up early.', '过去常常', '别和 be used to 混，那是“习惯于”'],
    ['g3', 'had better', 'You <mark>had better</mark> see a doctor.', '最好', '没有 would better 这个说法'],
    ['g4', 'dare', 'He <mark>dare not</mark> swim across the river.', '敢', '“不敢”是 dare not，不加 s'],
  ];
  for (let n = 0; n < W.length; n++) {
    const w = W[n];
    S.bar(n / 5);
    S.put({ blind: { s: rich(w[2]), a: w[3], z: w[4], name: w[1], css: '', cls: '' } });
    const open = new Promise(res => {
      const up = () => { delete S.h.shut; S.set({ 'blind.cls': 'up', 'blind.css': '' }); res(); };
      S.h.shut = {
        start() { S.set({ 'blind.cls': 'held' }); },
        move(x, y) { S.set({ 'blind.css': `transform:translateY(${Math.min(0, y)}px)` }); },
        end(x, y) { if (y < -50) up(); else S.set({ 'blind.cls': '', 'blind.css': '' }); },
        tap: up,
      };
    });
    await (n ? open : S.ask('g0', open));
    S.say(w[0]);
    await S.wait(500);
    await S.next();
  }
  S.bar(.9);
  S.put({ full: true, rows: W.map(w => ({ a: w[1], z: w[3] })) });
  await S.say('g9');
  await S.next();
} };

/* ================= 主线二 ================= */
const SURE = ['不可能', '或许', '也许', '一定'];
SCENES.window = { ask: 'a2', async play(S) {
  const G = [["can't", '他不可能在家。'], ['might', '他或许在家。'], ['may', '他也许在家。'], ['must', '他一定在家。']];
  const R = [
    ['lit', 'p1', 'p1r', 3, { 0: '灯和电视都开着，怎么会不可能呢？', 1: '灯和电视都开着，话可以说得更满。', 2: '灯和电视都开着，话可以说得更满。' }],
    ['drawn', 'p2', 'p2r', 2, { 0: '看不见，不等于不可能。', 1: '也没有迹象说他不在，把握再高一点点。', 3: '里面都看不见，别把话说满。' }],
    ['dark', 'p3', 'p3r', 1, { 0: '他偶尔早睡，还是有可能的。', 2: '灯都黑了，可能性比刚才更小。', 3: '灯都黑了，别把话说满。' }],
    ['away', 'p4', 'p4r', 0, { 1: '人在上海，还可能在家吗？', 2: '人在上海，还可能在家吗？', 3: '人在上海，还可能在家吗？' }],
  ];
  const line = (w, c) => [{ t: 'He ', c: '' }, { t: w, c }, { t: ' be at home.', c: '' }], blank = line('\u2003?\u2003', 'u');
  S.put({ tom: 'lit', sent: { s: blank, z: ' ' }, dial: { p: 0, cls: '' } });
  let at = null, touched = null;
  const set = (i, p) => {
    const d = { 'dial.p': p == null ? i / 3 : p };
    if (i !== at) { if (at !== null) wx.vibrateShort({ type: 'light' }); at = i; d['sent.s'] = line(G[i][0], 'u'); d['sent.z'] = G[i][1]; }
    S.set(d);
  };
  const slide = f => set(Math.round(f * 3), f), drop = () => { S.set({ 'dial.cls': '' }); set(at); touched && touched(); };
  await S.say('p0');
  for (let n = 0; n < R.length; n++) {
    const [mode, a, r, ok, no] = R[n];
    S.bar(n / 5);
    at = null;
    S.set({ tom: mode, sent: { s: blank, z: '拖动滑块' }, dial: { p: 0, cls: 'call' } });
    /* f 是手指在滑槽上的位置，0 到 1，由页面量好传过来 */
    S.h.dial = { start(f) { S.set({ 'dial.cls': 'held' }); slide(f); }, move: slide, end: drop };
    let miss = false;
    await S.ask(a, new Promise(res => {
      touched = () => {
        S.p.foot({ c: 'plain', b: '确定' });
        S.h.big = () => { if (at === ok) res(); else { miss = true; S.hint(no[at]); } };
      };
    }));
    delete S.h.dial; delete S.h.big; touched = null;
    S.set({ 'sent.s': line(G[ok][0], 'u ok') });
    await S.good(`${G[ok][0]}：${SURE[ok]}`, '', r, !miss);
  }
  S.bar(.85);
  S.put({ fills: [3, 2, 1, 0].map(i => ({ a: G[i][0], w: [4, 30, 60, 100][i], z: SURE[i] })), panes: [{ s: rich('<mark>Can</mark> he be at home?'), z: '问句里的推测用 can' }] });
  await S.say('p5');
  await S.next();
} };

SCENES.push = { ask: 'a2', async play(S) {
  await swipe(S, 'h0', [['我要', '自己要求的'], ['情况要', '外面的事逼着']], [
    { en: 'You ___ finish it today!', zh: '老师盯着你说：今天一定要写完！', b: 0, why: '这个要求是谁提的？是说话的老师自己。', done: 'You <mark>must</mark> finish it today!' },
    { en: 'We ___ walk home.', zh: '末班车开走了，只能走回家。', b: 1, why: '没有人要求你走路，是车没了。', done: 'We <mark>have to</mark> walk home.' },
    { en: 'I ___ go now.', zh: '会议马上开始，不得不走了。', b: 1, why: '是会议时间在催，不是自己想走。', done: 'I <mark>have to</mark> go now.' },
    { en: 'I ___ read more books.', zh: '我给自己定了目标：一定要多读书。', b: 0, why: '没有外面的事逼你，是你自己要求的。', done: 'I <mark>must</mark> read more books.' },
  ], c => (c.b ? '情况要，用 have to' : '我要，用 must'));
  S.put({ panes: [{ s: rich('must'), z: '我要' }, { s: rich('have to'), z: '情况要' }] });
  await S.say('h1');
  await S.next();
} };

SCENES.not = { ask: 'a2', async play(S) {
  await swipe(S, 'n0', [["mustn't", '不许'], ["needn't", '不必']], [
    { en: 'You ___ smoke here.', zh: '墙上挂着禁烟的牌子。', b: 0, why: '禁烟是“不许”，不是“不必”。', done: "You <mark>mustn't</mark> smoke here." },
    { en: 'You ___ get up early tomorrow.', zh: '明天放假，可以睡个懒觉。', b: 1, why: '早起也没人拦你，只是没有必要。', done: "You <mark>needn't</mark> get up early tomorrow." },
    { en: 'You ___ worry.', zh: '同学很紧张，你安慰他。', b: 1, why: '安慰人是说“不必担心”，不是下禁令。', done: "You <mark>needn't</mark> worry." },
    { en: 'You ___ cross the road now.', zh: '红灯还亮着。', b: 0, why: '红灯时过马路很危险，是“不许”。', done: "You <mark>mustn't</mark> cross the road now." },
  ], c => (c.b ? '不必，放过你' : '不许，拦住你'));
  S.put({ panes: [{ s: rich("mustn't"), z: '不许，拦住你' }, { s: rich("needn't"), z: '不必，放过你' }] });
  await S.say('n1');
  await S.next();
} };

SCENES.answer = { ask: 'a2', play: S => dialogue(S, 'q0', [
  { id: 'q1', r: 'q1r', s: '<mark>Must I</mark> finish the report today?', aside: '其实明天交也行', zh: '不，你不必。', o: [{ t: "No, you needn't.", ok: 1 }, { t: "No, you mustn't.", why: '你说的是“不许你今天写完”。其实你只想说不必。' }] },
  { id: 'q2', r: 'q2r', s: '<mark>May I</mark> smoke here?', aside: '这里是禁烟区', zh: '不，不许抽。', o: [{ t: "No, you mustn't.", ok: 1 }, { t: "No, you needn't.", why: '你说的是“你不必抽”。可这里是不许抽。' }] },
  { id: 'q3', r: 'q3r', s: '<mark>Need I</mark> come to the meeting tomorrow?', aside: '这个会很重要', zh: '是的，你必须来。', o: [{ t: 'Yes, you must.', ok: 1 }, { t: 'Yes, you need.', why: 'Need I 来问，肯定回答不用 need。' }] },
]) };

/* ================= 主线三：句子直接用手改 ================= */
function machine(S, verb) {
  const st = { who: 0, not: 0, ask: 0 }, WHO = ['I', 'He', 'They'], ZH = ['我', '他', '他们'], can = verb === 'can';
  const tiles = () => {
    const w = WHO[st.who], he = st.who === 1, low = w === 'I' ? 'I' : w.toLowerCase();
    if (can) return st.ask ? [['m', 'Can', '提到最前面'], ['who', low], ['v', 'swim', '还是原形'], ['e', '?']] : [['who', w], ['m', st.not ? "can't" : 'can', st.not ? '直接加 not' : '没有变'], ['v', 'swim', '还是原形'], ['e', '.']];
    return st.ask ? [['d', he ? 'Does' : 'Do', '请来帮忙'], ['who', low], ['m', 'have to'], ['v', 'go'], ['e', '?']] : st.not ? [['who', w], ['d', he ? "doesn't" : "don't", '请来帮忙'], ['m', 'have to'], ['v', 'go'], ['e', '.']] : [['who', w], ['m', he ? 'has to' : 'have to', he ? '跟着变了' : ''], ['v', 'go'], ['e', '.']];
  };
  const zh = () => { const z = ZH[st.who]; return can ? (st.ask ? `${z}会游泳吗？` : st.not ? `${z}不会游泳。` : `${z}会游泳。`) : (st.ask ? `${z}得走吗？` : st.not ? `${z}不必走。` : `${z}得走了。`); };
  let turn = 0;
  const draw = first => S.set({ tiles: tiles().map(([k, t, tag]) => ({ k, id: k + t + (first ? '' : turn), t, tag: first ? '' : tag || '', tap: k === 'who' && !!S.h.who })), zh: zh() });
  S.put({ mach: true, tiles: [], zh: '' });
  draw(true);
  return {
    /* 点主语换人，换够 n 次 */
    tapWho: n => new Promise(res => {
      S.h.who = () => { turn++; st.who = (st.who + 1) % 3; if (!can && st.who === 2) st.who = 1; voice.ding(true); if (!--n) delete S.h.who; draw(); if (!n) res(); };
      draw(true);
    }),
    /* 把一块积木拖进句子，点一下也行 */
    drop: (key, text) => new Promise(res => {
      st.not = st.ask = 0; draw(true);
      S.set({ block: { t: text, css: '', cls: 'call' } });
      const put = () => { turn++; delete S.h.block; st[key] = 1; voice.ding(true); S.set({ block: null }); draw(); res(); };
      S.h.block = {
        start() { S.set({ 'block.cls': 'held' }); },
        move(x, y) { S.set({ 'block.css': `transform:translate(${x}px,${y}px)` }); },
        end(x, y) { if (y < -50) put(); else S.set({ 'block.cls': 'call', 'block.css': '' }); },
        tap: put,
      };
    }),
  };
}
const build = async (S, verb, p, taps) => {
  const m = machine(S, verb);
  await S.ask(p + '0', m.tapWho(taps));
  await S.wait(300); await S.say(p + '1'); S.bar(.3);
  await S.ask(p + '1n', m.drop('not', 'not'));
  await S.wait(300); await S.say(p + '2'); await S.wait(500); S.bar(.6);
  await S.ask(p + '2q', m.drop('ask', '?'));
  await S.wait(300); S.bar(.9);
  await S.say(p + '3');
  await S.next();
};
SCENES.blocks = { ask: 'a3', play: S => build(S, 'can', 'b', 2) };
SCENES.semi = { ask: 'a3', play: S => build(S, 'have', 'e', 1) };

SCENES.fix = { ask: 'a3', async play(S) {
  const Q = [
    { w: ['She', 'cans', 'swim.'], bad: 1, good: { 1: 'can' }, why: '情态动词自己不变形，she 也用 can。' },
    { w: ['Does', 'he', 'can', 'swim?'], bad: 0, good: { 0: 'Can', 2: '' }, why: '疑问句把 can 提到最前面，不用 does。', no: '看看句子开头，can 的疑问句要请 does 吗？' },
    { w: ['He', 'can', 'swims.'], bad: 2, good: { 2: 'swim.' }, why: 'can 后面接动词原形，不加 s。' },
  ];
  for (let n = 0; n < Q.length; n++) { S.bar(n / 4); const first = await fixOne(S, n ? null : 'x0', Q[n]); await S.good('改对了', Q[n].why, null, first); }
  S.bar(.85);
  S.put({ full: true, rows: [['后面', '接动词原形'], ['自己', '不变形'], ['否定', '直接加 not'], ['疑问', '提到最前面']].map(k => ({ a: k[0], z: k[1] })) });
  await S.say('x1');
  await S.next();
} };

SCENES.quiz1 = { ask: 'a1', mode: 'quizzing', play: S => quiz(S, ids(S.c, 'k1', 'k5')) };
SCENES.quiz2 = { ask: 'a2', mode: 'quizzing', play: S => quiz(S, ids(S.c, 'k2', 'k3')) };
SCENES.quiz3 = { ask: 'a3', mode: 'quizzing', play: S => quiz(S, ids(S.c, 'k4')) };
SCENES.sum1 = recap('a1', ['k1', 'k5']);
SCENES.sum2 = recap('a2', ['k2', 'k3']);
SCENES.sum3 = recap('a3', ['k4']);
SCENES.quiz4 = { async play(S) {
  S.put({ three: Object.keys(ASKS).map(k => ({ c: k, a: ASKS[k].name, z: ASKS[k].hint })) });
  await S.say('z0');
  await S.next('开始');
  S.mode('quizzing');
  await quiz(S, ids(S.c, 'final'));
} };
SCENES.end = { mode: 'quiet', play: result };

module.exports = { ASKS, OLD, BEAT, MAP, LINES, POINTS, BANK, PARTS, VOICE, SCENES };
