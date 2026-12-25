#!/usr/bin/env python3
"""本机开发：python3 tools/dev.py，打开 http://localhost:8812/tools/mp.html
静态文件加上真的服务端代码；微信登录换成假的（code 当 openid），数据库放在内存里。"""
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'server')); sys.dont_write_bytecode = True
import app
app.wx_openid = lambda code: 'openid-' + code
app.open_db(':memory:')

class Dev(app.Handler, SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): SimpleHTTPRequestHandler.__init__(self, *a, directory=ROOT, **k)
    def do_GET(self): return self.api() if self.path.startswith('/api/') else SimpleHTTPRequestHandler.do_GET(self)
    def end_headers(self):
        if not self.path.startswith('/api/'): self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    do_HEAD = SimpleHTTPRequestHandler.do_HEAD

ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 8812))), Dev).serve_forever()
