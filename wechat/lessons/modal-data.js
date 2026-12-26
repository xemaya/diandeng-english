/* 第 3 课：情态动词的内容。改文案、改题目只动这个文件；每一屏怎么演在 modal.js */
/* 三条主线 */
const ASKS = {
  a1: { name: '它想说啥', full: '主线一：它想说啥？', hint: '先听懂这句话想干什么' },
  a2: { name: '话说几分满', full: '主线二：话说几分满？', hint: '把握多大，谁在要求' },
  a3: { name: '形式怎么用', full: '主线三：形式怎么用？', hint: '后面接什么，怎么否定和提问' },
};

/* 讲解稿。v: t 老师（灵心） / s 同学（鲁风）。scene 相同、声音相同的几句一次合成，再按句切开。 */
const LINES = {
  o0: { scene: 'intro', v: 't', text: '你还在一个词一个词地背情态动词吗？词多，意思又杂，背了这个，忘了那个。' },
  o1: { scene: 'intro', v: 't', text: '换个学法。碰到一句话，只问三个问题：它想说啥？话说几分满？形式怎么用？' },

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

/* 开头铺满一屏的，课本上的知识点 */
const OLD = ['can 能、会', 'can 可以', 'can 可能', 'could 过去会', 'could 可以吗', 'may 可以', 'may 也许', 'might 或许', 'must 必须', 'must 一定', 'have to 不得不', 'need 需要', 'needn\'t 不必', 'mustn\'t 不许', 'should 应该', 'ought to 应该', 'would 愿意', 'shall 要不要', 'used to 过去常常', 'had better 最好', 'dare 敢'];

/* 新的知识地图：归哪个问题，左边、右边，对应哪几道题。小结和学习报告都照着它出 */
const MAP = [
    ['a1', '答应 Could you…?', '用 can', ['k1-0']],
    ['a1', '过去会', 'could', ['k1-1']],
    ['a1', '请求许可', 'May I…?', ['k2-0', 'final-3']],
    ['a1', '客气地邀请', 'Would you like…?', ['k5-0']],
    ['a1', '过去常常', 'used to', ['k5-1']],
    ['a1', '最好', 'had better', ['k5-2']],
    ['a2', '一定', 'must', ['k3-3', 'k1-2', 'final-0']],
    ['a2', '也许、或许', 'may、might', ['k2-2', 'k2-3']],
    ['a2', '不可能', 'can\'t', ['k1-3', 'final-2']],
    ['a2', '不许', 'mustn\'t', ['k3-2', 'k2-1']],
    ['a2', '不必', 'needn\'t', ['k3-0', 'k4-1', 'final-1']],
    ['a2', '情况逼着', 'have to', ['k3-1']],
    ['a2', '答 Need I…?', '用 must', ['k4-0']],
    ['a3', 'should 后面', '动词原形', ['k4-2']],
    ['a3', 'ought to', 'to 不能丢', ['k4-3']],
    ['a3', 'dare 的否定', 'dare not', ['k5-3']],
  ];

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
  { name: '开场', ids: ['intro', 'find'] },
  { name: ASKS.a1.name, ask: 'a1', ids: ['intent', 'reply', 'could', 'four', 'quiz1', 'sum1'] },
  { name: ASKS.a2.name, ask: 'a2', ids: ['window', 'push', 'not', 'answer', 'quiz2', 'sum2'] },
  { name: ASKS.a3.name, ask: 'a3', ids: ['blocks', 'semi', 'fix', 'quiz3', 'sum3'] },
  { name: '合起来练', ids: ['quiz4', 'redo', 'end'] },
];
const VOICE = {"o0": 6.66, "o1": 6.57, "d1": 4.07, "d1r": 11.35, "d2": 2.52, "d2r": 8.18, "d3": 2.46, "d3r": 6.88, "i0": 13.36, "i1": 1.19, "i2": 1.52, "i3": 1.52, "i4": 1.38, "i5": 1.38, "i9": 8.31, "c0": 4.36, "c1": 2.16, "c1r": 10.49, "c2": 3.09, "c2r": 7.7, "f0": 9.43, "f1": 9.26, "f2": 4.98, "f3": 2.6, "g0": 2.28, "g1": 1.96, "g2": 2.12, "g3": 1.8, "g4": 2.2, "g9": 5.44, "p0": 9.64, "p1": 2.16, "p1r": 5.44, "p2": 3.4, "p2r": 4.86, "p3": 3.38, "p3r": 5.44, "p4": 3.74, "p4r": 8.19, "p5": 7.73, "h0": 11.69, "h1": 3.63, "n0": 10.52, "n1": 4.45, "q0": 6.91, "q1": 1.95, "q1r": 8.52, "q2": 1.29, "q2r": 5.27, "q3": 2.01, "q3r": 4.42, "b0": 8.48, "b1": 5.1, "b1n": 2.27, "b2": 2.15, "b2q": 2.67, "b3": 5.14, "e0": 6.84, "e1": 2.57, "e1n": 1.42, "e2": 2.28, "e2q": 1.17, "e3": 6.12, "x0": 5.01, "x1": 7.45, "z0": 9.54};
/* 念 o1 时画面跟着走，毫秒：收走旧知识点，三个问题一个个出来。重配 o1 要跟着改 */
const BEAT = [1700, 3250, 4300, 5600];
module.exports = { ASKS, OLD, BEAT, MAP, LINES, POINTS, BANK, PARTS, VOICE };
