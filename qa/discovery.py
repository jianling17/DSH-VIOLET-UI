"""Test rc.5 client-module discovery in a disposable directory. No user profile."""
from pathlib import Path
import argparse,os,json,runpy,shutil,re,hashlib,tempfile,subprocess,sys
qa=Path(__file__).resolve().parent
root=qa.parent
select=runpy.run_path(str(qa/'inspect.py'))['select']
modules=('cosmokit','cordis','cordis-plugin-loader','dsh-client-modules')
pins={
  "cosmokit/package.json": "7825705f990d7b54c6d1216da86eaf8c6a795274834be83dc0d976bbd929f9da",
  "cosmokit/lib/index.js": "ba44c0871656e4c7cac2c3c8a2ff644e0d2eb9d6bda7f6355866d686d513268e",
  "cordis/package.json": "70be1056619663339433309474b1e6a2307088097af3cb082afe4b5ca2021b26",
  "cordis/lib/index.js": "627409afa06a265f7253200d3bc4648e88805c39fd3768568eb9b9518a31fe8f",
  "cordis-plugin-loader/package.json": "af17686b3c2ec43cbeb9d918c7713db1d337b7b4ed70754d475eafa38a944751",
  "cordis-plugin-loader/lib/index.js": "4f0a93a1ef5bb09bd6e1c64b30df11be25efd46c316b9505c5ddf308974367a6",
  "dsh-client-modules/package.json": "29761cec4a37c31213be1cc7fe86840c30702e11007d279aa15951dc45ecd425",
  "dsh-client-modules/lib/index.js": "594dd2f17bd7f206b880c5657270343e37da66b27af40124525114ad1c3edadb",
  "dsh-client-modules/lib/client.js": "fc491b97b5d923446faf9ebff238dba6d1f8a55b03e8bf71bea90355ee33bec6"
}
def sha(data):return hashlib.sha256(data).hexdigest()
def collect():
    result={}
    for mod in modules:
        for item in (('package.json','lib/index.js','lib/client.js') if mod=='dsh-client-modules'
                   else ('package.json','lib/index.js')):
            folder,_,name=(mod+'/'+item).rpartition('/')
            [(_,content)]=select(folder,re.escape(name))
            result[mod+'/'+item]=content
        info=json.loads(result[mod+'/package.json'])
        if info.get('name')!='@deepseek-ai/'+mod:raise ValueError('Unexpected package')
    if json.loads(result['dsh-client-modules/package.json'])['version']!='0.2.2-rc.5':
        raise ValueError('Only desktop rc.5 is supported')
    return result

def run():
    p=argparse.ArgumentParser()
    p.add_argument('--identify',action='store_true',help='Only display local module fingerprints')
    p.add_argument('--personal',type=Path,help='Folder containing a previously built personal copy')
    p.add_argument('--evidence',type=Path,help='Write a new report outside the source tree')
    args=p.parse_args()
    version=json.loads((root/'package.json').read_bytes())['version']
    static=collect()
    actual={key:sha(b) for key,b in static.items()}
    if args.identify:
        print(json.dumps(actual,indent=2))
        return
    if actual!=pins:raise ValueError('Unrecognized rc.5 runtime modules. Check before running.')
    helpers=runpy.run_path(str(qa/'profile_fixture.py'))
    extra=helpers['collect']()
    if helpers['fingerprint'](extra)!=helpers['pin']:raise ValueError('Unrecognized profile fixture')
    if args.evidence:
        report=args.evidence.resolve()
        if root in report.parents or report.suffix!='.json' or not report.parent.is_dir() or report.exists():
            p.error('Pick a new JSON filename in a pre-existing folder outside the project')
    node=shutil.which('node')
    if not node:raise RuntimeError('Node 24 required')
    targets={'public':root}
    if args.personal:targets['personal']=args.personal.resolve()/f'Violet-Personal-{version}'/'vh-ui'
    evidence=dict(version=version,fixture=True,fullDesktop=False,profileHash=helpers['pin'],modules=actual,checks={})
    for key,source in targets.items():
        with tempfile.TemporaryDirectory(dir=qa,prefix='local-registry-') as location:
            tmp=Path(location).resolve()
            if tmp.parent!=qa or not tmp.name.startswith('local-registry-'):raise ValueError('Invalid sandbox')
            def write(name,blob):
                out=tmp/name
                if tmp not in out.resolve().parents:raise ValueError('Bad fixture path')
                out.parent.mkdir(parents=True,exist_ok=True)
                with out.open('xb') as f:f.write(blob)
            write('package.json',b'{"type":"module","name":"violet-qa","private":true}')
            # Keep Node's ancestor search for both the carrier and plugin inside the test tree.
            write('profile/host/package.json',b'{"type":"module","private":true,"name":"fixture-host"}')
            write('profile/package.json',b'{"type":"module","name":"violet-qa-profile","private":true}')
            write('profile/discovery.mjs',(qa/'discovery.mjs').read_bytes())
            for name,blob in static.items():write('node_modules/@deepseek-ai/'+name,blob)
            for name,blob in extra.items():write('node_modules/'+name,blob)
            for name in ('package.json','cordis.patch.yml','lib/index.js','lib/client.js'):
                file=source/name
                if file.resolve()!=file.absolute():raise ValueError('Linked fixture file')
                data=file.read_bytes()
                if name!='lib/client.js' and data!=(root/name).read_bytes():raise ValueError('Wrong host entry')
                write('profile/node_modules/vh-ui/'+name,data)
            env={k:os.environ[k] for k in ('SystemRoot','WINDIR','COMSPEC') if k in os.environ}
            env.update(HOME=str(tmp),USERPROFILE=str(tmp),APPDATA=str(tmp),LOCALAPPDATA=str(tmp),
                       TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
            cmd=[node,'--permission','--allow-fs-read='+str(tmp),'--allow-fs-write='+str(tmp),
                 '--no-addons','profile/discovery.mjs']
            proc=subprocess.run(cmd,cwd=tmp,env=env,capture_output=True,timeout=25,
                           creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
            if proc.returncode:
                print((proc.stdout+proc.stderr).decode('utf8','replace')[:1900])
                sys.exit(proc.returncode)
            row=json.loads(proc.stdout.decode('utf8').strip().splitlines()[-1])
            if not row.get('ok') or row.get('clientSHA256')!=sha((source/'lib/client.js').read_bytes()):
                raise ValueError('Mismatch in loaded bundle')
            evidence['checks'][key]=row
            print('PASS',key,' '.join(row['steps']))
        if tmp.exists():raise ValueError('Fixture still exists')
    if args.evidence:
        with report.open('x',encoding='utf8') as f:json.dump(evidence,f,indent=2)
if __name__=='__main__':run()
