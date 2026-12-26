/* 第 4 课：非谓语动词（to do 和 doing） */
const basicLesson = require('../lib/basic');
module.exports = basicLesson({
  /* 开头：课本上的一大片知识点，再问一句 */
  HOOK: '你还在死背哪个词跟 to do、哪个词跟 doing 吗？长长一张表，考试时还是拿不准。',
  OLD: ['want to do', 'hope to do', 'decide to do', 'agree to do', 'would like to do', 'enjoy doing', 'finish doing', 'mind doing', 'practise doing', 'keep doing', 'let sb do', 'make sb do', 'have sb do', 'remember to do', 'remember doing', 'forget to do', 'forget doing', 'stop to do', 'stop doing', 'be good at doing', 'look forward to doing', 'It is … to do'],
  ASKS: {
    a1: { name: '前面是谁', hint: '前面的词，决定后面用什么' },
    a2: { name: '做没做过', hint: '还没做 to do，做过了 doing' },
    a3: { name: '管什么用', hint: '说目的，还是当一件事来说' },
  },
  /* 新的知识地图：归哪个问题，左边、右边，对应哪几道题。小结和学习报告都照着它出 */
  MAP: [
    ['a1', 'want、decide、agree', 'to do', ['k1-0']],
    ['a1', 'enjoy、keep、practise', 'doing', ['k1-1', 'k1-3']],
    ['a1', 'let、make 加人', 'do', ['k1-2']],
    ['a2', 'remember / forget to do', '还没做', ['k2-0']],
    ['a2', 'remember / forget doing', '做过了', ['k2-1']],
    ['a2', 'stop to do', '停下来去做', ['k2-2']],
    ['a2', 'stop doing', '停下不做', ['k2-3']],
    ['a3', '说目的', 'to do', ['k3-1']],
    ['a3', '介词后面', 'doing', ['k3-0']],
    ['a3', '当主语', 'doing', ['k3-2']],
    ['a3', 'It is … for sb', 'to do', ['k3-3']],
  ],
  find: {
    names: ['前面的词不一样', '一个还没做，一个做过了', '在句子里管的用处不一样'],
    rounds: [
      { s: ['I <mark>want</mark> to swim.', 'I <mark>enjoy</mark> swimming.'], zh: ['我想去游泳。', '我喜欢游泳。'], no: ['', '先看看 swim 前面站着哪个词。', '先看看 swim 前面站着哪个词。'], r: 'want 后面跟 to do，enjoy 后面跟 doing。' },
      { s: ['Remember <mark>to lock</mark> the door.', 'I remember <mark>locking</mark> the door.'], zh: ['记得去锁门。（还没锁）', '我记得锁过门了。（锁过了）'], no: ['前面都是 remember，再想想门锁了没有。', '', '都跟在 remember 后面，再想想门锁了没有。'], r: '同一个 remember，to lock 是还没锁，locking 是锁过了。' },
      { s: ['He got up early <mark>to catch</mark> the bus.', '<mark>Getting</mark> up early is good for you.'], zh: ['他早起，是为了赶车。', '早起对你有好处。'], no: ['第二句前面根本没有词，再看看它在句子里干什么。', '不是做没做过的事，再看看它在句子里干什么。', ''], r: 'to catch 说的是目的，getting up 站在开头当主语。' },
    ],
  },
  sorts: [
    { sides: [['to do', ''], ['doing', '']],
      cards: [
        ['I hope ___ you soon.', '希望很快见到你。', 0, 'hope 说的是心里的愿望，还没见到。', 'I hope <mark>to see</mark> you soon.', 'want、hope、decide、agree 后面用 to do。'],
        ['He finished ___ the book.', '他读完了那本书。', 1, '能说读完，书已经读过了。', 'He finished <mark>reading</mark> the book.', 'finish 后面用 doing。'],
        ['She decided ___ a doctor.', '她决定当医生。', 0, '刚做了决定，还没当上。', 'She decided <mark>to be</mark> a doctor.', 'decide 后面用 to do。'],
        ['Would you mind ___ the window?', '你介意打开窗户吗？', 1, 'mind 是 enjoy 这一边的，要单独记。', 'Would you mind <mark>opening</mark> the window?', 'enjoy、finish、mind、practise、keep 后面用 doing。'],
      ],
      sum: [['want / hope / decide', '后面 to do'], ['enjoy / finish / mind', '后面 doing'], ['let / make / have', '后面 do，不要 to']] },
    { sides: [['还没做', 'to do'], ['做了', 'doing']],
      cards: [
        ['Don’t forget ___ your umbrella.', '出门别忘了带伞。', 0, '还没出门，伞也还没带。', 'Don’t forget <mark>to take</mark> your umbrella.', 'forget to do：忘了要去做。'],
        ['I’ll never forget ___ the sea for the first time.', '我忘不了第一次看见大海。', 1, '海已经看过了，才会忘不了。', 'I’ll never forget <mark>seeing</mark> the sea.', 'forget doing：忘了做过的事。'],
        ['Stop ___! Class has begun.', '别说话了，上课了。', 1, '他们正在说，叫他们停下来。', 'Stop <mark>talking</mark>! Class has begun.', 'stop doing：停下正在做的事。'],
        ['I’m tired. Let’s stop ___ a rest.', '累了，停下来歇会儿吧。', 0, '还没歇，停下来是为了去歇。', 'Let’s stop <mark>to have</mark> a rest.', 'stop to do：停下来，去做另一件事。'],
      ],
      sum: [['remember / forget to do', '还没做'], ['remember / forget doing', '做过了']] },
    { sides: [['说目的', 'to do'], ['当名词', 'doing']],
      cards: [
        ['He went out ___ some milk.', '他出门去买牛奶。', 0, '问问自己，他出门是为了什么？', 'He went out <mark>to buy</mark> some milk.', '说目的，用 to do。'],
        ['___ too much TV is bad for your eyes.', '看太多电视对眼睛不好。', 1, '开头要一件事来当主语。', '<mark>Watching</mark> too much TV is bad for your eyes.', 'doing 可以当主语，后面用 is。'],
        ['She is good at ___ .', '她很会画画。', 1, 'at 是介词，后面要一个名词。', 'She is good at <mark>drawing</mark>.', '介词后面用 doing。'],
        ['I study hard ___ my dream come true.', '我努力学习，为了实现梦想。', 0, '问问自己，努力是为了什么？', 'I study hard <mark>to make</mark> my dream come true.', '说目的，用 to do。'],
      ],
      sum: [['to catch the bus', '说目的'], ['good at drawing', '介词后面'], ['It is good to read.', 'It 占位，真主语 to do 放后面']] },
  ],
  fix: [
    { w: ['She', 'enjoys', 'to', 'read.'], bad: 2, good: { 2: '', 3: 'reading.' }, why: 'enjoy 后面用 doing，不要 to。' },
    { w: ['Let', 'him', 'to', 'go.'], bad: 2, good: { 2: '' }, why: 'let 后面直接用 do，不要 to。' },
    { w: ['Thank', 'you', 'for', 'help', 'me.'], bad: 3, good: { 3: 'helping' }, why: 'for 是介词，后面用 doing。' },
  ],
  POINTS: {
    k1: { ask: 'a1', name: '前面是谁', core: ['want、hope、decide、agree：to do', 'enjoy、finish、mind、practise、keep：doing', 'let、make、have 加人：do'], easy: ['make somebody do 不要 to，变成被动时 to 要加回来', 'would like 后面用 to do', 'mind 后面是 doing，不是 to do'] },
    k2: { ask: 'a2', name: '做没做过', core: ['remember / forget to do：还没做', 'remember / forget doing：做过了', 'stop to do 去做另一件，stop doing 停下这一件'], easy: ['灯还亮着，说“忘了关”，用 forget to turn off', '休息还没开始，用 stop to have a rest', 'try one’s best 后面用 to do'] },
    k3: { ask: 'a3', name: '管什么用', core: ['说目的：to do', '当主语、跟在介词后面：doing', 'It is … for somebody to do'], easy: ['look forward to 的 to 是介词，后面用 doing', 'doing 当主语，算一件事，动词用 is', 'for、at、about、without 后面都用 doing'] },
  },
  BANK: {
    k1: [
      { q: 'My parents agreed ___ me a new bike.', o: ['to buy', 'buying', 'buy', 'bought'], why: 'agree 后面用 to do，车还没买。' },
      { q: 'Keep ___ and you will get better and better.', o: ['practising', 'to practise', 'practise', 'practised'], why: 'keep 后面用 doing，一直做下去。' },
      { q: 'Our teacher made us ___ the text again.', o: ['read', 'to read', 'reading', 'reads'], why: 'make 加人，后面直接用 do。', bad: { 'to read': 'make 后面的 to 要省掉。' } },
      { q: 'I have practised ___ the piano for five years.', o: ['playing', 'to play', 'play', 'played'], why: 'practise 后面用 doing。' },
    ],
    k2: [
      { q: '— The light is still on.\n— Sorry, I forgot ___ it off.', o: ['to turn', 'turning', 'turn', 'turned'], why: '灯还亮着，关灯这件事没做，用 to do。', bad: { turning: 'forgot turning 是关过了却不记得，可灯还亮着。' } },
      { q: '— Did you give him the key?\n— Yes. I remember ___ it to him yesterday.', o: ['giving', 'to give', 'give', 'gave'], why: '昨天已经给过了，用 doing。', bad: { 'to give': 'remember to give 是记得要去给，还没给。' } },
      { q: 'They were so tired that they stopped ___ a rest under a tree.', o: ['to have', 'having', 'have', 'had'], why: '停下来，是为了去休息，用 to do。', bad: { having: 'stopped having a rest 是不休息了，和“太累”对不上。' } },
      { q: 'It’s too noisy. Please stop ___ and listen to me.', o: ['talking', 'to talk', 'talk', 'talked'], why: '正在说话，叫大家停下，用 stop doing。', bad: { 'to talk': 'stop to talk 是停下来去说话，那就更吵了。' } },
    ],
    k3: [
      { q: 'Thank you for ___ me with my English.', o: ['helping', 'to help', 'help', 'helped'], why: 'for 是介词，后面用 doing。' },
      { q: 'Tom got up early ___ the first bus.', o: ['to catch', 'catch', 'caught', 'catches'], why: '早起的目的是赶车，用 to do。' },
      { q: '___ a foreign language takes a lot of time.', o: ['Learning', 'Learn', 'Learned', 'Learns'], why: '开头要一件事当主语，用 doing。', bad: { Learn: 'Learn 开头是在下命令，后面就不能再接 takes。' } },
      { q: 'It is important for us ___ enough sleep.', o: ['to get', 'getting', 'get', 'got'], why: 'It 先占住开头，真正的主语 to do 放在后面。' },
    ],
  },
});
