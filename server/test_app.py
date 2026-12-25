#!/usr/bin/env python3
"""服务端测试：python3 server/test_app.py。微信那边用假的，数据库在内存里。"""
import http.client, json, sys, threading, unittest
from http.server import ThreadingHTTPServer
sys.dont_write_bytecode = True
import app

app.wx_openid = lambda code: 'openid-' + code
app.open_db(':memory:')
srv = ThreadingHTTPServer(('127.0.0.1', 0), app.Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()


def call(method, path, body=None, token=None, raw=None):
    c = http.client.HTTPConnection('127.0.0.1', srv.server_port, timeout=5)
    h = {'Content-Type': 'application/json'}
    if token: h['Authorization'] = 'Bearer ' + token
    c.request(method, path, raw if raw is not None else json.dumps(body) if body is not None else None, h)
    r = c.getresponse(); t = r.read(); c.close()
    return r.status, json.loads(t)


class T(unittest.TestCase):
    def test_login_and_sync(self):
        s, a = call('POST', '/api/login', {'code': 'u1'}); self.assertEqual((s, a['rev'], a['doc']), (200, 0, {}))
        s, r = call('PUT', '/api/doc', {'rev': 0, 'doc': {'days': [1], 'name': '中文'}}, a['token']); self.assertEqual((s, r['rev']), (200, 1))
        s, b = call('POST', '/api/login', {'code': 'u1'}); self.assertEqual((b['rev'], b['doc']['name']), (1, '中文')); self.assertNotEqual(a['token'], b['token'])
        # 旧手机拿着旧版本号来写：拒绝，并把现在的内容给它
        s, r = call('PUT', '/api/doc', {'rev': 0, 'doc': {}}, a['token']); self.assertEqual((s, r['rev'], r['doc']['days']), (409, 1, [1]))
        s, o = call('POST', '/api/login', {'code': 'u2'}); self.assertEqual(o['doc'], {})

    def test_logout_and_delete(self):
        t = call('POST', '/api/login', {'code': 'u3'})[1]['token']; t2 = call('POST', '/api/login', {'code': 'u3'})[1]['token']
        self.assertEqual(call('POST', '/api/logout', {}, t)[0], 200); self.assertEqual(call('GET', '/api/doc', None, t)[0], 401); self.assertEqual(call('GET', '/api/doc', None, t2)[0], 200)
        self.assertEqual(call('DELETE', '/api/me', None, t2)[0], 200); self.assertEqual(call('GET', '/api/doc', None, t2)[0], 401)

    def test_profile(self):
        t = call('POST', '/api/login', {'code': 'u4'})[1]['token']
        self.assertEqual(call('PUT', '/api/me', {'name': ' 小满\n' + 'x' * 20, 'avatar': 'data:image/jpeg;base64,QUJD'}, t)[0], 200)
        u = call('POST', '/api/login', {'code': 'u4'})[1]['user']; self.assertEqual(u, {'name': '小满xxxxxxxx', 'avatar': 'data:image/jpeg;base64,QUJD'})
        self.assertEqual(call('PUT', '/api/me', {'name': 'a', 'avatar': 'fox'}, t)[0], 200); self.assertEqual(call('POST', '/api/login', {'code': 'u4'})[1]['user']['avatar'], 'fox')
        for bad in ('../fox', 'Fox1', 'javascript:alert(1)', 'https://x.com/a.png', 'data:text/html;base64,QUJD', 'data:image/png;base64,' + 'A' * 300000): self.assertEqual(call('PUT', '/api/me', {'name': 'a', 'avatar': bad}, t)[0], 400)

    def test_bad_requests(self):
        t = call('POST', '/api/login', {'code': 'u5'})[1]['token']
        self.assertEqual(call('GET', '/api/doc')[0], 401); self.assertEqual(call('GET', '/api/doc', None, 'x' * 43)[0], 401)
        self.assertEqual(call('PUT', '/api/doc', None, t, raw='{oops')[0], 400); self.assertEqual(call('PUT', '/api/doc', [1], t)[0], 400)
        self.assertEqual(call('PUT', '/api/doc', {'rev': '0', 'doc': {}}, t)[0], 400); self.assertEqual(call('POST', '/api/login', {})[0], 400); self.assertEqual(call('GET', '/api/nope')[0], 404)
        self.assertEqual(call('PUT', '/api/doc', {'rev': 0, 'doc': {'a': 'x' * 270000}}, t)[0], 413)

    def test_expired(self):
        t = call('POST', '/api/login', {'code': 'u6'})[1]['token']; app.db.execute('UPDATE tokens SET expires=1 WHERE hash=?', (app.digest(t),)); self.assertEqual(call('GET', '/api/doc', None, t)[0], 401)

    def test_parallel_writes(self):
        t = call('POST', '/api/login', {'code': 'u7'})[1]['token']; got = []
        ts = [threading.Thread(target=lambda i=i: got.append(call('PUT', '/api/doc', {'rev': 0, 'doc': {'i': i}}, t)[0])) for i in range(12)]
        [x.start() for x in ts]; [x.join() for x in ts]; self.assertEqual(sorted(got), [200] + [409] * 11)


if __name__ == '__main__': unittest.main()
