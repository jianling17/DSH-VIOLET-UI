import {withEdge} from './edge.mjs';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const [url,prefix,scene]=process.argv.slice(2);
assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\/index\.html$/);
await withEdge(async({capture,evaluate,resize,send})=>{
  await resize(1440,900);
  const state=await send('Page.navigate',{url:url+'#live-clock'});assert.ok(!state.errorText);
  for(let n=0;n<160;n++){
    await delay(75);
    const report=await evaluate("document.getElementById('report')?.textContent");
    if(!report||report==='PENDING')continue;
    assert.match(report,/^PASS native-frame /);
    await evaluate('window.prevInput=document.querySelector("[contenteditable=true]");true');
    for(const mode of ['on','off','restore']){
      if(mode!=='on'){
        await evaluate("document.querySelector('[data-vh-power]').click()");
        await delay(380);
      }
      const check=await evaluate("(()=>{const ink=document.querySelector('[data-vh-letters]');const draft=document.querySelector('[contenteditable=true]');const host=document.querySelector('[data-vh-agents=dock]');return {on:!!ink,draft:draft===window.prevInput&&!!draft?.textContent.includes('未寄出'),agents:host?.getBoundingClientRect().width>1&&host?.shadowRoot?.querySelector('#rows')?.children.length===3}})()");
      assert.equal(check.on,mode!=='off');
      if(scene!=='night')assert.equal(check.draft,true);
      if(scene==='mail')assert.equal(check.agents,true);
      if(scene==='inbox'){
        const info=await evaluate("(()=>{const p=document.querySelector('[data-vh-agents=panel]').shadowRoot;return {only:p.querySelector('#pending').getAttribute('aria-pressed'),total:p.querySelectorAll('#rows .row').length,shown:p.querySelectorAll('#rows [role=listitem]:not([hidden])').length,art:p.querySelector('.sprig').offsetWidth>0}})()");
        assert.deepEqual(info,{only:'true',total:12,shown:2,art:mode!=='off'});
        console.log('Panel '+mode+' '+JSON.stringify(info));
      }
      if(scene==='read'){
        const r=await evaluate('(()=>{const t=document.querySelector("#reading table"),w=t.parentNode;return {width:w.clientWidth,all:w.scrollWidth,cells:t.querySelectorAll("td").length,last:t.rows[3].cells[3].textContent,side:!!document.querySelector("[data-vh-agents=panel]")}})()');
        assert.equal(r.cells,12);assert.equal(r.last,'等待确认 A5 或 B6');assert.ok(r.side);
        if(mode!=='off')assert.ok(r.all<=r.width+1,'table fits');
        console.log('Native reading '+mode+' '+JSON.stringify(r));
      }
      if(mode!=='restore')await capture(prefix+'-'+mode+'.png');
      assert.equal(await evaluate("document.getElementById('report').textContent"),report);
    }
    console.log('PASS before, after, restored '+scene);
    return;
  }
  throw Error('Comparison timed out');
});
