window.__ModuleLoader__.load({
  id:'vh-ui',
  factory(require){
    const R=require('react'), same=x=>x;
    const prefix='dsh-resource://vhagents/session/', kind='vhagents';
    function parse(address){
      if(typeof address!=='string'||!address.startsWith(prefix))return;
      try{
        const id=decodeURIComponent(address.slice(prefix.length));
        if(id && prefix+encodeURIComponent(id)===address)return id;
      }catch{}
    }
    return {name:'vh-ui',inject:['slots','sessions'],apply(ctx){
      const office=postOffice();
      installLetters(ctx,R,LETTER_ASSETS,office);
      const list=ctx.sessions.list, read=()=>list.getSnapshot(), subscribe=f=>list.subscribe(f);
      // Retain only a bounded set of per-session icon maps, never transcripts.
      const ids=new Map();
      function serialFor(root){
        const serial=ids.get(root)??identity();
        ids.delete(root);ids.set(root,serial);
        if(ids.size>64)ids.delete(ids.keys().next().value);
        return serial;
      }
      const listeners=new Set(),docks=new Map(),panels=new Set(),filters=new WeakMap();
      let right;
      const readRight=()=>right;
      const watchRight=f=>{listeners.add(f);return()=>listeners.delete(f)};
      const publish=value=>{right=value;for(const f of listeners)f()};
      function Widget({root,panel=false,status,closeTab,tabId,lifetime}){
        const state=R.useSyncExternalStore(subscribe,read);
        const ref=R.useRef(null), view=R.useRef(null);
        const close=R.useRef(closeTab);
        close.current=closeTab;
        const router=R.useSyncExternalStore(watchRight,readRight);
        R.useLayoutEffect(()=>{
          if(!root)return;

          if(panel&&tabId)panels.add(tabId);
          const memory=panel&&lifetime?(filters.get(lifetime)??{}):undefined;
          if(memory)filters.set(lifetime,memory);
          const handle=mount(ref.current,{
            native:true,panel,memory,serial:serialFor(root),
            office:!panel&&!ref.current.closest('[data-sidebar-chat]') ? office : undefined,
            onReturn:panel&&closeTab?focusId=>{
              const target=docks.get(root);
              if(!target || !close.current || !target.expand(undefined,focusId))return false;
              close.current();
              return true;
            }:undefined,
            openPanel:router&&!panel ? ()=>router(prefix+encodeURIComponent(root),kind,root) : undefined,
            openChild:router ? row=>{
              const address=childAddress(root,row);
              return address?router(address,'subagentchat',root):false;
            } : undefined
          });
          view.current=handle;
          if(!panel)docks.set(root,handle);
          return ()=>{
            if(panel&&tabId)panels.delete(tabId);
            if(!panel&&docks.get(root)===handle)docks.delete(root);
            handle.dispose();view.current=null;
          };
        },[root,panel,router,!!closeTab,tabId,lifetime]);
        R.useLayoutEffect(()=>view.current?.update(catalog(state,root,status),
          viewText(state.byId?.[root]?.displayTitle,state.byId?.[root]?.title)||'本会话 · 子智能体'));
        return R.createElement('div',{ref,style:panel?{minWidth:0,width:'100%',height:'100%',overflow:'auto'}:{display:'contents'}});
      }
      function Dock(props){
        return R.createElement(Widget,{root:props.sessionId??props.session?.id,status:props.useSessionStatus?.(same)});
      }
      function Tab({useResource,useTabInfo,useSessionStatus,sessionId}){
        const {tab}=useTabInfo();
        const root=useResource(tab.contentId)?.value?.root;
        const status=useSessionStatus?.(same);
        if(!root)return null;
        if(sessionId && root!==sessionId)return R.createElement('p',null,'请从原会话重新打开子智能体面板。');
        return R.createElement(Widget,{root,panel:true,status,tabId:tab.id,lifetime:tab.signal,
          closeTab:typeof tab.actions?.close==='function'?()=>tab.actions.close():undefined});
      }
      function TeamMark({sessionId,useSessions,useSessionStatus}){
        const source=useSessions(s=>s.projectionsBySession?.[sessionId]);
        if(!source?.values?.subagentCatalog?.length)return null;
        return R.createElement(Trail,{sessionId,useSessions,useSessionStatus});
      }
      function Trail({sessionId,useSessions,useSessionStatus}){
        const state=useSessions(same), status=useSessionStatus?.(same);
        const rows=catalog(state,sessionId,status);
        if(!rows.length)return null;
        const {colors,waiting,label}=trail(rows,serialFor(sessionId));
        // No button, no pointer handlers. Preserve the host's menus, DnD and rename.
        return R.createElement('span',{role:'img',title:label,'aria-label':label,'data-vh-trail':'',
            style:{display:'inline-flex',alignItems:'center',paddingInlineStart:'2px',lineHeight:1}},
          ...colors.map((background,i)=>R.createElement('span',{key:i,'aria-hidden':true,style:{
            width:10,height:10,borderRadius:'50%',cornerShape:'round',marginInlineStart:-2,boxSizing:'border-box',
            background,border:'1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent)'}})),
          rows.length>3||waiting?R.createElement('span',{'aria-hidden':true,style:{fontSize:'11px',marginInlineStart:3,
            color:waiting?'var(--vh-accent,currentColor)':'currentColor',fontWeight:waiting?700:400}},
            (rows.length>3?String(rows.length):'')+(waiting?'！':'')):null);
      }
      ctx.slots.inject('sidebar.session.row.trailing',()=>ctx.slots.register(
        {name:'sidebar.session.row.trailing',id:'vh-ui-trail',order:10},TeamMark));
      ctx.inject(['resources','sidebarRightTabs','sidebarRight'],scope=>{
        scope.effect(()=>scope.resources.register({protocol:kind,async *open(address,{signal}){
          const root=parse(address);
          if(!root||signal.aborted)return;
          yield {ok:true,value:{root}};
          if(!signal.aborted)await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));
        }}));
        scope.effect(()=>scope.sidebarRightTabs.register({
          id:kind,kind,patterns:[prefix+'**'],canOpen:a=>!!parse(a),title:()=> '子智能体'
        }));
        scope.effect(()=>scope.slots.inject('sidebar.right.pane.tab',()=>scope.slots.register({
          name:'sidebar.right.pane.tab',key:kind
        },Tab)));
        scope.effect(()=>{
          const route=(address,type,root)=>{
            const bar=scope.sidebarRight;
            const here=bar.commandTarget?.(null);
            if(here?.sessionId&&here.sessionId!==root)return false;
            const open=()=>bar.openResource(address,{kind:type,preferNewPane:true})??true;
            // Native inactive tabs can unmount. Ask before replacing the view in a
            // crowded pane. Inspect the pane metadata only, never another editor.
            if(here?.tabId&&!panels.has(here.tabId)&&bar.splitBlock?.(here)){
              return {confirm(){
                const next=bar.commandTarget(null);
                if(!next||next.sessionId!==root||next.paneId!==here.paneId||next.tabId!==here.tabId||
                   next.navigationRevision!==here.navigationRevision||next.occurrence!==here.occurrence)return false;
                return open();
              }};
            }
            return open();
          };
          publish(route);
          return ()=>{if(right===route)publish(undefined)};
        });
      });
      ctx.slots.inject('conversation.input.dock',()=>ctx.slots.register(
        {name:'conversation.input.dock',id:'vh-ui-agents',order:-15},Dock));
    }};
  }
});
