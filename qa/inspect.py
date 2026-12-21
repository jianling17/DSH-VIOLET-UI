"""Read-only search of DSH rc.5's public frontend assets. No profile access."""
from pathlib import Path
import os,struct,json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
archive=Path(os.environ["LOCALAPPDATA"])/"Programs/DeepSeek Harness/resources/app.asar"
def select(folder,pattern):
    if not pattern: return
    with archive.open('rb') as fp:
        _,skip,_,size=struct.unpack('<IIII',fp.read(16))
        tree=json.loads(fp.read(size))
        for part in ('dsh','node_modules','@deepseek-ai',*folder.split('/')): tree=tree['files'][part]
        for name,data in tree['files'].items():
            if re.fullmatch(pattern,name) and 'offset' in data:
                fp.seek(8+skip+int(data['offset']))
                yield name,fp.read(data['size'])
if __name__=='__main__':
    dest,match,prev,after,limit=sys.argv[1:]
    name="dsh-client-ui-"+dest+"/lib";pattern="client.js"
    if dest in ('index','vendor'):
        name='dsh-web-frontend/dist/assets';pattern=dest+r'-.*\.js'
    elif ':' in dest: name,pattern=dest.split(':',1)
    for file,data in select(name,pattern):
        string=data.decode('utf-8')
        print(file,len(string))
        for n,m in enumerate(re.finditer(match,string)):
            if n>=int(limit):break
            print(m.start(),string[max(m.start()-int(prev),0):m.end()+int(after)][:1500])
