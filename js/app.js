/* 课堂外面的几屏：上课、复习、我的，加上登录。
   文字只留做决定要用的：颜色、进度条、图标能说清的，不再写字。 */
document.documentElement.classList.toggle('wx', /wx/.test(location.hash)); /* #wx：画出微信右上角的胶囊，检查有没有挡住东西 */
document.title = APP_NAME;

const AVATARS = {
  girl: Art.face('girl'), boy: Art.face('boy'),
  cat: '<svg viewBox="0 0 104 112" aria-hidden="true"><path d="M20 112c-4-24 2-40 14-48l-4-34 20 14h8l20-14-4 34c12 8 18 24 14 48z" fill="#2B1320"/><circle cx="42" cy="58" r="4" fill="#FFDD7A"/><circle cx="64" cy="58" r="4" fill="#FFDD7A"/><path d="M50 68h7l-3.500 4z" fill="#E4584A"/></svg>',
};
const ROUND = 10; /* 复习一轮最多几题 */
const page = $('#page'), dock = $('#dock');

const App = {
  tab: 'learn', top: 0,
  open(tab) {
    if (Lesson) { leave(); Lesson = null; }
    closeSheet();
    if (this.tab === 'learn' && document.body.classList.contains('app')) this.top = page.scrollTop;
    this.tab = tab;
    document.body.className = 'app p-' + tab;
    document.body.dataset.scene = tab;
    dock.innerHTML = '';
    page.innerHTML = (DEMO ? '<p class="sample">示例数据</p>' : '') + this[tab]();
    page.scrollTop = tab === 'learn' ? this.top : 0;
    this.bind();
    const due = Store.due().length;
    $$('#tabs button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    $('#due').textContent = due || ''; $('#due').hidden = !due;
  },
  lesson(id) { this.top = page.scrollTop; enter(id); go('home'); },
  /* 上完一节课，回到列表；还没登录就问一次 */
  finish(id) {
    this.open('learn');
    $(`[data-id=${id}]`).scrollIntoView({ block: 'center' });
    if (!Store.data.user && !Store.data.asked) {
      Store.data.asked = 1; Store.save();
      $('.big', openSheet('<h3>登录后保存进度</h3><button class="big wxbtn">微信登录</button>')).onclick = login;
    }
  },

  /* ---------- 上课 ---------- */
  learn() {
    const st = OPEN.map(l => [l, Store.stat(l.id)]);
    const [here] = st.filter(([, s]) => s.begun && !s.finished).pop() || st.find(([, s]) => !s.finished) || [];
    const bars = l => ['a1', 'a2', 'a3'].map(a => {
      const P = COURSES[l.id].POINTS, ks = Object.keys(P).filter(k => P[k].ask === a), s = Store.stat(l.id);
      return `<i class="${a}"><u style="width:${ks.reduce((n, k) => n + s.share(k), 0) / ks.length * 100}%"></u></i>`;
    }).join('');
    const mark = (l, s) => here === l ? '<svg class="play" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22"/><path d="M17 13l15 9-15 9z"/></svg>' : s.finished ? '<svg class="tick" viewBox="0 0 44 44" aria-hidden="true"><path d="M12 23l7 7 14-15"/></svg>' : '';
    return `<h1 class="sr">课程</h1><ol class="course">${st.map(([l, s]) => `<li><button data-id="${l.id}" style="--wall:${l.wall};--wall2:${l.wall2}" aria-label="第 ${l.no} 课 ${l.name}，答对 ${s.lit} / ${s.all}"><em>${l.no}</em><b>${l.name}${s.begun ? `<span>${bars(l)}</span>` : ''}</b>${mark(l, s)}</button></li>`).join('')}</ol>
      <h2>开发中</h2><ol class="soon">${CATALOG.filter(l => !l.open).map(l => `<li><em>${l.no}</em>${l.name}</li>`).join('')}</ol>`;
  },

  /* ---------- 复习 ---------- */
  review() {
    const n = Store.due().length;
    if (n) dock.innerHTML = '<button class="big" data-do="review">开始</button>';
    return `<h1 class="count">${n ? `<b>${n}</b>道错题` : '今天没有错题'}</h1>`;
  },

  /* ---------- 我的 ---------- */
  me() {
    const u = Store.data.user, t = Store.totals();
    return `<header class="who"><button class="ava" data-do="who" aria-label="${u ? '改头像和名字' : '微信登录'}">${AVATARS[u ? u.avatar : 'cat']}</button>${u ? `<h1>${esc(u.name)}</h1>` : '<button class="big wxbtn" data-do="who">微信登录</button>'}</header>
      <dl class="nums"><div><dd>${t.days}</dd><dt>学习天数</dt></div><div><dd>${t.finished}</dd><dt>学完课程</dt></div><div><dd>${t.lit}</dd><dt>答对题数</dt></div></dl>
      <div class="sets"><button role="switch" aria-checked="${!Store.data.mute}" data-do="mute">声音<i></i></button><button data-do="restart">清空学习记录</button>${u ? '<button data-do="out">退出登录</button>' : ''}</div>`;
  },

  bind() {
    $$('[data-id]', page).forEach(b => b.onclick = () => this.lesson(b.dataset.id));
    const d = Store.data, act = {
      review: () => { const due = Store.due(); enter('review'); go('review', shuffle(due.slice(0, ROUND))); },
      who: () => d.user ? profile() : login(),
      mute: b => { d.mute = d.mute ? 0 : 1; Store.save(); b.setAttribute('aria-checked', !d.mute); },
      restart: b => { if (b.dataset.sure) { Store.restart(); this.open('me'); } else { b.dataset.sure = 1; b.textContent = '再点一次，清空后找不回来'; } },
      out: () => { d.user = null; Store.save(); this.open('me'); },
    };
    $$('[data-do]').forEach(b => b.onclick = () => act[b.dataset.do](b));
  },
};

/* 登录。小程序里：点按钮走 wx.login 换身份；头像用 open-type="chooseAvatar"，名字用 type="nickname" 的输入框 */
function login() { profile({ name: '新同学', avatar: 'cat' }); }
function profile(fresh) {
  const u = { ...(fresh || Store.data.user) };
  const c = openSheet(`<div class="faces" role="radiogroup" aria-label="头像">${Object.keys(AVATARS).map(k => `<button role="radio" data-a="${k}" aria-checked="${k === u.avatar}" aria-label="${{ girl: '女生', boy: '男生', cat: '小猫' }[k]}">${AVATARS[k]}</button>`).join('')}</div>
    <input id="nick" maxlength="10" aria-label="名字" placeholder="名字" value="${fresh ? '' : esc(u.name)}"><button class="big">完成</button>${fresh ? '<p class="note">演示版，没有连接微信</p>' : ''}`);
  $$('.faces button', c).forEach(b => b.onclick = () => { u.avatar = b.dataset.a; $$('.faces button', c).forEach(x => x.setAttribute('aria-checked', x === b)); });
  $('.big', c).onclick = () => { u.name = $('#nick', c).value.trim() || u.name; Store.data.user = u; Store.save(); App.open('me'); };
}

/* #demo：填一份示例记录，看用了一阵子是什么样。不动真实记录 */
if (DEMO) {
  const d = Store.data, t = Store.today();
  const fill = (id, upto, wrong) => {
    const c = COURSES[id], L = Store.lesson(id), order = c.PARTS.flatMap(p => p.ids), n = order.indexOf(upto);
    order.slice(0, n < 0 ? order.length : n).forEach(i => L.done[i] = 1);
    Object.keys(c.BANK).forEach(k => c.BANK[k].forEach((_, i) => {
      if (id === 'modal' && !['k1', 'k5', 'k2'].includes(k) || id === 'passive' && k === 'k3') return;
      const bad = wrong.includes(`${k}-${i}`); L.ans[`${k}-${i}`] = { ok: !bad };
      if (bad) d.review[`${id}/${k}-${i}`] = { step: 0, due: t };
    }));
  };
  Object.assign(d, { user: { name: '小满', avatar: 'girl' }, asked: 1, review: {}, lessons: {}, days: [t - 9, t - 8, t - 6, t - 3, t - 2, t - 1] });
  fill('tense', '', ['k3-2']); fill('passive', 'sort3', ['k1-2', 'k2-0']); fill('modal', 'push', ['k1-3', 'k2-1']);
}

$$('#tabs button').forEach(b => b.onclick = () => App.open(b.dataset.tab));
addEventListener('hashchange', () => location.reload()); /* 换到 #demo 或换回来，记录要重新读 */
App.open('learn');
