/* 第 3 课：情态动词。有全套配音和专门做的场景。 */
{
/* 课程内容：讲解稿、知识点、题库。改文案只动这个文件。 */

/* 三条主线 */
const ASKS = {
  a1: { name: '它想说啥', full: '主线一：它想说啥？', hint: '先听懂这句话想干什么' },
  a2: { name: '话说几分满', full: '主线二：话说几分满？', hint: '把握多大，谁在要求' },
  a3: { name: '形式怎么用', full: '主线三：形式怎么用？', hint: '后面接什么，怎么否定和提问' },
};

/* 讲解稿。v: t 老师（灵心） / s 同学（鲁风）。scene 相同、声音相同的几句一次合成，再按句切开。 */
const LINES = {

  d1: { scene: 'find', v: 't', text: '先看这一对。两句里都有 can，它们差在哪儿？' },
  d1r: { scene: 'find', v: 't', text: '对。第一句说的是，我会游泳。第二句问的是，我可以用你的笔吗？同一个词，想说的事不一样。这就是第一问：它想说啥。' },
  d2: { scene: 'find', v: 't', text: '再看这一对，只换了一个词。' },
  d2r: { scene: 'find', v: 't', text: '一个是，他一定在家。一个是，他也许在家。差的是把握。这是第二问：话说几分满。' },
  d3: { scene: 'find', v: 't', text: '最后一对，只多了一个 s。' },
  d3r: { scene: 'find', v: 't', text: 'can 后面的动词要用原形，多加一个 s 就错了。这是第三问：形式怎么用。' },


  i0: { scene: 'intent', v: 't', text: '第一问，它想说啥。情态动词说出来的，无非五种心思：能力、请求、推测、义务、建议。听同学说一句，你来猜，他是哪种心思。' },
  i1: { scene: 'talk', v: 's', text: 'I can swim.' },
  i2: { scene: 'talk', v: 's', text: 'Could I use your pen?' },
  i3: { scene: 'talk', v: 's', text: 'He may be at home.' },
  i4: { scene: 'talk', v: 's', text: 'You must go now!' },
  i5: { scene: 'talk', v: 's', text: 'You should see a doctor.' },
  i9: { scene: 'intent', v: 't', text: '五种心思，你都认出来了。所以先别急着选词。先听懂这句话想干什么，再决定用哪个词。' },

  c0: { scene: 'reply', v: 't', text: '有邻居找你说话了。先听清他想干什么，再开口回答。' },
  c1: { scene: 'talk', v: 's', text: 'Hi! Can I use your pen?' },
  c1r: { scene: 'reply', v: 't', text: 'Can I，是在请求许可，所以要答行不行。要是回一句 Yes, I can，就成了：是的，我会用笔。答非所问。' },
  c2: { scene: 'talk', v: 's', text: 'Excuse me, could you help me with the box?' },
  c2r: { scene: 'reply', v: 't', text: 'Could you 听着像过去，其实是客气，问的是现在能不能帮。所以要用 can 来答：Yes, I can。' },

  f0: { scene: 'could', v: 't', text: 'could 有两副面孔。有时候是过去会，有时候是现在的客气话。这四句话，往左右两边分一分，你就明白了。' },
  f1: { scene: 'could', v: 't', text: '看出来了吗？句子里有过去的时间，就是过去会。用 Could you、Could I 来问，就是现在客气地请求。' },
  f2: { scene: 'could', v: 't', text: '再来改一句常见的错。这句话说的是现在，把用错的词点出来。' },
  f3: { scene: 'could', v: 't', text: '对，说现在会，就用 can。' },

  g0: { scene: 'four', v: 't', text: '把百叶窗拉开，认一认。' },
  g1: { scene: 'talk', v: 's', text: 'Would you like another cup of tea?' },
  g2: { scene: 'talk', v: 's', text: 'My father used to get up early.' },
  g3: { scene: 'talk', v: 's', text: 'You had better see a doctor.' },
  g4: { scene: 'talk', v: 's', text: 'He dare not swim across the river.' },
  g9: { scene: 'four', v: 't', text: '四个词，后面跟的都是动词原形。认个脸熟，接着做几道题。' },

  p0: { scene: 'window', v: 't', text: '第二问，话说几分满。对面住着 Tom。他这会儿在不在家？看窗户，你来判断，话该说到几分。' },
  p1: { scene: 'window', v: 't', text: '灯亮着，电视也开着。' },
  p1r: { scene: 'window', v: 't', text: '依据很足，话就说满。He must be at home，他一定在家。' },
  p2: { scene: 'window', v: 't', text: '窗帘拉上了，里面什么情况，看不准。' },
  p2r: { scene: 'window', v: 't', text: '看不准，就留点余地。He may be at home，他也许在家。' },
  p3: { scene: 'window', v: 't', text: '灯全黑了。不过，他偶尔也会早睡。' },
  p3r: { scene: 'window', v: 't', text: '可能性很小，就用 might。He might be at home，他或许在家。' },
  p4: { scene: 'window', v: 't', text: '等等，Tom 刚发来一张照片，他人在上海。' },
  p4r: { scene: 'window', v: 't', text: '那就不可能在家了。He can\'t be at home。注意，不可能是 can\'t，不是 mustn\'t。mustn\'t 是不许他在家。' },
  p5: { scene: 'window', v: 't', text: '依据越足，话越满。那要是问一句，他会在家吗？问句里的推测用 can：Can he be at home？' },

  h0: { scene: 'push', v: 't', text: 'must 和 have to，翻译过来都是必须。差在哪儿？差在是谁在催。说话的人自己要求，用 must。情况逼着，用 have to。来，分一分。' },
  h1: { scene: 'push', v: 't', text: '记住了：must 是我要，have to 是情况要。' },

  n0: { scene: 'not', v: 't', text: 'must 后面加上 not，意思可不是不必，而是不许。想说不必，要用 needn\'t。看看下面几种情况，该用哪一个？' },
  n1: { scene: 'not', v: 't', text: 'mustn\'t，不许，是拦住你。needn\'t，不必，是放过你。' },

  q0: { scene: 'answer', v: 't', text: '最后一关，回答别人的提问。开口之前先想清楚，你想说的是不必，还是不许。' },
  q1: { scene: 'talk', v: 's', text: 'Must I finish the report today?' },
  q1r: { scene: 'answer', v: 't', text: '人家问，我必须吗？你想说不必，就用 needn\'t。要是答成 mustn\'t，就变成了不许你写完。' },
  q2: { scene: 'talk', v: 's', text: 'May I smoke here?' },
  q2r: { scene: 'answer', v: 't', text: '人家问，可以吗？这里是禁烟区，不许，就用 mustn\'t。' },
  q3: { scene: 'talk', v: 's', text: 'Need I come to the meeting tomorrow?' },
  q3r: { scene: 'answer', v: 't', text: '用 Need I 来问，肯定的回答要用 must，不用 need。' },

  b0: { scene: 'blocks', v: 't', text: '第三问，形式怎么用。这一问最省心。点一下 I，换个人，看看情态动词 can 变不变。' },
  b1: { scene: 'blocks', v: 't', text: "不管换成谁，情态动词都不变，后面的动词也一直是原形。" },
  b1n: { scene: 'blocks', v: 't', text: "现在，把 not 放进句子里。" },
  b2: { scene: 'blocks', v: 't', text: "否定，直接加 not 就行。" },
  b2q: { scene: 'blocks', v: 't', text: "再把问号放进去，看看谁会动。" },
  b3: { scene: 'blocks', v: 't', text: '疑问，把 can 提到最前面。用不着 do 和 does 来帮忙。' },

  e0: { scene: 'semi', v: 't', text: '不过，有几个词不守这条规矩。这回换成 have to，再点一下 I，看看它变不变。' },
  e1: { scene: 'semi', v: 't', text: "变了吧？he 要配 has to。" },
  e1n: { scene: 'semi', v: 't', text: "再把 not 放进去。" },
  e2: { scene: 'semi', v: 't', text: "这回得请 doesn't 来帮忙。" },
  e2q: { scene: 'semi', v: 't', text: "再试试问号。" },
  e3: { scene: 'semi', v: 't', text: '疑问也要请 does 帮忙。used to 和 dare 也有自己的脾气，碰到了单独记。' },

  x0: { scene: 'fix', v: 't', text: '现在你来当老师。这句话里有一个词用错了，把它点出来。' },
  x1: { scene: 'fix', v: 't', text: '后面接原形，自己不变形，否定加 not，疑问往前提。记住这四句，第三问就过关了。' },

  z0: { scene: 'end', v: 't', text: '三个问题都学完了，现在放在一起练。每道题，先问它想说啥，再看话说几分满，最后查一查形式。' },
};

const POINTS = {
  k1: { ask: 'a1', name: 'can / could', core: ['能力：会、能。I can swim.', '请求许可：可以。Can I use your pen?', '疑问句里的推测：会是……吗？Can it be Tom?', 'could：过去会，或者现在更客气地请求'], easy: ['答应 Could you…? 用 can，不用 could', '有 when I was five 这类过去时间，could 才是“过去会”', '听到 Can I…? 别答 I can，人家是在请求许可'] },
  k2: { ask: 'a2', name: 'may / might', core: ['请求许可：May I…?', '把握不大的推测：may 也许，might 或许', 'might 的可能性更小，语气也更委婉'], easy: ['没有把握，就不要用 must 说成“一定”', 'May I…? 要拒绝，用 mustn’t 或 can’t，不用 needn’t', '推测“不可能”用 can’t，不用 mustn’t'] },
  k3: { ask: 'a2', name: 'must / have to', core: ['must：说话的人自己要求；也表示很有把握的推测', 'have to：情况逼着，不得不', 'mustn’t 是不许，needn’t 是不必'], easy: ['mustn’t 是“不许”，不能当“不必”用', 'Must I…? 的否定回答用 needn’t', '说过去的“不得不”用 had to，must 没有这个形式'] },
  k4: { ask: 'a3', name: 'need / should / ought to', core: ['need：需要，当情态动词时多用在否定和疑问里', 'should / ought to：应该，用来提建议、讲道理', '后面都接动词原形，自己不变形'], easy: ['needn’t 是“不必”，要说“不许”得用 mustn’t', 'Need I…? 的肯定回答用 must', 'ought to 的 to 不能丢，should 后面不加 to'] },
  k5: { ask: 'a1', name: '其他情态动词', core: ['would：客气地邀请、请求', 'used to：过去常常；had better：最好', 'shall：征求意见；dare：敢'], easy: ['固定说法是 Would you like…?，不说 Will you like…?', 'used to 做某事是“过去常常”，be used to 是“习惯于”', '没有 would better；dare 的否定是 dare not'] },
};

/* 题库。沿用原课 24 题；标 fix 的是原题有两个选项都说得通，改过题干或选项。答案一律写在 o[0]，显示时打乱。 */
const BANK = {
  k1: [
    { q: '— Could you help me with the box?\n— Sure, I ___.', o: ['can', 'could', 'may', 'must'], why: 'Could you…? 是客气，问的是现在能不能帮，所以用 can 来答。', bad: { could: '这里的 could 是客气，不是过去。答 could 就成了“我以前能”。' } },
    { q: '— ___ you swim when you were only five?\n— Yes, I could.', o: ['Could', 'Can', 'May', 'Must'], why: 'when you were only five 说的是过去，问过去会不会，用 Could。', bad: { Can: 'Can 问的是现在会不会，可这里问的是五岁的时候。' } },
    { q: 'The light in his room is still on, so he ___ be working late.', o: ['must', 'can', 'may', 'need'], why: '灯还亮着，依据很足，话就说满：他一定还在工作。', bad: { may: '句子用 so 直接从依据推出结论，说“也许”就太没把握了。' } },
    { q: '— Who is singing in the next room?\n— It ___ be Lily. She has gone to Shanghai.', o: ["can't", "mustn't", "needn't", 'may not'], why: 'Lily 已经去上海了，所以不可能是她。推测“不可能”用 can’t。', bad: { "mustn't": 'mustn’t 是“不许”，不是“不可能”。', 'may not': 'may not 是“也许不是”。人都去上海了，话可以说满。' } },
  ],
  k5: [
    { q: '— ___ you like another cup of tea?\n— Yes, please.', o: ['Would', 'Will', 'Shall', 'Can'], why: 'Would you like…? 是固定说法，用来客气地邀请。', bad: { Will: '英语里不这样邀请人，要说 Would you like…?' } },
    { q: 'My father ___ get up early when he was young, but now he likes sleeping in.', o: ['used to', 'is used to', 'use to', 'was used'], why: '年轻时和现在作对比，说的是过去常常做的事：used to 加动词原形。', bad: { 'is used to': 'be used to 是“习惯于”，后面接 doing，和“现在爱睡懒觉”也对不上。' } },
    { q: 'You ___ see a doctor right away. Your fever is getting worse.', o: ['had better', 'would better', 'have better', 'should better'], why: '“最好马上去”用 had better 加动词原形，是固定搭配。', bad: { 'would better': '没有 would better 这个说法，had 不能换。' }, fix: 1 },
    { q: 'The little boy ___ swim across the river. He is only six.', o: ['dare not', 'dares not', "doesn't dare to not", 'not dare'], why: 'dare 当情态动词用时，否定直接加 not，不随主语变。', bad: { 'dares not': '情态动词不加 s，he 也一样。' } },
  ],
  k2: [
    { q: '— ___ I use your phone for a moment?\n— Sure, here you are.', o: ['May', 'Must', 'Need', 'Should'], why: '从回答看，这是在请求许可。May I…? 礼貌又得体。', bad: { Must: 'Must I…? 问的是“我必须用吗”，不是在请求。' } },
    { q: '— May I smoke here?\n— No, you ___. It is a non-smoking area.', o: ["mustn't", "needn't", "won't", "don't have to"], why: '禁烟区不许抽烟，用 mustn’t。', bad: { "needn't": 'needn’t 是“不必”，可这里是“不许”。', "don't have to": 'don’t have to 也是“不必”，可这里是“不许”。' }, fix: 1 },
    { q: 'He ___ know the answer. I saw him reading the book, but I am still not quite sure.', o: ['may', 'must', 'can', 'need'], why: 'not quite sure 说明把握不大，用 may。', bad: { must: '自己都说不太确定，就不能说“一定”。' }, fix: 1 },
    { q: 'It ___ rain later, though the sky is clear now. Take an umbrella just in case.', o: ['might', 'must', "can't", 'shall'], why: '天还晴着，带伞只是以防万一，可能性很小，用 might。', bad: { must: '说“一定下雨”，就和“以防万一”矛盾了。' }, fix: 1 },
  ],
  k3: [
    { q: '— Must I finish the report today?\n— No, you ___. You can hand it in tomorrow.', o: ["needn't", "mustn't", "can't", "shouldn't"], why: '明天交也行，说明今天不必写完，用 needn’t。', bad: { "mustn't": 'mustn’t 是“不许今天写完”，和后半句说不通。' } },
    { q: 'It was raining hard last night, so we ___ stay at home.', o: ['had to', 'must', 'have to', 'may'], why: '大雨逼着我们留在家，是情况要，用 have to；说的是昨晚，变成 had to。', bad: { must: '是大雨逼的，不是自己要求的；说的又是昨晚，must 没有这种过去形式。', 'have to': '意思对了，时间不对。昨晚的事要用 had to。' }, fix: 1 },
    { q: 'You ___ play with matches. It is extremely dangerous.', o: ["mustn't", "needn't", 'may', 'could'], why: '非常危险，所以是“不许”，用 mustn’t。', bad: { "needn't": 'needn’t 只是“不必”，拦不住人。' } },
    { q: 'Her temperature is 39.5℃. She ___ be ill.', o: ['must', "can't", 'might not', "needn't"], why: '烧到 39.5℃，依据很足，话就说满：她一定病了。', bad: { "can't": 'can’t 是“不可能”，和高烧正好相反。' }, fix: 1 },
  ],
  k4: [
    { q: '— Need I come to the meeting tomorrow?\n— Yes, you ___. It is important.', o: ['must', 'need', 'can', 'may'], why: 'Need I…? 的肯定回答用 must。', bad: { need: '英语里不用 need 来答，要用 must。' } },
    { q: 'You ___ worry about the exam. You have prepared very well.', o: ["needn't", "mustn't", "can't", "couldn't"], why: '已经准备得很好了，所以不必担心。', bad: { "mustn't": 'mustn’t 是“不许”，语气成了下禁令。' }, fix: 1 },
    { q: 'You ___ a doctor if the pain does not go away.', o: ['should see', 'should to see', 'should sees', 'should seeing'], why: 'should 后面直接接动词原形 see。', bad: { 'should to see': 'should 后面不加 to。', 'should sees': '情态动词后面的动词不加 s。', 'should seeing': '情态动词后面不接 ing。' }, fix: 1 },
    { q: 'We ___ be honest with our friends. It is the right thing to do.', o: ['ought to', 'ought', 'oughts to', 'are ought to'], why: 'ought to 是一个整体，to 不能丢，也不随主语变。', bad: { ought: '少了 to。', 'oughts to': '情态动词不加 s。', 'are ought to': '情态动词前面不用加 be。' }, fix: 1 },
  ],
  final: [
    { q: '— Someone is knocking. Who ___ it be?\n— It ___ be the postman. He always comes at this time.', o: ['can; must', "must; can't", 'may; might', "can; can't"], why: '问句里的推测用 can；他总是这时候来，依据很足，用 must。', bad: { "must; can't": '问句里的推测不用 must；后半句也说明很可能就是他。', 'may; might': '问“会是谁”用 can；依据很足，不必说得这么没把握。', "can; can't": '他总是这时候来，说明很可能就是他，不是“不可能”。' } },
    { q: '— Must we hand in the homework now?\n— No, you ___. You can do it tomorrow.', o: ["needn't", "mustn't", "can't", "won't"], why: '明天做也行，所以是“不必”，用 needn’t。', bad: { "mustn't": 'mustn’t 是“不许现在交”，和后半句说不通。' } },
    { q: '— I heard Tom failed the exam.\n— That ___ be true. He always works hard.', o: ["can't", "mustn't", "needn't", 'must'], why: '他一直很用功，所以觉得不可能是真的，用 can’t。', bad: { "mustn't": 'mustn’t 是“不许”，不能表示“不可能”。', must: '后半句是在替 Tom 说话，意思正好相反。' }, fix: 1 },
    { q: '— ___ I borrow your dictionary?\n— Of course. But you ___ return it before class.', o: ['May; must', 'Must; may', 'Need; can', 'Should; need'], why: '第一空是请求许可，用 May；第二空是明确的要求，用 must。', bad: { 'Must; may': '借东西是请求，不是问“我必须借吗”；上课前还是要求，不是“可以还”。' } },
  ],
};
const PARTS = [
  { name: '开场', ids: ['find'] },
  { name: ASKS.a1.name, ask: 'a1', ids: ['intent', 'reply', 'could', 'four', 'quiz1'] },
  { name: ASKS.a2.name, ask: 'a2', ids: ['window', 'push', 'not', 'answer', 'quiz2'] },
  { name: ASKS.a3.name, ask: 'a3', ids: ['blocks', 'semi', 'fix', 'quiz3'] },
  { name: '合起来练', ids: ['quiz4', 'redo', 'end'] },
];
const VOICE = {"d1": 4.07, "d1r": 11.35, "d2": 2.52, "d2r": 8.18, "d3": 2.46, "d3r": 6.88, "i0": 13.36, "i1": 1.19, "i2": 1.52, "i3": 1.52, "i4": 1.38, "i5": 1.38, "i9": 8.31, "c0": 4.36, "c1": 2.16, "c1r": 10.49, "c2": 3.09, "c2r": 7.7, "f0": 9.43, "f1": 9.26, "f2": 4.98, "f3": 2.6, "g0": 2.28, "g1": 1.96, "g2": 2.12, "g3": 1.8, "g4": 2.2, "g9": 5.44, "p0": 9.64, "p1": 2.16, "p1r": 5.44, "p2": 3.4, "p2r": 4.86, "p3": 3.38, "p3r": 5.44, "p4": 3.74, "p4r": 8.19, "p5": 7.73, "h0": 11.69, "h1": 3.63, "n0": 10.52, "n1": 4.45, "q0": 6.91, "q1": 1.95, "q1r": 8.52, "q2": 1.29, "q2r": 5.27, "q3": 2.01, "q3r": 4.42, "b0": 8.48, "b1": 5.1, "b1n": 2.27, "b2": 2.15, "b2q": 2.67, "b3": 5.14, "e0": 6.84, "e1": 2.57, "e1n": 1.42, "e2": 2.28, "e2q": 1.17, "e3": 6.12, "x0": 5.01, "x1": 7.45, "z0": 9.54};
const SCENES = baseScenes();

/* ================= 开场 ================= */
SCENES.find = { async play(S) {
  const names = ['意思不一样', '把握不一样', '有一句写错了'];
  const R = [
    { a: 'd1', r: 'd1r', s: ['I <mark>can</mark> swim.', '<mark>Can</mark> I use your pen?'], zh: ['我会游泳。', '我可以用你的笔吗？'], ok: 0, ask: 'a1', no: ['', '两句都没有在猜，不是把握的问题。', '两句都没写错，再读读意思。'] },
    { a: 'd2', r: 'd2r', s: ['He <mark>must</mark> be at home.', 'He <mark>may</mark> be at home.'], zh: ['他一定在家。', '他也许在家。'], ok: 1, ask: 'a2', no: ['说的都是“他在家”这件事，再看看语气。', '', '两句都没写错，再看看语气。'] },
    { a: 'd3', r: 'd3r', s: ['He can <mark>swim</mark>.', 'He can <mark>swims</mark>.'], zh: ['对', '错'], ok: 2, ask: 'a3', no: ['意思没变，看看 swim 后面。', '两句都没有在猜，看看 swim 后面。', ''] },
  ];
  for (const [n, q] of R.entries()) {
    S.bar(n / 3);
    S.put(`<div class="pair ${q.ask}">${q.s.map(s => `<div class="pane2 pop"><p lang="en">${s}</p><small></small></div>`).join('')}</div><div class="list"></div>`);
    await S.ask(q.a, choose(S, $('.list', S.el), names.map((t, i) => ({ t, ok: i === q.ok, why: q.no[i] }))));
    $$('.pane2 small', S.el).forEach((s, i) => s.textContent = q.zh[i]);
    $('.list', S.el).innerHTML = `<p class="chip ${q.ask} pop">第${'一二三'[n]}问：${ASKS[q.ask].name}</p>`;
    await S.good('答对了', '', q.r);
  }
} };

/* ================= 主线一 ================= */
SCENES.intent = { ask: 'a1', async play(S) {
  const K = [['能力', '会、能', 'can、could'], ['请求', '可以吗', 'could、may、would'], ['推测', '可能', 'may、might、must'], ['义务', '必须、应该', 'must、have to、should'], ['建议', '最好、该', 'should、ought to、had better']];
  const R = [['i1', 'I <mark>can</mark> swim.', 0, [1, 4]], ['i2', '<mark>Could</mark> I use your pen?', 1, [0, 3]], ['i3', 'He <mark>may</mark> be at home.', 2, [1, 3]], ['i4', 'You <mark>must</mark> go now!', 3, [2, 4]], ['i5', 'You <mark>should</mark> see a doctor.', 4, [0, 2]]];
  const row = k => `<strong>${k[0]}</strong><small>${k[1]}</small>`;
  S.put(`<ul class="five">${K.map(k => `<li class="pop">${row(k)}</li>`).join('')}</ul>`);
  await S.say('i0');
  await S.next('开始');
  for (const [n, [id, s, ok, other]] of R.entries()) {
    S.bar((n + 1) / 7);
    S.put(boy(s) + '<div class="list"></div>');
    const o = [ok, ...other].sort((a, b) => a - b);
    await S.ask(id, choose(S, $('.list', S.el), o.map(i => ({ t: row(K[i]), ok: i === ok, why: '不是这个。他说完这句，希望你明白什么？' }))));
    await S.good(`${K[ok][0]}：${K[ok][1]}`, `常用 ${K[ok][2]}`);
  }
  S.bar(6 / 7);
  S.put(`<ul class="five full">${K.map(k => `<li class="pop">${row(k)}<em lang="en">${k[2]}</em></li>`).join('')}</ul>`);
  await S.say('i9');
  await S.next();
} };

async function dialogue(S, first, rounds) {
  for (const [n, r] of rounds.entries()) {
    S.bar(n / rounds.length);
    S.put(boy(r.s) + `<div class="prop">${r.pic}</div><div class="list"></div>`);
    if (!n) { $('.talk', S.el).style.visibility = 'hidden'; await S.say(first); $('.talk', S.el).style.visibility = ''; }
    await S.ask(r.id, choose(S, $('.list', S.el), shuffle(r.o).map(o => ({ lang: 'en', ...o }))));
    $('.prop', S.el).classList.add('go');
    await S.good('答对了', r.zh, r.r);
  }
}

SCENES.reply = { ask: 'a1', async play(S) {
  await dialogue(S, 'c0', [
    { id: 'c1', r: 'c1r', s: 'Hi! <mark>Can I</mark> use your pen?', pic: Art.pen, zh: '行。给你。', o: [{ t: 'Sure. Here you are.', ok: 1 }, { t: 'Yes, I can.', why: '你说的是“是的，我会用笔”。可他是想借笔。' }] },
    { id: 'c2', r: 'c2r', s: 'Excuse me, <mark>could you</mark> help me with the box?', pic: Art.box, zh: '行，我能帮。', o: [{ t: 'Yes, I can.', ok: 1 }, { t: 'Yes, I could.', why: '你说的是“是的，我以前能”。箱子还在地上呢。' }] },
  ]);
} };

SCENES.could = { ask: 'a1', async play(S) {
  await swipe(S, 'f0', [['过去会', '从前的本事'], ['现在请求', '眼前的客气话']], [
    { en: 'I could swim when I was five.', b: 0, why: '看看 when I was five，说的是什么时候？', done: 'I could swim <mark>when I was five</mark>.', ok: '我五岁的时候就会游泳。' },
    { en: 'Could you pass me the salt?', b: 1, why: '他在问你要盐，是眼前的事。', done: '<mark>Could you</mark> pass me the salt?', ok: '能把盐递给我吗？' },
    { en: 'She could read at the age of three.', b: 0, why: '看看 at the age of three，说的是什么时候？', done: 'She could read <mark>at the age of three</mark>.', ok: '她三岁就会认字。' },
    { en: 'Could I open the window?', b: 1, why: '他在问可不可以开窗，是眼前的事。', done: '<mark>Could I</mark> open the window?', ok: '我可以开窗吗？' },
  ], c => c.b ? '现在客气地请求' : '过去会');
  S.bar(.85);
  S.put(`<div class="pair"><div class="pane2"><p lang="en">I could swim <mark>when I was five</mark>.</p><small>有过去的时间：过去会</small></div><div class="pane2"><p lang="en"><mark>Could you</mark> pass me the salt?</p><small>用 Could you 来问：现在客气地请求</small></div></div>`);
  await S.say('f1');
  await S.next();
  await fixOne(S, 'f2', { w: ['I', 'could', 'swim', 'now.'], bad: 1, good: { 1: 'can' }, no: '看看句尾的 now，说的是什么时候？' });
  await S.good('改对了', '', 'f3');
} };

SCENES.four = { ask: 'a1', async play(S) {
  const W = [
    ['g1', 'would', '<mark>Would</mark> you like another cup of tea?', '客气地邀请', '固定说法，不说 Will you like…?'],
    ['g2', 'used to', 'My father <mark>used to</mark> get up early.', '过去常常', '别和 be used to 混，那是“习惯于”'],
    ['g3', 'had better', 'You <mark>had better</mark> see a doctor.', '最好', '没有 would better 这个说法'],
    ['g4', 'dare', 'He <mark>dare not</mark> swim across the river.', '敢', '“不敢”是 dare not，不加 s'],
  ];
  for (const [n, w] of W.entries()) {
    S.bar(n / 5);
    S.put(`<div class="blind" data-touch><div class="in"><b lang="en">${w[2]}</b><strong>${w[3]}</strong><small>${w[4]}</small></div><div class="shut" role="button" tabindex="0"><span lang="en">${w[1]}</span><i>往上拉</i></div></div>`);
    const shut = $('.shut', S.el);
    const open = new Promise(res => {
      const up = () => { shut.classList.add('up'); shut.style.transform = ''; res(); };
      drag(shut, { start: () => shut.classList.add('held'), move: (x, y) => shut.style.transform = `translateY(${Math.min(0, y)}px)`, end: (x, y) => { shut.classList.remove('held'); y < -50 ? up() : shut.style.transform = ''; }, tap: () => { shut.classList.remove('held'); up(); } });
      shut.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); up(); } };
    });
    await (n ? open : S.ask('g0', open));
    S.say(w[0]);
    await S.wait(500);
    await S.next();
  }
  S.bar(.9);
  S.put(`<ul class="five full">${W.map(w => `<li class="pop"><strong lang="en">${w[1]}</strong><small>${w[3]}</small></li>`).join('')}</ul>`);
  await S.say('g9');
  await S.next();
} };

