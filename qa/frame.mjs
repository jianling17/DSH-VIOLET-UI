/** Drive only the short-lived localhost fixture. No real profile or DSH server. */
import {withEdge} from './edge.mjs';
import {setTimeout as delay} from 'node:timers/promises';
const [url,w,h,output]=process.argv.slice(2);
if(!/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\/index\.html$/.test(url))throw Error('Expected ephemeral fixture URL.');
await withEdge(async({capture,evaluate,resize,send})=>{
  await resize(Number(w),Number(h));
  const result=await send('Page.navigate',{url:url+'#live-clock'});
  if(result.errorText)throw Error(result.errorText);
  let dragged=false;
  for(let i=0;i<180;i++){
    await delay(80);
    const report=await evaluate("document.querySelector('#report')?.textContent");
    if(!report || report==='PENDING')continue;
    if(report==='DRAG'){
      if(dragged)continue;
      dragged=true;
      const pos=await evaluate(`(()=>{
        const el=document.querySelector('[data-side="rightbar"]');
        const b=el.getBoundingClientRect();
        const x=b.x+b.width/2,y=b.y+b.height*.6;
        return {x,y,hit:document.elementFromPoint(x,y)===el};
      })()`);
      if(!pos.hit)throw Error('The rc.5 resize handle is covered');
      const mouse=(type,x,buttons)=>send('Input.dispatchMouseEvent',{type,x,y:pos.y,button:'left',buttons,clickCount:1});
      await mouse('mousePressed',pos.x,1);
      for(const f of [.2,.5,1]){await mouse('mouseMoved',pos.x+(Number(w)-390-pos.x)*f,1);await delay(35)}
      await mouse('mouseReleased',Number(w)-390,0);
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2});
      continue;
    }
    if(!report.startsWith('PASS '))throw Error(report.slice(0,1600));
    await delay(160);
    await capture(output);
    const unchanged=await evaluate("document.querySelector('#report')?.textContent");
    if(report!==unchanged)throw Error(unchanged.slice(0,1600));
    console.log(report);return;
  }
  throw Error('Frame did not settle');
});
