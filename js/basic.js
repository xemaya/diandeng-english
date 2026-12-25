/* 只写内容就能上的课。一节课 = 三个问题，每个问题：左右分一分 → 做 4 道题。
   lessons/ 里的 tense、passive、verbals、agree 都走这条路；还没有配音，先显示字幕。 */
function basicLesson(id, c) {
  const { ASKS, sorts, find, fix } = c, SCENES = baseScenes(), A = ['a1', 'a2', 'a3'];
  const t = (scene, text) => ({ scene, v: 't', text });
  const LINES = { x0: t('fix', '点出用错的词。') };
  find.rounds.forEach((r, i) => { LINES[`d${i}`] = t('find', '差在哪儿？'); LINES[`d${i}r`] = t('find', r.r); });
  sorts.forEach((s, i) => { LINES[`s${i}`] = t(`sort${i + 1}`, ASKS[A[i]].name + '？'); });

  SCENES.find = { async play(S) {
    for (const [n, q] of find.rounds.entries()) {
      S.bar(n / 3);
      S.put(`<div class="pair ${A[n]}">${q.s.map(s => `<div class="pane2 pop"><p lang="en">${s}</p><small></small></div>`).join('')}</div><div class="list"></div>`);
      await S.ask(`d${n}`, choose(S, $('.list', S.el), find.names.map((name, i) => ({ t: name, ok: i === n, why: q.no[i] }))));
      $$('.pane2 small', S.el).forEach((s, i) => s.textContent = q.zh[i]);
      $('.list', S.el).innerHTML = `<p class="chip ${A[n]} pop">${ASKS[A[n]].name}？</p>`;
      await S.good('答对了', '', `d${n}r`);
    }
  } };

  sorts.forEach((s, i) => {
    const ask = A[i], k = `k${i + 1}`;
    SCENES[`sort${i + 1}`] = { ask, async play(S) {
      await swipe(S, `s${i}`, s.sides, s.cards.map(([en, zh, b, why, done, ok]) => ({ en, zh, b, why, done, ok })), x => s.sides[x.b][0]);
      S.bar(.9);
      document.body.classList.add('quiet');
      S.put(`<div class="pair">${s.sum.map(x => `<div class="pane2 pop"><p lang="en">${x[0]}</p><small>${x[1]}</small></div>`).join('')}</div>`);
      await S.next();
    } };
    SCENES[`quiz${i + 1}`] = { ask, mode: 'quizzing', play: S => quiz(S, ids(k)) };
  });

  SCENES.fix = { ask: 'a3', async play(S) {
    for (const [n, q] of fix.entries()) { S.bar(n / fix.length); await fixOne(S, n ? null : 'x0', q); await S.good('改对了', q.why); }
  } };
  SCENES.end = { mode: 'quiet', play: S => result(S, Object.keys(c.POINTS)) };

  const PARTS = [
    { ids: ['find'] },
    { ask: 'a1', ids: ['sort1', 'quiz1'] },
    { ask: 'a2', ids: ['sort2', 'quiz2'] },
    { ask: 'a3', ids: ['sort3', 'fix', 'quiz3'] },
    { ids: ['redo', 'end'] },
  ];
  COURSES[id] = { ASKS, LINES, POINTS: c.POINTS, BANK: c.BANK, PARTS, SCENES };
}

/* 复习：把各节课到期的错题串成一轮 */
COURSES.review = {
  lesson: { id: 'review', no: 0, name: '复习', wall: '#176B70', wall2: '#0E4F55' },
  ASKS: {}, LINES: {}, POINTS: {}, BANK: {}, PARTS: [],
  SCENES: { review: { mode: 'quizzing', play: S => quiz(S, S.arg) } },
};
