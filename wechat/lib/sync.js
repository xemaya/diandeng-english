/* 登录和同步。登录用 wx.login 换服务器的凭证；记录改了以后隔几秒传一次 */
const { HOST } = require('./config'), Store = require('./store');
const TOKEN = 'diandeng-token';
let token = wx.getStorageSync(TOKEN) || '', rev = 0, timer = null, busy = false, dirty = false;

const call = (method, path, data) => new Promise((ok, no) => wx.request({
  url: HOST + path, method, data, timeout: 10000,
  header: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}),
  success: r => (r.statusCode < 300 ? ok(r.data) : no({ status: r.statusCode, data: r.data })),
  fail: () => no({ status: 0 }),
}));
const setToken = t => { token = t; if (t) wx.setStorageSync(TOKEN, t); else wx.removeStorageSync(TOKEN); };

async function login() {
  const { code } = await new Promise((success, fail) => wx.login({ success, fail }));
  const r = await call('POST', '/api/login', { code });
  setToken(r.token); rev = r.rev;
  Store.merge(r.doc || {});
  Store.data.user = r.user || { name: '', avatar: '' };
  Store.save();
  return Store.data.user;
}
/* 凭证失效就当没登录，手机里的记录还在 */
const lost = e => { if (e.status === 401) { setToken(''); Store.data.user = null; Store.save(); } };

async function push() {
  if (!token || busy) { dirty = busy; return; }
  busy = true; dirty = false;
  try {
    for (let i = 0; i < 3; i++) {
      try { rev = (await call('PUT', '/api/doc', { rev, doc: Store.doc() })).rev; break; }
      catch (e) { if (e.status !== 409) throw e; Store.merge(e.data.doc); rev = e.data.rev; } /* 另一台手机先传了：合并再传 */
    }
  } catch (e) { lost(e); }
  busy = false;
  if (dirty) later();
}
const later = () => { if (!token) return; clearTimeout(timer); timer = setTimeout(push, 3000); };
Store.onSave = later;

module.exports = {
  login, push: () => { clearTimeout(timer); return push(); },
  async pull() { if (!token) return; try { const r = await call('GET', '/api/doc'); Store.merge(r.doc || {}); rev = r.rev; } catch (e) { lost(e); } },
  async profile(user) { Store.data.user = user; Store.save(); await call('PUT', '/api/me', user); },
  async out() { await this.push(); call('POST', '/api/logout').catch(() => {}); setToken(''); rev = 0; Store.data.user = null; Store.save(); },
};
