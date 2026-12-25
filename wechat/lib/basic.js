/* 只写内容就能上的课。一节课 = 三个问题，每个问题：左右分一分 → 做 4 道题。
   lessons/ 里的 tense、passive、verbals、agree 都走这条路；还没有配音，先显示字幕。 */
const { choose, swipe, fixOne, quiz, ids, result, baseScenes, rich } = require('./play');
const A = ['a1', 'a2', 'a3'];

module.exports = function basicLesson(c) {
  const { ASKS, sorts, find, fix } = c, SCENES = baseScenes();
  const t = (scene, text) => ({ scene, v: 't', text });
  const LINES = { x0: t('fix', '点出用错的词。') };
  find.rounds.forEach((r, i) => { LINES[`d${i}`] = t('find', '差在哪儿？'); LINES[`d${i}r`] = t('find', r.r); });
  sorts.forEach((s, i) => { LINES[`s${i}`] = t(`sort${i + 1}`, ASKS[A[i]].name + '？'); });

  SCENES.find = { async play(S) {
    for (let n = 0; n < find.rounds.length; n++) {
      const q = find.rounds[n];
      S.bar(n / 3);
      S.put({ ask: A[n], panes: q.s.map(s => ({ s: rich(s), z: '', gap: true })) });
      const first = await S.ask(`d${n}`, choose(S, find.names.map((name, i) => ({ t: name, ok: i === n, why: q.no[i] }))));
      S.set({ 'panes[0].z': q.zh[0], 'panes[1].z': q.zh[1], opts: null, chip: ASKS[A[n]].name + '？' });
      await S.good('', '', `d${n}r`, first);
    }
  } };

  sorts.forEach((s, i) => {
    const ask = A[i], k = `k${i + 1}`;
    SCENES[`sort${i + 1}`] = { ask, async play(S) {
      await swipe(S, `s${i}`, s.sides, s.cards.map(([en, zh, b, why, done, ok]) => ({ en, zh, b, why, done, ok })), x => s.sides[x.b][0]);
      S.bar(.9);
      S.mode('quiet');
      S.put({ panes: s.sum.map(x => ({ s: rich(x[0]), z: x[1] })) });
      await S.next();
    } };
    SCENES[`quiz${i + 1}`] = { ask, mode: 'quizzing', play: S => quiz(S, ids(S.c, k)) };
  });

  SCENES.fix = { ask: 'a3', async play(S) {
    for (let n = 0; n < fix.length; n++) { S.bar(n / fix.length); const first = await fixOne(S, n ? null : 'x0', fix[n]); await S.good('改对了', fix[n].why, null, first); }
  } };
  SCENES.end = { mode: 'quiet', play: result };

  const PARTS = [
    { ids: ['find'] },
    { ask: 'a1', ids: ['sort1', 'quiz1'] },
    { ask: 'a2', ids: ['sort2', 'quiz2'] },
    { ask: 'a3', ids: ['sort3', 'fix', 'quiz3'] },
    { ids: ['redo', 'end'] },
  ];
  return { ASKS, LINES, POINTS: c.POINTS, BANK: c.BANK, PARTS, SCENES };
};
