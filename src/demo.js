const $=s=>document.querySelector(s);
const narrow=()=>matchMedia('(max-width:750px)').matches;
const presets=[
  {name:'血压记录工具设计',request:'请派出三个子智能体，分别审阅血压记录流程、CSV 校验规则和适老化界面，汇总成表。',tasks:['记录流程审阅','CSV 校验规则','适老化界面设计'],
    lines:[['测量时间必填','校验日期格式','放大数字和按钮'],['区分左右臂','标记重复记录','简化录入步骤'],['保留两项读数','检查缺失字段','清楚提示异常值']]},
  {name:'网盘离线收藏',request:'请检查离线收藏在弱网、文件变动和存储不足时的体验。',tasks:['弱网与离线','冲突检测','空间管理'],
    lines:[['断点续传','检查版本号','先估算空间'],['离线可读','提示版本变化','显示缓存大小'],['恢复后同步','保留原件','按需移除副本']]},
  {name:'整理学习笔记',request:'把本周的学习计划拆为整理、复习和自测三组。',tasks:['归档笔记','复习重点','准备自测'],
    lines:[['收集材料','标注薄弱项','选择题'],['按课程分类','复习错题','简答题'],['补充出处','归纳要点','复盘错因']]}
];
const books=presets.map(()=>identity());
const office=postOffice();
mountPost($('[data-vh-dispatch]'),office);
let current=0,scenario='running',welcome=false,custom='',dock,panel,selected=null;
const names=['文稿','检验','设计','资料整理','数据汇总','术语校对','文字复核','边界检查','排版检查','一致性检查','记录核对','流程检查'];
const seal=()=>{const img=document.createElement('img');img.src=SEAL;img.alt='';img.width=35;img.height=43;return img};
for(const el of document.querySelectorAll('[data-glyph]'))el.append(glyph(el.dataset.glyph,17));
$('.signet').append(seal());$('.avatar').append(seal());
if(PERSONAL)document.body.classList.add('has-art');
const scenarioBox=$('#scenario');
function setTheme(dark){
 document.body.toggleAttribute('data-ds-dark-theme',dark);
 $('#theme').replaceChildren(glyph(dark?'sun':'moon',18));
 $('#theme').setAttribute('aria-label',dark?'切换至浅色':'切换至深色');
}
function snapshot(){
 const dispatch=scenario==='dispatch';
 const size=scenario==='empty'||welcome?0:(dispatch||scenario==='many')?12:3;
 const byId={},signals=new Map(),entries=[];
 for(let i=0;i<size;i++){
   const id='test-'+current+'-'+i;
   const waiting=dispatch?[7,10].includes(i):scenario==='pending'&&i===1;
   const stopped=dispatch?i===3:scenario==='interrupted'&&i===1;
   const running=dispatch?[1,4,8].includes(i):(scenario==='running'&&i!==0)||(scenario==='pending'&&i===2)||(scenario==='many'&&i%2===0);
   const closed=!(running||waiting);
   const timing={settledMs:23000+9000*i};
   if(closed)timing.lastTurnCompleted=!stopped;
   byId[id]={running,projectionValues:{subagentTiming:timing,tokenUsage:{uncachedInputTokens:670+i*290,cacheReadTokens:1700,cacheWriteTokens:0,outputTokens:157+i*28}}};
   if(waiting)signals.set(id,{pendingInteraction:{sessionId:id}});
   entries.push({id,label:dispatch&&i===7?'核对标题与正文中的专有名词，标出需要确认的两处异体字并核对原稿':presets[current].tasks[i]||names[i],mode:i%2?'continuable':'one-shot'});
 }
 return catalog({byId,projectionsBySession:{root:{state:'ready',values:{subagentCatalog:entries}}}},'root',signals);
}
function detail(row){
 $('#panel').hidden=true;$('#detail').hidden=false;
 $('#back').title='返回列表';selected=row.id;
 const label=document.createElement('strong'),state=document.createElement('small'),desc=document.createElement('p');
 label.textContent=row.label;state.textContent=row.phase+' · 模拟子会话';
 desc.textContent=({'本轮结束':'已提交这轮的建议，等待主会话汇总。','未正常结束':'本轮在返回结果前中断，具体原因需查看原任务。','运行中':'正在审阅对应的材料。','待响应':'正在等待用户确认，未自动批准。'})[row.phase]||'暂无更多信息';
 $('#detail').replaceChildren(label,state,desc);
 return true;
}
function returnToList(){$('#panel').hidden=false;$('#detail').hidden=true;selected=null}
function closeSide(){
 document.body.classList.remove('with-panel');
 $('#right').hidden=true;returnToList();panel?.dispose();panel=null;
}
function side(row){
 document.body.classList.remove('show-nav');document.body.classList.add('with-panel');
 $('#right').hidden=false;
 panel??=mount($('#panel'),{panel:true,onReturn:focusId=>{if(!dock?.expand(undefined,focusId))return false;closeSide();return true},serial:books[current],title:presets[current].name,openChild:detail});
 panel.update(snapshot());
 if(row)detail(row);else returnToList();
 $('#close').focus({preventScroll:true});
 return true;
}
function historyList(){
 const history=$('#history');history.replaceChildren();
 presets.forEach(({name},i)=>{
   if(!name.toLowerCase().includes($('#search').value.toLowerCase().trim()))return;
   const item=document.createElement('button'),span=document.createElement('span');
   item.setAttribute('aria-current',String(i===current&&!welcome));
   span.textContent=name;item.append(span);
   if(i===current&&!welcome){
     const rows=snapshot();
     if(rows.length){
       const {colors,label,waiting}=trail(rows,books[i]);
       const marks=document.createElement('i');
       marks.className='team';marks.setAttribute('role','img');marks.setAttribute('aria-label',label);marks.title=label;
       for(const c of colors){const dot=document.createElement('i');dot.style.backgroundColor=c;marks.append(dot)}
       marks.append((rows.length>3?' '+rows.length:'')+(waiting?'！':''));
       item.append(marks);
     }
   }
   item.onclick=()=>loadChat(i);history.append(item);
 });
 if(!history.children.length){const p=document.createElement('p');p.textContent='没有匹配的会话';history.append(p)}
}
function update(){
 const rows=snapshot(), preset=presets[current];
 dock.update(rows);panel?.update(rows);
 if(selected){const found=rows.find(r=>r.id===selected);if(found)detail(found);else returnToList()}
 const settled=scenario==='settled';
 $('#title').textContent=welcome?'新会话':preset.name;
 $('#chat').hidden=welcome;$('#welcome').hidden=!welcome;
 $('#request').textContent=custom||(rows.length>3?'请用 12 位助手一起检查「'+preset.name+'」，把待确认的地方留给我。':preset.request);
 $('#time').textContent=settled?'已汇总 · 49 秒':scenario==='empty'?'主会话':'并行审阅';
 $('#reply').textContent=!rows.length?'这轮只使用主会话，输入区上方不会显示空的子智能体列表。':
   custom?'这是本地演示，我会用示例数据展示并行任务的状态。':
   '我把任务分成了 '+rows.length+' 组，分别检查'+preset.tasks.join('、')+(rows.length>3?'等方向':'')+'。';
 const result=$('#result');result.replaceChildren();
 if(settled){
   const table=document.createElement('table');
   for(const [idx,line] of [preset.tasks,...preset.lines].entries()){
     const tr=table.insertRow();
     for(const cell of line){const c=document.createElement(idx?'td':'th');c.textContent=cell;tr.append(c)}
   }
   result.append(table);
 }else if(rows.length){
   const quote=document.createElement('section'),p=document.createElement('p');
   p.textContent=scenario==='dispatch'?'两位助手等你回应。点左栏信封，查看第 8 组和第 11 组。另有一组任务中断。':scenario==='pending'?'第二组正在等待确认，其他任务可以继续。':scenario==='interrupted'?'第二组未正常结束，其余两组的结果已保留。':scenario==='many'?'共 12 组任务。打开侧览，可以按名称搜索或只看仍在执行或等你回应的任务。':'第一组已返回建议，正在等待另两组。';
   if(scenario==='interrupted')p.className='warning';
   quote.append(p);result.append(quote);
 }
 historyList();
}
function loadChat(i,asNew=false){
 closeSide();document.body.classList.remove('show-nav');current=i;welcome=asNew;custom='';
 dock?.dispose();
 dock=mount($('#dock'),{office,openPanel:()=>side(),openChild:side,serial:books[i]});
 update();$('#scroll').scrollTop=0;$('textarea').value='';
}
function activateScenario(value){
 scenario=scenarioBox.value=value;
 if(welcome)loadChat(current);
 else update();
}
function send(){
 const value=$('textarea').value.trim();if(welcome)loadChat(current);
 custom=value;$('textarea').value='';activateScenario('running');
}
$('#theme').onclick=()=>setTheme(!document.body.hasAttribute('data-ds-dark-theme'));
$('#new').onclick=()=>loadChat(current,true);
$('#recent').onclick=()=>loadChat(current);
$('#send').onclick=send;
$('#close').onclick=()=>{closeSide();$('#dock [data-vh-agents]')?.shadowRoot.querySelector('#switch').focus()};
$('#back').onclick=returnToList;
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&!e.isComposing&&e.key==='Escape'){if(document.body.classList.contains('show-nav'))document.body.classList.remove('show-nav');else if(!$('#right').hidden)$('#close').click()}});
$('#toggle').onclick=()=>{
 if(narrow()){closeSide();document.body.classList.remove('nav-off');document.body.classList.toggle('show-nav')}
 else{if(matchMedia('(max-width:965px)').matches)closeSide();document.body.classList.toggle('nav-off')}
};
$('#dismiss').onclick=()=>document.body.classList.remove('show-nav');
$('#folder').onclick=()=>{
 $('#history').hidden=!$('#history').hidden;
 $('#folder').setAttribute('aria-expanded',String(!$('#history').hidden));
};
$('#search').oninput=()=>{if($('#history').hidden)$('#folder').click();historyList()};
scenarioBox.onchange=()=>activateScenario(scenarioBox.value);
function reset(){
 document.body.classList.remove('nav-off','show-nav');$('#search').value='';
 if($('#history').hidden)$('#folder').click();
 setTheme(false);scenario=scenarioBox.value='running';loadChat(0);
}
$('#reset').onclick=reset;reset();
$('[data-vh-dispatch]').addEventListener('click',()=>{
 if(document.body.classList.contains('show-nav'))document.body.classList.remove('show-nav');
});
const hash=location.hash.slice(1);
if(hash.includes('dark'))setTheme(true);
if(!hash||hash.includes('letter'))loadChat(0,true);
if(hash.includes('dispatch'))activateScenario('dispatch');
if(hash.includes('panel'))side();
if(hash.includes('inline'))$('#dock').firstChild.shadowRoot.querySelector('#fold').click();
if(hash.includes('done'))activateScenario('settled');
if(hash.includes('alert'))activateScenario('pending');
