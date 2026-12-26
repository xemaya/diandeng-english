/* 第 5 课：主谓一致 */
const basicLesson = require('../lib/basic');
module.exports = basicLesson({
  /* 开头：课本上的一大片知识点，再问一句 */
  HOOK: '你还在一条一条地背主谓一致的规则吗？一个词一条，一条一个说法，越背越乱。',
  OLD: ['with', 'together with', 'as well as', 'except', 'and', 'both … and …', 'either … or …', 'neither … nor …', 'not only … but also …', 'there be', 'each', 'every', 'everyone', 'nobody', 'the number of', 'a number of', 'police', 'people', 'maths', 'news', 'family', 'class', 'two hundred yuan', 'ten minutes'],
  ASKS: {
    a1: { name: '主语是谁', hint: '先把附带的话拿掉' },
    a2: { name: '算几个', hint: '算一个，还是算几个' },
    a3: { name: '谁离得近', hint: '看挨着动词的那个' },
  },
  /* 新的知识地图：归哪个问题，左边、右边，对应哪几道题。小结和学习报告都照着它出 */
  MAP: [
    ['a1', 'A with B', '跟 A 走', ['k1-0']],
    ['a1', 'A of B、A on B', '跟 A 走', ['k1-1', 'k1-3']],
    ['a1', 'nobody except …', '算一个', ['k1-2']],
    ['a2', 'each、every', '算一个', ['k2-0']],
    ['a2', 'maths、news', '算一个', ['k2-1']],
    ['a2', 'the number of', '算一个', ['k2-2']],
    ['a2', '一笔钱、一段时间', '算一个', ['k2-3']],
    ['a3', 'neither … nor …', '看近的', ['k3-0']],
    ['a3', 'either … or …', '看近的', ['k3-3']],
    ['a3', 'there be', '看近的', ['k3-1']],
    ['a3', 'both … and …', '算几个', ['k3-2']],
  ],
  find: {
    names: ['真正的主语不一样', '一句算一个，一句算几个', '挨着动词的词不一样'],
    rounds: [
      { s: ['Tom <mark>with</mark> his friends <mark>is</mark> here.', 'Tom <mark>and</mark> his friends <mark>are</mark> here.'], zh: ['汤姆带着朋友在这儿。（主语是汤姆）', '汤姆和朋友们在这儿。（主语是他们）'], no: ['', '为什么会算成一个和几个？看看 with 和 and。', '挨着动词的都是 friends，再看看 with 和 and。'], r: 'with 后面是附带的，拿掉它，主语只有汤姆。and 才把两边都算进来。' },
      { s: ['My family <mark>is</mark> big.', 'My family <mark>are</mark> all tall.'], zh: ['我家是个大家庭。', '我家的人个子都高。'], no: ['主语都是 my family，再想想说的是一个家还是几个人。', '', '挨着动词的都是 family，再想想说的是一个家还是几个人。'], r: '说的是一个家，用 is。说的是家里的每个人，用 are。' },
      { s: ['There <mark>is</mark> <mark>a pen</mark> and two books.', 'There <mark>are</mark> <mark>two books</mark> and a pen.'], zh: ['有一支笔和两本书。', '有两本书和一支笔。'], no: ['东西是一样的，只是换了先后。', '东西一共都是三样，只是换了先后。', ''], r: '东西一样，换了先后，is 就变成了 are。' },
    ],
  },
  sorts: [
    { sides: [['跟着一个', 'is'], ['跟着几个', 'are']],
      cards: [
        ['The teacher with two students ___ here.', '老师带着两个学生在这儿。', 0, '把 with two students 拿掉，还剩谁？', 'The teacher with two students <mark>is</mark> here.', 'with 后面是附带的，主语是 the teacher。'],
        ['The teacher and two students ___ here.', '老师和两个学生在这儿。', 1, 'and 把两边都算进来了。', 'The teacher and two students <mark>are</mark> here.', 'and 连起来，就是几个人。'],
        ['The price of these shoes ___ high.', '这双鞋的价格很高。', 0, '高的是价格，还是鞋？', 'The price of these shoes <mark>is</mark> high.', 'of 后面是说明，主语是 the price。'],
        ['The boys in the classroom ___ singing.', '教室里的男孩们在唱歌。', 1, '唱歌的是男孩们，还是教室？', 'The boys in the classroom <mark>are</mark> singing.', 'in the classroom 是说明，主语是 the boys。'],
      ],
      sum: [['A with B', '跟 A 走'], ['A of B', '跟 A 走'], ['A and B', '两个都算']] },
    { sides: [['算一个', 'is / likes'], ['算几个', 'are / like']],
      cards: [
        ['Everyone ___ music.', '人人都喜欢音乐。', 0, 'everyone 是一个一个地数。', 'Everyone <mark>likes</mark> music.', '带 every、each 的，都算一个。'],
        ['The police ___ looking for the thief.', '警察正在找小偷。', 1, '找小偷的不止一个警察。', 'The police <mark>are</mark> looking for the thief.', 'police 和 people 总是算几个。'],
        ['Ten minutes ___ enough.', '十分钟就够了。', 0, '十分钟是合起来的一段时间。', 'Ten minutes <mark>is</mark> enough.', '一段时间、一笔钱、一段路，都算一个。'],
        ['A number of students ___ late.', '有不少学生迟到了。', 1, 'a number of 是“不少”，迟到的是好些学生。', 'A number of students <mark>are</mark> late.', 'a number of 是“许多”，算几个。'],
      ],
      sum: [['everyone / each / news', '算一个'], ['police / people', '算几个'], ['the number of', '……的数量，算一个'], ['a number of', '许多，算几个']] },
    { sides: [['近的是一个', 'is'], ['近的是几个', 'are']],
      cards: [
        ['There ___ a pen and two books on the desk.', '桌上有一支笔和两本书。', 0, '挨着动词的是 a pen。', 'There <mark>is</mark> a pen and two books on the desk.', 'there be 跟着最近的走。'],
        ['Either he or his sisters ___ right.', '要么他对，要么他的姐姐们对。', 1, '挨着动词的是 his sisters。', 'Either he or his sisters <mark>are</mark> right.', 'either … or … 跟着最近的走。'],
        ['Not only the students but also their teacher ___ coming.', '不光学生们来，老师也来。', 0, '挨着动词的是 their teacher。', '… but also their teacher <mark>is</mark> coming.', 'not only … but also … 跟着最近的走。'],
        ['There ___ two apples and a pear in the bag.', '袋子里有两个苹果和一个梨。', 1, '挨着动词的是 two apples。', 'There <mark>are</mark> two apples and a pear in the bag.', '先说苹果，就跟苹果走。'],
      ],
      sum: [['there be', '看近的'], ['either … or …', '看近的'], ['neither … nor …', '看近的'], ['both … and …', '不看近的，总是几个']] },
  ],
  fix: [
    { w: ['Everyone', 'are', 'here.'], bad: 1, good: { 1: 'is' }, why: 'everyone 算一个，用 is。' },
    { w: ['There', 'are', 'a', 'book', 'on', 'the', 'desk.'], bad: 1, good: { 1: 'is' }, why: '挨着的是 a book，用 is。' },
    { w: ['The', 'boy', 'with', 'two', 'dogs', 'are', 'my', 'brother.'], bad: 5, good: { 5: 'is' }, why: '拿掉 with two dogs，主语是 the boy，用 is。' },
  ],
  POINTS: {
    k1: { ask: 'a1', name: '主语是谁', core: ['with、together with、except 后面不算主语', 'A of B：跟 A 走', 'A and B：两个都算'], easy: ['先把附带的话拿掉，再找主语', '挨着动词的名词，不一定是主语', 'nobody except 几个人，还是算一个'] },
    k2: { ask: 'a2', name: '算几个', core: ['every、each、-one、-body：算一个', '时间、钱、距离：算一个', 'police、people：算几个'], easy: ['maths、news 有 s，也算一个', 'the number of 算一个，a number of 算几个', 'family 说整个家算一个，说每个人算几个'] },
    k3: { ask: 'a3', name: '谁离得近', core: ['there be 看近的', 'either … or …、neither … nor … 看近的', 'not only … but also … 看近的'], easy: ['both … and … 不看近的，总是算几个', 'I 离得近，用 am', 'there be 后面不可数的东西，用 is'] },
  },
  BANK: {
    k1: [
      { q: 'Lily, together with her parents, ___ to Hainan tomorrow.', o: ['is going', 'are going', 'go', 'were going'], why: '拿掉 together with her parents，主语是 Lily，用 is。', bad: { 'are going': 'her parents 是附带的，不算主语。' } },
      { q: 'The boxes on the desk ___ mine.', o: ['are', 'is', 'was', 'be'], why: 'on the desk 是说明，主语是 the boxes。', bad: { is: '挨着的是 desk，可“是我的”是那些盒子。' } },
      { q: 'Nobody except Jim and Mary ___ in the classroom now.', o: ['is', 'are', 'were', 'be'], why: '拿掉 except Jim and Mary，主语是 nobody，算一个。', bad: { are: 'Jim and Mary 是被除开的，不算主语。' } },
      { q: 'The color of these flowers ___ beautiful.', o: ['is', 'are', 'were', 'be'], why: '好看的是颜色，主语是 the color。' },
    ],
    k2: [
      { q: 'Each of the students ___ a dictionary.', o: ['has', 'have', 'are', 'were'], why: 'each 是一个一个地数，算一个。', bad: { have: '主语是 each，不是 students。' } },
      { q: 'Maths ___ my favourite subject.', o: ['is', 'are', 'were', 'be'], why: 'maths 有 s，也只是一门课，算一个。' },
      { q: 'The number of the students in our class ___ forty.', o: ['is', 'are', 'have', 'were'], why: 'the number of 是“……的数量”，数量只有一个。', bad: { are: '说“许多”的是 a number of，这里是 the number of。' } },
      { q: 'Two hundred yuan ___ too much for this book.', o: ['is', 'are', 'were', 'have'], why: '两百块是一笔钱，合起来算一个。' },
    ],
    k3: [
      { q: 'Neither my parents nor my brother ___ at home now.', o: ['is', 'are', 'were', 'be'], why: 'neither … nor … 看近的，近的是 my brother。', bad: { are: 'my parents 离得远，挨着动词的是谁？' } },
      { q: 'There ___ some milk and three eggs in the fridge.', o: ['is', 'are', 'have', 'has'], why: '挨着动词的是 some milk，不可数，用 is。', bad: { are: 'three eggs 在后面，挨着的是 milk。', has: '“某处有”用 there be，不用 have。' } },
      { q: 'Both Jack and Tim ___ football.', o: ['like', 'likes', 'is liking', 'has liked'], why: 'both … and … 是两个人，用 like。', bad: { likes: 'both … and … 不看近的，两个都算。' } },
      { q: 'Either you or I ___ wrong.', o: ['am', 'is', 'are', 'be'], why: '挨着动词的是 I，用 am。', bad: { are: 'you 离得远，挨着动词的是 I。' } },
    ],
  },
});
