"""Capture a theme-off/theme-on pair from the same rc.5 frame; both keep the agent widget."""
from pathlib import Path
import argparse,runpy,sys,subprocess,json
base=Path(__file__).resolve().parent
root=base.parent
fixture=runpy.run_path(str(base/'host_test.py'))
parser=argparse.ArgumentParser()
parser.add_argument('folder',type=Path)
parser.add_argument('--personal',action='store_true')
args=parser.parse_args()
folder=args.folder.resolve()
if folder==root or root in folder.parents:parser.error('Choose a folder outside the source tree')
version=json.loads((root/'package.json').read_text('utf8'))['version']
bundle=(folder/f'Violet-Personal-{version}/vh-ui/lib/client.js') if args.personal else root/'lib/client.js'
flavor='private' if args.personal else 'public'
gallery=folder/'Violet-Preview'
gallery.mkdir(parents=True,exist_ok=True)
for scene in ['post','night','mail','read','inbox']:
    data=fixture['assets'](argparse.Namespace(bundle=bundle,scene=scene,layout=True))
    with fixture['fixture_server'](data) as url:
        cmd=['node',str(base/'pair.mjs'),url,str(gallery/f'pair-{flavor}-{scene}'),scene]
        result=subprocess.run(cmd,timeout=38,capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
        print((result.stderr if result.returncode else result.stdout).decode('utf8','replace')[:1200])
        if result.returncode:sys.exit(result.returncode)
