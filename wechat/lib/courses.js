/* 能上的课都在这里登记。新开一课：在 lessons/ 加一个文件，在这里加一行，再到 catalog.js 标 open */
const COURSES = {
  tense: require('../lessons/tense'),
  passive: require('../lessons/passive'),
  modal: require('../lessons/modal'),
  verbals: require('../lessons/verbals'),
  agree: require('../lessons/agree'),
};
module.exports = COURSES;
