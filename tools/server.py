#!/usr/bin/env python3
"""管理线上服务器。服务器没开 SSH，命令走阿里云的云助手（aliyun CLI）。

python3 tools/server.py check          线上的 app.py 和本地一不一样、服务正不正常（只读）
python3 tools/server.py deploy         更新 app.py 并重启；起不来会自动退回上一版
python3 tools/server.py run 脚本.sh     在服务器上以 root 跑一段 shell

先设环境变量：ES_INSTANCE（轻量服务器的实例 ID，必填）、ES_PROFILE（aliyun CLI 的 profile）、ES_REGION（默认 cn-hangzhou）。
脚本内容会留在阿里云的命令记录里，密钥不要写进去。
"""
import base64, gzip, hashlib, json, os, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP, SVC, HEALTH = '/opt/english-street/app.py', 'english-street', 'curl -s -m 5 http://127.0.0.1:8791/api/health'


def aliyun(*args):
    region = os.environ.get('ES_REGION', 'cn-hangzhou')
    cmd = ['aliyun', 'swas-open', *args, '--RegionId', region, '--region', region]
    if os.environ.get('ES_PROFILE'): cmd += ['--profile', os.environ['ES_PROFILE']]
    for _ in range(3):  # 接口偶尔断开，重试
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        try: return json.loads(r.stdout)
        except ValueError: time.sleep(2)
    sys.exit((r.stderr or r.stdout)[:600])


def run(script, timeout=60):
    inst = os.environ.get('ES_INSTANCE') or sys.exit('先设 ES_INSTANCE')
    d = aliyun('RunCommand', '--InstanceId', inst, '--Name', 'english-street', '--Type', 'RunShellScript', '--CommandContent', script, '--Timeout', str(timeout))
    job = d.get('InvokeId') or sys.exit(str(d)[:500])
    for _ in range(timeout // 2 + 10):
        time.sleep(2)
        r = aliyun('DescribeInvocationResult', '--InstanceId', inst, '--InvokeId', job).get('InvocationResult', {})
        if r.get('InvocationStatus') in ('Success', 'Failed', 'Timeout', 'Stopped', 'PartialFailed'):
            out = r.get('Output') or ''
            try: out = base64.b64decode(out, validate=True).decode('utf-8', 'replace')
            except ValueError: pass
            return r['InvocationStatus'] == 'Success', out.strip()
    return False, '等不到结果，任务号 ' + job


def main(what='', *rest):
    code = (ROOT / 'server/app.py').read_bytes(); sha = hashlib.sha256(code).hexdigest()
    if what == 'check':
        ok, out = run(f'sha256sum {APP} | cut -c1-64; systemctl is-active {SVC}; {HEALTH}; echo; df -h / | tail -1')
        print(out); print('app.py', '一样' if sha in out else '不一样，要 deploy')
    elif what == 'deploy':
        ok, out = run(f'''set -e
[ "$(sha256sum {APP} | cut -c1-64)" = {sha} ] && {{ echo "已经是这一版，没有重启"; {HEALTH}; exit 0; }}
echo {base64.b64encode(gzip.compress(code)).decode()} | base64 -d | gunzip > {APP}.new
[ "$(sha256sum {APP}.new | cut -c1-64)" = {sha} ]
cp {APP} {APP}.prev; mv {APP}.new {APP}; systemctl restart {SVC}; sleep 2
{HEALTH} | grep -q '"ok": true' && {{ echo "已更新"; {HEALTH}; exit 0; }}
cp {APP}.prev {APP}; systemctl restart {SVC}; echo "新版起不来，已退回上一版"; journalctl -u {SVC} -n 15 --no-pager; exit 1''')
        print(out)
    elif what == 'run' and rest: ok, out = run(Path(rest[0]).read_text()); print(out)
    else: sys.exit(__doc__)
    sys.exit(0 if ok else 1)


if __name__ == '__main__': main(*sys.argv[1:])
