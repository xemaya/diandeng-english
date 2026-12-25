/* 播放引擎：配音、老师的话、进度、场景切换。场景写在 scenes.js，用 async 函数一步步往下演。 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const never = () => new Promise(() => {});
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* 正在上的这节课 */
let Lesson = null, State = null, ASKS, LINES = {}, POINTS, BANK, PARTS, ORDER = [], VOICE = {}, SCENES = {};
function enter(id) {
  const c = COURSES[id];
  Lesson = lessonOf(id) || c.lesson;
  ({ ASKS, LINES, POINTS, BANK, PARTS, SCENES } = c);
  VOICE = c.VOICE || {};
  ORDER = PARTS.flatMap(p => p.ids);
  State = Store.lesson(id);
  const b = document.body.style;
  b.setProperty('--wall', Lesson.wall); b.setProperty('--wall2', Lesson.wall2);
}
const save = () => Store.save();

/* ---------- 声音 ---------- */
const audio = new Audio();
audio.preload = 'auto';
let cur = null, lastId = null, paused = false, SPEED = 1; /* SPEED 只给自动测试用 */

const weight = t => [...t].reduce((n, c) => n + (/[a-z' ]/i.test(c) ? .38 : /[，。？！：、,.?!…]/.test(c) ? 1.1 : 1), 0);
const bold = t => esc(t).replace(/[A-Za-z][A-Za-z' ,]*[A-Za-z]|\b[A-Za-z]\b/g, m => `<b lang="en">${m}</b>`);

/* 念一句。老师的话一次只显示正在念的那一小句；同学的话显示在他自己的气泡里 */
function say(id) {
  hush();
  const line = LINES[id], t = line.v === 't', cap = $('#cap');
  if (t) lastId = id;
  document.body.dataset.sp = line.v;
  const parts = line.text.match(/[^。？！?!]+[。？！?!…]*\s*/g) || [line.text], ws = parts.map(weight), sum = ws.reduce((a, b) => a + b, 0);
  const guess = Math.max(1.2, sum / 4.6);
  let shown = -1;
  const show = p => {
    if (!t) return;
    let acc = 0, k = 0;
    ws.forEach((w, i) => { if (p >= acc / sum - .004) k = i; acc += w; });
    /* 太短的小句和下一句放在一起，免得一闪而过 */
    if (k !== shown) { shown = k; cap.innerHTML = bold(weight(parts[k]) < 5 && parts[k + 1] ? parts[k] + parts[k + 1] : k && weight(parts[k - 1]) < 5 ? parts[k - 1] + parts[k] : parts[k]); }
  };
  show(0);
  return new Promise(res => {
    const me = cur = { id, t: 0, voiced: !!VOICE[id] && !Store.data.mute };
    me.end = () => { if (cur !== me) return; hush(); show(1); res(); };
    if (me.voiced) {
      audio.src = `audio/${Lesson.id}/${id}.mp3`;
      audio.onended = me.end;
      audio.onerror = () => { me.voiced = false; };
      if (!paused) audio.play().catch(() => { me.voiced = false; });
    }
    me.tick = setInterval(() => {
      if (paused) return;
      me.t += .08 * SPEED;
      const p = me.voiced ? audio.currentTime / (audio.duration || VOICE[id]) : me.t / guess;
      show(Math.min(p, 1));
      if (!me.voiced && p >= 1) me.end();
    }, 80);
  });
}
function hush() {
  if (!cur) return;
  clearInterval(cur.tick);
  audio.onended = audio.onerror = null;
  audio.pause();
  cur = null;
  delete document.body.dataset.sp;
}
/* 切到别的 App 就停，回来接着念 */
document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (cur && cur.voiced) paused ? audio.pause() : audio.play().catch(() => {});
});

const buzz = v => { try { if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(v); } catch {} };
let ac;
function ding(ok) {
  buzz(ok ? 12 : [18, 40, 18]);
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    (ok ? [659, 988] : [233]).forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ok ? .09 : .07, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + .32);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .34);
    });
  } catch {}
}

/* ---------- 底部：提示或一个大按钮 ---------- */
const foot = $('#foot');
function footer(cls = '', html = '') { foot.className = cls; foot.innerHTML = html; }

/* ---------- 场景 ---------- */
let run = 0;

function progress(id, f = 0) {
  const part = PARTS.find(p => p.ids.includes(id)) || { ids: [id] };
  const v = (part.ids.indexOf(id) + Math.min(f, 1)) / part.ids.length * 100;
  $('#prog').className = part.ask || '';
  $('#prog').setAttribute('aria-valuenow', Math.round(v));
  $('#prog i').style.width = Math.max(4, v) + '%';
}

/* 离开课堂：停掉正在演的场景和声音 */
function leave() { run++; hush(); footer(); closeSheet(); $('#stage').innerHTML = ''; }

