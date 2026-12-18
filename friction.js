/* Real software takes a beat. Without it every click lands in the same frame and the prototype feels fake.
   Three kinds of beat, all short:
   - a page change in the browser loads: the tab spins, a bar runs under the address bar, the old page stays until the new one paints;
   - a button that asks a server shows it is working ("Creating your account…") before anything changes;
   - an app takes a moment to start from the taskbar, and a closed window shrinks away instead of vanishing.
   Long waits (download, install, sync) already have their own pace and are left alone. */
(()=>{
  if(FAST)return;
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beat=(ms,spread=120)=>pace(ms+Math.round(Math.random()*spread));   // never quite the same twice, like a network

  /* ---------- page loads in the browser ---------- */
  const LOAD={login:380,signup:380,welcome:620,setup:520};   // a fresh signed-in page takes longer than a form swap
  const where=()=>S.page+(S.page==='bill'?':'+S.doc:'');
  let painted=null,loading=null;
  const valuesOf=n=>[...n.querySelectorAll('input,textarea')].map(i=>i.type==='checkbox'?i.checked:i.value);
  function snapshot(web){
    const page=web._v&&web._v.lastElementChild;if(!page)return null;
    const box=page.getBoundingClientRect(),own=web.getBoundingClientRect(),copy=page.cloneNode(true),vals=valuesOf(page);
    copy.querySelectorAll('input,textarea').forEach((i,n)=>i.type==='checkbox'?i.checked=vals[n]:i.value=vals[n]);   // typed text is not in the markup
    copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));copy.querySelectorAll('[data-g]').forEach(n=>n.removeAttribute('data-g'));   // Neo must not point at the old page
    copy.style.cssText='position:absolute;inset:0';
    const shot=document.createElement('div');shot.className='navshot';shot.setAttribute('aria-hidden','true');
    Object.assign(shot.style,{left:box.left-own.left+'px',top:box.top-own.top+'px',width:box.width+'px',height:box.height+'px'});
    shot.append(copy);return{shot,barTop:box.top-own.top};
  }
  function finish(now){
    const l=loading;if(!l)return;loading=null;clearTimeout(l.timer);
    l.web.classList.remove('loading');
    l.bar.animate([{transform:'scaleX(.86)',opacity:1},{transform:'scaleX(1)',opacity:0}],{duration:now?0:220,easing:'ease-out',fill:'forwards'}).onfinish=()=>l.bar.remove();
    l.shot.animate([{opacity:1},{opacity:0}],{duration:now?0:140,easing:'ease-out',fill:'forwards'}).onfinish=()=>l.shot.remove();
    const page=l.web._v&&l.web._v.lastElementChild;
    if(page&&!now)page.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
    if(!now&&AI.parentNode===l.web&&l.chatMoved)AI.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'});
  }
  function navigate(web,snap){
    finish(true);
    const ms=still()?120:beat(LOAD[S.page]??440),bar=document.createElement('div');
    bar.className='navbar';bar.style.top=snap.barTop-2+'px';
    web.classList.add('loading');web.append(snap.shot,bar);
    bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(.86)'}],{duration:ms,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    loading={web,bar,shot:snap.shot,chatMoved:AI.parentNode!==web,timer:setTimeout(()=>finish(false),ms)};
  }

  /* ---------- apps start, windows close ---------- */
  const STARTUP={tally:900,connector:500};   // TallyPrime loads its data files first; the connector is small
  const starting=new Set();

  const drawn=render;
  render=function(){
    const web=$('#w-web'),to=where(),moving=painted!==null&&to!==painted&&web&&web._v&&S.wins.web.open;
    const snap=moving?snapshot(web):null,chatWas=AI.parentNode;
    drawn();painted=to;
    if(snap){navigate($('#w-web'),snap);if(loading)loading.chatMoved=chatWas!==$('#w-web');}
    starting.forEach(k=>$(`[data-g="task-${k}"]`)?.classList.add('launching'));
  };

  /* a window that closes shrinks away; a new one is drawn if it opens again meanwhile */
  const shut=A.close;
  A.close=v=>{const el=$('#w-'+v);
    if(el&&!still()){const ghost=el.cloneNode(true);ghost.id='';ghost.inert=true;ghost.classList.add('closing');el.after(ghost);setTimeout(()=>ghost.remove(),160);}
    shut(v);};

  const open=A.open;
  A.open=v=>{
    const w=S.wins[v],cold=STARTUP[v]&&!w.open&&!(v==='tally'&&S.tally.running);
    if(!cold)return open(v);
    if(starting.has(v))return;starting.add(v);document.body.classList.add('starting');
    setTimeout(()=>{starting.delete(v);if(!starting.size)document.body.classList.remove('starting');open(v);render();},still()?150:beat(STARTUP[v],200));
  };

  /* ---------- buttons that wait for a server ---------- */
  function working(sel,label,ms,then){
    const b=typeof sel==='string'?$(sel):sel;
    if(!b||b.getAttribute('aria-busy')==='true')return;
    b.setAttribute('aria-busy','true');b.classList.add('working');b.style.minWidth=b.offsetWidth+'px';
    b.innerHTML=`<i class="wspin" aria-hidden="true"></i>${label}`;
    const id=S.run;setTimeout(()=>{if(id!==S.run)return;then();render();},still()?150:beat(ms));
  }
  let pressed=null;
  document.addEventListener('click',e=>{pressed=e.target.closest('button');},true);
  const wrap=(name,label,ms)=>{const go=A[name];A[name]=v=>{const b=pressed;if(!b)return go(v);working(b,label,ms,()=>go(v));};};

  const signup=A.obSignup,login=A.obLogin;
  A.obSignup=()=>{if(canAuth())working('#auGo','Creating your account…',850,signup);};
  A.obLogin=()=>{const o=S.ob;if(!isMail(o.email.trim()))return login();working('#auGo','Logging in…',700,login);};
  wrap('startSync','Connecting…',650);
  wrap('openFile','Opening…',550);
  wrap('webConnect','Checking Tally…',450);
})();
