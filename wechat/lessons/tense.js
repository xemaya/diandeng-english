/* 第 1 课：时态 */
const basicLesson = require('../lib/basic');
module.exports = basicLesson({
  /* 开头：课本上的一大片知识点，再问一句 */
  HOOK: '你还在一个时态一个时态地背公式吗？名字多，标志词也多，一做题就混。',
  OLD: ['一般现在时', '一般过去时', '一般将来时', '现在进行时', '过去进行时', '现在完成时', '过去完成时', '过去将来时', 'do / does', 'did', 'will do', 'be going to do', 'am / is / are doing', 'was / were doing', 'have / has done', 'had done', 'every day', 'yesterday', 'ago', 'since', 'for', 'so far', 'already', 'yet', 'just now'],
  ASKS: {
    a1: { name: '什么时候', hint: '平时、过去，还是以后' },
    a2: { name: '做完没有', hint: '还在做，还是做完了' },
    a3: { name: '和现在有关吗', hint: '只说过去，还是影响到现在' },
  },
  /* 新的知识地图：归哪个问题，左边、右边，对应哪几道题。小结和学习报告都照着它出 */
  MAP: [
    ['a1', '平时一直这样', 'do / does', ['k1-0']],
    ['a1', '过去', 'did', ['k1-1']],
    ['a1', '还没发生', 'will do', ['k1-2']],
    ['a1', 'if 后面说将来', 'do / does', ['k1-3']],
    ['a2', '此刻正在做', 'am / is / are doing', ['k2-0', 'k2-3']],
    ['a2', '过去某一刻正在做', 'was / were doing', ['k2-1']],
    ['a2', '已经做完', 'have / has done', ['k2-2']],
    ['a3', '写明了过去时间', 'did', ['k3-3']],
    ['a3', '从过去连到现在', 'have / has done', ['k3-0', 'k3-1']],
    ['a3', '去了没回来', 'has gone to', ['k3-2']],
  ],
  find: {
    names: ['时间不一样', '做完没做完不一样', '和现在的关系不一样'],
    rounds: [
      { s: ['I <mark>play</mark> football every day.', 'I <mark>played</mark> football yesterday.'], zh: ['我每天踢足球。', '我昨天踢了足球。'], no: ['', '看看句尾，every day 和 yesterday 说的是什么？', '看看句尾，every day 和 yesterday 说的是什么？'], r: '一个是每天，一个是昨天。' },
      { s: ['She <mark>is doing</mark> her homework.', 'She <mark>has done</mark> her homework.'], zh: ['她正在写作业。', '她作业写完了。'], no: ['两句说的都是眼下，再看看作业写完了没有。', '', '再具体一点，作业写完了没有？'], r: '一个还在写，一个已经写完。' },
      { s: ['I <mark>lost</mark> my key yesterday.', 'I <mark>have lost</mark> my key.'], zh: ['我昨天丢了钥匙。（只说昨天）', '我钥匙丢了。（现在进不了门）'], no: ['丢钥匙都是过去的事。现在有没有钥匙？', '钥匙都已经丢了。现在还受不受影响？', ''], r: '第一句只讲昨天那件事。第二句在说，我现在没有钥匙。' },
    ],
  },
  sorts: [
    { sides: [['平时', ''], ['过去', '']],
      cards: [
        ['He ___ to school by bike every day.', '他每天骑车上学。', 0, 'every day 说的是经常这样。', 'He <mark>goes</mark> to school by bike every day.', '平时的事用一般现在时，he 后面的 go 要变成 goes。'],
        ['We ___ a film last night.', '我们昨晚看了一场电影。', 1, 'last night 是昨晚，已经过去了。', 'We <mark>watched</mark> a film last night.', '过去的事用一般过去时。'],
        ['The earth ___ around the sun.', '地球绕着太阳转。', 0, '地球一直在转，不是过去的某一次。', 'The earth <mark>goes</mark> around the sun.', '一直成立的道理，也用一般现在时。'],
        ['My uncle ___ this house in 2015.', '叔叔 2015 年买了这房子。', 1, 'in 2015 是过去的某一年。', 'My uncle <mark>bought</mark> this house in 2015.', '写明了过去的时间，用一般过去时。'],
      ],
      sum: [['every day / usually', '平时：do、does'], ['yesterday / last … / … ago', '过去：did'], ['tomorrow / next …', '将来：will do']] },
    { sides: [['正在做', 'be doing'], ['做完了', 'have done']],
      cards: [
        ['Be quiet! The baby ___.', '小声点，宝宝在睡觉。', 0, '宝宝还睡着，没有醒。', 'The baby <mark>is sleeping</mark>.', '此刻正在进行，用 be doing。'],
        ['I ___ my homework. Can I go out now?', '我作业写完了，能出去吗？', 1, '写完了，才来问能不能出去。', 'I <mark>have finished</mark> my homework.', '已经做完，有了结果，用 have done。'],
        ['Look! They ___ a tree.', '看，他们在种树。', 0, 'Look! 是叫你看眼前正在发生的事。', 'Look! They <mark>are planting</mark> a tree.', '看到 Look! 和 Listen!，多半是正在做。'],
        ['We ___ five English songs so far.', '到现在我们学会了五首英文歌。', 1, 'so far 是“到目前为止”，说的是已经学会的。', 'We <mark>have learned</mark> five English songs so far.', '到现在为止的成果，用 have done。'],
      ],
      sum: [['He is reading the book.', '还在读'], ['He has read the book.', '已经读完了']] },
    { sides: [['只说过去', 'did'], ['连着现在', 'have done']],
      cards: [
        ['I ___ in Beijing in 2019.', '2019 年我住在北京。', 0, 'in 2019 早就过去了，没说现在住哪儿。', 'I <mark>lived</mark> in Beijing in 2019.', '写明过去哪一年，用一般过去时。'],
        ['I ___ here since 2019.', '2019 年起我一直住这儿。', 1, 'since 2019 是从那年一直到现在。', 'I <mark>have lived</mark> here since 2019.', 'since 把过去和现在连了起来。'],
        ['I ___ my key. I can’t get in.', '我钥匙丢了，进不了门。', 1, '后半句说现在进不了门，影响还在。', 'I <mark>have lost</mark> my key. I can’t get in.', '过去丢的，影响到现在，用现在完成时。'],
        ['She ___ him two days ago.', '她两天前见过他。', 0, 'ago 说的是多久以前，时间停在过去。', 'She <mark>met</mark> him two days ago.', '看到 ago，用一般过去时。'],
      ],
      sum: [['ago / last … / in 2019', '只说过去：did'], ['since / for / so far', '连着现在：have done']] },
  ],
  fix: [
    { w: ['I', 'have', 'seen', 'him', 'yesterday.'], bad: 1, good: { 1: '', 2: 'saw' }, why: 'yesterday 是过去的时间，只说过去，用 saw。', no: '句尾有 yesterday，前面哪个词不该出现？' },
    { w: ['She', 'is', 'sleep', 'now.'], bad: 2, good: { 2: 'sleeping' }, why: '正在做，be 后面用 doing。' },
    { w: ['He', 'go', 'to', 'school', 'by', 'bike.'], bad: 1, good: { 1: 'goes' }, why: '说平时的事，he 后面的 go 要变成 goes。' },
  ],
  POINTS: {
    k1: { ask: 'a1', name: '什么时候', core: ['平时、一直这样：do / does', '过去：did', '还没发生：will do'], easy: ['he、she、it 后面，动词要加 s 或 es', 'if 引导的条件句说将来，用一般现在时：If it rains tomorrow…', '临时决定要做的事用 will'] },
    k2: { ask: 'a2', name: '做完没有', core: ['此刻正在做：am / is / are doing', '过去某一刻正在做：was / were doing', '已经做完，有结果：have / has done'], easy: ['Look! Listen! 后面多半是正在做', 'when 从句说的那一刻还没做完，用 was doing', 'be 和 doing 要一起出现，缺一个都不行'] },
    k3: { ask: 'a3', name: '和现在有关吗', core: ['写明过去时间：did', '从过去连到现在，或影响到现在：have done', 'since 加起点，for 加一段时间'], easy: ['有 yesterday、ago、last week，不用 have done', 'has gone to 是去了没回来，has been to 是去过', 'buy 是一下子的动作，说“买了多久”要换成 have had'] },
  },
  BANK: {
    k1: [
      { q: '— What do you usually do on Sundays?\n— I ___ my grandparents.', o: ['visit', 'visited', 'will visit', 'was visiting'], why: 'usually 说的是平时，用一般现在时。', bad: { visited: 'visited 说的是过去的某一次。', 'will visit': 'will 说的是还没发生的事。' } },
      { q: 'Lucy ___ off her bike and hurt her leg last week.', o: ['fell', 'falls', 'has fallen', 'will fall'], why: 'last week 是过去的时间，用一般过去时 fell。', bad: { 'has fallen': '写明了 last week，就不用现在完成时。' } },
      { q: '— Oh, the phone is ringing.\n— Don’t get up. I ___ it.', o: ['will answer', 'answered', 'answer', 'have answered'], why: '听到铃声才决定去接，还没接，用 will。', bad: { answer: '一般现在时说的是平时，这里是马上要去做。' } },
      { q: 'If it ___ tomorrow, we will stay at home.', o: ['rains', 'will rain', 'rained', 'has rained'], why: 'if 引导的条件句说将来，用一般现在时。', bad: { 'will rain': '后半句已经有 will 了，if 后面不再用。' } },
    ],
    k2: [
      { q: '— Where is Dad?\n— He ___ in the kitchen. Can’t you smell the fish?', o: ['is cooking', 'cooked', 'has cooked', 'cooks'], why: '鱼香正飘过来，爸爸此刻还在做饭。', bad: { 'has cooked': '问的是爸爸现在在哪儿，他还在厨房里忙。' } },
      { q: 'I ___ a shower when the doorbell rang last night.', o: ['was taking', 'am taking', 'have taken', 'take'], why: '门铃响的那一刻，澡还没洗完，用 was doing。', bad: { 'am taking': '说的是昨晚，be 要用 was。' } },
      { q: '— Would you like to see the film with us?\n— No, thanks. I ___ it twice.', o: ['have seen', 'am seeing', 'was seeing', 'will see'], why: '已经看过两遍，有了结果，用 have seen。' },
      { q: 'Listen! Someone ___ the piano next door.', o: ['is playing', 'plays', 'played', 'has played'], why: 'Listen! 叫你听现在的声音，琴声还没停。' },
    ],
    k3: [
      { q: '— How long ___ you ___ this bike?\n— For two years.', o: ['have; had', 'did; buy', 'have; bought', 'do; have'], why: 'for two years 一直到现在，用现在完成时。能持续的是“拥有”，所以用 had。', bad: { 'have; bought': 'buy 是一下子的动作，没法“买两年”。' } },
      { q: 'My grandfather ___ in this village since he was born.', o: ['has lived', 'lived', 'lives', 'will live'], why: 'since 从出生一直连到现在，用 has lived。', bad: { lived: 'lived 只说过去，可 since 一直连到现在。' } },
      { q: '— Where is Mr. Li?\n— He ___ to the library. He will be back in an hour.', o: ['has gone', 'has been', 'was going', 'goes'], why: '人去了还没回来，用 has gone。', bad: { 'has been': 'has been to 是去过、已经回来了。' } },
      { q: '— When ___ you ___ the book?\n— Last Friday.', o: ['did; borrow', 'have; borrowed', 'do; borrow', 'will; borrow'], why: '问的是过去哪一天，用一般过去时。', bad: { 'have; borrowed': 'when 问具体哪一天，不用现在完成时。' } },
    ],
  },
});
