"""Exercise original rc.5 frontend assets in a disposable, hidden Electron 44.7.0 window.

The daily application is not launched. Only the locally installed runtime components are
copied. The temporary application package contains a new two-file test application.
"""
import argparse,hashlib,json,os,runpy,shutil,struct,subprocess,sys,tempfile,time
from datetime import datetime,timezone
from pathlib import Path
sys.stdout.reconfigure(encoding='utf8')
base=Path(__file__).resolve().parent
root=base.parent
version=json.loads((root/'package.json').read_text('utf8'))['version']
fixtures=runpy.run_path(str(base/'host_test.py'))
installed=Path(os.environ['LOCALAPPDATA'])/'Programs/DeepSeek Harness'
pinned='7be9130b68bbf9e19ab30ae7e388fe08a090632b901bd2b0af1099a537263e71'
def sha(file):
    with file.open('rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
def own_package():
    app={'package.json':b'{"name":"violet-layout-lab","version":"1.0.0","main":"frame.cjs"}',
         'frame.cjs':(base/'electron_frame.cjs').read_bytes()}
    payload=bytearray();files={}
    for name,content in app.items():
        files[name]={'offset':str(len(payload)),'size':len(content)}
        payload+=content
    header=json.dumps({'files':files},separators=(',',':')).encode('utf8')
    padded=header+b'\x00'*(-len(header)%4)
    return struct.pack('<IIII',4,len(padded)+8,len(padded)+4,len(header))+padded+payload
def prepare(path):
    runtime=path/'runtime';runtime.mkdir()
    if (installed/'version').read_text('utf8').strip()!='44.7.0':raise RuntimeError('Expected Electron 44.7.0')
    original='DeepSeek Harness.exe'
    exe=runtime/'Violet-Layout-Lab.exe'
    wanted=(original,'chrome_100_percent.pak','chrome_200_percent.pak','d3dcompiler_47.dll','dxcompiler.dll','dxil.dll',
        'ffmpeg.dll','icudtl.dat','resources.pak','snapshot_blob.bin','v8_context_snapshot.bin',
        'vk_swiftshader.dll','vulkan-1.dll','locales/en-US.pak','locales/zh-CN.pak')
    for name in wanted:
        src=installed/name
        if not src.is_file() or src.resolve()!=src.absolute():raise ValueError('Expected a local runtime component: '+name)
        dest=exe if name==original else runtime/name
        dest.parent.mkdir(exist_ok=True)
        shutil.copyfile(src,dest)
    if sha(exe)!=pinned:raise RuntimeError('Unexpected host version')
    (runtime/'resources').mkdir()
    (runtime/'resources/app.asar').write_bytes(own_package())
    return exe
def main():
    cases={'dispatch':(1400,898),'ledger':(1344,855),'inbox':(1432,890),'match':(1440,910),
           'read':(1440,900),'proof':(1440,900),'folio':(390,820),'matrix':(390,820),'large':(1356,928),
           'mail':(1436,882),'post':(1440,900),'ink':(1440,900),'inline':(1344,818),'compact':(1580,930),'night':(1360,866),
           'return':(1580,912),'tight':(1056,764),'toggle':(1400,880),'child':(1512,900),'reply':(1476,890),
           'hero':(800,650),'desk':(1376,828),'confirm':(1004,792)}
    parser=argparse.ArgumentParser()
    parser.add_argument('destination',type=Path)
    parser.add_argument('--scenes',nargs='+',default=['post'],choices=cases)
    parser.add_argument('--personal',action='store_true')
    opts=parser.parse_args()
    out=opts.destination.resolve()
    if out==root or root in out.parents or installed in [out,*out.parents]:
        parser.error('Use a results folder outside the source tree and installation')
    dest=out/'Violet-Preview';dest.mkdir(exist_ok=True,parents=True)
    flavor='personal' if opts.personal else 'public'
    bundle=(out/f'Violet-Personal-{version}/vh-ui/lib/client.js') if opts.personal else root/'lib/client.js'
    if (b'data:image/jpeg;base64,' in bundle.read_bytes())!=opts.personal:raise ValueError('Unexpected artwork build')
    results=[];original=installed/'resources/app.asar'
    before=sha(original);now=datetime.now(timezone.utc)
    with tempfile.TemporaryDirectory(prefix='vh-electron-',dir=base) as tmp:
        lab=Path(tmp).resolve()
        if lab.parent!=base or not lab.name.startswith('vh-electron-'):raise ValueError('Unexpected test location')
        exe=prepare(lab)
        for sc in dict.fromkeys(opts.scenes):
            print('Testing',sc,flush=True)
            loc=lab/sc;loc.mkdir()
            for n in ('home','local','roaming','tmp','cache','logs','crash','data'):(loc/n).mkdir()
            width,height=cases[sc]
            spec=argparse.Namespace(bundle=bundle,scene=sc,layout=True)
            assets=fixtures['assets'](spec)
            with fixtures['fixture_server'](assets) as url:
                env={k:os.environ[k] for k in ('SYSTEMROOT','WINDIR','COMSPEC')}
                env.update(USERPROFILE=str(loc/'home'),HOME=str(loc/'home'),APPDATA=str(loc/'roaming'),
                    LOCALAPPDATA=str(loc/'local'),TEMP=str(loc/'tmp'),TMP=str(loc/'tmp'),PATH=str(Path(os.environ['WINDIR'])/'System32'),
                    VH_ORIGIN=url,VH_CASE=str(loc),VH_WIDTH=str(width),VH_HEIGHT=str(height))
                start=time.monotonic()
                rc=subprocess.run([exe,'--lang=zh-CN','--disable-background-networking','--user-data-dir='+str(loc/'data')],
                    cwd=loc,env=env,timeout=40,capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
            report=loc/'result.json'
            data=json.loads(report.read_text('utf8')) if report.is_file() else dict(ok=False,error='No verdict file')
            data.update(scene=sc,exit=rc.returncode,elapsed=round(time.monotonic()-start,2));results.append(data)
            if rc.returncode or not data.get('ok') or not (loc/'frame.png').is_file():
                data['ok']=False
                print('FAIL',sc,data,rc.stderr.decode('utf8','replace')[:360],flush=True);break
            frame=dest/f'electron-{flavor}-{sc}.png'
            shutil.copyfile(loc/'frame.png',frame)
            data.update(file=frame.name,sha256=sha(frame))
            print('PASS',sc,data['electron'],data['viewport'],data['report'].split(' ')[4],'checks',flush=True)
    same=sha(original)==before
    success=bool(results) and all(r['ok'] for r in results) and same
    audit=out/f'Violet-UI-{version}-Electron-{flavor}-{now.strftime("%Y%m%dT%H%M%S")}Z.json'
    with audit.open('x',encoding='utf8') as stream:
        json.dump(dict(version=version,started=now.isoformat(),synthetic=True,fullDesktop=False,hostArchiveUnchanged=same,
            clientSHA256=sha(bundle),ok=success,results=results),stream,ensure_ascii=False,indent=2)
    print('Archive unchanged',same,'report',audit.name)
    return 0 if success else 1
if __name__=='__main__':sys.exit(main())
