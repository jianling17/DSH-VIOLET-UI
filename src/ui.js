// Both the host and the offline showcase mount this same view.
// Host data is always assigned as text. HTML below is a build-time constant.
function mount(container,{native=false,panel=false,openPanel,openChild,onReturn,memory,office,serial=identity(),title}={}){
  const host=document.createElement('div');
  host.dataset.vhAgents=panel?'panel':'dock';
  if(native&&!panel)host.setAttribute('native-dock','');
  const shadow=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=AGENT_CSS;
  shadow.innerHTML=`
    <div class="bar">
      <button type="button" id="fold" aria-controls="drawer">
        <span class="icons" aria-hidden="true"></span><span id="total"></span>
        <span id="attention" aria-hidden="true"></span><span id="stats" aria-live="polite" aria-atomic="true"></span><span id="arrow"></span>
      </button>
      <button type="button" id="switch" aria-label="在右侧查看子智能体" title="在右侧查看子智能体"><span>侧览</span></button>
    </div>
    <section id="drawer" aria-label="本会话子智能体" hidden>
      <div class="mast">
        <div class="caption"><span>VIOLET　/　POST</span><button id="inline" type="button" title="关闭这个标签，在原会话中展开">切回内联</button></div>
        <header>
          <bdi id="heading">本会话 · 子智能体</bdi>
          <button type="button" id="locate" hidden></button>
          <button type="button" id="close" aria-label="收起列表"></button>
        </header>
        <span id="counts" role="status"></span>
      </div>
      <div class="toolbar">
        <label><input type="search" placeholder="搜索名称、状态或编号" aria-label="搜索子智能体" autocomplete="off" spellcheck="false" aria-controls="rows"><span id="matches" role="status"></span></label>
        <div class="tabs" role="group" aria-label="按任务状态筛选">
          <button type="button" id="all" aria-pressed="true">全部 <span></span></button>
          <button type="button" id="pending" aria-pressed="false">待响应 <span></span></button>
          <button type="button" id="filter" aria-pressed="false" title="活跃任务包括运行中和等待回应的任务">活跃 <span></span></button>
          <button type="button" id="stopped" aria-pressed="false">中断 <span></span></button>
        </div>
      </div>
      <div id="rows" role="list" aria-label="子智能体列表"></div>
      <div class="empty" hidden><span></span><button id="clear" type="button" hidden>清除筛选</button></div>
    </section>
    <div id="notice" role="status" hidden></div>`;
  shadow.prepend(style);
  const $=s=>shadow.querySelector(s);
  const drawer=$('#drawer'), fold=$('#fold'), side=$('#switch'), list=$('#rows'), faces=$('.icons');
  const counts=$('#counts'),stats=$('#stats'),search=$('input'),notice=$('#notice');
  const nodes=new Map(),dispatch=office?.attach();
  const locate=$('#locate'),matches=$('#matches'),empty=$('.empty'),clear=$('#clear');
  const filters={all:()=>true,filter:r=>r.phase==='运行中'||r.phase==='待响应',
    pending:r=>r.phase==='待响应',stopped:r=>r.phase==='未正常结束'};
  let alive=true,query='',selected='all',rows=[],previous,frameTimer;
  let composing=false,cursor=null,focusToken=0;
  const text=(node,s)=>{if(node.textContent!==s)node.textContent=s};
  const theme=()=>{
    host.toggleAttribute('dark',document.body.hasAttribute('data-ds-dark-theme'));
    host.toggleAttribute('plain',native&&!document.body.hasAttribute('data-vh-letters'));
  };
  const observer=new MutationObserver(theme);
  host.toggleAttribute('panel',panel);
  $('.bar').hidden=panel; $('#close').hidden=panel; side.hidden=panel||!openPanel;
  $('.caption').hidden=counts.hidden=$('.toolbar').hidden=!panel;
  if(panel)$('.mast').append(sprig());
  $('#arrow').append(glyph('arrow'));side.prepend(glyph('panel'));$('#close').append(glyph('close'));
  $('label').prepend(glyph('search',15));
  const inline=$('#inline');
  inline.hidden=!panel||!onReturn;
  inline.prepend(glyph('layers',14));
  inline.onclick=()=>{
    if(inline.hidden||!alive)return;
    try{
      // Keep a filtered result in view, without copying the sidebar's search text.
      const result=(query||selected!=='all')&&rows.find(row=>nodes.get(row.id)?.wrapper.hidden===false);
      if(onReturn(result?.id)!==false)return;
    }catch{}
    note('请先返回原会话，或从输入框上方展开。');
  };
  const setTitle=value=>{
    if(panel){const heading=$('#heading');text(heading,value||'本会话 · 子智能体');heading.title=heading.textContent}
  };
  setTitle(title);

  function clearTarget(){list.querySelector('[data-located]')?.removeAttribute('data-located')}
  function display(show){
    clearTarget();++focusToken;
    if(!show)cursor=null;
    refreshLocator();
    drawer.hidden=!panel&&!show;
    fold.setAttribute('aria-expanded',String(!drawer.hidden));
    updateTimer();
  }
  function note(message){
    if(!alive)return;
    notice.hidden=!message;
    text(notice,message);
  }
  function askBeforeSwitch(result,child){
    if(!alive||!result?.confirm)return false;
    if(!panel)display(true);
    note('右侧已有标签，切换可能丢失未保存的内容。请先保存，或拉宽右栏。');
    const button=document.createElement('button');
    button.type='button';button.id='proceed';text(button,'仍要切换');
    button.onclick=async()=>{
      if(!alive||button.disabled)return;
      button.disabled=true;
      try{
        if(!button.isConnected||notice.hidden||child&&!rows.some(r=>r.canOpen&&r.id===child.id&&r.mode===child.mode))throw Error();
        if(await result.confirm()===false)throw Error();
        note('');if(alive)display(false);
      }catch{note('标签或会话已变更，请重新选择。')}
    };
    const dismiss=document.createElement('button');
    dismiss.type='button';dismiss.id='dismiss';text(dismiss,'留在这里');
    dismiss.onclick=()=>{note('');(panel?search:fold).focus({preventScroll:true})};
    notice.append(dismiss,button);
    dismiss.focus({preventScroll:true});
    return true;
  }
  fold.onclick=()=>{note('');display(drawer.hidden)};
  side.onclick=async()=>{
    if(!openPanel||side.disabled)return;
    side.disabled=true;
    try{
      note('');
      const result=await openPanel();
      if(result===false)throw Error();
      if(askBeforeSwitch(result))return;
      if(alive)display(false);
    }catch{
      if(alive){display(true);note('侧栏暂不可用，已在会话内展开。')}
    }finally{side.disabled=false}
  };
  function collapse(){note('');display(false);fold.focus()}
  $('#close').onclick=collapse;
  // The main composer owns its shortcuts. Only intercept keys inside this shadow tree.
  search.addEventListener('compositionstart',()=>{composing=true});
  search.addEventListener('compositionend',()=>{composing=false;readQuery()});
  search.onblur=()=>{composing=false};
  function buttons(){
    return [...list.querySelectorAll('button.row:not(:disabled)')].filter(el=>!el.parentElement.hidden);
  }
  function focusRow(el){
    if(!el)return;
    el.focus({preventScroll:true});
    const scroll=panel?list:drawer;
    const a=el.getBoundingClientRect(),b=scroll.getBoundingClientRect();
    const top=b.top+(panel?0:$('header').offsetHeight)+4;
    if(a.top<top)scroll.scrollTop+=a.top-top;
    else if(a.bottom>b.bottom-4)scroll.scrollTop+=a.bottom-b.bottom+4;
  }
  shadow.addEventListener('keydown',event=>{
    if(event.isComposing||event.keyCode===229||composing){
      if(event.target===search)event.stopPropagation();
      return;
    }
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
    const consume=()=>{event.stopPropagation();event.preventDefault()};
    if(event.key==='Escape'){
      if(!notice.hidden){
        consume();note('');(panel?search:fold).focus({preventScroll:true});
      }else if(panel&&(search.value||selected!=='all')){
        consume();
        if(search.value){search.value='';readQuery()}else choose('all');
        search.focus({preventScroll:true});
      }else if(!panel&&!drawer.hidden){consume();collapse()}
      return;
    }
    if(!notice.hidden||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    const fromInput=event.target===search||event.target===fold;
    if(fromInput&&(event.key==='Home'||event.key==='End'))return;
    if(!fromInput&&!event.target.matches('button.row'))return;
    if(event.target===fold&&drawer.hidden)display(true);
    const available=buttons();
    if(!available.length)return;
    consume();
    const index=available.indexOf(event.target);
    if(event.key==='ArrowUp'&&index===0){
      (panel?search:fold).focus({preventScroll:true});return;
    }
    const last=available.length-1;
    const target=event.key==='Home'?0:event.key==='End'?last:
      event.key==='ArrowUp'?(fromInput?last:index-1):Math.min(last,index+1);
    focusRow(available[target]);
  });
  function applyFilter(){
    let visible=0;
    for(const row of rows){
      const record=nodes.get(row.id);
      if(!record)continue;
      const byNumber=/^#?\d+$/.test(query)&&Number(query.replace('#',''))===record.n+1;
      const matching=filters[selected](row)&&(!query||byNumber||
        (!/^#\d+$/.test(query)&&[row.label,row.name,row.phase].some(s=>s?.toLocaleLowerCase().includes(query))));
      record.wrapper.hidden=!matching;
      if(matching)visible++;
    }
    if(!panel)return;
    for(const [id,predicate] of Object.entries(filters)){
      const element=$('#'+id),count=rows.filter(predicate).length;
      text(element.firstElementChild,String(count));
      if(id==='filter')element.setAttribute('aria-label','活跃 '+count+'，包括运行中和等待回应的任务');
      element.hidden=!count&&id!=='all'&&id!=='filter'&&selected!==id&&shadow.activeElement!==element;
      element.setAttribute('aria-pressed',String(selected===id));
    }
    matches.hidden=!query;
    text(matches,query?visible+' / '+rows.length:'');
    empty.hidden=visible>0;
    clear.hidden=!rows.length||(!query&&selected==='all');
    if(!visible)text(empty.firstElementChild,rows.length?'没有符合条件的子智能体':'当前会话暂无可显示的子智能体。');
  }
  function readQuery(){
    query=search.value.trim().toLocaleLowerCase();
    if(memory)memory.value=search.value;
    list.scrollTop=0;applyFilter();
  }
  function choose(key){
    selected=key;
    if(memory)memory.selected=key;
    list.scrollTop=0;applyFilter();
  }
  if(memory){
    search.value=memory.value||'';query=search.value.trim().toLocaleLowerCase();
    if(Object.hasOwn(filters,memory.selected))selected=memory.selected;
  }
  search.oninput=event=>{if(!event.isComposing&&!composing)readQuery()};
  for(const key of Object.keys(filters))$('#'+key).onclick=()=>choose(selected===key?'all':key);
  clear.onclick=()=>{search.value='';readQuery();choose('all');search.focus({preventScroll:true})};
  function metadata(row,n,now){
    const time=formatTime(elapsed(row,now)).replace(' ','\u00a0');
    const usage=metric(row.tokens)?row.tokens.toLocaleString('en-US')+'\u00a0tok':'';
    const kind=modes.get(row.mode);
    const index='№ '+String(n+1).padStart(2,'0');
    return [index,row.name,kind,time,usage].filter(Boolean).join('  ·  ');
  }
  function timeUpdate(){
    const now=Date.now();
    for(const row of rows)if(row.phase==='运行中'&&row.since!==undefined){
      const rec=nodes.get(row.id);
      if(rec&&!rec.wrapper.hidden)text(rec.meta,metadata(row,rec.n,now));
    }
  }
  function updateTimer(){
    clearInterval(frameTimer);
    if(!alive||host.hidden||drawer.hidden||document.hidden)return;
    if(rows.some(x=>x.phase==='运行中'&&metric(x.since)&&metric(x.duration))){
      timeUpdate();frameTimer=setInterval(timeUpdate,1000);
    }
  }
  function makeRow(n,canOpen){
    const wrapper=document.createElement('div');
    wrapper.setAttribute('role','listitem');
    const el=document.createElement(canOpen?'button':'div');
    el.className='row';
    el.innerHTML='<span class="label"><bdi></bdi><span class="meta"></span></span><span class="status"></span><span class="forward"></span>';
    el.prepend(badge(n));wrapper.append(el);
    const rec={wrapper,n,canOpen,el,meta:el.querySelector('.meta'),label:el.querySelector('bdi'),status:el.querySelector('.status')};
    if(canOpen){
      el.type='button';el.querySelector('.forward').append(glyph('open',15));
      el.onclick=async()=>{
        if(el.disabled)return;
        el.disabled=true;note('');
        try{
          const requested=rec.row;
          const result=await openChild(requested);
          if(result===false)throw Error();
          askBeforeSwitch(result,requested);
        }
        catch{note('无法打开该子会话，请从宿主的子智能体目录查看。')}
        finally{el.disabled=false}
      };
    }
    return rec;
  }
  function paintRow(rec,row,now){
    rec.row=row;
    text(rec.label,row.label);
    const info=metadata(row,rec.n,now);
    text(rec.meta,info);
    rec.el.title=[row.label,info,row.phase,rec.canOpen?'在侧栏查看该子会话':''].filter(Boolean).join(' · ');
    if(rec.canOpen)rec.el.setAttribute('aria-label','查看子会话 '+row.label+' · '+row.phase+' · '+info);
    if(rec.phase!==row.phase){
      rec.el.removeAttribute('data-located');
      rec.phase=row.phase;
      rec.status.className='status '+(stages.get(row.phase)||'unknown');
      text(rec.status,row.phase);
      const marker=({waiting:'clock',interrupted:'warning',migration:'warning',done:'check'})[stages.get(row.phase)];
      if(marker)rec.status.prepend(glyph(marker,14));
    }
  }
  function refreshLocator(){
    if(panel)return;
    const phase=rows.some(r=>r.phase==='待响应')?'待响应':'未正常结束';
    const targets=rows.filter(r=>r.phase===phase);
    const index=targets.findIndex(r=>r.id===cursor?.id&&r.phase===cursor?.phase);
    if(cursor&&!rows.some(r=>r.id===cursor.id&&r.phase===cursor.phase))cursor=null;
    locate.hidden=targets.length<2;
    if(!locate.hidden){
      locate.dataset.phase=phase;
      const label=phase==='待响应'?'待响应':'中断';
      text(locate,index<0?'定位'+label+' · '+targets.length:label+' '+(index+1)+' / '+targets.length+'　下一项');
      locate.title='依次定位'+label+'的任务，不打开子会话';
    }
  }
  locate.onclick=()=>{if(!locate.hidden)expand(locate.dataset.phase)};
  function update(next,nextTitle){
    if(!alive)return;
    if(nextTitle!==undefined)setTitle(nextTitle);
    const key=JSON.stringify(next);
    if(key===previous)return;
    previous=key;
    const focused=shadow.activeElement;
    const focusId=focused?.matches('button.row')?rows.find(x=>nodes.get(x.id)?.el===focused)?.id:undefined;
    const focusIndex=focusId?buttons().indexOf(focused):-1;
    const scroll=panel?list:drawer, saved=scroll.scrollTop;
    rows=next;
    dispatch?.update(rows,expand);
    host.hidden=!panel&&!rows.length;
    if(!rows.length){display(false);note('')}
    const status=summary(rows);
    text($('#total'),rows.length+' 个子智能体');
    text(stats,status);
    if(panel&&counts.getAttribute('aria-label')!==status){
      counts.setAttribute('aria-label',status);
      counts.replaceChildren(...status.split(' · ').filter(Boolean).map(s=>{
        const part=document.createElement('span');
        part.textContent=s;return part;
      }));
    }
    const waiting=rows.filter(r=>r.phase==='待响应').length;
    text($('#attention'),waiting?waiting+' 待响应':'');
    host.toggleAttribute('waiting',!!waiting);
    fold.title=status;
    fold.setAttribute('aria-label','本会话 '+rows.length+' 个子智能体，'+status);
    refreshLocator();
    const present=new Set(rows.map(r=>r.id));
    for(const [id,rec] of nodes)if(!present.has(id)){rec.wrapper.remove();nodes.delete(id)}
    const avatars=document.createDocumentFragment(),now=Date.now();
    let anchor=list.firstElementChild;
    for(const row of rows){
      const n=serial(row.id),canOpen=!!(openChild&&row.canOpen);

      let rec=nodes.get(row.id);
      if(!rec||canOpen!==rec.canOpen){
        const fresh=makeRow(n,canOpen);
        if(rec){
          if(anchor===rec.wrapper)anchor=fresh.wrapper;
          rec.wrapper.replaceWith(fresh.wrapper);
        }
        rec=fresh;nodes.set(row.id,rec);
      }
      if(rec.wrapper!==anchor)list.insertBefore(rec.wrapper,anchor);
      anchor=rec.wrapper.nextElementSibling;
      paintRow(rec,row,now);
    }
    // Aggregate icons are decorative. Only explicit row activation can open a session.
    for(const {n,r} of faceOrder(rows,serial)){
      const face=badge(n);face.title=r.label+' · '+r.phase;
      face.dataset.phase=stages.get(r.phase)||'unknown';
      avatars.append(face);
    }
    for(const visible of [6,3])if(rows.length>visible){
      const extra=document.createElement('span');
      extra.className='extra extra-'+visible;
      text(extra,'+'+(rows.length-visible));avatars.append(extra);
    }
    faces.replaceChildren(avatars);
    applyFilter();scroll.scrollTop=saved;updateTimer();
    if(focusIndex>=0&&!host.hidden&&host.isConnected&&!drawer.hidden){
      const rec=nodes.get(focusId);
      if(rec?.canOpen&&!rec.wrapper.hidden){
        if(shadow.activeElement!==rec.el)focusRow(rec.el);
      }else{
        const available=buttons(),fallback=available[Math.min(focusIndex,available.length-1)];
        if(fallback)focusRow(fallback);else (panel?search:fold).focus({preventScroll:true});
      }
    }else if(focused===locate&&locate.hidden&&!host.hidden)fold.focus({preventScroll:true});
  }
  container.append(host);
  observer.observe(document.body,{attributes:true,attributeFilter:['data-ds-dark-theme','data-vh-letters']});
  document.addEventListener('visibilitychange',updateTimer);
  theme();display(false);
  function expand(targetPhase,focusId){
    if(!alive||host.hidden||panel||!rows.length||!host.isConnected)return false;
    note('');display(true);
    const version=focusToken,source=document.activeElement;
    const targets=targetPhase?rows.filter(r=>r.phase===targetPhase):[];
    const last=targets.findIndex(r=>r.id===cursor?.id&&r.phase===cursor.phase);
    const next=focusId?rows.find(r=>r.id===focusId):targets.length?targets[(last+1)%targets.length]:null;
    cursor=next?{id:next.id,phase:next.phase}:null;
    refreshLocator();
    requestAnimationFrame(()=>{
      if(version!==focusToken||!alive||drawer.hidden||host.hidden||!host.isConnected)return;
      if(document.activeElement!==source&&document.activeElement?.matches('input,textarea,[contenteditable=true]'))return;
      const rec=next&&nodes.get(next.id);
      if(rec&&rec.phase===next.phase){
        rec.el.setAttribute('data-located',next.phase);
        const box=rec.wrapper.getBoundingClientRect(),clip=drawer.getBoundingClientRect();
        const pad=$('header').offsetHeight+4;
        if(box.top<clip.top+pad || box.bottom>clip.bottom-4)
          drawer.scrollTop+=box.top-clip.top-(clip.height+pad-box.height)/2;
        if(rec.canOpen){rec.el.focus({preventScroll:true});return}
      }
      fold.focus({preventScroll:true});
    });
    return true;
  }
  return {update,expand,dispose(){
    alive=false;dispatch?.close();clearInterval(frameTimer);
    observer.disconnect();document.removeEventListener('visibilitychange',updateTimer);
    nodes.clear();host.remove();
  }};
}
