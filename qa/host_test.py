"""Offline rc.5 test. Uses only a packaged renderer + static frontend libraries.
Run with python -I qa/host_test.py. No DSH processes, application profile or network APIs.
"""
import argparse, http.server, threading, pathlib, runpy, uuid, re, html, sys, os, subprocess, tempfile, json
from contextlib import contextmanager

base=pathlib.Path(__file__).resolve().parent
sys.stdout.reconfigure(encoding='utf-8')
select=runpy.run_path(str(base/'inspect.py'))['select']

def read_one(directory, pattern):
    [(name, data)]=list(select(directory,pattern))
    return name,data

def assets(opts):
    # The rc.5 vendor bootstrap constructs functions at runtime. Scripts are
    # served from the private test fixture only; there are no third-party URLs.
    files={}
    for target in ['vendor','index']:
        name,data=read_one('dsh-web-frontend/dist/assets',target+r'-.*\.js')
        files[name]=data
        if target=='index': boot=name
    packages=['renderer','theme']+(['layout','sidebar','sidebar-right','brand-official','conversation','subagent','context-menu','workspace'] if opts.layout else [])
    reading=opts.layout and opts.scene in ('read','proof','folio','matrix','large')
    if reading:
        import urllib.parse
        chat=read_one('dsh-client-ui-chat/lib',r'client\.js')[1]
        for mark in ('V4vHZW_frame','V4vHZW_column','LOmM4q_userStack','xMeOpW_body','MarkdownText','UserMessageBubble'):
            if mark.encode() not in chat:raise ValueError('Unsupported chat component')
        asset,=re.findall(rb'require\.asset\(`(plugins/@deepseek-ai/dsh-client-ui-chat/assets/running-whale%402x-[a-f0-9]+\.png)`\)',chat)
        file=urllib.parse.unquote(asset.decode().split('/')[-1])
        png=read_one('dsh-client-ui-chat/lib/assets',re.escape(file))[1]
        if not png.startswith(b'\x89PNG'):raise ValueError('Unexpected asset')
        files['running.png']=png
        packages.append('chat')
    # Serve the rc.5 module registrations in one response, in order. No extraction to disk.
    libs=[read_one('dsh-client-ui-'+pkg+'/lib','client.js')[1] for pkg in packages]
    libs.append(read_one('dsh-client-resources/lib','client.js')[1])
    files['modules.js']=b'\n;\n'.join(libs)
    # Only test a compiled local bundle. No access to a configured DSH profile.
    compiled=opts.bundle
    files['plugin.js']=compiled.read_bytes()
    files['test.js']=(base/('layout_test.js' if opts.layout else 'host_test.js')).read_bytes()
    if reading:
        files['test.js']=(base/'reading.js').read_bytes()+b'\n'+files['test.js'].replace(b'require.asset=file=>{',
         b'require.asset=file=>{if(file==="'+asset+b'")return new URL("running.png",location.href).href;')
    extra=''
    if opts.layout:
        for n,d in select('dsh-client-ui-brand-official/lib/assets',r'breach-atlas-.*\.webp'):files[n]=d
        for n,d in select('dsh-web-frontend/dist/assets',r'(?:index|vendor)-.*\.css'):files[n]=d
        for n,d in select('dsh-web-frontend/dist/assets/fonts',r'montserrat-.*\.woff2'):files['fonts/'+n]=d
        extra=''.join(f'<link rel="stylesheet" href="{n}">' for n in sorted(files,reverse=True) if n.endswith('.css'))
        extra+=f'<style>{(base/"layout_test.css").read_text(encoding="utf8")}</style>'
        extra+=f'<meta name="scene" content="{opts.scene}">'
    files['index.html']=('''<!doctype html><meta charset=utf-8><div id="root"></div><div id="sandbox"></div>
    <pre id="report">PENDING</pre><script src="test.js"></script>
    <script src="modules.js"></script>'''+extra+'''<script src="plugin.js"></script>
    <script type="module" src="'''+boot+'''"></script>''').encode()
    return files

@contextmanager
def fixture_server(files):
    token='/'+uuid.uuid4().hex+'/'
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def do_GET(self):
            if self.headers.get('Host')!=f'127.0.0.1:{self.server.server_port}' or not self.path.startswith(token):
                self.send_error(404); return
            key=self.path[len(token):]
            if key not in files: self.send_error(404);return
            self.send_response(200)
            self.send_header('Content-Type',{'.png':'image/png','.html':'text/html','.woff2':'font/woff2','.css':'text/css','.webp':'image/webp'}.get(pathlib.PurePosixPath(key).suffix,'text/javascript')+'; charset=utf-8')
            self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            self.wfile.write(files[key])
    class FixtureServer(http.server.ThreadingHTTPServer):
        request_queue_size=64
    with FixtureServer(('127.0.0.1',0),Handler) as server:
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield f'http://127.0.0.1:{server.server_port}{token}index.html'
        finally: server.shutdown();thread.join()

def test():
    opts=argparse.ArgumentParser()
    opts.add_argument('bundle',type=pathlib.Path,nargs='?',default=base.parent/'lib/client.js')
    opts.add_argument('--layout',action='store_true')
    opts.add_argument('--width',type=int,default=1440)
    opts.add_argument('--height',type=int,default=900)
    opts.add_argument('--scene',choices=['dispatch','ledger','inbox','match','read','proof','folio','matrix','large','mail','hero','night','compact','toggle','resize','desk','ink','post','child','reply','inline','return','tight','confirm'],default='desk')
    opts.add_argument('--image',type=pathlib.Path)
    opts=opts.parse_args()
    if opts.image and (not opts.layout or opts.image.suffix.lower()!='.png' or not opts.image.parent.is_dir()):
        raise ValueError("choose --layout and a PNG inside an existing directory")
    output=['--dump-dom']
    if opts.image:
        with fixture_server(assets(opts)) as url:
            res=subprocess.run(['node',str(base/'frame.mjs'),url,str(opts.width),str(opts.height),str(opts.image.resolve())],
              timeout=55,capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
            print((res.stderr if res.returncode else res.stdout).decode("utf-8","replace")[:1800])
            if res.returncode:return res.returncode
            if not opts.image.is_file():raise RuntimeError('screenshot not created')
            return 0
    edge=pathlib.Path(os.environ['ProgramFiles(x86)'])/'Microsoft/Edge/Application/msedge.exe'
    with fixture_server(assets(opts)) as url, tempfile.TemporaryDirectory(prefix='vh-offline-',dir=base) as tmp:
        result=subprocess.run([str(edge),'--headless','--disable-gpu','--no-first-run','--no-default-browser-check',
                '--disable-extensions','--disable-background-networking','--disable-sync','--no-proxy-server',
                '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-component-update',
                '--user-data-dir='+tmp,'--virtual-time-budget=11000',f'--window-size={opts.width},{opts.height}',*output,url],
                capture_output=True,timeout=55,creationflags=subprocess.CREATE_NO_WINDOW)
        if result.returncode:
            raise RuntimeError('Edge exited with '+str(result.returncode))
        doc=result.stdout.decode('utf8','replace')
        match=re.search(r'<pre id="report">(.*?)</pre>',doc,re.S)
        if not match:raise RuntimeError('missing test marker')
        report=html.unescape(match.group(1))
        print(report[:2450])
        return 0 if report.startswith('PASS ') else 1
if __name__=='__main__':sys.exit(test())
