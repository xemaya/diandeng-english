/* 用户可以选的形象：图在 images/f-*.svg，bg 是圆底的颜色 */
const FACES = [
  { id: 'cat', name: '黑猫', bg: '#FFDD7A' }, { id: 'shiba', name: '柴犬', bg: '#9FE6EA' }, { id: 'rabbit', name: '兔子', bg: '#FFB8A6' }, { id: 'panda', name: '熊猫', bg: '#C4EE9A' },
  { id: 'fox', name: '狐狸', bg: '#A9DDF7' }, { id: 'frog', name: '青蛙', bg: '#DCCBFF' }, { id: 'penguin', name: '企鹅', bg: '#FFD9A0' }, { id: 'owl', name: '猫头鹰', bg: '#FFE58F' },
];
FACES.forEach(f => { f.part = `/images/f-${f.id}`; f.src = f.part + '.svg'; f.photo = ''; });
/* 存的值是形象的 id，或者一张微信头像（data:image/…）。别的一律当黑猫 */
const face = v => (/^data:image\//.test(v || '') ? { id: '', photo: 'photo', bg: '#fff', src: v } : FACES.find(f => f.id === v) || FACES[0]);
module.exports = { FACES, face };
