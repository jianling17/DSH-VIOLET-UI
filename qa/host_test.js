'use strict';
const report=document.querySelector('#report'), modules={}, checks=[], errors=[];
function describe(err){return String(err?.stack||err).slice(0,480)}
function record(e){errors.push(describe(e));report.textContent=errors.join('\n')}
window.addEventListener('error',e=>record(e.error??e.message));
window.addEventListener('unhandledrejection',e=>record(e.reason));
window.__ModuleLoader__={
 load(def){modules[def.id]=def},
 create({staticModules}){
   // Only request libraries bundled by the real frontend. No normal application startup.
   suite(staticModules).catch(record);
   return {manifest:{plugins:[]},entries:{start:()=>new Promise(()=>{})}};
 }
};
async function suite(libs){
 const require=id=>{if(!libs[id])throw Error('missing '+id);return libs[id]};
 const R=require('react'),{Context}=require('@deepseek-ai/cordis'), ctx=new Context();
 const renderer=modules['@deepseek-ai/dsh-client-ui-renderer'].factory(require);
 const resources=modules['@deepseek-ai/dsh-client-resources'].factory(require);
 const themePlugin=modules['@deepseek-ai/dsh-client-ui-theme'].factory(require);
 const plugin=modules['vh-ui'].factory(require);
 const wait=()=>new Promise(resolve=>setTimeout(resolve,60));
 const verify=(expr,name)=>{if(!expr)throw Error(name+' after '+checks.join(','));checks.push(name)};
 function source(value){
   const subs=new Set();
   return {subscribe:f=>{subs.add(f);return()=>subs.delete(f)},getSnapshot:()=>value,set(v){value=v;for(const f of [...subs])f()},count:()=>subs.size};
 }
 const dock='conversation.input.dock',pane='sidebar.right.pane.tab';
 const data={byId:{r:{title:'合成会话'},a:{running:false,projectionValues:{subagentTiming:{lastTurnCompleted:true}}},b:{running:true}},projectionsBySession:{r:{state:'ready',values:{subagentCatalog:[{id:'a',label:'校对',mode:'one-shot'},{id:'b',label:'排版'}]}}}};
 const list=source(data), statuses=source(new Map()), session=source({key:'r',ctx,hooks:{},keyedHooks:{},props:{sessionId:'r'}});
 let tab,childURL;
 const originalError=console.error;
 console.error=(...args)=>{record(args.map(describe).join(' '));originalError(...args)};
 const expose=(name,value)=>ctx.reflect.provide(name,value);
 expose('sessions',{list});
 expose('sidebarRightTabs',{register:v=>{tab=v;return()=>{tab=null}}});
 const tabInfo=source(null);
 expose('sidebarRight',{openResource:async(address,{kind})=>{
   if(kind==='subagentchat'){childURL=address;return}
   verify(tab.kind===kind&&tab.canOpen(address),'route');
   tabInfo.set({address});
 }});
 await ctx.plugin(renderer);
 await ctx.plugin(resources);
 const settings=source({}),changes=[];
 settings.set=async(k,value)=>{changes.push({k,value})};
 expose('configForms',{get:()=>settings});expose('remote',{});
 expose('locale',{register:()=>()=>{},bind:()=>x=>x});
 await ctx.plugin(themePlugin);
 const baseTokens=JSON.stringify(ctx.theme.getTheme().active.tokens);
 const basePreference=ctx.theme.getTheme().preference;
 const applyMode=snap=>document.body.toggleAttribute('data-ds-dark-theme',snap.active.colorScheme==='dark');
 ctx.on('theme/change',applyMode);
 applyMode(ctx.theme.getTheme());
 const slots=ctx.slots;
 slots.provideRoot({hooks:{sessions:list,sessionStatus:statuses}});
 slots.installScope('session',{current:session,bindingSource:()=>session,renderArea:()=>null});
 const names={'conversation.hero.frame':{kind:'hoc',scope:'root'},'sidebar.footer.action':{kind:'list',scope:'root'},[dock]:{kind:'list',scope:'session'},[pane]:{kind:'keyed',scope:'session',inject:{hooks:{tabInfo:(_,info)=>()=>({tab:{contentId:info.address}})}}}};
 const render=({renderSlot})=>{
   const info=R.useSyncExternalStore(tabInfo.subscribe,tabInfo.getSnapshot);
   return R.createElement('main',null,
    R.createElement('aside',{id:'left'},renderSlot('sidebar.footer.action',{wide:true})),
    renderSlot('conversation.hero.frame',{hero:true},{children:R.createElement('div',{'data-conversation-scroll':''},R.createElement('textarea',{id:'compose'}))}),
    R.createElement('div',{id:'dock'},renderSlot(dock,{session:{id:'r'}})),
    R.createElement('div',{id:'pane'},info&&renderSlot(pane,{}, {entryKey:'vhagents',hookContext:info})));};
 const unregister=slots.register({name:'root',children:names},render);
 const installed=await ctx.plugin(plugin);
 await wait();
 verify(!!tab && !!ctx.resources,'services');
 const unmount=ctx.uiRenderer.mount(document.querySelector('#sandbox'));
 await wait();
 const shadow=id=>Array.from(document.querySelectorAll('#'+id+' *')).find(x=>x.shadowRoot)?.shadowRoot;
 const content=(id,s)=>shadow(id)?.querySelector(s);
 verify(content('dock','#total')?.textContent==='2 个子智能体','real-render');
 const q=s=>document.querySelector(s);
 const token=()=>ctx.theme.getTheme().active.tokens['--dsw-alias-bg-base'];
 verify(!!q('[data-vh-stage=hero] [data-vh-cover]')&&!!q('[data-vh-settings]'),'hero-and-sidebar');
 verify(changes.length===0 && !!q('body[data-vh-letters]')&&token()!==undefined,'native-theme');
 const typed=q('#compose');typed.value='未提交草稿';typed.focus();
 q('[data-vh-power]').click();await wait();
 verify(!q('body[data-vh-letters]')&&JSON.stringify(ctx.theme.getTheme().active.tokens)===baseTokens,'restore-colors');
 verify(q('#compose')===typed && typed.value==='未提交草稿'&&content('dock','#total'),'preserve-draft');
 q('[data-vh-power]').click();await wait();
 verify(changes.length===0 && q('[data-vh-power]').getAttribute('aria-pressed')==='true','no-implicit-write');
 for(let i=0;i<3;i++){
   q('[data-vh-mode]').click();await wait();
   const mode=ctx.theme.getTheme().active.colorScheme;
   verify(token()===(mode==='dark'?'#191923':'#fdfbf8')&&shadow('dock').host.hasAttribute('dark')===(mode==='dark'),'palette-'+i);
 }
 verify(ctx.theme.getTheme().preference===basePreference&&changes.length===3,'user-driven-cycle');
 content('dock','#switch').click();
 await wait();
 if(!content('pane','#rows'))throw Error('pane markup: '+document.getElementById('pane')?.innerHTML.slice(0,270)+' | tab '+JSON.stringify(tabInfo.getSnapshot()));
 verify(content('pane','#rows')?.children.length===2,'real-tab');
 verify(content('pane','.live')?.textContent==='运行中','running');
 content('pane','button.row').click();await wait();
 verify(childURL==='dsh-resource://subagentchat/session/a?parent=r&mode=one-shot','child-open');
 statuses.set(new Map([['b',{running:true,pendingInteraction:{sessionId:'b'}}]]));await wait();
 verify(content('pane','.waiting')&&content('dock','.waiting'),'pending');
 statuses.set(new Map());await wait();
 list.set({...data,byId:{...data.byId,b:{running:false}}});await wait();
 verify(!content('pane','.live')&&!content('dock','.live'),'sync');
 const original=session.getSnapshot();
 session.set({...original,key:'another',props:{sessionId:'another'}});await wait();
 verify(shadow('dock').host.hidden && !shadow('pane'),'no-cross-session');
 session.set(original);await wait();
 verify(content('pane','#rows')?.children.length===2,'restored');
 list.set({...data,projectionsBySession:{}});await wait();
 verify(shadow('dock').host.hidden,'empty');
 tabInfo.set(null);await wait();
 unmount();unregister();await ctx.fiber.dispose();
 verify(!tab&&!list.count(),'unload');
 verify(!q('[data-vh-styles]')&&!q('[data-vh-letters]')&&!settings.count(),'dispose-theme');
 if(errors.length)throw Error(errors.join(' | '));
 report.textContent='PASS React '+R.version+' '+checks.length+' '+checks.join(', ');
}
