// Only directory entries, task timing and aggregate usage are presented.
// Child transcripts, tool arguments, credentials and model replies are not used.
const modes = new Map([['continuable','可继续'],['one-shot','单次'],['external','外部执行'],['unknown','类型未知']]);
const stages = new Map([
  ['待响应','waiting'],['未正常结束','interrupted'],['运行中','live'],
  ['本轮结束','done'],['空闲','idle'],['待确认','unknown'],['待迁移','migration'],['外部','external']
]);
function metric(total){
  return Number.isSafeInteger(total) && total>=0;
}
function readMetrics(values){
  const usage = values?.tokenUsage, timing = values?.subagentTiming;
  const parts=[usage?.uncachedInputTokens,usage?.cacheReadTokens,usage?.cacheWriteTokens,usage?.outputTokens];
  const sum=parts.every(metric) ? parts.reduce((a,b)=>a+b,0) : undefined;
  const active=timing?.active;
  const duration=metric(timing?.settledMs) ? timing.settledMs : undefined;
  return {
    tokens:metric(sum)?sum:undefined,
    duration, since:metric(active?.since)?active.since:undefined, through:metric(active?.through)?active.through:undefined
  };
}
function elapsed(row, now){
  if(!metric(row.duration))return;
  if(row.since===undefined)return row.duration;
  const end=row.phase==='运行中'?now:row.through;
  if(!metric(end)||end<row.since)return;
  const ms=row.duration+(end-row.since);
  return metric(ms)?ms:undefined;
}
function formatTime(ms){
  if(!metric(ms))return '';
  const s=Math.floor(ms/1000);
  if(s<60)return s+' 秒';
  const pad=n=>String(n).padStart(2,'0');
  return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60);
}
function viewText(...strings){
  const text=strings.find(s=>typeof s==='string' && s.trim());
  if(!text)return;
  const safe=text.trim().replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,500);
  return safe.replace(/[\uD800-\uDBFF]$/,'');
}
function catalog(state, root, status) {
  const p = state?.projectionsBySession?.[root];
  const list = p?.values?.subagentCatalog;
  if (!root || !['ready','idle'].includes(p?.state) || !Array.isArray(list)) return [];
  const seen = new Set([root]), result = [];
  for (const item of list) {
    const id = item?.id;
    if (typeof id !== 'string' || !id.trim() || seen.has(id) || /[\u0000-\u001f\u007f\ud800-\udfff]/u.test(id)) continue;
    seen.add(id);
    const external=item.mode==='external';
    const child = external?undefined:state.byId?.[id];
    const stale=state.projectionsBySession?.[id]?.state;
    const migration=child?.formatStatus==='migration-required'||stale==='migration-required';
    const values=migration||stale==='error'?undefined:child?.projectionValues;
    const signal=status?.get?.(id);
    const running = signal?.running ?? child?.running;
    const ended=values?.subagentTiming?.lastTurnCompleted;
    const phase = external ? '外部' : migration ? '待迁移' :
      signal?.pendingInteraction!=null ? '待响应' :
      running===true ? '运行中' : running!==false||stale==='error' ? '待确认' :
      ended===true ? '本轮结束' : ended===false?'未正常结束':'空闲';
    const label = viewText(item.label,child?.displayTitle,child?.title,item.name,id);
    const name = viewText(item.name);
    const mode=modes.has(item.mode)?item.mode:'unknown';
    result.push({id,label,phase,mode,name:name!==label?name:undefined,
      canOpen:!external&&!migration&&['one-shot','continuable'].includes(mode),
      ...readMetrics(values)});
  }
  return result;
}
function identity() {
  const ids = new Map();
  return id=>{
    if (!ids.has(id)) ids.set(id,ids.size);
    return ids.get(id);
  };
}
function summary(rows){
  const counts=new Map();
  for(const row of rows)counts.set(row.phase,(counts.get(row.phase)||0)+1);
  return [...stages.keys()].filter(k=>counts.has(k)).map(k=>counts.get(k)+' '+k).join(' · ');
}
function childAddress(parent,row){
  if(!row.canOpen || !parent || !row.id || row.id===parent ||
     !['one-shot','continuable'].includes(row.mode))return;
  return 'dsh-resource://subagentchat/session/'+encodeURIComponent(row.id)+'?parent='+encodeURIComponent(parent)+'&mode='+row.mode;
}
