'use strict';
// Test-only entry point. This application contains only its own manifest and this file.
const {app,BrowserWindow,session}=require('electron');
const {join}=require('node:path');
const {writeFileSync}=require('node:fs');
const {setTimeout:pause}=require('node:timers/promises');
const {VH_ORIGIN:url,VH_CASE:base,VH_WIDTH:w,VH_HEIGHT:h}=process.env;
const width=Number(w),height=Number(h);
if(!/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\/index\.html$/.test(url)||
   process.versions.electron!=='44.7.0'||process.cwd()!==base||!(width>200&&width<=2000&&height>300&&height<=1400))
  throw Error('Unexpected runtime or fixture address');
app.setPath('userData',join(base,'data'));
app.setPath('sessionData',join(base,'cache'));
app.setPath('crashDumps',join(base,'crash'));
app.setPath('logs',join(base,'logs'));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-sync');
app.commandLine.appendSwitch('no-proxy-server');
app.commandLine.appendSwitch('host-resolver-rules','MAP * ~NOTFOUND, EXCLUDE 127.0.0.1');
app.commandLine.appendSwitch('force-device-scale-factor','1');
let alive=true;
const verdict={electron:process.versions.electron,chrome:process.versions.chrome,externalRequests:0,ok:false};
function finish(error){
  if(!alive)return;
  alive=false;
  if(error)verdict.error=String(error.message??error).replace(/http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\//g,'<lab>/').slice(0,1200);
  verdict.ok=!error;
  writeFileSync(join(base,'result.json'),JSON.stringify(verdict));
  app.exit(verdict.ok?0:1);
}
process.on('uncaughtException',finish);
process.on('unhandledRejection',finish);
setTimeout(()=>finish(Error('Window deadline')),29000);
app.whenReady().then(async()=>{
  const guest=session.fromPartition('violet-layout-lab',{cache:false});
  const allowed=url.slice(0,url.lastIndexOf('/')+1);
  guest.webRequest.onBeforeRequest((request,done)=>{
    const permit=request.url.startsWith(allowed)||request.url.startsWith('data:')||request.url==='about:blank';
    if(!permit)verdict.externalRequests++;
    done({cancel:!permit});
  });
  guest.setPermissionCheckHandler(()=>false);
  guest.setPermissionRequestHandler((_wc,_perm,done)=>done(false));
  guest.on('will-download',ev=>ev.preventDefault());
  const win=new BrowserWindow({show:false,width,height,useContentSize:true,frame:false,backgroundColor:'#ffffff',
    webPreferences:{session:guest,sandbox:true,nodeIntegration:false,contextIsolation:true,webSecurity:true,
      devTools:false,backgroundThrottling:false,webviewTag:false,spellcheck:false,offscreen:true}});
  const view=win.webContents;
  view.setWindowOpenHandler(()=>({action:'deny'}));
  view.on('will-navigate',ev=>ev.preventDefault());
  view.on('render-process-gone',(_e,detail)=>finish(Error(detail.reason)));
  await win.loadURL(url+'#live-clock');
  const ev=expression=>view.executeJavaScript(expression,false);
  const read=()=>ev('document.getElementById("report")?.textContent');
  const measures=await ev('({width:innerWidth,height:innerHeight,noNode:typeof require==="undefined"&&typeof process==="undefined"})');
  verdict.viewport=measures;
  if(!measures.noNode||measures.width!==width||measures.height!==height)throw Error(JSON.stringify(measures));
  for(let i=0;i<190;i++){
    await pause(85);
    const report=await read();
    if(!report || report==='PENDING')continue;
    if(!report.startsWith('PASS '))throw Error(report);
    await ev('document.fonts.ready.then(()=>true)');
    await pause(240);
    view.invalidate();
    await pause(120);
    const shot=await view.capturePage();
    if(shot.isEmpty()||shot.getSize().width!==width||shot.getSize().height!==height)throw Error('Empty or scaled screenshot');
    const png=shot.toPNG();
    if(png.length<8500)throw Error('Frame too small to verify');
    if((await read())!==report)throw Error('Unstable frame');
    if(verdict.externalRequests)throw Error('Unexpected request from renderer');
    verdict.report=report;
    writeFileSync(join(base,'frame.png'),png);
    finish();return;
  }
  throw Error('Test did not finish');
}).catch(finish);
