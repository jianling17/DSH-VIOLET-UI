import {spawn} from 'node:child_process';
import {get} from 'node:http';
import {mkdirSync,mkdtempSync,existsSync,readFileSync,writeFileSync,realpathSync,rmSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const here=dirname(fileURLToPath(import.meta.url));
// A port file can appear before the DevTools handler is listening. Check the
// local browser identity before making the single WebSocket connection.
function isReady(port,path){
  return new Promise(resolve=>{
    const request=get({host:'127.0.0.1',port:Number(port),path:'/json/version',agent:false},response=>{
      let buf='';
      response.setEncoding('utf8');
      response.on('data',s=>{buf+=s;if(buf.length>16384)request.destroy()});
      response.on('error',()=>resolve(false));
      response.on('end',()=>{
        try{
          const ws=new URL(JSON.parse(buf).webSocketDebuggerUrl);
          resolve(response.statusCode===200&&ws.hostname==='127.0.0.1'&&ws.port===port&&ws.pathname===path);
        }catch{resolve(false)}
      });
    });
    request.setTimeout(700,()=>request.destroy());
    request.on('error',()=>resolve(false));
    request.on('close',()=>resolve(false));
  });
}
export async function withEdge(fn){
  const base=realpathSync(here);
  const profile=mkdtempSync(join(base,'edge-session-'));
  const edge=process.env.VIOLET_BROWSER || join(process.env['ProgramFiles(x86)']||'','Microsoft/Edge/Application/msedge.exe');
  if(!existsSync(edge))throw Error('Set VIOLET_BROWSER to an Edge/Chromium executable.');
  const child=spawn(edge,['--headless','--no-first-run','--disable-gpu','--disable-default-apps','--no-default-browser-check','--disable-sync','--no-proxy-server',
    '--disable-component-update','--disable-background-networking','--disable-extensions','--user-data-dir='+profile,'--remote-debugging-port=0',
    '--remote-debugging-address=127.0.0.1','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','about:blank'],{windowsHide:true,stdio:'ignore'});
  let socket;
  try{
    const file=join(profile,'DevToolsActivePort');
    for(let i=0;i<160&&!existsSync(file)&&child.exitCode==null;i++)await delay(100);
    if(!existsSync(file))throw Error('Isolated Edge profile did not become ready');
    let port,path,ready=false;
    for(let i=0;i<40&&child.exitCode===null&&!ready;i++){
      [port,path]=readFileSync(file,'utf8').trim().split(/\r?\n/);
      if(/^\d{1,5}$/.test(port)&&+port<=65535&&/^\/devtools\/browser\/[a-f0-9-]+$/i.test(path||''))
        ready=await isReady(port,path);
      if(!ready)await delay(100);
    }
    if(!ready)throw Error('Edge did not confirm the isolated profile endpoint');
    socket=new WebSocket('ws://127.0.0.1:'+port+path);
    const pending=new Map(), problems=[];
    let serial=0;
    socket.onmessage=ev=>{
      const m=JSON.parse(ev.data);
      if(m.method==='Runtime.exceptionThrown')problems.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
      if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')problems.push(m.params.args.map(a=>a.value||a.description).join(' '));
      if(m.id&&pending.has(m.id)){const {done,fail}=pending.get(m.id);pending.delete(m.id);if(m.error)fail(Error(m.error.message));else done(m.result)}
    };
    await new Promise((res,rej)=>{socket.onopen=res;socket.onerror=()=>rej(Error('Local Edge connection failed before page navigation'))});
    function invoke(method,params={},sessionId){
      return new Promise((done,fail)=>{
        const id=++serial;
        const timer=setTimeout(()=>{pending.delete(id);fail(Error('Timeout '+method))},12000);
        pending.set(id,{done:x=>{clearTimeout(timer);done(x)},fail:e=>{clearTimeout(timer);fail(e)}});
        socket.send(JSON.stringify({id,method,params,sessionId}));
      });
    }
    const {targetId}=await invoke('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await invoke('Target.attachToTarget',{targetId,flatten:true});
    const send=(m,p)=>invoke(m,p,sessionId);
    await send('Page.enable');await send('Runtime.enable');
    const evaluate=async expression=>{
      const out=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
      if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);
      return out.result.value;
    };
    const resize=async(width,height)=>{
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await delay(65);
    };
    const capture=async file=>{
      await evaluate('document.fonts.ready.then(()=>true)');await delay(80);
      const {data}=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
      mkdirSync(dirname(file),{recursive:true});
      writeFileSync(file,Buffer.from(data,'base64'));
    };
    const open=async(file,hash='')=>{
      await send('Page.navigate',{url:'about:blank'});await delay(50);
      const url=pathToFileURL(resolve(file)).href+hash;
      const {errorText}=await send('Page.navigate',{url});
      if(errorText)throw Error(errorText);
      for(let i=0;i<100;i++){
        await delay(35);
        if(await evaluate('location.href==='+JSON.stringify(url)+' && document.readyState==="complete"'))return;
      }
      throw Error('Page was not ready');
    };
    await fn({open,resize,capture,evaluate,send,problems});
    if(problems.length)throw Error(problems.join('\n').slice(0,1200));
  }finally{
    if(socket?.readyState===1)socket.send(JSON.stringify({id:999999,method:'Browser.close'}));
    for(let i=0;i<50&&child.exitCode===null;i++)await delay(100);
    socket?.close();
    if(child.exitCode===null&&child.signalCode===null){
      child.kill();
      for(let i=0;i<50&&child.exitCode===null&&child.signalCode===null;i++)await delay(100);
    }
    if((child.exitCode!==null||child.signalCode!==null)&&existsSync(profile)&&dirname(realpathSync(profile))===base&&profile.startsWith(join(base,'edge-session-'))){
      rmSync(profile,{recursive:true,maxRetries:4,retryDelay:160});
    }
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [file,dir]=process.argv.slice(2);
  await withEdge(async({open,resize,capture,evaluate})=>{
    for(const [name,w,h] of [['letter',1440,900],['panel-dark',1440,920],['inline',1320,900],['alert-panel',820,690],['letter-dark',1280,800],['inline-dark',390,820]]){
      await resize(w,h);await open(file,'#'+name);
      await capture(join(dir,name+'.png'));
      console.log(name,await evaluate('document.querySelector("#title").textContent+" width="+document.documentElement.scrollWidth'));
    }
  });
}
