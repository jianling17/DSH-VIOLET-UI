// The theme, illustration and rail controls are optional. The agent dock
// remains functional even in a host without the theme service.
function installLetters(ctx,R,assets,office){
  if(typeof document==='undefined')return;
  const h=R.createElement;
  const palette={
    'bg-base':['#fdfbf8','#191923'],
    'bg-layer-1':['#fffefe','#23232f'],
    'bg-layer-2':['#fffefe','#2b2938'],
    'bg-layer-3':['#fffefe','#343142'],
    'bg-module-platform':['#f2eff3','#15151f'],
    'label-primary':['#292439','#f3eef9'],
    'label-secondary':['#564d66','#ccc3dc'],
    'label-tertiary':['#70657a','#b3acc3'],
    'label-caption':['#70657a','#b3acc3'],
    'interactive-bg-hover':['#73548912','#dcc9f719'],
    'interactive-bg-hover-solid':['#ede7f1','#343142'],
    'border-l3':['#40335322','#f0eafa22'],
    'state-business-primary':['#70459e','#c7acf2'],
    'state-business-tertiary':['#ede5f4','#39304a'],
    'label-primary-bluish':['#553277','#dac6f7'],
    'button-info-fill':['#69438f','#74509b'],
    'button-info-hover':['#542d7c','#8155a8'],
    'turn-trigger-bg':['#ebe4f5','#353049'],
    'turn-trigger-bg-hover':['#e4d9f2','#403655']
  };
  const tokens=Object.fromEntries(Object.entries(palette).map(([k,[light,dark]])=>['--dsw-alias-'+k,{light,dark}]));
  ctx.inject(['theme'],scope=>{
    const theme=scope.theme;
    if(typeof theme?.overrideTokens!=='function'||typeof theme?.getTheme!=='function')return;
    const key='vh-ui.letters.v1.enabled';
    const listeners=new Set();
    const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
    let enabled=false,alive=true,revert,error='';
    function preference(){return theme.getTheme().preference}
    function read(){return [Number(enabled),preference(),error].join('|')}
    function notify(){for(const fn of listeners)fn()}
    function set(on,remember=false){
      if(!alive||enabled===on)return;
      try{
        if(on){
          revert=theme.overrideTokens('vh-ui/letters',tokens);
          document.body.setAttribute('data-vh-letters','');
        }else{
          document.body.removeAttribute('data-vh-letters');
          revert?.();revert=undefined;
        }
        error='';enabled=on;
        if(remember){
          try{localStorage.setItem(key,on?'1':'0')}catch{error='此次切换仅在当前窗口生效'}
        }
      }catch{
        error='未能切换信笺主题，子智能体仍可使用。';
        document.body.removeAttribute('data-vh-letters');enabled=false;
      }
      notify();
    }
    scope.effect(()=>{
      const style=document.createElement('style');
      style.dataset.vhStyles='letters';
      style.textContent=assets.css;document.head.append(style);
      let initial=true;
      try{initial=localStorage.getItem(key)!=='0'}catch{}
      set(initial);
      return()=>{
        alive=false;listeners.clear();style.remove();
        document.body.removeAttribute('data-vh-letters');revert?.();
      };
    });
    scope.on('theme/change',notify);
    function Illustration(){
      return h('div',{'data-vh-illustration':assets.personal?'portrait':'stamp',
        style:{backgroundImage:'url("'+assets.art+'")'},'aria-hidden':true});
    }
    function Frame({hero,children}){
      // Keep the host subtree in the same React position across phase changes.
      return h('div',{'data-vh-stage':hero?'hero':'conversation'},children,
        hero?h('div',{'data-vh-cover':'','aria-hidden':true},
          h('div',{'data-vh-plate':''},h(Illustration),
            assets.personal?h('div',{'data-vh-postmark':''},
              h('span',null,'VIOLET POST'),h('i',null,'✦'),h('span',null,'LEIDEN')):null,
            h('div',{'data-vh-letter':''},'VIOLET LETTERS'))):null);
    }
    function ModeIcon({pref}){
      const path=pref==='system'?'M3 4h18v13H3zM8 21h8m-4-4v4':
        pref==='dark'?'M20 14a8.5 8.5 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z':
        'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1';
      return h('svg',{viewBox:'0 0 24 24',width:17,height:17,fill:'none',stroke:'currentColor',
        strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));
    }
    function Dispatch(){
      const ref=R.useRef(null);
      R.useLayoutEffect(()=>mountPost(ref.current,office),[]);
      return h('div',{'data-vh-dispatch':'',ref});
    }
    function Controls({wide}){
      R.useSyncExternalStore(subscribe,read);
      const pref=preference();
      const modes=[['light','浅色'],['dark','深色'],['system','跟随系统']];
      const current=modes.findIndex(([id])=>id===pref);
      const [next,nextLabel]=modes[(current+1)%modes.length];
      const name=enabled?'关闭信笺主题':'开启信笺主题';
      const modeLabel='当前'+(modes[current]?.[1]||'自定义')+'，切换为'+nextLabel;
      const changeMode=()=>{
        try{theme.setTheme(next);error=''}catch{error='请在宿主外观设置中切换模式'}
        notify();
      };
      return h('div',{'data-vh-settings':'','data-vh-narrow':String(!wide)},
        wide?h('div',{'data-vh-postcard':'','aria-hidden':true},h(Illustration)):null,
        wide?h(Dispatch):null,
        h('div',{className:'vh-controls'},
          h('button',{type:'button','data-vh-power':'','aria-pressed':enabled,'aria-label':name,
            title:name,onClick:()=>set(!enabled,true)},
            h('img',{src:assets.seal,alt:''}),wide?'信笺主题':null),
          typeof theme.setTheme==='function'?h('button',{type:'button','data-vh-mode':'',
            title:modeLabel,'aria-label':modeLabel,onClick:changeMode},wide?(modes[current]?.[1]||'外观'):h(ModeIcon,{pref})):null),
        error&&wide?h('div',{role:'status','data-vh-note':''},error):null);
    }
    for(const [name,id,View] of [
      ['conversation.hero.frame','vh-letters-hero',Frame],
      ['sidebar.footer.action','vh-letters-switch',Controls]
    ])scope.slots.inject(name,()=>scope.slots.register({name,id,order:31},View));
  });
}
