/* 进度条。一节课是一整条，按 PARTS 切成几段，段长看这一部分有几屏；结果页不占长度。
   share(id) 是这一屏完成了多少，0 到 1。首页和课堂里用的是同一条。 */
const segs = (c, share) => c.PARTS.map(p => {
  const ids = p.ids.filter(id => id !== 'end');
  return { c: p.ask || '', w: ids.length, p: Math.round(ids.reduce((n, id) => n + share(id), 0) / ids.length * 100) };
});
module.exports = { segs };
