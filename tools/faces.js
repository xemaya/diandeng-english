/* 画用户形象：node tools/faces.js → wechat/images/f-*.svg，整张的，加上会动的四层：-b 身体 -h 头 -e 睁眼 -z 闭眼。背景透明，圆底的颜色在 wechat/lib/faces.js */
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '../wechat/images');
const K = '#2B1320';
const eye = (x, y, r = 4.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + r * .34}" cy="${y - r * .36}" r="${r * .34}" fill="#fff"/>`;
const pair = f => f(-1) + f(1), el = (x, y, rx, ry, c, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${t ? ` transform="${t}"` : ''}/>`;
const line = (d, c, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
/* 一块形状，里面的花纹不会画出边 */
let id = 0;
const cut = (d, c, inner) => `<clipPath id="c${++id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#c${id})">${inner}</g>`;
const flip = s => `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
const both = s => s + flip(s);
/* 眯起来的眼 */
const shut = (x, y, w, c = K) => both(line(`M${x - w} ${y + 2}c${w * .4}-${w} ${w * 1.6}-${w} ${w * 2} 0`, c, 3.2));
const BODY = 'M20 122c0-23 15-37 40-37s40 14 40 37z';
const egg = (cy, rx, ry) => `M${60 - rx} ${cy}c0-${ry * .62} ${rx * .42}-${ry} ${rx}-${ry}s${rx} ${ry * .38} ${rx} ${ry}-${rx * .42} ${ry}-${rx} ${ry}-${rx}-${ry * .38}-${rx}-${ry}z`;

const FACES = {
  cat: () => [p(BODY, K)
    + cut('M37 84c12 8 34 8 46 0 2 0 3.500 1 4 3l1 5c.3 2-.5 3.500-2 4.500-14 8-38 8-52 0-1.500-1-2.300-2.500-2-4.500l1-5c.5-2 2-3 4-3z', '#E4584A', p('M66 80h30v30H70z', '#C2402F')) + p('M70 97l14-3 2 20c0 2-1 3-3 3h-9c-2 0-3-1-3-3z', '#E4584A') + line('M75.500 110v7M81 110v7', '#C2402F', 2),
    both(cut('M29 56l1-31c.2-5 5-7 8.600-3.600L60 41z', K, p('M36 50l.6-18L51 43z', '#E88A8F')))
    + p(egg(60, 37, 29), K) + line('M60 35v7M52.500 36.500l1.500 5.500M67.500 36.500L66 42', '#6B4152', 2.400)
    + p('M56.500 70.500h7c1 0 1.500 1.200.8 2l-3 3.200c-.7.7-1.900.7-2.600 0l-3-3.200c-.7-.8-.2-2 .8-2z', '#FF9C8F') + line('M53 78.500c1.500 3 5.800 2.800 7-.8 1.200 3.600 5.500 3.800 7 .8', '#C08A97', 2)
    + both(line('M33 69l-13-3M33 74l-12 2', '#8F6573', 1.8)),
    pair(s => el(60 + s * 15, 59, 8.6, 9.4, '#FFDD7A') + el(60 + s * 14, 59.500, 4.2, 7, K) + `<circle cx="${60 + s * 14 + 1.8}" cy="55.500" r="2.100" fill="#fff"/>`),
    shut(45, 59, 8, '#FFDD7A')],

  shiba: () => [p(BODY, '#EE9A45') + p('M42 86h36l-6 36H48z', '#FFF6E8')
    + p('M33 87c15 8 39 8 54 0l1 7-28 20-28-20z', '#176B70') + p('M60 114l28-20-1-7c-6 3-13 5-20 5.700z', '#0E4F55'),
    both(cut('M29 52l2-27c.4-5 5-7 9-4l20 15z', '#DB8432', p('M35 46l1.500-17L50 39z', '#FFE3C4')))
    + cut(egg(59, 36, 30), '#F3A552', both(el(35, 78, 21, 19, '#FFF6E8')) + el(60, 76, 18, 15, '#FFF6E8') + both(el(46, 46, 5, 3.4, '#FFF6E8', 'rotate(-14 46 46)')))
    + both(el(35, 69, 5, 3.4, '#FFB9A3'))
    + p('M55.500 77h9v5a4.500 4.500 0 0 1-9 0z', '#F0786C') + line('M52 74c1.200 4 6.600 4.300 8 .6 1.400 3.700 6.800 3.400 8-.6', K, 2.4) + el(60, 69, 5.4, 4, K) + el(58.500, 67.800, 1.6, .9, '#8A6070'),
    pair(s => eye(60 + s * 16, 58)),
    shut(44, 58, 6)],

  rabbit: () => [p(BODY, '#4FB7BE') + line('M27 104c18 8 48 8 66 0', '#FFF9F4', 5) + p('M42 83c10 6 26 6 36 0l2 8c-11 7-29 7-40 0z', '#38989F'),
    p('M40 46C30 26 31 6 40 4s17 16 17 38z', '#FFF9F4') + p('M43 40C37 25 37 12 41 11s10 12 11 28z', '#FFB3A6')
    + p('M63 42c0-16 5-31 15-34 9-2 20 8 24 19 1.500 4-3 6-6 4-6-4-10-6-13-5 1 6-1 14-5 20z', '#FFF9F4') + p('M69 38c1-10 4-19 10-22 5-2 10 2 14 6-5-1-10 0-13 3-1 5-2 10-5 14z', '#FFB3A6')
    + cut(egg(63, 34, 27), '#FFF9F4', el(60, 95, 34, 10, '#F0DDD6'))
    + both(el(35, 73, 6, 4, '#FFB3A6'))
    + pair(s => `<circle cx="${60 + s * 14.500}" cy="62" r="11" fill="none" stroke="#D64A3C" stroke-width="3"/>`) + line('M56 61c2-2 6-2 8 0', '#D64A3C', 3)
    + p('M57 71.500h6c1 0 1.300 1 .7 1.700l-2.600 2.600c-.6.6-1.600.6-2.200 0l-2.600-2.600c-.6-.7-.3-1.700.7-1.700z', '#F0786C') + line('M54.500 79c1.300 2.400 4.500 2.200 5.500-.6 1 2.800 4.200 3 5.500.6', K, 2),
    pair(s => eye(60 + s * 14.500, 62, 4.6)),
    shut(45.5, 62, 5)],

  panda: () => [p(BODY, K) + el(60, 116, 21, 18, '#FFFDF8'),
    both(`<circle cx="33" cy="37" r="12.500" fill="${K}"/><circle cx="34" cy="38.500" r="6" fill="#5A3547"/>`)
    + cut(egg(61, 38, 30), '#FFFDF8', el(60, 97, 36, 10, '#EBDFD8'))
    + both(el(43.500, 62, 10, 12.500, K, 'rotate(28 43.500 62)'))
    + both(el(31, 75, 5, 3.400, '#FFB9A3')) + el(60, 71, 5, 3.600, K) + line('M53.500 76.500c1.400 3.600 5.500 3.500 6.500.2 1 3.300 5.100 3.400 6.500-.2', K, 2.300)
    + p('M60 32c-1-9 4-17 15-18 1 10-5 17-15 18z', '#3E9B5A') + p('M59 32c-1-7-6-12-14-12 0 8 6 12 14 12z', '#5DBB6C') + line('M59.500 36v-6', '#2F7A46', 2.600),
    pair(s => `<circle cx="${60 + s * 15.500}" cy="60.500" r="5" fill="#fff"/><circle cx="${60 + s * 15}" cy="61" r="3.400" fill="${K}"/><circle cx="${60 + s * 15 + 1.200}" cy="59.600" r="1.200" fill="#fff"/>`),
    shut(44.5, 60, 5.5, '#fff')],

  fox: () => [p(BODY, '#E2603A') + p('M44 86h32l-7 36H51z', '#FFF6EC')
    + cut('M37 84c12 8 34 8 46 0 2 0 3.500 1 4 3l1 5c.3 2-.5 3.500-2 4.500-14 8-38 8-52 0-1.500-1-2.300-2.500-2-4.500l1-5c.5-2 2-3 4-3z', '#FFDD7A', p('M46 80h8v26h-8zM66 80h8v26h-8z', '#F0BE45')),
    both(cut('M25 58l-1-37c0-5 5-7 9-3.500L60 40z', '#E2603A', p('M18 10h30L24 32z', K) + p('M31 50l-1-20 18 13z', '#FFD9C2')))
    + cut('M22 55c3-15 19-23 38-23s35 8 38 23c2 13-22 35-38 35S20 68 22 55z', '#F07346', both(p('M18 55c12-1 29 5 42 22v18H18z', '#FFF6EC')))
    + both(el(35, 70, 5, 3.200, '#FFB9A3')) + el(60, 78, 5.400, 4.200, K) + el(58.500, 76.700, 1.600, .9, '#8A6070'),
    both(line('M37 60c2.500-5 9.500-5 12 0', K, 3.400)),
    pair(s => eye(60 + s * 17, 59))],

  frog: () => [p(BODY, '#6DB95C') + el(60, 118, 23, 22, '#DDF3B8')
    + p('M60 93l-15-7c-2-1-4 .4-4 2.600v13c0 2 2 3.400 4 2.400l15-7 15 7c2 1 4-.4 4-2.400v-13c0-2.200-2-3.600-4-2.600z', '#E4584A') + `<circle cx="60" cy="95" r="4.600" fill="#B93527"/>`,
    both(`<circle cx="38" cy="40" r="15" fill="#7FCB6B"/>`) + cut(egg(65, 41, 26), '#7FCB6B', el(60, 96, 38, 12, '#6DB95C'))
    + both(`<circle cx="38" cy="40" r="10.500" fill="#fff"/>`)
    + both(el(29, 68, 6, 4, '#F6A99B')) + both(el(56, 57, 1.500, 1.200, '#3F7F3C')) + line('M37 67c9 13 37 13 46 0', '#2F6B3C', 3.200),
    pair(s => eye(60 + s * 21, 41, 6)),
    both(`<circle cx="38" cy="40" r="11" fill="#7FCB6B"/>`) + shut(38, 40, 7, '#2F6B3C')],

  penguin: () => [p(BODY, '#2D4B6B') + el(60, 120, 26, 28, '#FFFDF8'),
    cut(egg(59, 36, 32), '#2D4B6B', both(`<circle cx="47" cy="62" r="18" fill="#FFFDF8"/>`) + el(60, 56, 6, 8, '#FFFDF8') + el(60, 79, 25, 15, '#FFFDF8'))
    + both(el(36, 72, 5, 3.400, '#FFB9A3')) + p('M51 69.500c2-4 16-4 18 0 .6 1.300-5 7.500-9 7.500s-9.600-6.200-9-7.500z', '#F5A13B') + line('M52 70.500c5 2 11 2 16 0', '#C9741C', 1.800)
    + cut('M27 47c0-22 14-32 33-32s33 10 33 32z', '#E4584A', p('M44 10h8v40h-8zM68 10h8v40h-8z', '#C9412F')) + `<rect x="22" y="40" width="76" height="12" rx="6" fill="#FFE9D6"/><circle cx="60" cy="13" r="8" fill="#FFE9D6"/>`,
    pair(s => eye(60 + s * 14, 61)),
    shut(46, 61, 5.5)],

  owl: () => [p(BODY, '#6B4E99') + el(60, 118, 24, 24, '#E9DBFF') + line('M50 103l4 4 4-4M62 103l4 4 4-4M56 112l4 4 4-4', '#A98BD6', 2.400),
    cut('M25 60c0-20 1-34 5-44 .8-2 3-2.300 4.600-1C42 21 50 24 60 24s18-3 25.400-9c1.600-1.300 3.800-1 4.600 1 4 10 5 24 5 44 0 19-15 30-35 30S25 79 25 60z', '#7F5FB3', p('M42 20l18 24 18-24z', '#6B4E99') + both(p('M30 10l12 26-14 8z', '#9B7DCB')))
    + both(`<circle cx="44" cy="58" r="18" fill="#F1E6FF"/>`)
    + p('M54 66c2-3 10-3 12 0 .8 1.200-4 9-6 9s-6.800-7.800-6-9z', '#F28C38'),
    both(`<circle cx="44.500" cy="58" r="11.500" fill="#FFC24D"/>`) + pair(s => `<circle cx="${60 + s * 15}" cy="58" r="7.200" fill="${K}"/><circle cx="${60 + s * 15 + 2.600}" cy="55.200" r="2.500" fill="#fff"/>`),
    both(`<circle cx="44.5" cy="58" r="11.5" fill="#9B7DCB"/>`) + shut(44.5, 58, 7)],
};
const save = (name, s) => fs.writeFileSync(`${OUT}/f-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">${s.replace(/(\.\d*?[1-9])0+(?=\D)/g, '$1')}</svg>`);
for (const k in FACES) { id = 0; const [b, h, e, z] = FACES[k](); save(k, b + h + e); save(k + '-b', b); save(k + '-h', h); save(k + '-e', e); save(k + '-z', z); }
console.log(Object.keys(FACES).join(' '));