/* ================= 主线二 ================= */
SCENES.window = { ask: 'a2', async play(S) {
  const G = [["can't", '他不可能在家。'], ['might', '他或许在家。'], ['may', '他也许在家。'], ['must', '他一定在家。']];
  const R = [
    ['lit', 'p1', 'p1r', 3, { 0: '灯和电视都开着，怎么会不可能呢？', 1: '灯和电视都开着，话可以说得更满。', 2: '灯和电视都开着，话可以说得更满。' }],
    ['drawn', 'p2', 'p2r', 2, { 0: '看不见，不等于不可能。', 1: '也没有迹象说他不在，把握再高一点点。', 3: '里面都看不见，别把话说满。' }],
    ['dark', 'p3', 'p3r', 1, { 0: '他偶尔早睡，还是有可能的。', 2: '灯都黑了，可能性比刚才更小。', 3: '灯都黑了，别把话说满。' }],
    ['away', 'p4', 'p4r', 0, { 1: '人在上海，还可能在家吗？', 2: '人在上海，还可能在家吗？', 3: '人在上海，还可能在家吗？' }],
  ];
  S.put(`${Art.tomWindow()}<div class="sent"><p lang="en"></p><small></small></div>
    <div class="dial" data-touch role="slider" tabindex="0" aria-label="把握有多大" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><div class="fill"></div>${[0, 1, 2, 3].map(() => '<i></i>').join('')}<div class="knob"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></div></div><div class="ends"><span>不可能</span><span>一定</span></div>`);
  const tom = $('.tom', S.el), sent = $('.sent p', S.el), zh = $('.sent small', S.el), dial = $('.dial', S.el);
  let at = null, touched;
  const set = (i, slide) => {
    if (i !== at && at !== null) buzz(6);
    at = i;
    dial.style.setProperty('--p', (slide ?? i / 3));
    dial.setAttribute('aria-valuenow', i); dial.setAttribute('aria-valuetext', G[i][0]);
    sent.innerHTML = `He <u>${G[i][0]}</u> be at home.`; zh.textContent = G[i][1];
  };
  const from = e => { const r = dial.getBoundingClientRect(), k = 32; return Math.max(0, Math.min(1, (e.clientX - r.left - k) / (r.width - 2 * k))); };
  const slide = e => { const f = from(e); set(Math.round(f * 3), f); };
  let locked = true;
  drag(dial, { start: e => { if (locked) return; dial.classList.add('held'); slide(e); }, move: (x, y, e) => { if (!locked) slide(e); }, end: () => { if (locked) return; dial.classList.remove('held'); set(at); touched && touched(); }, tap: e => { if (locked) return; dial.classList.remove('held'); slide(e); set(at); touched && touched(); } });
  dial.onkeydown = e => { if (locked) return; const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); set(Math.max(0, Math.min(3, (at ?? 0) + d))); touched && touched(); } };
  const blank = () => { at = null; dial.style.setProperty('--p', 0); sent.innerHTML = 'He <u>&emsp;?&emsp;</u> be at home.'; zh.innerHTML = '&nbsp;'; };
  blank();
  await S.say('p0');
  for (const [n, [mode, a, r, ok, no]] of R.entries()) {
    S.bar(n / 5);
    tom.dataset.mode = mode; blank(); locked = false; dial.classList.add('call'); zh.textContent = '拖动滑块';
    let said = S.ask(a, new Promise(res => {
      touched = () => {
        dial.classList.remove('call');
        footer('plain', '<button class="big">确定</button>');
        $('button', foot).onclick = () => { if (at === ok) res(); else S.hint(no[at]); };
      };
    }));
    await said;
    locked = true; touched = null;
    $('u', sent).className = 'ok';
    await S.good(`${G[ok][0]}：${['不可能', '或许', '也许', '一定'][ok]}`, '', r);
  }
  S.bar(.85);
  S.put(`<ul class="fills">${[3, 2, 1, 0].map(i => `<li class="pop"><b lang="en">${G[i][0]}</b><span><i style="width:${[4, 30, 60, 100][i]}%"></i></span><small>${['不可能', '或许', '也许', '一定'][i]}</small></li>`).join('')}</ul><div class="pane2"><p lang="en"><mark>Can</mark> he be at home?</p><small>问句里的推测用 can</small></div>`);
  await S.say('p5');
  await S.next();
} };

