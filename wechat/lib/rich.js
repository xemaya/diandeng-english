/* 课程里的句子用 <mark> <u> <del> <ins> 做记号，小程序不能直接放 HTML，这里拆成一段一段给 <text> 用 */
const ENT = { '&emsp;': '\u2003', '&nbsp;': '\u00a0', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&amp;': '&' };
const plain = t => t.replace(/&(emsp|nbsp|lt|gt|quot|amp);/g, m => ENT[m]);

function rich(html) {
  const out = [], open = [];
  String(html).split(/(<\/?(?:mark|u|del|ins|span|b)[^>]*>)/).forEach(p => {
    if (!p) return;
    if (p[0] === '<' && /^<\/?(mark|u|del|ins|span|b)\b/.test(p)) {
      if (p[1] === '/') open.pop();
      else open.push(p.match(/^<(\w+)/)[1] + (/class="ok"/.test(p) ? ' ok' : ''));
    } else out.push({ t: plain(p), c: open.join(' ') });
  });
  return out;
}
/* 老师说的话：夹在中文里的英文加粗 */
function bold(t) {
  const out = [], re = /[A-Za-z][A-Za-z' ,]*[A-Za-z]|\b[A-Za-z]\b/g;
  let at = 0, m;
  while ((m = re.exec(t))) { if (m.index > at) out.push({ t: t.slice(at, m.index), c: '' }); out.push({ t: m[0], c: 'b' }); at = m.index + m[0].length; }
  if (at < t.length) out.push({ t: t.slice(at), c: '' });
  return out;
}
module.exports = { rich, bold };
