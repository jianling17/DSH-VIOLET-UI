// The wrappers match rc.5 only. The fixture uses synthetic content, with DSH's
// actual MarkdownText and UserMessageBubble components and the ui-chat stylesheet.
function makeReading({require,host,h,scene}){
host('ui-chat');
const {MarkdownText,UserMessageBubble}=require('@deepseek-ai/dsh-client-ui-primitives');
const labels={
  code:{copyLabel:'复制',copiedLabel:'已复制',toolbarLabels:{codeLabel:'代码',wrapLabel:'自动换行',unwrapLabel:'取消自动换行'}},
  footnotes:'脚注'
};
const isWide=scene==='matrix';
const isLarge=scene==='large';
const wideRows=[
  '| 稿次 | 标题 | 日期 | 称呼 | 正文 | 落款 | 照片 | 终审 |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
  '| 一稿 | 已定 | 已定 | 已定 | 初校 | 已定 | 顺序 | 退回 |',
  '| 二稿 | 已定 | 已定 | 已定 | 复校 | 已定 | 已定 | 签收 |'
];
const articleText=[
 '三位助手已经交回校样。**正文可以保留，末页还要确认纸张尺寸。**',
 '',
 '### 春日来信的三份校样',
 '',
 ...(isWide?wideRows:['| 页码 | 校对信件 | 整理版式 | 检查排版 |',
 '| ---: | :--- | :--- | :--- |',
 '| 01 | 改正重复的逗号 | 称呼后留一行 | 标题与首段同页 |',
 '| 02 | 统一日期格式 | 两侧各留 18 mm | 检查标点是否挤到行首 |',
 '| 03 | 收信人姓名无误 | 右对齐落款和日期 | 等待确认 A5 或 B6 |']),
 '',
 '> 定稿前请再读一遍称呼和落款。请保留手写的「春天见」。',
 '',
 '示例路径为 '+String.fromCharCode(96)+(isWide?'letters/'+'proofread'.repeat(28)+'.txt':'letters/proof/spring.md')+String.fromCharCode(96)+'。以下为排版样例。',
 '',
 String.fromCharCode(96).repeat(3)+'ts',
 'const paper = { width: 148, height: 210, unit: "mm" };',
 'const title = "To my dearest friend, until the first letter arrives in the spring of next year."; ',
 'const cover = [title, paper.unit].join(" / ");',
 String.fromCharCode(96).repeat(3),
 '',
 '1. 核对两边的页码。',
 '2. 检查封底，确保落款和日期在同一页。',
 '',
 '三份校样均为本地示例。没有创建或发送任何文件。'
].join('\n');
function Transcript(){
 const question=isWide?'请把八项校样进度列出来。':'三位助手的校样都到了吗？请把每一页的修改意见放在一张表里。';
 const message=h('div',{className:'LOmM4q_userRow'},h('div',{className:'LOmM4q_userStack'},
     h(UserMessageBubble,{'data-message-bubble':'','data-text-interaction-source':''},question)));
 const reply=h('div',{className:'xMeOpW_root'},h('div',{className:'xMeOpW_body'},
     h(MarkdownText,{text:articleText,labels,streaming:false,textInteractionSource:true})));
 const flow=h('div',{className:'V4vHZW_column','data-chat-flow':'',id:'reading',style:isLarge?{'--dsh-content-font-size':'20px','--dsh-content-font-delta':'6px'}:undefined},
     h('div',{className:'V4vHZW_flowItem','data-chat-flow-kind':'user'},message),
     h('div',{className:'V4vHZW_flowItem','data-chat-flow-kind':'assistant','data-chat-group-part':'response'},reply));
 return h('div',{className:'V4vHZW_frame'},h('div',{className:'V4vHZW_root'},h('div',{className:'V4vHZW_scroll'},flow)));
}
return Transcript;
}

async function checkReading({q,area,assert,entry,d,scene,pause,finishTracks}){
  const sheet=q('#reading');
  const qx=s=>q(s,sheet);
  const wide=scene==='matrix';
  const panel=scene==='read'||scene==='proof';
  const viewport=q('[data-conversation-scroll]');
  const wrap=qx('.md-table-wide'),table=qx('table');
  const code=qx('pre code');
  const controls=qx('[data-code-block-banner]');
  await document.fonts.ready;
  assert(sheet&&wrap&&table&&code&&qx('[data-message-bubble]'),'native-primitives');
  assert(controls?.querySelectorAll('button').length>=2,'code-actions');
  assert([q('.bar',d),q('#notice',d)].every(el=>getComputedStyle(el).backgroundColor.startsWith('rgb(')),'solid-dock');
  assert(table.rows.length===(wide?3:4)&&table.rows[0].cells.length===(wide?8:4),'table-shape');
  const original=sheet.textContent;
  if(panel){
    q('#switch',d).click();await pause(850);await finishTracks();
    assert(area(q('[data-vh-agents=panel]'))?.width>0,'side-by-side');
  }
  await finishTracks();
  assert(sheet===q('#reading')&&entry===q('[contenteditable=true]')&&entry.textContent.includes('未寄出'),'editor-alive');
  assert(original===sheet.textContent,'markdown-preserved');
  assert(wrap.clientWidth<=sheet.clientWidth+1&&sheet.scrollWidth<=sheet.clientWidth+2&&viewport.scrollWidth<=viewport.clientWidth+1,'no-page-pan');
  assert(area(wrap).left>=area(sheet).left-1&&area(wrap).right<=area(sheet).right+1,'contained');
  if(wide){
    assert(wrap.scrollWidth>wrap.clientWidth&&getComputedStyle(wrap).overflowX==='auto'&&wrap.tabIndex===0,'local-scroll');
    const scrollX=viewport.scrollLeft;
    wrap.scrollLeft=wrap.scrollWidth;
    await pause(80);
    const last=table.rows[2].cells[7];
    assert(last.textContent==='签收'&&area(last).right<=area(wrap).right+1&&area(last).left>=area(wrap).left&&scrollX===viewport.scrollLeft,'last-cell');
  }else{
    assert(table.scrollWidth<=wrap.clientWidth+1&&area(table.rows[1].cells[3]).right<=area(wrap).right+1,'four-visible');
    assert([...table.querySelectorAll('th,td')].every(x=>x.scrollWidth<=x.clientWidth+2),'cell-fit');
  }
  if(scene==='large'){
    assert(parseFloat(getComputedStyle(qx('td')).fontSize)>=19&&parseFloat(getComputedStyle(code).fontSize)>=19,'larger-font');
  }
  assert(code.textContent.includes('148')&&code.textContent.includes('title')&&code.textContent.includes('unit'),'code-intact');
  viewport.scrollTop=viewport.scrollHeight;
  await pause(280);await finishTracks();
  const last=sheet.querySelectorAll('p');
  const line=last[last.length-1];
  assert(area(line).bottom<=area(d.host).top+1&&area(line).top>=area(viewport).top-1,'end-clear');
  if(scene!=='proof'){viewport.scrollTop=0;await pause(160)}
  assert(original===sheet.textContent&&entry.textContent.includes('未寄出'),'scroll-preserved');
}