SCENES.push = { ask: 'a2', async play(S) {
  await swipe(S, 'h0', [['我要', '自己要求的'], ['情况要', '外面的事逼着']], [
    { en: 'You ___ finish it today!', zh: '老师盯着你说：今天一定要写完！', b: 0, why: '这个要求是谁提的？是说话的老师自己。', done: 'You <mark>must</mark> finish it today!' },
    { en: 'We ___ walk home.', zh: '末班车开走了，只能走回家。', b: 1, why: '没有人要求你走路，是车没了。', done: 'We <mark>have to</mark> walk home.' },
    { en: 'I ___ go now.', zh: '会议马上开始，不得不走了。', b: 1, why: '是会议时间在催，不是自己想走。', done: 'I <mark>have to</mark> go now.' },
    { en: 'I ___ read more books.', zh: '我给自己定了目标：一定要多读书。', b: 0, why: '没有外面的事逼你，是你自己要求的。', done: 'I <mark>must</mark> read more books.' },
  ], c => c.b ? '情况要，用 have to' : '我要，用 must');
  S.put('<div class="pair"><div class="pane2"><p lang="en">must</p><small>我要</small></div><div class="pane2"><p lang="en">have to</p><small>情况要</small></div></div>');
  await S.say('h1');
  await S.next();
} };

