/* 通用玩法：点选项、左右拨卡、点错词、做题。每节课都用这几样。 */
const boy = html => `<div class="talk"><div class="pic">${Art.face('boy')}</div><p class="say pop" lang="en">${html}</p></div>`;

/* 选一个大按钮。点错在底部给一句提示，可以接着点；返回是不是第一次就对 */
function choose(S, box, opts) {
  let first = true;
  box.classList.add('opts');
  box.innerHTML = opts.map(o => `<button lang="${o.lang || 'zh'}">${o.t}</button>`).join('');
  return new Promise(res => $$('button', box).forEach((b, i) => b.onclick = () => {
    if (opts[i].ok) { b.classList.add('ok'); $$('button', box).forEach(x => x.disabled = true); res(first); }
    else { first = false; b.classList.add('no'); b.disabled = true; S.hint(opts[i].why || '再想想。'); }
  }));
}

/* 左右拨卡片：按住拖过去，或者直接点左右两边 */
async function swipe(S, lid, sides, cards, head) {
  let start = lid;
  for (let n = 0; n < cards.length; n++) {
    const c = cards[n];
    S.bar(n / (cards.length + 1));
    S.put(`<div class="deck">${n + 1 < cards.length ? '<div class="under"></div>' : ''}<div class="flick" data-touch><p lang="en">${c.en}</p>${c.zh ? `<small>${c.zh}</small>` : ''}</div></div>
      <div class="sides">${sides.map((s, i) => `<button data-i="${i}"><i>${i ? '→' : '←'}</i><strong>${s[0]}</strong><small>${s[1]}</small></button>`).join('')}</div>`);
    const card = $('.flick', S.el), bs = $$('.sides button', S.el);
    const right = new Promise(res => {
      const pick = i => {
        bs.forEach(b => b.classList.remove('hot'));
        if (i !== c.b) { S.hint(c.why); card.style.transform = ''; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); return; }
        card.classList.add('fly'); card.style.transform = `translate(${i ? 130 : -130}%,30px) rotate(${i ? 14 : -14}deg)`;
        bs[i].classList.add('hot'); bs.forEach(b => b.disabled = true);
        res();
      };
      bs.forEach((b, i) => b.onclick = () => pick(i));
      drag(card, {
        start: () => { card.classList.add('held'); S.clear(); },
        move: (x, y) => { card.style.transform = `translate(${x}px,${y * .4}px) rotate(${x / 18}deg)`; bs.forEach((b, i) => b.classList.toggle('hot', i ? x > 60 : x < -60)); },
        end: x => { card.classList.remove('held'); if (Math.abs(x) > 60) pick(x > 0 ? 1 : 0); else { card.style.transform = ''; bs.forEach(b => b.classList.remove('hot')); } },
        tap: () => card.classList.remove('held'),
      });
    });
    await (start ? S.ask(start, right) : right);
    start = null;
    await S.wait(180);
    $('.deck', S.el).innerHTML = `<p class="done pop" lang="en">${c.done}</p>`;
    await S.good(head(c), c.ok || '');
  }
}

/* 点出用错的词 */
async function fixOne(S, lid, q) {
  S.put(`<div class="words" lang="en">${q.w.map(w => `<button>${w}</button>`).join('')}</div>`);
  const bs = $$('.words button', S.el);
  const p = new Promise(res => bs.forEach((b, i) => b.onclick = () => {
    if (i !== q.bad) { S.hint(q.no || '这个词没有错。'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    bs.forEach(x => x.disabled = true);
    Object.entries(q.good).forEach(([k, v]) => { bs[k].innerHTML = `<del>${bs[k].textContent}</del>${v ? `<ins>${v}</ins>` : ''}`; });
    res();
  }));
  await (lid ? S.ask(lid, p) : p);
}

const ids = (...ks) => ks.flatMap(k => BANK[k].map((_, i) => `${k}-${i}`));
async function quiz(S, list) {
  for (const [n, id] of list.entries()) {
    S.bar(n / list.length);
    /* 复习时题号带着课名：modal/k1-0 */
    const [qid, les] = id.split('/').reverse(), [k, i] = qid.split('-'), q = (les ? COURSES[les].BANK : BANK)[k][i];
    const fill = w => { const p = w ? w.split('; ') : []; let j = 0; return esc(q.q).replace(/___/g, () => `<u class="${w ? 'ok' : ''}">${p[j++] || '&emsp;&emsp;'}</u>`).split('\n').map(l => `<span>${l}</span>`).join(''); };
    S.put(`<p class="q" lang="en">${fill()}</p><div class="list"></div>`);
    const first = await choose(S, $('.list', S.el), shuffle(q.o).map(o => ({ t: esc(o), lang: 'en', ok: o === q.o[0], why: (q.bad && q.bad[o]) || '再想想。' })));
    if (!S.live()) return never();
    Store.answer(les || Lesson.id, qid, first, !!les);
    $('.q', S.el).innerHTML = fill(q.o[0]);
    await S.good('答对了', q.why);
  }
}
/* 一组知识点：名字和答对的比例 */
const point = (k, tag, share) => `<${tag} class="pt ${POINTS[k].ask}" data-k="${k}"><b lang="en">${POINTS[k].name}</b>${share == null ? '' : `<span><i style="width:${share * 100}%"></i></span>`}</${tag}>`;

/* 一节课的结果 */
async function result(S, ks) {
  const n = ks.reduce((a, k) => a + score(k), 0), all = ks.reduce((a, k) => a + BANK[k].length, 0);
  S.bar(1);
  S.put(`<h2>答对 ${n} / ${all}</h2><div class="pts">${ks.map(k => point(k, 'div', score(k) / BANK[k].length)).join('')}</div>`);
  if (n) ding(true);
  await S.next('完成');
}

/* ---------- 每节课都有的几屏：课程页、单独练一组、错题再做 ---------- */
const baseScenes = () => ({
  home: { mode: 'cover', async play(S) {
    const st = Store.stat(Lesson.id), at = ORDER.find(i => !State.done[i]);
    S.put(`<button class="back" aria-label="返回"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><h1>${Lesson.name}</h1>
      <div class="pts">${Object.keys(POINTS).map(k => point(k, 'button', st.begun ? st.share(k) : null)).join('')}</div>`);
    $('.back', S.el).onclick = () => App.open('learn');
    $$('.pt', S.el).forEach(b => b.onclick = () => detail(b.dataset.k));
    footer('plain', `<button class="big">${!st.begun ? '开始' : at ? '继续' : '再学一遍'}</button>`);
    $('button', foot).onclick = () => { if (!at) State.done = {}; go(at || ORDER[0]); };
    await never();
  } },
  drill: { mode: 'quizzing', play: S => quiz(S, ids(S.arg)) },
  redo: { mode: 'quizzing', async play(S) {
    const w = wrongs();
    if (!w.length) return;
    document.body.classList.replace('quizzing', 'quiet');
    S.put(`<h2>${w.length} 道错题</h2>`);
    await S.next('再做一遍');
    document.body.classList.replace('quiet', 'quizzing');
    await quiz(S, shuffle(w));
  } },
});

/* 点一组，看要点 */
function detail(k) {
  const p = POINTS[k];
  const c = openSheet(`<h3 lang="en">${p.name}</h3><ul>${p.core.map(x => `<li>${x}</li>`).join('')}</ul><h4>易错</h4><ul class="easy">${p.easy.map(x => `<li>${x}</li>`).join('')}</ul><button class="big">练习</button>`);
  c.classList.add(p.ask);
  $('.big', c).onclick = () => go('drill', k);
}
