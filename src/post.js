// A status card only. No transcript, task title or session ID goes to the illustration.
function letterStatus(rows){
  if(!rows?.length)return;
  const count=phase=>rows.filter(r=>r.phase===phase).length;
  const pending=count('待响应'),error=count('未正常结束'),running=count('运行中'),done=count('本轮结束');
  if(pending)return {key:'waiting',target:'待响应',label:pending+' 项待你回应'};
  if(error)return {key:'stopped',target:'未正常结束',label:error+' 项未正常结束'};
  if(running)return {key:'writing',target:'运行中',label:running+' 项进行中'};
  if(done===rows.length)return {key:'delivered',target:'本轮结束',label:done+' 项本轮结束'};
  return {key:'idle',target:'',label:rows.length+' 个子智能体'};
}
function postOffice(){
  const boxes=new Map(),listeners=new Set();
  const notify=()=>{for(const fn of listeners)fn()};
  return {
    attach(){
      let live=true;
      return {
        update(rows,focus){
          if(!live)return;
          const next=letterStatus(rows),last=boxes.get(this);
          if(!next){if(boxes.delete(this))notify();return}
          boxes.set(this,{...next,focus});
          if(!last||last.label!==next.label||last.key!==next.key)notify();
        },
        close(){live=false;if(boxes.delete(this))notify()}
      }
    },
    read(){return boxes.size===1?boxes.values().next().value:undefined},
    subscribe(fn){listeners.add(fn);fn();return()=>listeners.delete(fn)}
  };
}
function mountPost(container,office){
  const b=document.createElement('button');
  b.type='button';
  b.hidden=true;
  b.setAttribute('data-vh-mail','');
  b.innerHTML=`<svg width="34" height="32" viewBox="0 0 40 36" fill="none" stroke-linejoin="round" stroke="currentColor" aria-hidden="true">
    <path d="M4 14h32v18H4z" fill="currentColor" fill-opacity=".1"/>
    <path class="vh-flap-up" d="M4 14 18.6 4.3a2.6 2.6 0 0 1 2.8 0L36 14l-16 12Z" fill="currentColor" fill-opacity=".14"/>
    <g class="vh-paper">
      <path d="M8 13h24v16H8Z" fill="var(--vh-stock)"/>
      <path d="M12 17h13m-13 3h16m-16 3h7" opacity=".53"/>
    </g>
    <path d="M4 14 20 24 36 14v18H4Z" fill="var(--vh-stock)"/>
    <path d="M4 32 16.8 22m6.4 0L36 32" opacity=".6"/>
    <path class="vh-flap-down" d="M4 14h32L20 26Z" fill="var(--vh-stock)"/>
    <circle class="vh-wax" cx="20" cy="24" r="3.2" fill="currentColor"/>
    <path class="vh-glint" stroke="none" fill="currentColor" d="M34 0q.5 5.5 5.5 6Q34.5 6.5 34 12q-.5-5.5-5.5-6Q33.5 5.5 34 0Z"/>
  </svg><span></span><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>`;
  const label=b.querySelector('span');
  const refresh=()=>{
    const state=office.read();b.hidden=!state;
    if(!state){delete b.dataset.vhMailState;label.textContent='';b.removeAttribute('aria-label');b.title='';return}
    b.dataset.vhMailState=state.key;
    label.textContent=state.label;
    b.title=state.label+'，在会话内定位';
    b.setAttribute('aria-label',b.title);
  };
  b.onclick=()=>{
    const current=office.read();
    if(current&&current.label===label.textContent)current.focus(current.target);
    else refresh();
  };
  container.append(b);
  const stop=office.subscribe(refresh);
  return ()=>{stop();b.onclick=null;b.remove()};
}