async function go(id, arg) {
  if (!SCENES[id]) id = 'home';
  const tok = ++run, stage = $('#stage'), sc = SCENES[id];
  hush(); footer(); closeSheet();
  if (ORDER.includes(id)) { State.at = id; save(); }
  document.body.className = `${sc.ask || ''} ${sc.mode || 'lesson'}`;
  document.body.dataset.scene = id;
  $('#cap').innerHTML = '';
  lastId = null;
  progress(id);
  stage.innerHTML = ''; stage.scrollTop = 0;
  const el = document.createElement('section');
  el.className = 'scene s-' + id;
  stage.append(el);
  const live = f => (...a) => tok === run ? f(...a) : never();
  const hold = p => p.then(v => tok === run ? v : never());
  const S = {
    el, arg,
    live: () => tok === run,
    put: html => { el.innerHTML = html; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); return el; },
    say: live(say),
    ask: live((lid, p) => { say(lid); return hold(p).then(v => { if (cur && cur.id === lid) hush(); return v; }); }),
    wait: live(ms => hold(new Promise(r => setTimeout(r, ms / SPEED)))),
    bar: live(f => progress(id, f)),
    hint: live(t => { ding(false); footer('bad', `<p>${t}</p>`); const over = el.lastElementChild.getBoundingClientRect().bottom + 12 - foot.getBoundingClientRect().top; if (over > 0) stage.scrollTop += over; }),
    clear: live(() => footer()),
    /* 等学生点底部的大按钮 */
    next: live((label = '继续') => { footer('plain', `<button class="big">${label}</button>`); return hold(new Promise(r => $('button', foot).onclick = r)).then(() => { hush(); footer(); }); }),
    /* 答对：绿色条，一句话说清为什么，同时老师讲解 */
    good: live((head, text = '', rid) => { ding(true); footer('good', `<h3>${head}</h3>${text ? `<p>${text}</p>` : ''}<button class="big">继续</button>`); if (rid) say(rid); return hold(new Promise(r => $('button', foot).onclick = r)).then(() => { hush(); footer(); }); }),
  };
  await sc.play(S);
  if (tok !== run) return;
  if (!ORDER.includes(id)) return id === 'review' ? App.open('review') : go('home');
  State.done[id] = 1; save();
  const next = ORDER[ORDER.indexOf(id) + 1];
  next ? go(next) : App.finish(Lesson.id);
}

/* ---------- 掌握情况 ---------- */
const score = k => BANK[k].reduce((n, _, i) => n + (State.ans[`${k}-${i}`]?.ok ? 1 : 0), 0);
const tried = k => BANK[k].some((_, i) => State.ans[`${k}-${i}`]);
const wrongs = () => Object.keys(State.ans).filter(id => !State.ans[id].ok);

/* ---------- 从底部拉起的知识卡 ---------- */
function openSheet(html) {
  const s = $('#sheet');
  s.innerHTML = `<div class="shade"></div><div class="card-up"><button class="grab" aria-label="收起"></button>${html}</div>`;
  s.hidden = false;
  const c = $('.card-up', s);
  $('.shade', s).onclick = $('.grab', s).onclick = closeSheet;
  drag($('.grab', s), { move: (x, y) => c.style.transform = `translateY(${Math.max(0, y)}px)`, end: (x, y) => { if (y > 70) closeSheet(); else c.style.transform = ''; } });
  return c;
}
function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; }

/* 手指拖动。tap：几乎没动就松手 */
function drag(el, { start, move, end, tap }) {
  let sx, sy, on = false, far = 0;
  el.addEventListener('pointerdown', e => { if (e.button) return; on = true; far = 0; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(e.pointerId); } catch {} start && start(e); });
  el.addEventListener('pointermove', e => { if (!on) return; const x = e.clientX - sx, y = e.clientY - sy; far = Math.max(far, Math.hypot(x, y)); move && move(x, y, e); });
  const up = e => { if (!on) return; on = false; const x = e.clientX - sx, y = e.clientY - sy; if (far < 8 && tap && e.type === 'pointerup') { move && move(0, 0, e); tap(e); } else end && end(e.type === 'pointerup' ? x : 0, e.type === 'pointerup' ? y : 0, e); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* ---------- 操作：左上角退出，点老师再听一遍，点空白跳过这一句 ---------- */
$('#home').onclick = () => Lesson.id === 'review' ? App.open('review') : go('home');
$('#who').innerHTML = Art.face('teacher');
$('#tutor').onclick = () => { if (!lastId) return; if (cur && cur.id === lastId) { cur.t = 0; if (cur.voiced) audio.currentTime = 0; } else say(lastId); };
$('#stage').addEventListener('click', e => { if (cur && !e.target.closest('button,[data-touch]') && !document.body.classList.contains('busy')) cur.end(); });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const b = $('#foot button');
  if (e.key === 'Enter' && b && document.activeElement !== b) { e.preventDefault(); b.click(); }
  else if (/^[1-4]$/.test(e.key)) { const o = $$('.opts button', $('#stage'))[e.key - 1]; if (o && !o.disabled) o.click(); }
  else if (e.key === 'Escape') closeSheet();
});