SCENES.not = { ask: 'a2', async play(S) {
  await swipe(S, 'n0', [["<span lang='en'>mustn't</span>", '不许'], ["<span lang='en'>needn't</span>", '不必']], [
    { en: 'You ___ smoke here.', zh: '墙上挂着禁烟的牌子。', b: 0, why: '禁烟是“不许”，不是“不必”。', done: "You <mark>mustn't</mark> smoke here." },
    { en: 'You ___ get up early tomorrow.', zh: '明天放假，可以睡个懒觉。', b: 1, why: '早起也没人拦你，只是没有必要。', done: "You <mark>needn't</mark> get up early tomorrow." },
    { en: 'You ___ worry.', zh: '同学很紧张，你安慰他。', b: 1, why: '安慰人是说“不必担心”，不是下禁令。', done: "You <mark>needn't</mark> worry." },
    { en: 'You ___ cross the road now.', zh: '红灯还亮着。', b: 0, why: '红灯时过马路很危险，是“不许”。', done: "You <mark>mustn't</mark> cross the road now." },
  ], c => c.b ? '不必，放过你' : '不许，拦住你');
  S.put("<div class='pair'><div class='pane2'><p lang='en'>mustn't</p><small>不许，拦住你</small></div><div class='pane2'><p lang='en'>needn't</p><small>不必，放过你</small></div></div>");
  await S.say('n1');
  await S.next();
} };

