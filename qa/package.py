"""Deterministic allowlisted delivery. Personal JPEG never enters the source zip."""
from pathlib import Path
import argparse,base64,hashlib,json,zipfile,re
root=Path(__file__).resolve().parents[1]
version=json.loads((root/'package.json').read_text('utf8'))['version']
runtime=['package.json','cordis.patch.yml','lib/index.js','lib/client.js']
source=runtime+['.gitattributes','.gitignore','README.md','build.mjs','test.mjs','preview.html']
source+=['src/'+n for n in (
 'agents.css','client.js','core.js','demo.css','demo.html','demo.js',
 'icons.js','letters.css','letters.js','post.js','post.css','seal.svg','stamp.svg','ui.js','reading.css')]
source+=['qa/'+n for n in ('inspect.py','edge.mjs','interaction.mjs','dispatch.mjs','host_test.js','host_test.py',
                            'layout_test.js','layout_test.css','reading.js','frame.mjs','package.py','release_check.py','electron_check.py','electron_frame.cjs',
                            'discovery.py','discovery.mjs','profile_fixture.py','privacy.py','pair.mjs','pair.py')]
parser=argparse.ArgumentParser()
parser.add_argument('destination',type=Path)
parser.add_argument('--personal',action='store_true',help='Only package a previously built private copy')
args=parser.parse_args()
out=args.destination.resolve()
if root==out or root in out.parents:parser.error('Keep distribution outside the source tree')
out.mkdir(exist_ok=True,parents=True)
base=out/f'Violet-Personal-{version}/vh-ui' if args.personal else root
names=runtime if args.personal else source
extra='-Private' if args.personal else ''
dest=out/f'Violet-Harness-UI-{version}{extra}.zip'
def safe_read(base,name):
    file=base/name
    if file.resolve()!=file.absolute() or not file.is_file():raise ValueError('Expected regular file: '+name)
    return file.read_bytes()
blobs={name:safe_read(base,name) for name in sorted(names)}
image_pattern=rb'data:image/jpeg;base64,([a-zA-Z0-9+/=]+)'
for name,data in blobs.items():
    if re.search(rb'wxid_[a-zA-Z0-9]{6,}|[cC]:[\\/]+Users[\\/]+\d+',data):raise ValueError(name)
    if args.personal and name=='lib/client.js':
        images=re.findall(image_pattern,data)
        if len(images)!=1 or not base64.b64decode(images[0],validate=True).startswith(b'\xff\xd8'):
            raise ValueError('Private build must contain exactly one personal JPEG')
        if data.replace(b'data:image/jpeg;base64,'+images[0],b'')==data:raise ValueError(name)
        pub=safe_read(root,name)
        converted=pub.replace(b'"personal":false',b'"personal":true',1)
        converted=re.sub(rb'("art":")data:image/svg\+xml;base64,[a-zA-Z0-9+/=]+',lambda m:m[1]+b'data:image/jpeg;base64,'+images[0],converted,count=1)
        if converted!=data:raise ValueError('Private code differs from source outside the artwork slot')
    else:
        if re.search(rb'data:image/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]{16,}|/9j/[A-Za-z0-9+/]{64,}',data):raise ValueError(name)
        if args.personal and data!=safe_read(root,name):raise ValueError('Private runtime mismatch: '+name)
with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
    for name,blob in blobs.items():
        z.writestr(zipfile.ZipInfo('vh-ui/'+name,(2026,12,21,0,0,0)),blob,compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(dest,'r') as z:
    if z.testzip() is not None or z.namelist()!=['vh-ui/'+n for n in blobs] or \
      any(z.read('vh-ui/'+n)!=b for n,b in blobs.items()):raise IOError('Zip verification failed')
print('PASS',len(blobs),'files',dest.name,hashlib.sha256(dest.read_bytes()).hexdigest())
