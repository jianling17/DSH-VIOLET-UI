import {readFileSync,writeFileSync,mkdirSync,realpathSync,lstatSync} from 'node:fs';
import {Script} from 'node:vm';
import {resolve,join,dirname,relative,sep,isAbsolute,extname} from 'node:path';
const read=p=>readFileSync(p,'utf8');
const {name,version}=JSON.parse(read('package.json'));
if(name!=='vh-ui'||!/^\d+\.\d+\.\d+$/.test(version))throw Error('Run from the Violet source folder');
const packageRoot=realpathSync('.');
const inside=(base,path)=>{const rel=relative(base,path);return !isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)};
function privatePaths(target){
  const full=resolve(target);
  if(extname(full).toLowerCase()!=='.html'||inside(resolve('.'),full))
    throw Error('Keep personal previews outside the source tree as .html');
  const parent=realpathSync(dirname(full));
  if(inside(packageRoot,parent))throw Error('Personal folder resolves into the source tree');
  const file=join(parent,relative(dirname(full),full)),dir=join(parent,'Violet-Personal-'+version,'vh-ui');
  for(const path of [file,dirname(dir),dir,join(dir,'lib'),
                     ...['package.json','cordis.patch.yml','lib/index.js','lib/client.js'].map(f=>join(dir,f))]){
    const st=lstatSync(path,{throwIfNoEntry:false});
    if(st&&(st.isSymbolicLink()||realpathSync(path)!==path||(!st.isDirectory()&&(!st.isFile()||st.nlink!==1))))
      throw Error('Refusing linked build target');
  }
  if(lstatSync(file,{throwIfNoEntry:false})&&(!read(file).includes('<title>Violet Harness UI · 未寄出的信</title>')||
      !read(file).includes('PERSONAL=true;')))throw Error('Not an existing private Violet preview');
  if(lstatSync(dir,{throwIfNoEntry:false})){
    const existing=JSON.parse(read(join(dir,'package.json')));
    if(existing.name!==name||existing.version!==version||!read(join(dir,'lib/client.js')).includes('"personal":true'))
      throw Error('Not an existing private Violet package');
  }
  return {file,dir};
}
const wantsPrivate=process.argv.includes('--personal');
let requested;
if(wantsPrivate){
  const target=process.argv[process.argv.indexOf('--personal')+1];
  if(!target||!process.env.VIOLET_ART)throw Error('Set VIOLET_ART to a local JPEG and specify a separate output');
  requested=privatePaths(target);
}
const image=(file,mime)=>'data:image/'+mime+';base64,'+readFileSync(file).toString('base64');
const seal=image('src/seal.svg','svg+xml');
const stamp=image('src/stamp.svg','svg+xml');
const shared=[
  'const AGENT_CSS='+JSON.stringify(read('src/agents.css'))+';',
  ...['core','icons','post','ui'].map(name=>read('src/'+name+'.js'))
].join('\n');
function compile(personal=''){
  const assets={personal:Boolean(personal),seal,art:personal||stamp,css:read('src/letters.css')+'\n'+read('src/post.css')+'\n'+read('src/reading.css')};
  const bundle=['(()=>{','"use strict";','const LETTER_ASSETS='+JSON.stringify(assets)+';',
      shared,read('src/letters.js'),read('src/client.js'), '})();'].join('\n');
  new Script(bundle);
  return bundle;
}
mkdirSync('lib',{recursive:true});
writeFileSync('lib/client.js',compile());
function preview(personal,file){
  const code=[
    'const SEAL='+JSON.stringify(seal)+',PERSONAL='+Boolean(personal)+';',
    shared,
    read('src/demo.js')
  ].join('\n');
  new Script(code);
  const css='body{--stamp:url("'+stamp+'");'+(personal?'--personal:url("'+personal+'");':'')+'}\n'+read('src/demo.css')+'\n'+read('src/post.css');
  const output=read('src/demo.html')
    .replace('<!--VERSION-->',version)
    .replace('/*DEMO_CSS*/',()=>css)
    .replace('/*SHARED*/',()=>code)
    .replace('/*DEMO_JS*/','');
  writeFileSync(file,output);
}
preview('','preview.html');
if(wantsPrivate){
  const {file:target,dir}=requested;
  const photo=readFileSync(process.env.VIOLET_ART);
  if(photo.length>4*1024*1024||photo[0]!==255||photo[1]!==216)throw Error('Expected a JPEG below 4 MiB');
  const personal='data:image/jpeg;base64,'+photo.toString('base64');
  preview(personal,target);
  mkdirSync(join(dir,'lib'),{recursive:true});
  for(const p of ['package.json','cordis.patch.yml','lib/index.js'])writeFileSync(join(dir,p),read(p));
  writeFileSync(join(dir,'lib/client.js'),compile(personal));
}
console.log('Violet UI '+version+' built');
