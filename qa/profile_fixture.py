"""Collect only the rc.5 modules that parse package manifests and patch lists.
No user profile or runtime installed. The original default bundle lists are input data.
"""
from pathlib import Path
import runpy,json,hashlib,re,struct
archive=runpy.run_path(str(Path(__file__).parent/'inspect.py'))['archive']
pin='538c22639d5d882abc5eeb3f0952d0d8b4c85a156d4e6763b1a1261e424a97ea'
def collect():
    with archive.open('rb') as fp:
        _,skip,_,size=struct.unpack('<IIII',fp.read(16))
        node=json.loads(fp.read(size))['files']['dsh']['files']['node_modules']
        result={}
        def copy(name):
            if not re.fullmatch(r'[@a-zA-Z0-9._/-]+',name) or '..' in name:raise ValueError('Unexpected module name')
            meta=node
            for sub in name.split('/'):meta=meta['files'][sub]
            fp.seek(8+skip+int(meta['offset']))
            data=fp.read(meta['size'])
            if len(data)!=meta['size']:raise ValueError('Short read')
            result[name]=data
            return data
        for name in ('dsh-app-boot','dsh-home-paths','dsh-official-bundles','dsh-native-command','dsh-atomic-write',
                     'dsh-launch-environment','cordis-plugin-group'):
            for filename in ('package.json','lib/index.js'):copy('@deepseek-ai/'+name+'/'+filename)
        for name in ('dsh-base','dsh-web-app'):
            pkg='@deepseek-ai/'+name+'/'
            layers=json.loads(copy(pkg+'package.json'))['dsh']['bundle']['patch']
            for f in layers if isinstance(layers,list) else [layers]:
                if not re.fullmatch(r'\./(?:presets/)?[\w.-]+\.yml',f):raise ValueError('Unexpected bundle path')
                copy(pkg+f[2:])
        for f in ['js-yaml/package.json','js-yaml/dist/js-yaml.mjs','resolve.exports/package.json',
                  'resolve.exports/dist/index.mjs','semver/package.json','semver/index.js']:copy(f)
        for folder in ('classes','functions','internal','ranges'):
            for f in node['files']['semver']['files'][folder]['files']:
                if re.fullmatch(r'[\w-]+\.js',f):copy('semver/'+folder+'/'+f)
    return result
def fingerprint(blobs):
    return hashlib.sha256(json.dumps({k:hashlib.sha256(v).hexdigest() for k,v in blobs.items()},
        separators=(',',':'),sort_keys=True).encode('utf8')).hexdigest()
if __name__=='__main__':
    items=collect()
    print('rc.5 profile fixture',len(items),fingerprint(items))
    print([name for name in items if name.endswith('.yml')])
