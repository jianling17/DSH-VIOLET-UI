"""Filesystem controls for personal builds. Only synthetic bytes, no real artwork."""
from pathlib import Path
import tempfile,subprocess,shutil,os,json,hashlib
root=Path(__file__).resolve().parents[1]
sha=lambda file:hashlib.sha256(file.read_bytes()).hexdigest()
version=json.loads((root/'package.json').read_bytes())['version']
with tempfile.TemporaryDirectory(prefix='vh-privacy-',dir=root/'qa') as d:
    tmp=Path(d).resolve()
    if tmp.parent!=root/'qa' or not tmp.name.startswith('vh-privacy-'):raise ValueError('Unexpected lab path')
    repo=tmp/'project'
    repo.mkdir()
    shutil.copytree(root/'src',repo/'src')
    (repo/'lib').mkdir()
    for name in ['lib/index.js','build.mjs','package.json','cordis.patch.yml']:
        shutil.copyfile(root/name,repo/name)
    sample=tmp/'synthetic.jpg'
    sample.write_bytes(b'\xff\xd8\xff\xd9')
    public=[repo/'preview.html',repo/'lib/client.js']
    def run(path=None,error=None):
        cmd=['node','build.mjs']+(['--personal',str(path)] if path else [])
        cp=subprocess.run(cmd,cwd=repo,env={**os.environ,'VIOLET_ART':str(sample)},capture_output=True,timeout=15)
        if error:
            if cp.returncode==0 or error not in cp.stderr.decode('utf8','replace'):raise AssertionError(cp.stderr[:650])
        elif cp.returncode:raise AssertionError(cp.stderr[:650])
    run()
    original=[sha(f) for f in public]
    run(repo/'hidden.html','outside the source tree')
    run(tmp/'personal.png','outside the source tree')
    protected=tmp/'unrelated.html'
    protected.write_bytes(b'not a preview')
    run(protected,'Not an existing private Violet preview')
    linked=tmp/'hardlinked.html'
    os.link(protected,linked)
    run(linked,'Refusing linked build target')
    if protected.read_bytes()!=b'not a preview':raise AssertionError('Existing data changed')
    if (repo/'hidden.html').exists() or (tmp/'personal.png').exists():raise AssertionError('Unexpected output')
    private=tmp/'personal.html'
    run(private)
    runtime=tmp/f'Violet-Personal-{version}/vh-ui/lib/client.js'
    first=[sha(private),sha(runtime)]
    if any(b'data:image/jpeg;base64,' not in f.read_bytes() for f in (private,runtime)):
        raise AssertionError('Illustration missing')
    run(private)
    if first!=[sha(private),sha(runtime)] or original!=[sha(f) for f in public]:
        raise AssertionError('Rebuild differs')
    if any(b'data:image/jpeg;base64,' in f.read_bytes() for f in public):raise AssertionError('Photograph in source')
    print('PASS personal output separation, extension, existing page, hard link, valid build, repeatability, public bytes')
