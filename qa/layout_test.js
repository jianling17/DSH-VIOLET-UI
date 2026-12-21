'use strict';
// Use the real rc.5 frame, sidebar, right tab service and theme. Session and I/O
// interfaces below are deterministic synthetic sources; boot never starts DSH.
const report=document.querySelector('#report'),modules={},checks=[],errors=[];
const q=(s,at=document)=>at.querySelector(s);
function err(e){return String(e?.stack||e).slice(0,720)}
function record(e){const msg=err(e);if(!errors.includes(msg))errors.push(msg);report.textContent=errors.join('\n')}
window.addEventListener('error',e=>record(e.error??e.message));
window.addEventListener('unhandledrejection',e=>record(e.reason));
window.__ModuleLoader__={
 load(def){modules[def.id]=def},
 create({staticModules}){
   suite(staticModules).catch(record);
   return {manifest:{plugins:[]},entries:{start:()=>new Promise(()=>{})}};
 }
};
function assert(v,name){if(!v){if(errors.length)report.textContent=errors.join('\n');throw Error(name+' after '+checks.join(','));}checks.push(name)}
function source(value){
 const subs=new Set();
 return {subscribe:f=>{subs.add(f);return()=>subs.delete(f)},getSnapshot:()=>value,set(v){value=v;for(const f of [...subs])f()},count:()=>subs.size};
}
const pause=(ms=100)=>new Promise(resolve=>setTimeout(resolve,ms));
async function finishTracks(){
 if(location.hash==='#live-clock')return;
 // Edge virtual time timers can advance before the first compositor frame.
 for(let i=0;i<3;i++){
   void document.body.offsetWidth;
   for(const a of document.getAnimations())if(a instanceof CSSTransition)a.finish();
   await pause(40);
 }
}
const area=el=>el?.getBoundingClientRect();
// Twelve synthetic entries. They do not enqueue any actual agent work.
function springPost(data){
 const names=['校对信件','整理版式','检查排版','复核邮编','整理页码','校准日期','核对引文',
   '核对称呼与落款，确认原稿里两处不同的署名要保留哪一个','检查折页','整理目录','确认回信地址','装订清单'];
 const byId={...data.byId},signals=new Map();
 const children=names.map((label,i)=>{
   const id=['a','b','c'][i]||'post-'+(i+1);
   const running=[1,4,8].includes(i),waiting=[7,10].includes(i);
   if(waiting)signals.set(id,{running:true,pendingInteraction:{sessionId:id}});
   byId[id]={id,displayTitle:label,origin:'subagent',parentId:'r',retainedBy:{},running,projectionValues:{
     subagent:{label},subagentTiming:{lastTurnCompleted:!running&&!waiting&&i!==3,settledMs:12000+7900*i},
     tokenUsage:{uncachedInputTokens:640+250*i,cacheReadTokens:890,cacheWriteTokens:0,outputTokens:75+27*i}
   }};
   return {id,label,mode:i%2?'continuable':'one-shot'};
 });
 return {signals,entries:{...data,byId,projectionsBySession:{r:{state:'ready',values:{subagentCatalog:children}}}}};
}
async function checkPost({q,area,assert,entry,d,scene,pause,finishTracks,retained}){
 const mail=q('[data-vh-mail]');
 const target=()=>q('#rows [data-located]',d);
 const draft=()=>q('[contenteditable=true]')===entry&&entry.textContent.includes('未寄出');
 const next=async(button,n)=>{
   button.click();await pause(160);
   const el=target(),box=area(el);
   assert(el&&el.textContent.includes('№ '+n)&&d.activeElement===el&&
     box.top>=area(q('header',d)).bottom-1&&box.bottom<area(q('#drawer',d)).bottom,'letter-'+n);
 };
 assert(q('#rows',d).children.length===12&&q('.extra-6',d).textContent==='+6','twelve-helpers');
 assert(q('.icons',d).querySelectorAll('[data-phase=waiting]').length===2,'both-colors');
 await next(mail,'08');await next(q('#locate',d),'11');await next(mail,'08');
 assert(!retained.length&&draft()&&!q('[data-vh-agents=panel]'),'select-only');
 if(scene==='dispatch')return;
 q('#switch',d).click();await pause(800);await finishTracks();
 const side=q('[data-vh-agents=panel]'),p=side?.shadowRoot;
 assert(p&&q('#rows',p).children.length===12&&side.scrollWidth<=side.clientWidth+1,'panel-twelve');
 const shown=()=>[...p.querySelectorAll('#rows [role=listitem]:not([hidden]) .row')];
 const rows=q('#rows',p),search=q('input',p);
 const safe=area(search).top;
 const key=(el,key)=>{const e=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,composed:true});el.dispatchEvent(e);return e.defaultPrevented};
 const find=s=>{search.focus();search.value=s;search.dispatchEvent(new Event('input'))};
 assert(area(rows).height>=110&&rows.scrollHeight>rows.clientHeight,'list-scrolls');
 assert(key(search,'ArrowDown')&&p.activeElement===shown()[0],'focus-first');
 assert(key(shown()[0],'End')&&p.activeElement===shown().at(-1)&&rows.scrollTop>0,'focus-last');
 assert(area(shown().at(-1)).bottom<=area(rows).bottom+1&&Math.abs(area(search).top-safe)<1,'pinned-search');
 q('#stopped',p).click();
 assert(shown().length===1&&shown()[0].textContent.includes('复核邮编'),'interrupted');
 q('#filter',p).click();
 assert(shown().length===5&&rows.scrollTop===0,'active-with-pending');
 find('#11');assert(shown().length===1&&shown()[0].textContent.includes('回信地址'),'lookup-index');
 assert(key(search,'Escape')&&shown().length===5&&search.value==='','escape-search');
 assert(key(search,'Escape')&&shown().length===12&&search===p.activeElement,'escape-filter');
 assert(!retained.length&&draft(),'keyboard-no-activation');
 if(scene==='ledger')return;
 q('#pending',p).click();await pause(80);
 assert(shown().length===2&&shown().every(el=>el.textContent.includes('待响应')),'pending-only');
 assert(area(shown()[1]).bottom<=area(rows).bottom+1,'both-visible');
 if(scene==='inbox')return;
 find('回信地址');q('#inline',p).click();await pause(660);await finishTracks();
 assert(!q('[data-vh-agents=panel]')&&target()?.textContent.includes('确认回信地址')&&draft(),'return-to-match');
 assert(!retained.length,'no-implicit-task');
}
async function suite(libs){
 const require=id=>{if(!libs[id])throw Error('missing '+id);return libs[id]};
 require.asset=file=>{
   if(file.includes('..')||!file.startsWith('plugins/@deepseek-ai/dsh-client-ui-brand-official/assets/'))throw Error('unexpected asset');
   return new URL(file.split('/').at(-1),location.href).href;
 };
 const host=id=>{
   const mod=modules['@deepseek-ai/dsh-client-'+id];
   if(!mod)throw Error('missing rc.5 module '+id);
   return mod.factory(require);
 };
 const scene=q('meta[name=scene]').content;
 const parcel=['dispatch','ledger','inbox','match'].includes(scene);
 const reading=['read','proof','folio','matrix','large'].includes(scene);
 const editing=!['hero','night'].includes(scene);
 const checkNote=['return','tight','confirm'].includes(scene);
 const R=require('react'),h=R.createElement,{Context}=require('@deepseek-ai/cordis'),ctx=new Context();
 const expose=(key,value)=>ctx.reflect.provide(key,value);
 const originalError=console.error;
 console.error=(...args)=>{record(args.map(err).join(' '));originalError(...args)};
 document.documentElement.dataset.platform='windows';
 const project='春日来信 · 排版与校对';
 const children=[['a','校对信件','one-shot'],['b','整理版式','continuable'],['c','检查排版','one-shot']].map(([id,label,mode])=>({id,label,mode}));
 const data={byId:{r:{id:'r',displayTitle:project,retainedBy:{mainView:1}},...Object.fromEntries(children.map(({id,label})=>[id,{id,displayTitle:label,origin:'subagent',parentId:'r',retainedBy:{},running:id==='b',projectionValues:{subagent:{label},subagentTiming:{lastTurnCompleted:id==='a',settledMs:{a:35500,b:62000,c:12000}[id]},tokenUsage:{uncachedInputTokens:814,cacheReadTokens:360,cacheWriteTokens:0,outputTokens:{a:157,b:210,c:41}[id]}}}]))},projectionsBySession:{r:{state:'ready',values:{subagentCatalog:children}}}};
 const now=Date.now();
 data.ids=['r','d','t','x'];
 for(const [i,id] of data.ids.entries()){
   const title=[project,'远行的行李清单','傍晚的花园','整理读书笔记'][i];
   data.byId[id]={...data.byId[id],id,displayTitle:title,blank:scene==='post'&&i===0,title,retainedBy:i?{}:{mainView:1},
     cwd:'C:/lab/letters',origin:'user',updatedAt:now-[2,28,154,480][i]*60000,createdAt:now-(i+1)*3600000,projectionValues:{},running:false};
 }
 const workspaceList=source({state:'ready',phase:'ready',items:[{workspaceId:'w',sessionIds:data.ids,title:'我的信件',path:'C:/lab/letters'}],archivedSessionIds:[],pinnedSessionIds:[]});
 const list=source(data),status=source(new Map([['c',{running:true,pendingInteraction:{sessionId:'c'}}]]));
 if(parcel){const sample=springPost(data);list.set(sample.entries);status.set(sample.signals)}
 const binding=id=>({key:id,ctx,hooks:{},keyedHooks:{},props:{sessionId:id}});
 const session=source(!editing?{key:undefined,ctx,hooks:{session:undefined,input:undefined,conversation:undefined},keyedHooks:{access:undefined,projection:undefined},props:{sessionId:undefined}}:binding('r')),refs=new Map();
 let held=0;
 const adapter={current:session,bindingSource:ref=>ref?refs.get(ref):session,renderArea:(_,props)=>props.children};

 const access=source(true);
 const appSession=source({id:'r',sessionId:'r',blank:scene==='post',openState:'open',awaitingFirstTurn:false,subagent:null,pendingSubmissions:[],running:false,removed:false,history:[],promptError:null});
 const absent=source(undefined);
 appSession.projections={faceOf:()=>absent};
 const owner={ctx,session:appSession,sessionId:'r'};
 const owners=new Map([['r',owner]]);
 const retained=[],refreshes=[];
 function forChild(address){
    retained.push(address);
    const id=address.childSessionId;
    const model=source({...appSession.getSnapshot(),id,sessionId:id,blank:false,subagent:{address}});
    model.projections=appSession.projections;
    owners.set(id,{ctx,session:model,sessionId:id});
    const shell=ctx.conversation.input.shell(id);
    const ref=binding(id);
    return {...ref,hooks:{session:model,input:shell.state,conversation:source(host('ui-conversation').EMPTY_CONVERSATION_SNAPSHOT)},keyedHooks:{access:()=>access,projection:()=>absent},props:{...ref.props,inputActions:shell.actions}};
 }
 expose('sessions',{list,refreshProjections:async id=>{refreshes.push(id)},binding:id=>owners.get(id),scope:id=>owners.get(id)?.ctx,sessionOf:c=>c===ctx?appSession:undefined,retain(id){
    const ref={id,ready:Promise.resolve(),release(){refs.delete(ref);held--}};
    held++;refs.set(ref,source(typeof id==='string'?binding(id):forChild(id)));return ref;
 }});
 expose('uiSession',{adapter,provide:()=>()=>{}});expose('fileUpload',{});
 expose('workspaces',{list:workspaceList});
 expose('remoteAccess',{source:()=>access});
 expose('shortcuts',{runtime:'web',describeBinding:()=>({keys:[]}),registerFixed:()=>()=>{},observeFixedInput:()=>()=>{},register:()=>()=>{},catalog:source([])});
 const dictionary=new Map();
 const face={register:(ns,dict)=>{dictionary.set(ns,dict.zh);return()=>dictionary.delete(ns)},subscribe:()=>()=>{},getSnapshot:()=>({revision:1}),bind:ns=>(key,values)=>(dictionary.get(ns)?.[key]??key).replace(/\{(\w+)\}/g,(_,k)=>values?.[k]??'')};
 expose('locale',face);
 const settings=source({}),changes=[];
 settings.set=async(k,value)=>{changes.push(k)};
 expose('configForms',{get:()=>settings,developerTools:{enabled:source(false)}});expose('remote',{$host:{home:'C:/lab'},directoryPicker:{}});
 if(!ctx.get('remote.directoryPicker'))expose('remote.directoryPicker',{});
 await ctx.plugin(host('ui-renderer'));
 const slots=ctx.slots;
 slots.installLocale(face);
 slots.provideRoot({hooks:{sessions:list,sessionStatus:status},keyedHooks:{remoteAccess:()=>access,sessionAccess:()=>access}});
 slots.installScope('session',adapter);
 for(const name of ['resources','ui-theme','ui-layout','ui-context-menu','ui-workspace','ui-sidebar','ui-sidebar-right','ui-brand-official'])await ctx.plugin(host(name));
 await pause();
 assert(ctx.sidebarRightTabs&&ctx.layout&&ctx.uiWorkspace&&ctx.contextMenus,'DSH-layout-services');
 await ctx.plugin(host('ui-conversation'));
 await ctx.plugin(host('ui-subagent'));
 let editor;
 if(editing){
    await pause();
    editor=ctx.conversation.input.shell('r');
    const library=host('ui-conversation');
    const bound=binding('r');
    session.set({...bound,hooks:{session:appSession,input:editor.state,conversation:source(library.EMPTY_CONVERSATION_SNAPSHOT)},keyedHooks:{access:()=>access,projection:()=>absent},props:{...bound.props,inputActions:editor.actions}});
    if(reading)slots.register({name:'conversation.view',id:'chat',label:'对话'},makeReading({require,host,h,scene}));
    else slots.register({name:'conversation.view',id:'chat',label:'对话'},({sessionId})=>sessionId!=='r'?h('article',{'data-chat-flow':'',id:'lab-child'},
      h('div',{'data-message-bubble':''},'请核对这封信的落款和日期。'),
      h('p',null,'落款与日期一致。我在试读稿里标出了两处重复的标点。')):h('article',{'data-chat-flow':'',id:'lab-text'},
      h('div',{'data-message-bubble':''},parcel?'请让 12 位助手分工校对这批春日来信，先列出需要我确认的地方。':'把这封信交给三位助手，再把结果整理给我。'),
      h('p',{className:'text-meta'},parcel?'协作中 · 12 个子智能体':'协作中 · 3 个子智能体'),
      h('p',null,parcel?'两封信还在等你回应。第 8 位助手想确认署名，第 11 位助手需要核对回信地址。邮编复核中断了，其他校对仍可继续。':'我已经收到校对意见，版式正在整理。第三位助手在等你确认纸张的尺寸。')));
    if(scene==='post')list.set({...data,projectionsBySession:{}});
 }
 const plugin=modules['vh-ui'].factory(require);
 await ctx.plugin(plugin);
 await pause();
 let originalNote,retainedNote,visibleMid;
 const noteURI='dsh-resource://vhnote/page/local';
 if(checkNote){
   ctx.resources.register({protocol:'vhnote',async *open(address,{signal}){
     if(signal.aborted)return;
     yield {ok:true,value:{label:'合成便笺'}};
     if(!signal.aborted)await new Promise(done=>signal.addEventListener('abort',done,{once:true}));
   }});
   ctx.sidebarRightTabs.register({id:'vhnote',kind:'vhnote',patterns:['dsh-resource://vhnote/**'],canOpen:a=>a===noteURI,title:()=> '合成便笺'});
   slots.register({name:'sidebar.right.pane.tab',key:'vhnote'},()=>h('label',{id:'test-note'},'明信片尺寸',h('input',{defaultValue:'A6'})));
 }
 const unmount=ctx.uiRenderer.mount(q('#sandbox'));
 await pause(680);
 if(errors.length)throw Error(errors[0]);
 const rail=q('[data-vh-settings]');
 assert(rail&&q('[data-composer-card]')&&(editing||q('[data-vh-cover]')),'mounted');
 if((!editing||scene==='post'))assert(q('[data-home-whale]')&&q('[data-content-phase=hero]')&&q('[data-composer-seat]'),'real-home');
 assert(changes.length===0,'no-setting-writes');
 const visible=el=>area(el)?.width>0&&area(el).height>0;
 if(innerWidth>1100){
  assert(visible(q('[data-vh-mode]'))&&visible(q('[data-row-key="workspace:w"]')||q('[role=treeitem]')),'real-sidebar');
  assert(area(rail).width>=148&&rail.scrollWidth<=rail.clientWidth+1,'rail-fit '+area(rail).width);
 }
 const rect=area(q('[data-vh-cover]')),compose=area(q('[data-composer-card]'));
 const stage=area(q('[data-vh-stage]'));
 if(rect&&stage.width>710&&innerHeight>450)assert(rect.x>=compose.right&&rect.width>160,'split-art');
 assert(compose.x>=0&&compose.right<=innerWidth&&compose.bottom<=innerHeight,'composer-fit');
 if(!editing||scene==='post'){
    if(visible(q('[data-vh-mail]')))throw Error('Letter visible for blank page');
    const title=q('[data-composer-seat] [class$="_headline"]:has([class$="_previewBadge"])');
    assert(visible(title)&&area(title).bottom<=compose.y+1,'brand-title-fit');
    if(stage.width>=620)assert(getComputedStyle(title,'::before').content.includes('VIOLET'),'themed-title');
 }
 const night=['proof','folio','night','ink','resize','mail','dispatch','ledger'].includes(scene);
 if(night&&ctx.theme.getTheme().active.colorScheme!=='dark'){ctx.theme.setTheme('dark');await pause()}
 if(!night&&ctx.theme.getTheme().active.colorScheme!=='light'){ctx.theme.setTheme('light');await pause()}
 assert(!!q('[data-ds-dark-theme]')===night,'theme-presenter');
 if(editing){
    const entry=q('[contenteditable=true]');
    assert(entry&&editor,'native-editor');
    editor.actions.setDraft('一张未寄出的明信片');await pause(170);
    assert(entry.textContent.includes('未寄出'),'real-draft');
    if(scene!=='post'){
      if(innerWidth>1100){
        const marks=q('[data-row-key="session:r"] [data-vh-trail]');
        assert(marks&&visible(marks)&&marks.getAttribute('aria-label').includes(parcel?'2 待响应':'1 待响应')&&
          marks.querySelectorAll('span').length===4&&document.querySelectorAll('[data-vh-trail]').length===1,'workspace-mark');
        const row=marks.closest('[role=treeitem]');
        assert(area(marks).right<=area(row).right&&area(row).left>=0&&row.getAttribute('aria-selected')==='true','tree-fit');
      }
      const d=q('[data-vh-agents=dock]')?.shadowRoot;
      assert(d&&q('#total',d)?.textContent===(parcel?'12 个子智能体':'3 个子智能体'),'actual-dock');
      if(innerWidth>1100 && innerHeight>585){
          const companion=q('[data-vh-mail]');
          assert(visible(companion)&&companion.dataset.vhMailState==='waiting'&&
                 companion.textContent.includes(parcel?'2 项待你回应':'1 项待你回应'),'envelope-visible');
      }
      if(parcel){
        await checkPost({q,area,assert,entry,d,scene,pause,finishTracks,retained});
      }else if(reading){
        await checkReading({q,area,assert,entry,d,scene,pause,finishTracks});
      }else{
      if(checkNote){
        ctx.sidebarRight.openResource(noteURI,{kind:'vhnote'});
        await pause(715);await finishTracks();
        const input=q('#test-note input');
        assert(visible(input),'existing-tab');
        originalNote=input;input.value='B6 试写稿';
      }
      if(scene==='mail'){
        const envelope=q('[data-vh-mail]');
        envelope.click();await pause(180);
        assert(!q('#drawer',d).hidden&&q('[data-located]',d)?.getAttribute('data-located')==='待响应','mail-attention');
        assert(retained.length===0&&!q('[data-vh-agents=panel]')&&entry.textContent.includes('未寄出'),'mail-no-action');
        status.set(new Map([['c',{running:false}]]));await pause(120);
        assert(!q('[data-located]',d)&&q('.interrupted',d)?.textContent.includes('未正常结束')&&
          envelope.dataset.vhMailState==='stopped','interruption-beats-running');
        const complete={...data.byId.c,projectionValues:{...data.byId.c.projectionValues,
          subagentTiming:{lastTurnCompleted:true,settledMs:12000}}};
        list.set({...data,byId:{...data.byId,c:complete}});await pause(120);
        assert(envelope.dataset.vhMailState==='writing'&&!q('.interrupted',d)&&!q('[data-located]',d),'remaining-running');
        const finished={...data.byId.b,running:false,projectionValues:{...data.byId.b.projectionValues,
          subagentTiming:{lastTurnCompleted:true,settledMs:62000}}};
        list.set({...data,byId:{...data.byId,b:finished,c:complete}});await pause(120);
        assert(envelope.dataset.vhMailState==='delivered'&&envelope.textContent.includes('3 项本轮结束'),'all-settled');
        list.set({...data});
        status.set(new Map([['c',{running:true,pendingInteraction:{sessionId:'c'}}]]));await pause(120);
        envelope.click();await pause(180);
        assert(q('[data-located]',d)?.textContent.includes('检查排版')&&!retained.length&&entry.textContent.includes('未寄出'),'mail-focus-only');
      }else{q('#fold',d).click();await pause()}
      assert(!q('#drawer',d).hidden&&q('#rows',d).children.length===3&&visible(q('#drawer',d)),'actual-inline');
      if(!['inline','mail'].includes(scene)){
      q('#switch',d).click();await pause(800);await finishTracks();
      if(['tight','confirm'].includes(scene)){
        assert(visible(q('#proceed',d))&&!q('#drawer',d).hidden&&!q('[data-vh-agents=panel]'),'narrow-warning');
        assert(q('#test-note input')===originalNote&&originalNote.value==='B6 试写稿','before-switch-safe');
        if(scene==='confirm'){
          q('#proceed',d).click();await pause(480);await finishTracks();
          assert(visible(q('[data-vh-agents=panel]')),'explicit-switch');
        }else{
          const escape=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,composed:true,cancelable:true});
          q('#proceed',d).dispatchEvent(escape);await pause(100);
          assert(escape.defaultPrevented&&q('#notice',d).hidden&&d.activeElement===q('#fold',d)&&visible(originalNote),'escape-cancels-switch');
          q('#switch',d).click();await pause(120);
          assert(visible(q('#dismiss',d)),'ask-again');
          q('#dismiss',d).click();await pause(240);
          assert(q('#notice',d).hidden&&visible(originalNote)&&originalNote.value==='B6 试写稿','dismiss-keeps-note');
        }
      }else{
      const panel=q('[data-vh-agents=panel]');
      assert(panel?.shadowRoot&&visible(panel)&&q('#rows',panel.shadowRoot).children.length===3,'actual-list');
      const left=area(q('[data-composer-card]')), right=area(panel),bar=area(q('.bar',d));
      assert(Math.abs(bar.left-left.left)<=1&&Math.abs(bar.right-left.right)<=1,'bar-fits-editor '+bar.width+'/'+left.width);
      assert(q('#heading',panel.shadowRoot).textContent===project,'display-title');
      if(innerWidth>=1024)assert(left.right<=right.x+1&&left.width>280&&right.width>=250&&right.right<=innerWidth+1,'native-columns');
      assert(q('#lab-text')&&entry===q('[contenteditable=true]')&&entry.textContent.includes('未寄出'),'editor-preserved');
      assert(q('.waiting',panel.shadowRoot)&&q('.live',panel.shadowRoot),'native-tab-content');
      assert(right.width>=225&&right.right<=innerWidth+1&&right.top>=0,'right-fits');
      if(scene==='resize'){
        // The local driver uses rc.5's own pointer handle, without mutating its store.
        assert(location.hash==='#live-clock','resize-uses-real-pointer');
        report.textContent='DRAG';
        for(let i=0;i<65&&Math.abs(area(panel).width-390)>8;i++)await pause(60);
        await pause(230);
        const newRight=area(panel),newLeft=area(q('[data-composer-card]')),newBar=area(q('.bar',d));
        assert(Math.abs(newRight.width-390)<8&&newLeft.width>left.width,'dragged-width '+newRight.width);
        assert(Math.abs(newLeft.width-newBar.width)<=1&&entry===q('[contenteditable=true]')&&entry.textContent.includes('未寄出'),'resize-keeps-draft');
        assert(!q('.row',panel.shadowRoot).matches(':disabled')&&panel.scrollWidth<=panel.clientWidth+2,'resized-row');
      }
      if(scene==='compact'){
        const wide=area(q('[data-conversation-content]')).width;
        ctx.layout.toggleSidebar();await pause(750);await finishTracks();
        assert(area(q('[data-conversation-content]')).width>wide&&visible(panel),'fold-sidebar');
        assert(entry===q('[contenteditable=true]')&&entry.textContent.includes('未寄出'),'fold-draft');
        const mode=q('[data-vh-mode]'),seal=q('[data-vh-power]');
        assert(visible(mode)&&visible(seal)&&area(mode).bottom<=area(seal).top&&area(seal).bottom<=innerHeight,'compact-controls');
        const before=ctx.theme.getTheme().preference;
        for(let k=0;k<3;k++){mode.click();await pause(105)}
        assert(before===ctx.theme.getTheme().preference&&entry.textContent.includes('未寄出'),'compact-mode-cycle');
        ctx.layout.toggleSidebar();await pause(750);await finishTracks();
        assert(Math.abs(area(q('[data-conversation-content]')).width-wide)<2,'restore-rail');
      }
      if(scene==='toggle'){
        const search=q('input',panel.shadowRoot);
        search.value='版式';search.dispatchEvent(new Event('input'));
        assert(q('#rows',panel.shadowRoot).querySelectorAll('[role=listitem]:not([hidden])').length===1,'one-match');
        const power=q('[data-vh-power]');
        power.click();await pause(150);
        assert(!q('[data-vh-letters]')&&localStorage.getItem('vh-ui.letters.v1.enabled')==='0','disable');
        assert(visible(d.host)&&visible(panel)&&entry===q('[contenteditable=true]'),'live-theme-off');
        assert(!visible(q('[data-vh-mail]')),'hide-when-off');
        power.click();await pause(150);
        assert(!!q('[data-vh-letters]')&&localStorage.getItem('vh-ui.letters.v1.enabled')==='1','restore');
        assert(visible(q('[data-vh-mail]')),'show-on-restore');
        const before=ctx.theme.getTheme().preference;
        for(let n=0;n<3;n++){
          q('[data-vh-mode]').click();await pause(130);
          const active=ctx.theme.getTheme().active;
          assert(panel.hasAttribute('dark')===(active.colorScheme==='dark')&&
            d.host.hasAttribute('dark')===(active.colorScheme==='dark'),'mode-'+(n+1));
        }
        assert(ctx.theme.getTheme().preference===before&&entry===q('[contenteditable=true]')&&
          entry.textContent.includes('未寄出')&&search.value==='版式'&&visible(search),'draft-and-filter');
      }
      if(scene==='return'){
         retainedNote=q('#test-note input');
         visibleMid=retainedNote&&visible(retainedNote);
         const back=q('#inline',panel.shadowRoot);
         assert(visible(back),'return-present');
         back.click();await pause(805);await finishTracks();
         assert(!q('#drawer',d).hidden&&!q('[data-vh-agents=panel]')&&entry.textContent.includes('未寄出'),'native-return');
         const note=q('#test-note input');
         assert(visibleMid&&retainedNote===originalNote&&note===originalNote&&visible(note)&&note.value==='B6 试写稿','unrelated-tab-preserved');
      }
      if(scene==='child'||scene==='reply'){
         const once=scene==='child';
         const target=once?'a':'b';
         panel.shadowRoot.querySelectorAll('button.row')[once?0:1].click();await pause(420);await finishTracks();
         assert(retained.length===1&&retained[0].childSessionId===target&&retained[0].parentSessionId==='r','actual-subagent-address');
         const child=q('[data-sidebar-chat] [data-conversation-content][data-conversation-session="'+target+'"]');
         assert(child&&visible(child)&&child.querySelector('#lab-child'),'nested-conversation');
         const input=q('[contenteditable=true]',child);
         if(once)input?.focus();
         assert(once?(!visible(input)&&(!input||document.activeElement!==input)&&
          child.textContent.includes('一次性子智能体记录')&&visible(q('[role=status]',child))):
          visible(input),'child-edit-scope');
         assert(!child.textContent.includes('未寄出')&&entry.textContent.includes('未寄出'),'draft-isolation');
         if(input&&!once){
            ctx.conversation.input.shell(target).actions.setDraft('子任务自己的草稿');await pause(150);
            assert(input.textContent.includes('自己的草稿')&&!entry.textContent.includes('自己的草稿'),'independent-editors');
         }
      }else assert(!retained.length,'no-child-open-on-inspection');
      }
      }
    }
 }
 }
 if(errors.length)throw Error(errors.join(' | '));
 assert(!refreshes.length,'no-projection-fetch');
 report.textContent='PASS native-frame '+scene+' '+innerWidth+'x'+innerHeight+' '+checks.length+' '+checks.join(', ');
}