SCENES.answer = { ask: 'a2', async play(S) {
  await dialogue(S, 'q0', [
    { id: 'q1', r: 'q1r', s: '<mark>Must I</mark> finish the report today?', pic: '<p class="aside">其实明天交也行</p>', zh: '不，你不必。', o: [{ t: "No, you needn't.", ok: 1 }, { t: "No, you mustn't.", why: '你说的是“不许你今天写完”。其实你只想说不必。' }] },
    { id: 'q2', r: 'q2r', s: '<mark>May I</mark> smoke here?', pic: '<p class="aside">这里是禁烟区</p>', zh: '不，不许抽。', o: [{ t: "No, you mustn't.", ok: 1 }, { t: "No, you needn't.", why: '你说的是“你不必抽”。可这里是不许抽。' }] },
    { id: 'q3', r: 'q3r', s: '<mark>Need I</mark> come to the meeting tomorrow?', pic: '<p class="aside">这个会很重要</p>', zh: '是的，你必须来。', o: [{ t: 'Yes, you must.', ok: 1 }, { t: 'Yes, you need.', why: 'Need I 来问，肯定回答不用 need。' }] },
  ]);
} };

/* ================= 主线三：句子直接用手改 ================= */
function machine(S, verb) {
  const st = { who: 0, not: 0, ask: 0 }, WHO = ['I', 'He', 'They'], ZH = ['我', '他', '他们'];
  S.put('<div class="mach"><div class="tiles" lang="en"></div><p class="zh"></p></div><div class="loose"></div>');
  const tiles = $('.tiles', S.el), loose = $('.loose', S.el);
  const build = () => {
    const w = WHO[st.who], he = st.who === 1, low = w === 'I' ? 'I' : w.toLowerCase();
    if (verb === 'can') return st.ask ? [['m', 'Can', '提到最前面'], ['who', low], ['v', 'swim', '还是原形'], ['e', '?']] : [['who', w], ['m', st.not ? "can't" : 'can', st.not ? '直接加 not' : '没有变'], ['v', 'swim', '还是原形'], ['e', '.']];
    return st.ask ? [['d', he ? 'Does' : 'Do', '请来帮忙'], ['who', low], ['m', 'have to'], ['v', 'go'], ['e', '?']] : st.not ? [['who', w], ['d', he ? "doesn't" : "don't", '请来帮忙'], ['m', 'have to'], ['v', 'go'], ['e', '.']] : [['who', w], ['m', he ? 'has to' : 'have to', he ? '跟着变了' : ''], ['v', 'go'], ['e', '.']];
  };
  let onWho = null;
  const draw = first => {
    const old = Object.fromEntries($$('.tile', tiles).map(t => [t.dataset.k, t.getBoundingClientRect()]));
    tiles.innerHTML = build().map(([k, t, tag]) => `<${k === 'who' && onWho ? 'button' : 'span'} class="tile t-${k}" data-k="${k}">${t}${tag && !first ? `<small lang="zh">${tag}</small>` : ''}</${k === 'who' && onWho ? 'button' : 'span'}>`).join('');
    const z = ZH[st.who];
    $('.zh', S.el).textContent = verb === 'can' ? (st.ask ? `${z}会游泳吗？` : st.not ? `${z}不会游泳。` : `${z}会游泳。`) : (st.ask ? `${z}得走吗？` : st.not ? `${z}不必走。` : `${z}得走了。`);
    const w = $('.t-who', tiles); if (onWho) w.onclick = onWho;
    if (!first) $$('.tile', tiles).forEach(t => { const o = old[t.dataset.k], n = t.getBoundingClientRect(); if (o) t.animate([{ transform: `translate(${o.left - n.left}px,${o.top - n.top}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' }); else t.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 340 }); });
  };
  draw(true);
  return {
    /* 点主语换人，换够 n 次 */
    tapWho: n => new Promise(res => { onWho = () => { st.who = (st.who + 1) % 3; if (verb !== 'can' && st.who === 2) st.who = 1; ding(true); if (!--n) onWho = null; draw(); if (!onWho) res(); }; draw(true); $('.t-who', tiles).classList.add('call'); }),
    /* 把一块积木拖进句子，点一下也行 */
    drop: (key, text) => new Promise(res => {
      st.not = st.ask = 0; draw(true);
      loose.innerHTML = `<div class="block call" data-touch lang="en" role="button" tabindex="0">${text}</div>`;
      const b = $('.block', loose), put = () => { loose.innerHTML = ''; st[key] = 1; ding(true); draw(); res(); };
      drag(b, { start: () => b.classList.add('held'), move: (x, y) => b.style.transform = `translate(${x}px,${y}px)`, end: (x, y) => { b.classList.remove('held'); y < -50 ? put() : b.style.transform = ''; }, tap: put });
      b.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); put(); } };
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
  for (const [n, q] of Q.entries()) { S.bar(n / 4); await fixOne(S, n ? null : 'x0', q); await S.good('改对了', q.why); }
  S.bar(.85);
  S.put(`<ul class="five full">${[['后面', '接动词原形'], ['自己', '不变形'], ['否定', '直接加 not'], ['疑问', '提到最前面']].map(k => `<li class="pop"><strong>${k[0]}</strong><small>${k[1]}</small></li>`).join('')}</ul>`);
  await S.say('x1');
  await S.next();
} };

SCENES.quiz1 = { ask: 'a1', mode: 'quizzing', play: S => quiz(S, ids('k1', 'k5')) };
SCENES.quiz2 = { ask: 'a2', mode: 'quizzing', play: S => quiz(S, ids('k2', 'k3')) };
SCENES.quiz3 = { ask: 'a3', mode: 'quizzing', play: S => quiz(S, ids('k4')) };
SCENES.quiz4 = { async play(S) {
  S.put(`<ul class="three big3">${Object.entries(ASKS).map(([k, a]) => `<li class="${k} on"><strong>${a.name}</strong><small>${a.hint}</small></li>`).join('')}</ul>`);
  await S.say('z0');
  await S.next('开始');
  document.body.classList.add('quizzing');
  await quiz(S, ids('final'));
} };
SCENES.end = { mode: 'quiet', play: S => result(S, Object.keys(POINTS)) };


COURSES.modal = { ASKS, LINES, POINTS, BANK, PARTS, VOICE, SCENES };
}
