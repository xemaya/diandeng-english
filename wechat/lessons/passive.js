/* 第 2 课：被动语态 */
const basicLesson = require('../lib/basic');
module.exports = basicLesson({
  /* 开头：课本上的一大片知识点，再问一句 */
  HOOK: '你还在一张一张地背被动语态的公式表吗？时态一换公式就换，背完也不知道什么时候用。',
  OLD: ['am / is / are done', 'was / were done', 'will be done', 'can be done', 'must be done', 'have been done', 'is being done', 'had been done', 'by', 'with', 'made of', 'made from', 'made in', 'used for', 'known as', 'take place', 'happen', 'sell well', '不规则动词表', '主动变被动', '双宾语变被动'],
  ASKS: {
    a1: { name: '做还是被做', hint: '主语自己动手，还是被人做' },
    a2: { name: 'be 怎么变', hint: '时间变了，只变 be' },
    a3: { name: '要不要说谁', hint: '谁做的要紧，才加 by' },
  },
  /* 新的知识地图：归哪个问题，左边、右边，对应哪几道题。小结和学习报告都照着它出 */
  MAP: [
    ['a1', '主语被做', 'be done', ['k1-0']],
    ['a1', '主语自己动手', '用主动', ['k1-1']],
    ['a1', 'happen、take place', '没有被动', ['k1-2']],
    ['a1', '东西好卖', 'sell well', ['k1-3']],
    ['a2', '平时、过去', 'is / was done', ['k2-0', 'k2-3']],
    ['a2', '将来', 'will be done', ['k2-1']],
    ['a2', 'must 后面', 'be done', ['k2-2']],
    ['a3', '说出谁做的', 'by', ['k3-0']],
    ['a3', '看得出原料', 'made of', ['k3-1']],
    ['a3', '不知道是谁做的', '不加 by', ['k3-2']],
    ['a3', 'be 后面', 'done，不用 did', ['k3-3']],
  ],
  find: {
    names: ['动手的和挨着的换了位置', '时间不一样', '一句说了是谁做的'],
    rounds: [
      { s: ['The cat <mark>ate</mark> the fish.', 'The fish <mark>was eaten</mark> by the cat.'], zh: ['猫吃了鱼。', '鱼被猫吃了。'], no: ['', '吃鱼都是过去的事，再看看谁站在最前面。', '两句都说了是猫吃的，再看看谁站在最前面。'], r: '第一句，猫自己动手。第二句，鱼站到前面，它是被吃的。' },
      { s: ['The room <mark>is</mark> cleaned every day.', 'The room <mark>was</mark> cleaned yesterday.'], zh: ['房间每天有人打扫。', '房间昨天打扫过了。'], no: ['两句的房间都是被打扫的，再看看句尾。', '', '两句都没说是谁打扫的，再看看句尾。'], r: '每天用 is，昨天用 was。时间一换，变的只有 be。' },
      { s: ['The cake was made <mark>by Mum</mark>.', 'The cake was made <mark>this morning</mark>.'], zh: ['蛋糕是妈妈做的。', '蛋糕是今天早上做的。'], no: ['两句的蛋糕都是被做出来的，再看看句尾。', '两句都用了 was，再看看句尾说了什么。', ''], r: 'by Mum 说出了是谁做的，另一句没说。' },
    ],
  },
  sorts: [
    { sides: [['自己做', ''], ['被人做', '']],
      cards: [
        ['Trees ___ here every spring.', '这里每年春天都种树。', 1, '树不会自己种自己。', 'Trees <mark>are planted</mark> here every spring.', '树是被种的，用 be done。'],
        ['Students ___ trees every spring.', '学生们每年春天种树。', 0, '学生自己动手种。', 'Students <mark>plant</mark> trees every spring.', '主语自己动手，用平常的动词就行。'],
        ['English ___ in many countries.', '许多国家都说英语。', 1, '英语不会自己开口，是人在说它。', 'English <mark>is spoken</mark> in many countries.', '英语是被人说的，用 is spoken。'],
        ['The accident ___ last night.', '事故是昨晚发生的。', 0, '事情是自己发生的，没有谁“发生”它。', 'The accident <mark>happened</mark> last night.', 'happen 和 take place 没有被动。'],
      ],
      sum: [['We clean the room.', '我们动手：做'], ['The room is cleaned.', '房间不动手：被做']] },
    { sides: [['平时', 'is / are'], ['过去', 'was / were']],
      cards: [
        ['The classroom ___ cleaned every day.', '教室每天都打扫。', 0, 'every day 说的是平时。', 'The classroom <mark>is</mark> cleaned every day.', '一间教室，平时的事，用 is。'],
        ['The bridge ___ built in 1998.', '这座桥是 1998 年建的。', 1, '1998 年早就过去了。', 'The bridge <mark>was</mark> built in 1998.', '一座桥，过去的事，用 was。'],
        ['Paper ___ made from wood.', '纸是用木头做的。', 0, '这是一直成立的事，不是过去某一次。', 'Paper <mark>is</mark> made from wood.', 'paper 不可数，用 is。'],
        ['The letters ___ sent yesterday.', '信是昨天寄出去的。', 1, 'yesterday 是昨天。', 'The letters <mark>were</mark> sent yesterday.', '好几封信，过去的事，用 were。'],
      ],
      sum: [['is / are done', '平时'], ['was / were done', '过去'], ['will be done', '将来'], ['can / must be done', '跟着情态动词']] },
    { sides: [['要说', '加 by'], ['不用说', '']],
      cards: [
        ['The poem was written ___.', '老师问：这首诗是谁写的？', 0, '问的就是谁写的，不说就没回答。', 'The poem was written <mark>by Li Bai</mark>.', '是谁做的很要紧，用 by 说出来。'],
        ['My bike was stolen.', '自行车丢了，不知道是谁偷的。', 1, '连自己都不知道是谁，怎么说？', 'My bike <mark>was stolen</mark>.', '不知道是谁做的，正好用被动。'],
        ['The shop is closed at ten.', '商店十点关门。', 1, '谁来关门都一样，没人关心。', 'The shop <mark>is closed</mark> at ten.', '是谁做的不重要，就不用说。'],
        ['I was woken up ___ .', '你怎么醒的？被雷声吵醒的。', 0, '问的就是被什么吵醒，要说出来。', 'I was woken up <mark>by the thunder</mark>.', 'by 后面可以是人，也可以是东西。'],
      ],
      sum: [['by Li Bai', '谁做的，用 by'], ['made of wood', '看得出原料，用 of'], ['made from wood', '看不出原料，用 from']] },
  ],
  fix: [
    { w: ['The', 'window', 'was', 'broke', 'by', 'Tom.'], bad: 3, good: { 3: 'broken' }, why: 'be 后面要用 done 这一形：break、broke、broken。' },
    { w: ['The', 'story', 'was', 'happened', 'in', '2010.'], bad: 2, good: { 2: '' }, why: 'happen 没有被动，去掉 was。', no: '故事是自己发生的，哪个词是多出来的？' },
    { w: ['The', 'flowers', 'are', 'water', 'every', 'day.'], bad: 3, good: { 3: 'watered' }, why: '花是被浇的，用 are watered。' },
  ],
  POINTS: {
    k1: { ask: 'a1', name: '做还是被做', core: ['主语自己动手：平常的动词', '主语不动手：be done', 'happen、take place 只有主动'], easy: ['先找主语，再问它自己会不会做这件事', '衣服好卖说 sell well，不用被动', '看到 by 也别急，by bike 是“骑车”'] },
    k2: { ask: 'a2', name: 'be 怎么变', core: ['平时 is / are，过去 was / were', '将来 will be done', '情态动词后面 can / must be done'], easy: ['时间变，只变 be，done 不变', '一个用 is / was，几个用 are / were', 'must 后面是 be 原形，不是 is'] },
    k3: { ask: 'a3', name: '要不要说谁', core: ['by 加谁做的', '不知道、不重要，就不说', 'made of 看得出原料，made from 看不出'], easy: ['不知道是谁，正好用被动', 'by 后面用 him、her，不用 he、she', 'be 后面的动词要用 done 形，不是 did 形'] },
  },
  BANK: {
    k1: [
      { q: 'The Great Wall ___ by many people every year.', o: ['is visited', 'visits', 'visited', 'is visiting'], why: '长城是被参观的，every year 说的是平时，用 is visited。', bad: { visits: '长城自己不会去参观。' } },
      { q: '— Who ___ the window?\n— Sorry, I did.', o: ['broke', 'was broken', 'is broken', 'breaks'], why: '问的是谁动的手，用主动。回答里有 did，说的是过去。', bad: { 'was broken': '窗户才是被打破的，这里问的是动手的人。' } },
      { q: 'Great changes ___ in my hometown in the last ten years.', o: ['have taken place', 'have been taken place', 'are taken place', 'were taken place'], why: 'take place 是“发生”，没有被动。', bad: { 'have been taken place': '变化是自己发生的，不用 been。' } },
      { q: 'This kind of shirt is cheap and it ___ well.', o: ['sells', 'is sold', 'is selling by', 'are sold'], why: '说东西好卖，用 sell well，不用被动。', bad: { 'is sold': '“好卖”说的是衣服自己的特点，习惯说 sell well。' } },
    ],
    k2: [
      { q: 'These letters ___ to the wrong address last week.', o: ['were sent', 'was sent', 'are sent', 'sent'], why: '上周的事，好几封信，用 were sent。', bad: { 'was sent': 'letters 不止一封。', 'are sent': 'last week 是过去的时间。' } },
      { q: 'A new library ___ in our school next year.', o: ['will be built', 'is built', 'was built', 'will build'], why: 'next year 是将来，图书馆是被建的，用 will be built。', bad: { 'will build': '图书馆不会自己盖房子。' } },
      { q: 'Your homework must ___ on time.', o: ['be handed in', 'hand in', 'is handed in', 'be handing in'], why: '作业是被交的。must 后面用 be 原形。', bad: { 'is handed in': 'must 后面用原形，is 要变成 be。', 'hand in': '作业不会自己交上去。' } },
      { q: 'Many old houses ___ down two years ago.', o: ['were pulled', 'pulled', 'are pulled', 'was pulled'], why: 'two years ago 是过去，房子不止一座，是被拆的，用 were pulled。' },
    ],
    k3: [
      { q: 'The telephone was invented ___ Bell.', o: ['by', 'with', 'from', 'of'], why: '说出是谁发明的，用 by。' },
      { q: 'The desk is made ___ wood. You can still see the wood.', o: ['of', 'from', 'by', 'with'], why: '还看得出是木头，用 made of。', bad: { from: '看不出原料，才用 made from。' } },
      { q: '— Why are you walking today?\n— My bike ___ yesterday.', o: ['was stolen', 'stole', 'is stolen', 'was stealing'], why: '车是被偷的，不知道是谁，昨天的事，用 was stolen。', bad: { stole: '自行车不会自己去偷东西。' } },
      { q: 'The picture ___ by my sister when she was six.', o: ['was drawn', 'drew', 'is drawn', 'was drew'], why: '画是被画的，她六岁时是过去，用 was drawn。', bad: { 'was drew': 'be 后面用 drawn，不用 drew。' } },
    ],
  },
});
