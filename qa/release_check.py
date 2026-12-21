"""Collect verifiable local test evidence. Only synthetic content, never install/reload DSH."""
from concurrent.futures import ThreadPoolExecutor
import argparse,hashlib,json,os,pathlib,re,subprocess,sys,time
from datetime import datetime,timezone
base=pathlib.Path(__file__).resolve().parents[1]
sys.stdout.reconfigure(encoding='utf8')
version=json.loads((base/'package.json').read_text('utf8'))['version']
py=[sys.executable,'-I','qa/host_test.py']
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def run(work):
    name,cmd,image=work
    start=time.monotonic()
    try:
        res=subprocess.run(cmd,cwd=base,timeout=80,capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
        text=res.stdout.decode('utf8','replace').strip()
        rc=res.returncode
        if rc: text+='\n'+res.stderr.decode('utf8','replace').strip()[:2100]
        if not text.startswith('PASS ') or (image and not image.exists()):rc=rc or 1
    except Exception as exc:
        text=str(exc);rc=-1
    record=dict(name=name,result='pass' if rc==0 else 'fail',exit=rc,detail=text,
                seconds=round(time.monotonic()-start,2))
    if image and rc==0:
        record.update(image=image.name,imageSHA256=digest(image))
    print(name,record['result'], (text.split(' ',4)[:4] if not rc else text[-1000:]),flush=True)
    return record

def suite():
    parser=argparse.ArgumentParser()
    parser.add_argument('destination',type=pathlib.Path,help='Separate, local results folder')
    parser.add_argument('--personal',action='store_true',help='Also verify the separate build in the output folder')
    opts=parser.parse_args()
    out=opts.destination.resolve()
    if out==base or base in out.parents:parser.error('Use a separate output folder')
    pics=out/'Violet-Preview';pics.mkdir(exist_ok=True,parents=True)
    stamp=datetime.now(timezone.utc)
    result=out/('Violet-UI-'+version+'-QA-'+stamp.strftime('%Y%m%dT%H%M%S')+'Z.json')
    variants={'public':(base/'lib/client.js',base/'preview.html')}
    if opts.personal:
        variants['host']=(out/f'Violet-Personal-{version}/vh-ui/lib/client.js',out/'Violet-UI-Private.html')
    work=[('state',['node','test.mjs'],None)]
    source={}
    for flavor,(bundle,demo) in variants.items():
        assert bundle.is_file() and demo.is_file(),flavor
        assert (b'data:image/jpeg;base64,' in bundle.read_bytes())==(flavor=='host')
        source[flavor]=dict(client=digest(bundle),preview=digest(demo))
        work+=[(flavor+'-demo',['node','qa/interaction.mjs',str(demo)],None),
               (flavor+'-dispatch-keys',['node','qa/dispatch.mjs',str(demo)],None),
               (flavor+'-registration',py+[str(bundle)],None)]
    scenes=[('dispatch',1400,898),('ledger',1344,855),('inbox',1432,890),('match',1440,910),('read',1440,900),('proof',1440,900),('folio',390,820),('matrix',390,820),('large',1356,928),
         ('mail',1436,882),('post',1440,900),('night',1400,864),('desk',1376,828),('ink',1456,900),
         ('inline',1344,818),('child',1512,900),('reply',1476,890),('return',1580,912),
         ('tight',1056,764),('confirm',1004,792),('compact',1580,930),('toggle',1400,880),
         ('hero',800,650),('resize',1460,856),('post',620,780),('night',1920,1030)]
    for flavor,(bundle,demo) in variants.items():
        seen=set()
        for sc,w,h in scenes:
            if flavor=='public' and opts.personal and sc not in ('inbox','ledger','post','ink','inline','hero','mail','read','matrix'):continue
            key=flavor+'-'+sc+('-%d'%w if sc in seen else '')
            seen.add(sc)
            pic=pics/(key+'.png')
            work.append((key,py+[str(bundle),'--layout','--scene',sc,'--width',str(w),'--height',str(h),'--image',str(pic)],pic))
    with ThreadPoolExecutor(max_workers=2) as executor:
        records=list(executor.map(run,work))
    passed=sum(item['result']=='pass' for item in records)
    info=dict(version=version,started=stamp.isoformat(),synthetic=True,installed=False,
              subject='DSH rc.5 renderer modules in isolated Microsoft Edge',
              sourceSHA256=source,passed=passed,total=len(work),records=records)
    with result.open('x',encoding='utf8') as fp:json.dump(info,fp,ensure_ascii=False,indent=2)
    print('RESULT',passed,'/',len(work),result.name)
    return 0 if passed==len(work) else 1
if __name__=='__main__':sys.exit(suite())
