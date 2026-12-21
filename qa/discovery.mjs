// Executed only inside discovery.py's disposable test package.
// Registry, Cordis, Loader and browser queue are the pinned rc.5 files.
// Parse real package layers in an ephemeral profile. Activate only the registry and test entry.
import {Context} from '@deepseek-ai/cordis';
import {Loader} from '@deepseek-ai/cordis-plugin-loader';
import {bootInjections} from '@deepseek-ai/dsh-client-modules';
import {readFileSync,writeFileSync} from 'node:fs';
import {loadProfileDirectory,composeEntries,evaluatePluginCompatibility} from '@deepseek-ai/dsh-app-boot';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createContext,runInContext} from 'node:vm';
const id='vh-ui',baseId='@deepseek-ai/dsh-client-modules';
const steps=[];
function check(x,tag){assert.ok(x,tag);steps.push(tag)}
const resolve=s=>fileURLToPath(import.meta.resolve(s));
const read=s=>readFileSync(resolve(s));
const pkg=JSON.parse(read(id+'/package.json'));
const source=read(id+'/client');
const patch=read(id+'/cordis.patch.yml').toString().replaceAll('\r','').trimEnd();
check(pkg.dsh.bundle.patch==='./cordis.patch.yml'&&pkg.name===id&&
      patch==='- insert:\n    - id: vh-ui\n      name: vh-ui','fixed-patch');
const builtins=['@deepseek-ai/dsh-base','@deepseek-ai/dsh-web-app'];
const manifest=new URL('package.json',import.meta.url);
function profile(enabled){
  const bundles=enabled?[...builtins,id]:builtins;
  writeFileSync(manifest,JSON.stringify({name:'violet-qa-profile',private:true,type:'module',dsh:{profile:{bundles}}}));
  const p=loadProfileDirectory('qa',fileURLToPath(new URL('.',import.meta.url)),fileURLToPath(new URL('host/package.json',import.meta.url)));
  assert.deepEqual(p.skippedBundles,[]);
  assert.deepEqual(p.layers.map(x=>x.packageName),bundles);
  const warnings=[];
  const rows=composeEntries([...p.layers.map(x=>x.patches),p.patches],x=>warnings.push(x));
  return {rows,warnings};
}
check(!evaluatePluginCompatibility(pkg)&&!!evaluatePluginCompatibility(pkg,{},'0.3.0-rc.4'),'rc5-only');
const before=profile(false),after=profile(true);
const inserted=after.rows.filter(row=>row.name===id);
check(before.rows.length>20&&inserted.length===1&&inserted[0].id===id,'parse-original-layers');
assert.deepEqual(after.rows.filter(x=>x.name!==id),before.rows);
assert.deepEqual(before.warnings,after.warnings);
check(pkg.dsh.client.inject.every(name=>before.rows.some(row=>row.name===name)),'original-dependencies');
const ctx=new Context();
await ctx.plugin(Loader,{baseUrl:new URL('cordis.yml',import.meta.url).href});
const loader=ctx.loader;
const settle=async()=>{await loader.await();await new Promise(r=>setImmediate(r))};
await loader.create({name:baseId,id:'modules'});
await settle();
const registry=ctx.clientModules;
check(registry?.graph().release.version==='0.2.2-rc.5'&&registry.clientPath(baseId)===resolve(baseId+'/client'),'rc5');
const rows=()=>registry.graph().entries.filter(row=>row.id===id);
check(!rows().length,'absent');
await loader.create(inserted[0]);
await settle();
check(loader.resolve(id).fiber?.uid&&rows().length===1&&registry.clientPath(id)===resolve(id+'/client'),'found');
assert.deepEqual(rows()[0].inject,pkg.dsh.client.inject);
check(registry.artifactBaseline(id).size===source.length,'client-size');
await loader.create({id:'second',name:id});
await settle();
check(rows().length===1,'single-row');
loader.remove('second');
await settle();
check(rows().length===1,'retained');
const graph=registry.graph();
const boot=bootInjections(graph);
const realm=createContext({window:{},URL,TextEncoder,TextDecoder,URLSearchParams,console,AbortController,queueMicrotask});
function execute(src){runInContext(src,realm,{timeout:1800})}
execute(boot.find(x=>x.kind==='script').text);
let servedClient=false;
async function loadBundle(url) {
  const req=new Request(new URL(url,'http://dsh.invalid/'));
  const answer=await registry.fetchBundle(req);
  assert.equal(answer.status,200);
  const code=await answer.text();
  if(code.includes(source.toString()))servedClient=true;
  execute(code);
}
for(const script of boot.filter(x=>x.kind==='script-src'))await loadBundle(script.src);
const facade=realm.window.__ModuleLoader__;
const web=facade.create({boot:JSON.parse(JSON.stringify(graph)),staticModules:{react:{}},loadBundle});
check(facade.mode==='live'&&web.manifest.plugins.some(x=>x.id===id),'browser-queue');
const plugin=await web.import(id);
check(servedClient&&plugin.name===id&&typeof plugin.apply==='function','fetch-and-import');
check(await web.import(id+'/client')===plugin,'cached');
await loader.resolve(id).update({disabled:true});
await settle();
check(!rows().length&&registry.clientPath(id)===undefined,'disabled');
await loader.resolve(id).update({disabled:false});
await settle();
check(rows().length===1&&registry.clientPath(id)===resolve(id+'/client'),'re-enabled');
loader.remove(id);
await settle();
check(!rows().length&&registry.clientPath(id)===undefined,'removed');
await ctx.fiber.dispose();
assert.deepEqual(profile(false),before);
steps.push('restore-original-entries');
console.log(JSON.stringify({ok:true,defaults:before.rows.length,withPlugin:after.rows.length,warnings:before.warnings.length,node:process.versions.node,release:graph.release,steps,clientSHA256:createHash('sha256').update(source).digest('hex')}));
