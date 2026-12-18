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
    Object.assign(copy.style,{position:'absolute',inset:'0',margin:'0'});   // keep its own layout, only pin it in place
    const all=[...page.querySelectorAll('*')],scrolled=all.map((n,i)=>n.scrollTop?[i,n.scrollTop]:null).filter(Boolean);
    const shot=document.createElement('div');shot.className='navshot';shot.setAttribute('aria-hidden','true');
    Object.assign(shot.style,{left:box.left-own.left+'px',top:box.top-own.top+'px',width:box.width+'px',height:box.height+'px'});
    shot.append(copy);return{shot,barTop:box.top-own.top,scrolled};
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
    const kids=snap.shot.firstChild.querySelectorAll('*');snap.scrolled.forEach(([i,y])=>{if(kids[i])kids[i].scrollTop=y;});   // where the person had scrolled to
    bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(.86)'}],{duration:ms,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    loading={web,bar,shot:snap.shot,chatMoved:AI.parentNode!==web,timer:setTimeout(()=>finish(false),ms)};
  }

  /* ---------- apps start, windows close ---------- */
  const STARTUP={tally:900,connector:500};   // TallyPrime loads its data files first; the connector is small
  const starting=new Set();

  const drawn=render;
  function paint(){
    const web=$('#w-web'),to=where(),moving=painted!==null&&to!==painted&&web&&web._v&&S.wins.web.open;
    const snap=moving?snapshot(web):null,chatWas=AI.parentNode;
    drawn();painted=to;
    if(snap){navigate($('#w-web'),snap);if(loading)loading.chatMoved=chatWas!==$('#w-web');}
    starting.forEach(k=>$(`[data-g="task-${k}"]`)?.classList.add('launching'));
  }

  /* ---------- one window at a time ----------
     A switch is a sequence, never a jump: the window on screen goes down to its taskbar button, a short pause, the next app
     starts if it was closed, then its window rises from its own button. Only then does Neo point. Switches queue up, so two
     never overlap. While Neo leads the setup, the window a step needs comes up by itself; Neo's widget (drive.js) shows
     what is happening whenever the browser is down. */
  const MOVE={down:280,gap:160,up:340,settle:220};
  const shown=show;
  let queue=Promise.resolve(),wanted=null;
  /* from the middle of a window to the middle of its taskbar button, measured without the window's own transform */
  function toTaskbar(k){
    const el=$('#w-'+k),b=$(`[data-g="task-${k}"]`)||$('[data-g="task-web"]'),box=$('#wins').getBoundingClientRect();
    if(!el||!b)return null;const t=b.getBoundingClientRect();
    const x=t.left+t.width/2-(box.left+el.offsetLeft+el.offsetWidth/2),y=t.top+t.height/2-(box.top+el.offsetTop+el.offsetHeight/2);
    el.style.setProperty('--tx',x+'px');el.style.setProperty('--ty',y+'px');return{x,y};
  }
  function down(k){toTaskbar(k);S.wins[k].min=true;paint();}
  function up(k){
    const w=S.wins[k],fresh=!w.open;if(!fresh)toTaskbar(k);
    shown(k);   // opens or restores, focuses, draws
    const at=fresh&&toTaskbar(k),el=$('#w-'+k);
    if(at&&el&&!still())el.animate([{transform:`translate(${at.x}px,${at.y}px) scale(.12)`,opacity:0},{transform:'none',opacity:1}],{duration:MOVE.up,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  async function move(k){
    const id=S.run;
    try{await steps(k,id);}finally{if(wanted===k)wanted=null;if(S.run===id&&S.switching){S.switching=null;render();}}
  }
  async function steps(k,id){
    if(wanted!==k)return;   // a newer switch replaced this one
    const w=S.wins[k],up_=w.open&&!w.min,others=Object.keys(S.wins).filter(x=>x!==k&&x!=='installer'&&S.wins[x].open&&!S.wins[x].min);
    if(up_&&!others.length){focusWin(k);return;}
    S.switching=k;Buddy.hide();paint();
    for(const x of others){down(x);await wait(pace(MOVE.down));if(id!==S.run)return;}
    if(others.length)await wait(pace(MOVE.gap));
    if(STARTUP[k]&&!w.open&&!(k==='tally'&&S.tally.running)){   // a closed app takes a moment to start
      starting.add(k);document.body.classList.add('starting');paint();
      await wait(still()?150:beat(STARTUP[k],200));starting.delete(k);document.body.classList.remove('starting');if(id!==S.run)return;}
    up(k);await wait(pace(MOVE.up+MOVE.settle));
  }
  const go=k=>{wanted=k;queue=queue.then(()=>move(k)).catch(()=>{});};
  show=k=>k==='installer'||FAST?shown(k):go(k);

  /* which window the step in front of the person needs; null when it is theirs to open (the taskbar) or nothing is asked */
  const needs=st=>st.wait||!st.target&&!st.chat?null:st.target&&st.target.startsWith('task-')?null:['web','tally','connector'].includes(st.win)?st.win:st.chat||st.user?'web':null;
  /* true when the window this step needs is about to come up by itself (the installer sits over the browser until it is done) */
  const coming=st=>{
    if(!led()||S.paused||FAST||S.wins.installer.open)return false;
    const k=needs(st),w=k&&S.wins[k];return !!k&&(S.focus!==k||!w.open||w.min)&&S.hold!==stepKey(st);
  };
  /* Neo's pointer asks this first: if a window is about to come up, it waits for it instead of pointing at the taskbar */
  window.comingUp=st=>{if(!coming(st))return false;if(!S.switching&&wanted!==needs(st))go(needs(st));return true;};
  render=function(){
    paint();
    if(S.switching)return;
    const st=nextStep();if(coming(st)&&wanted!==needs(st))go(needs(st));
  };

  /* a window that closes shrinks away; a new one is drawn if it opens again meanwhile */
  const shut=A.close;
  A.close=v=>{const el=$('#w-'+v);
    if(el&&!still()){const ghost=el.cloneNode(true);ghost.id='';ghost.inert=true;ghost.classList.add('closing');el.after(ghost);setTimeout(()=>ghost.remove(),160);}
    shut(v);};

  /* from the taskbar: the same sequence. Opening something other than what the step needs is the person's choice,
     so Neo leaves it until the step changes. */
  const opened=A.open;   // drive.js: opening the browser pauses Neo first
  A.open=v=>{const st=nextStep(),k=needs(st);S.hold=k&&k!==v?stepKey(st):null;opened(v);};
  const minimise=A.min;
  A.min=v=>{toTaskbar(v);minimise(v);};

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
