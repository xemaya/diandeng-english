#!/usr/bin/env python3
"""点灯英语的服务端：微信登录、学习记录同步。只用 Python 自带的库，数据在一个 SQLite 文件里。

环境变量：WX_APPID、WX_SECRET（微信后台拿），DATA_DIR（放数据库），PORT。
前面由 nginx 接 HTTPS；配音是静态文件，nginx 直接给，不经过这里。
"""
import hashlib, json, os, re, secrets, sqlite3, sys, threading, time, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

APPID, SECRET = os.environ.get('WX_APPID', ''), os.environ.get('WX_SECRET', '')
DATA = os.environ.get('DATA_DIR', '.')
MAX_DOC, MAX_AVATAR, TOKEN_DAYS = 256 * 1024, 200 * 1024, 90
AVATAR = re.compile(r'^(?:[a-z]{2,12}|data:image/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$')  # 自带形象的名字，或一张图
lock = threading.Lock()
db = None


class Err(Exception):
    def __init__(self, status, body=None): self.status, self.body = status, body or {}


def open_db(path):
    global db
    db = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
    db.executescript('''PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;
      CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, openid TEXT UNIQUE NOT NULL, name TEXT NOT NULL DEFAULT '', avatar TEXT NOT NULL DEFAULT '', doc TEXT NOT NULL DEFAULT '{}', rev INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, seen INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS tokens(hash TEXT PRIMARY KEY, user INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS tokens_user ON tokens(user);''')


def one(sql, *a):
    return db.execute(sql, a).fetchone()


def wx_openid(code):
    """拿 wx.login 的 code 换用户的 openid。session_key 用不到，不保存。"""
    if not (APPID and SECRET): raise Err(503, {'error': 'wechat_not_configured'})
    q = urllib.parse.urlencode({'appid': APPID, 'secret': SECRET, 'js_code': code, 'grant_type': 'authorization_code'})
    try:
        with urllib.request.urlopen('https://api.weixin.qq.com/sns/jscode2session?' + q, timeout=6) as r: d = json.load(r)
    except Exception: raise Err(502, {'error': 'wechat_unreachable'}) from None  # 不带原始错误，里面有密钥
    if not d.get('openid'):
        print('code2session errcode', d.get('errcode'), file=sys.stderr, flush=True)
        raise Err(401 if d.get('errcode') in (40029, 40163) else 502, {'error': 'wechat_refused'})
    return d['openid']


def digest(t): return hashlib.sha256(t.encode()).hexdigest()


def login(body):
    code = body.get('code')
    if not isinstance(code, str) or not 1 <= len(code) <= 200: raise Err(400)
    openid, now, token = wx_openid(code), int(time.time()), secrets.token_urlsafe(32)
    with lock:
        db.execute('INSERT INTO users(openid,created,seen) VALUES(?,?,?) ON CONFLICT(openid) DO UPDATE SET seen=excluded.seen', (openid, now, now))
        uid, name, avatar, doc, rev = one('SELECT id,name,avatar,doc,rev FROM users WHERE openid=?', openid)
        db.execute('DELETE FROM tokens WHERE expires<?', (now,))
        db.execute('INSERT INTO tokens VALUES(?,?,?)', (digest(token), uid, now + TOKEN_DAYS * 86400))
    return {'token': token, 'user': {'name': name, 'avatar': avatar}, 'doc': json.loads(doc), 'rev': rev}


def who(headers):
    m = re.fullmatch(r'Bearer ([\w-]{20,100})', headers.get('Authorization', ''))
    row = m and one('SELECT user FROM tokens WHERE hash=? AND expires>?', digest(m[1]), int(time.time()))
    if not row: raise Err(401)
    return row[0], digest(m[1])


def get_doc(uid, _):
    doc, rev = one('SELECT doc,rev FROM users WHERE id=?', uid)
    return {'doc': json.loads(doc), 'rev': rev}


def put_doc(uid, body):
    doc, rev = body.get('doc'), body.get('rev')
    if not isinstance(doc, dict) or not isinstance(rev, int): raise Err(400)
    text = json.dumps(doc, ensure_ascii=False, separators=(',', ':'))
    if len(text.encode()) > MAX_DOC: raise Err(413)
    with lock:
        n = db.execute('UPDATE users SET doc=?, rev=rev+1, seen=? WHERE id=? AND rev=?', (text, int(time.time()), uid, rev)).rowcount
        cur = get_doc(uid, None)
    if not n: raise Err(409, cur)  # 别的手机先改过，让它合并了再来
    return {'rev': cur['rev']}


def put_me(uid, body):
    name, avatar = body.get('name'), body.get('avatar', '')
    if not isinstance(name, str) or not isinstance(avatar, str): raise Err(400)
    name = re.sub(r'[\x00-\x1f]', '', name).strip()[:10]
    if avatar and (len(avatar) > MAX_AVATAR or not AVATAR.match(avatar)): raise Err(400)
    with lock: db.execute('UPDATE users SET name=?, avatar=? WHERE id=?', (name, avatar, uid))
    return {}


def delete_me(uid, _):
    with lock:
        db.execute('DELETE FROM tokens WHERE user=?', (uid,)); db.execute('DELETE FROM users WHERE id=?', (uid,))
    return {}


AUTHED = {('GET', '/api/doc'): get_doc, ('PUT', '/api/doc'): put_doc, ('PUT', '/api/me'): put_me, ('DELETE', '/api/me'): delete_me}


class Handler(BaseHTTPRequestHandler):
    protocol_version, server_version, sys_version, timeout = 'HTTP/1.1', 'english', '', 15

    def api(self):
        path = self.path.split('?')[0]
        try:
            n = int(self.headers.get('Content-Length') or 0)
            if n > MAX_DOC + MAX_AVATAR: self.close_connection = True; raise Err(413)
            raw = self.rfile.read(n) if n else b''
            try: body = json.loads(raw) if raw else {}
            except ValueError: raise Err(400) from None
            if not isinstance(body, dict): raise Err(400)
            key = (self.command, path)
            if key == ('GET', '/api/health'): one('SELECT 1'); out = {'ok': True, 'wechat': bool(APPID and SECRET)}
            elif key == ('POST', '/api/login'): out = login(body)
            elif key == ('POST', '/api/logout'):
                _, h = who(self.headers)
                with lock: db.execute('DELETE FROM tokens WHERE hash=?', (h,))
                out = {}
            elif key in AUTHED: out = AUTHED[key](who(self.headers)[0], body)
            else: raise Err(404)
            self.reply(200, out)
        except Err as e: self.reply(e.status, e.body)
        except (sqlite3.Error, OSError) as e:
            print('error', type(e).__name__, e, file=sys.stderr, flush=True); self.reply(503, {'error': 'busy'})

    def reply(self, status, body):
        b = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)

    do_GET = do_POST = do_PUT = do_DELETE = api
    def log_message(self, *a): pass


if __name__ == '__main__':
    open_db(os.path.join(DATA, 'english.db'))
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 8791))), Handler).serve_forever()
