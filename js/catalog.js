/* 课程目录：20 节课。改课名、改顺序、开放新课，都只动这个文件。
   open: 1 表示已经能上，其余显示在“开发中”。wall / wall2 是这节课的底色和暗部。 */
const APP_NAME = '点灯英语';
const CATALOG = [
  { id: 'tense', name: '时态', open: 1, wall: '#8B3A62', wall2: '#6C2A4B' },
  { id: 'passive', name: '被动语态', open: 1, wall: '#6B4D96', wall2: '#523877' },
  { id: 'modal', name: '情态动词', open: 1, wall: '#E4584A', wall2: '#CF483B' },
  { id: 'verbals', name: '非谓语动词', open: 1, wall: '#AE620F', wall2: '#8C4C07' },
  { id: 'agree', name: '主谓一致', open: 1, wall: '#C7416B', wall2: '#A02F53' },
  { id: 'noun', name: '名词' },
  { id: 'article', name: '冠词' },
  { id: 'pronoun', name: '代词' },
  { id: 'number', name: '数词' },
  { id: 'prep', name: '介词' },
  { id: 'adj', name: '形容词和副词' },
  { id: 'compare', name: '比较级和最高级' },
  { id: 'conj', name: '连词' },
  { id: 'phrasal', name: '动词短语' },
  { id: 'wordform', name: '构词法' },
  { id: 'question', name: '疑问句' },
  { id: 'exclaim', name: '感叹句和祈使句' },
  { id: 'object', name: '宾语从句' },
  { id: 'adverbial', name: '状语从句' },
  { id: 'relative', name: '定语从句' },
];
CATALOG.forEach((l, i) => l.no = i + 1);
const lessonOf = id => CATALOG.find(l => l.id === id);
const OPEN = CATALOG.filter(l => l.open);

/* 每节开放的课在 lessons/ 里把自己登记进来 */
const COURSES = {};
