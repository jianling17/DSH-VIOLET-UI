// Original 24-unit line motifs for the local widget and the offline examples.
const inkMarks={
 quill:'M3 21 17 7M6 18l1-8 6-6c3-3 7-2 8-2 0 2 1 6-2 9l-2 2h-4l2 2-2 2-7 1Z',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 layers:'m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 16l2.5-5.5L16 8l-2.5 5.5L8 16Z',
 book:'M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 stamp:'M5 15c0-3 4-2 4-5 0-2-1-3-1-5 0-4 8-4 8 0 0 2-1 3-1 5 0 3 4 2 4 5v2H5v-2ZM4 21h16',
 pen:'m3 15 12-12 6 6L9 21H3v-6Zm9-9 6 6M4 15l5 5',
 panel:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm11 0v16',
 arrow:'m7 10 5 5 5-5',
 open:'M7 17 17 7M8 7h9v9',
 close:'M6 6l12 12M18 6 6 18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 check:'m4 12 5 5L20 6',
 warning:'M12 6v7m0 4v.3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
 clock:'M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 plus:'M5 12h14M12 5v14',
 folder:'M2 6a1 1 0 0 1 1-1h6l2 2h10v12H2V6Z',
 moon:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 send:'M12 20V4M5 11l7-7 7 7',
 star:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z',
};
function glyph(key,size=16){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 for(const [k,v] of Object.entries({width:size,height:size,fill:'none',viewBox:'0 0 24 24',stroke:'currentColor','stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true})){
    svg.setAttribute(k,String(v));
 }
 path.setAttribute('d',inkMarks[key]||inkMarks.star);svg.append(path);return svg;
}
const tones=['#66d9c7','#ffbb76','#c1a9ff','#8dc3ff','#ff9fb5','#c0da80','#f8cf77','#95d7ee'];
// Keep the fewest visible marks informative, even when a late task needs a reply.
function rankedFaces(rows,serial){
  const order=new Map([['待响应',0],['未正常结束',1],['运行中',2]]);
  return rows.map(r=>({r,n:serial(r.id)})).sort((a,b)=>(order.get(a.r.phase)??3)-(order.get(b.r.phase)??3)||a.n-b.n);
}
function faceOrder(rows,serial){
  const ranked=rankedFaces(rows,serial), ascending=(a,b)=>a.n-b.n;
  // The same first three are visible in the sidebar. Small groups stay in creation order.
  return ranked.slice(0,3).sort(ascending).concat(ranked.slice(3,6).sort(ascending));
}
function trail(rows,serial){
  const visible=faceOrder(rows,serial).slice(0,3);
  return {colors:visible.map(({n})=>tones[n%tones.length]),
    waiting:rows.some(r=>r.phase==='待响应'),label:rows.length+' 个子智能体，'+summary(rows)};
}
// A pressed violet, engraved on the right-hand stationery.
function sprig(){
 const wrap=document.createElement('span');
 wrap.className='sprig';wrap.setAttribute('aria-hidden','true');
 wrap.innerHTML=`<svg width="96" height="75" viewBox="0 0 104 82" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
   <g stroke-width="1.15">
     <path d="M99 81C66 72 47 47 19 47m74 32C63 62 83 28 51 14M79 72C57 60 48 69 27 61m52 9C64 56 57 56 54 28"/>
     <path d="M73 46q-11-9-5-26q10 12 5 26Zm2 10q-1-21 18-25Q90 51 75 56Zm-15-7Q43 44 38 29q14 1 22 20ZM46 55Q34 43 30 29q13 8 16 26ZM58 66Q38 77 19 65q18-5 39 1ZM64 60Q47 68 35 54q19-2 29 6ZM43 64Q34 55 25 57q7 9 18 7Z" fill="currentColor" fill-opacity=".11"/>
     <path d="m76 54 13-18m-19-9 3 17M42 34l17 14M27 66l29 1M42 57l20 4"/>
   </g>
   <g fill="var(--petal)" stroke="var(--accent)" stroke-width=".95">
     <path d="M21 44C7 38 14 23 23 35c0-12 17-12 8 5 16-3 10 14-3 8 10 15-15 19-9 2C6 58-2 41 21 44Z"/>
     <path d="M50 16C34 14 40-1 51 10c2-12 15-8 7 3 12-2 11 10-2 6 5 12-11 16-8 1-12 8-13-4 2-4Z"/>
     <path d="M83 23c-11-8-4-18 1-8 7-12 13-1 5 4 7-2 7 7-5 6Z"/>
     <path d="M20 45q6 0 11-5m-7 4-2-8m2 9-4 7m4-8 4 4M51 11l2 5 5-3m-7 6 2-3 4 3"/>
   </g>
   <g stroke="none" fill="var(--brass)"><circle cx="24" cy="44" r="2.5"/><circle cx="53" cy="16" r="2"/><path d="M25 9q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Zm73 40q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z"/><circle cx="8" cy="30" r="1.3"/><circle cx="15" cy="24" r="1"/></g>
 </svg>`;
 return wrap;
}
function badge(n){
 const el=document.createElement('span');
 el.className='icon';
 const kinds=['quill','code','layers','compass','book','pulse','stamp','pen'];
 el.style.setProperty('--tone',tones[n%tones.length]);
 el.append(glyph(kinds[(n+Math.floor(n/8))%8],16));
 return el;
}
