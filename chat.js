/* One conversation, from hello to the first bill.
   It fills the browser during setup. When the books are in, the same chat slides to the side of the product and stays there as the copilot.
   For the steps inside Tally the browser sits next to Tally (beside.js). It is still this chat.
   The thread is: what was asked and answered, what was said, what got done (green ticks), and one live step at the end. */
const AI=$('#ai');
const inChat=()=>S.page==='welcome';                     // full size, inside the browser
const asksNow=()=>S.chatSetup&&!S.ob.done;               // still on the two questions

/* ---------- what got done: real events leave a tick in the chat ---------- */
const NOTES=[[/^Tally connected on port/,()=>[STEPS[2][0],'Port '+S.con.field]],[/^Sync started/,()=>[STEPS[3][0],`${CO_SHORT}, ${(+S.vouchers).toLocaleString('en-IN')} vouchers per request`]],[/^Sync complete/,()=>[STEPS[4][0],'Accounts, vendors, customers and vouchers']],
  [/^Bill read in ([\d.]+s), (\d+)/,m=>['I read your bill',`${m[2]} fields in ${m[1]}`]],[/^Vendor added/,()=>['Vendor added']],[/^Bill approved/,()=>['Bill approved']]];
function note(e){if(/^Sync complete/.test(e))forget();if(!S.mode&&!S.manual)return;for(const[re,f]of NOTES){const m=e.match(re);if(m){const[ok,sub]=f(m);if(/^(Tally|Sync)/.test(e))S.chat=S.chat.filter(x=>x.ok!==ok);S.chat.push({ok,sub});return;}}}
const ticks=n=>{const sub=['','Signed in as '+myEmail(),'Port '+S.tally.port,CO_SHORT,'Accounts, vendors, customers and vouchers'];STEPS.slice(0,n).forEach((x,i)=>S.chat.push({ok:x[0],sub:sub[i]}));};   // steps already finished

/* ---------- the live step ---------- */
const rowsHTML=r=>`<ol class="lrows">${r.map(([s,t,d,x])=>`<li class="${s}">${ck(s,18,s==='doing'&&!!x)}<div><b>${t}</b>${d?`<small>${d}</small>`:''}${x&&x!==true?x:''}</div></li>`).join('')}</ol>`;
const bar=p=>`<div class="prog"><i style="width:${p}%"></i></div>`;
const btns=(...b)=>`<div class="obq">${b.join('')}</div>`;
function syncCard(){
  const y=S.sync,off=!S.tally.running||!S.tally.company,p=Math.max(0,y.phase<0?0:y.pct),m=Math.min(100,Math.max(0,Math.round((p-10)/45*100))),v=Math.max(0,Math.round((p-55)/45*100)),s=(a,b)=>a>=100?'done':b?'doing':'later';
  return rowsHTML([[s(p>10?100:0,y.phase>=0),'Getting ready'],[s(m,p>10),'Accounts, vendors and customers'],[s(v,p>55),'Vouchers',y.read?`${y.read.toLocaleString('en-IN')} read so far, ${y.size.toLocaleString('en-IN')} per request`:'']])+bar(p)+btns(off?'':`<button class="btn o" data-a="pause">${y.paused?'Resume':'Pause'}</button>`,`<button class="btn o" data-a="cancelSync">Cancel sync</button>`);
}
function live(st){                                        // [key, small line, heading, body]
  const q=asking(),c=S.con,auto=S.mode==='auto';
  if(st.id==='download')return['download','',STEPS[0][0],`<p class="obt">It’s a small app that links Tally to AI Accountant. I’ll confirm each step here.</p><p class="obs">Setup only reads your books. It never edits or deletes them.</p>${btns(`<button class="btn xl" data-a="download" data-g="download">${ic('download',16)}Download the connector</button>`)}`];
  if(c.signing)return['login','',STEPS[1][0],`<p class="obt">I’m signing you in with this browser’s account, ${esc(myEmail())}.</p><p class="say think">Signing in…</p>`];
  if(st.plan===0&&S.downloaded){const i=S.install;
    return['install','',i>=0?'Installing the connector':'Open the file you just downloaded',
      rowsHTML([['done','Downloaded','AI_Accountant_Connector.exe'],[i>=0?'done':'doing',i>=0?'Opened':'Waiting for you to open it',i>=0?'':'It’s at the top right of your browser. I’ll notice when you open it.'],[i>=0?'doing':'later',i>=0?'Installing':'Install',i>=0?i+'% done':'',i>=0?bar(i):'']])+(i<0?btns('<button class="btn o" data-a="dlAgain">Download again</button>'):'')];
  }
  if(q)return['ask'+(q.key||q.id),'',esc(st.ask),btns(`<button class="btn" data-a="grant" data-v="${st.key||st.id}">${st.yes}</button>`,'<button class="btn o" data-a="mode" data-v="manual">I’ll do it</button>')];
  if(st.id==='connect'){const bad=!(+S.vouchers>=100&&+S.vouchers<=5000);
    return['connect','',STEPS[3][0],`<p class="obt">I can see this company in Tally. Shall I connect it?</p><div class="cocard"><div class="coname">${ic('building-2',18)}<div><b>${CO}</b><small>Open in Tally</small></div></div><label for="vou">Vouchers per request</label><input id="vou" type="number" inputmode="numeric" value="${esc(S.vouchers)}" aria-describedby="vouH"><small id="vouH">From 100 to 5,000. Choose fewer if Tally feels slow.</small></div>${btns(`<button class="btn" id="vgo" data-a="startSync" data-g="web-start" ${bad?'disabled':''}>Connect and start sync</button>`,'<button class="btn o" data-a="otherCo">Another company</button>')}`];}
  if(S.sync&&S.sync.phase<4){const off=!st.wait;
    return['sync'+(off?st.id:''),'',off?line(st):S.sync.paused?'The sync is paused':S.sync.phase<0?'Waiting for another sync to finish':STEPS[4][0],(off||S.sync.paused?'':`<p class="obt">${S.sync.phase<0?'Yours starts by itself after that.':'Keep Tally open. I’ll tell you here when it’s done.'}</p>`)+syncCard()];}
  if(st.id==='enter'){const r=SYNC_RESULT;
    return['enter','Your books are in.','Here’s what I learnt from your books',rowsHTML([['done',`${r.suppliers} suppliers, ${r.customers} customers, ${r.ledgers} ledgers`],['done',`${readCount().toLocaleString('en-IN')} vouchers`,`${r.from} to ${r.to}`+(S.sync.requests?`, read in ${S.sync.requests} request${S.sync.requests>1?'s':''} of ${S.sync.size.toLocaleString('en-IN')}`:'')],['done','GST',r.gst]])+'<p class="obt">Next, your first bill. It’s waiting for you on the Workbench.</p>'+btns(`<button class="btn xl" data-a="enter" data-g="web-enter">Open AI Accountant${ic('arrow-right',16)}</button>`)];}
  if(st.done)return['done','',esc(st.say),''];
  if(st.wait)return['w'+st.plan+st.say,'',esc(st.say),'<p class="say think">Working…</p>'];
  if(auto&&!st.user&&S.paused)return['paused'+st.plan,'',S.stopped?'I’ve stopped':'You took over, so I’ve stopped','<p class="obt">Nothing else will change in Tally until you say so.</p>'+btns('<button class="btn" data-a="drvGo">Let Neo continue</button>','<button class="btn o" data-a="drvMine">I’ll finish it</button>')];
  if(auto&&!st.user)return['auto'+st.plan,'',AUTO[st.plan]||esc(st.say),'<p class="say think">Working…</p>'];
  return['m'+stepKey(st),'',esc(line(st)),billNote(st)||(st.target&&!st.user?btns('<button class="btn o" data-a="one">Do this for me</button>'):'')];
}

/* ---------- the thread ---------- */
/* only the live turn carries Neo's status; an earlier reply just says who spoke */
const FACE=(live=true)=>`<div class="nhd"><span class="obface">${palSVG()}</span><b>${NAME}</b>${live?'<span class="nhd-st"></span>':''}</div>`;
/* one Neo turn in V2's shape: what Neo says, then a card when there is something to answer or choose; buttons end the card */
const OBQ=/<div class="obq">[\s\S]*?<\/div>/g;
function neoTurn(lead,h,body,said=''){        // said: Neo's answer to a question asked mid-step, before the step picks up again
  const acts=(body.match(OBQ)||[]).join(''),rest=body.replace(OBQ,'');
  return FACE()+said+(lead?`<p class="obt oblead">${lead}</p>`:'')+(acts||/class="(obo|cocard|obf|lrows)"/.test(rest)   // steps get the card even with nothing to click
    ?`<div class="nask"><h3 class="obh">${h}</h3>${rest}${acts}</div>`:`<p class="obh">${h}</p>${rest}`);
}
/* finished steps fold into V2's one-line work log; it opens to show each step */
const logHTML=items=>`<details class="wlog"><summary>${ic('circle-check',15)}<span>${items.length>1?`${items.length} steps done · `:''}${esc(items.at(-1).ok)}</span>${ic('chevron-right',14)}</summary><ol>${items.map(m=>`<li>${ic('check',14)}<span>${esc(m.ok)}${m.sub?`<small>${esc(m.sub)}</small>`:''}</span></li>`).join('')}</ol></details>`;
function thread(st){
  const o=S.ob,L=[],add=(k,html,cls='')=>L.push([k,html,cls]);
  if(S.chatSetup)for(let i=1;i<=Math.min(o.step,2);i++){
    const now=asksNow()&&i===o.step,s=OB[i],[a,q]=s.ask(o);if(!now&&!s.said(o))continue;      // set up manually, never asked
    if(now&&o.busy){add('think',FACE()+'<div class="say think">Thinking…</div>','turn');break;}
    const qa=o.qa.filter(x=>x.at===i).map(x=>`<div class="say me">${esc(x.q)}</div><p class="obt">${esc(x.a)}</p>`).join('');
    add('q'+i+(now?'now':''),now?neoTurn(a,q,qa+s.ui(o))
      :`<p class="obt">${a} ${q}</p>${qa}<div class="obsaid">${S.downloaded?'':`<button class="link" data-a="obBack" data-v="${i}" aria-label="Change answer: ${esc(s.said(o))}">Change</button>`}<div class="say me">${esc(s.said(o))}</div></div>`,now?'turn now':'turn');
  }
  /* Neo's latest replies open the live turn, under Neo's head, when that turn follows straight after them */
  const into=S.mode&&!S.confirm&&!(S.thinking&&S.settling)&&!tallyShut()&&!(st.id==='port'&&S.con.tested===false),tail=[];
  if(into)for(let i=S.chat.length-1;i>=0&&S.chat[i].step===stepKey(st);i--)tail.unshift(S.chat[i]);   // only answers given during this step
  if(!asksNow()){let run=[];const flush=()=>{if(run.length)add('log'+run[0][1],logHTML(run.map(r=>r[0])),'turn');run=[];};
    S.chat.forEach((m,i)=>{if(tail.includes(m))return;if(m.ok)return run.push([m,i]);flush();
      add('c'+i,m.list?`<div class="ncard"><h3>${esc(m.t)}</h3>${rowsHTML(m.list.map(x=>['done',esc(x)]))}</div>`:m.me?`<div class="say me">${esc(m.t)}</div>`:FACE(false)+`<div class="say">${esc(m.t)}</div>`,'turn');});flush();}
  if(!S.mode)return L;
  if(S.heard&&Voice.hands)add('heard',`<p class="mut sm">I heard “${esc(S.heard)}”, but that’s not something I can do.</p>`);
  if(S.confirm)add('cf','<div class="cf"><button class="btn" data-a="cYes">Yes</button><button class="btn o" data-a="cNo">No</button></div>');
  if(S.thinking){add('think',(S.settling?FACE():'')+'<div class="say think">Thinking…</div>','turn');if(S.settling)return L;}
  if(tallyShut())add('shut',shutHTML(),'turn now');
  if(st.id==='port'&&S.con.tested===false){add('ports',portsHTML(),'turn now');return L;}
  const[k,a,h,b]=live(st),sub=setupAt()===2?partsHTML():'';
  add('live-'+k,neoTurn(a,h,(st.id==='reopen'&&!asking()&&S.mode==='manual'?btns('<button class="btn" data-a="goTally">Open Tally</button>'):'')+b+sub,tail.map(m=>`<div class="say">${esc(m.t)}</div>`).join('')),'turn now');
  return L;
}
/* change only what changed, so nothing replays, jumps or loses the cursor */
function paint(L){
  const box=$('#tin');let fresh=false;
  const old=new Map([...box.children].map(n=>[n.dataset.k,n])),want=new Set(L.map(x=>x[0]));
  old.forEach((n,k)=>{if(!want.has(k))n.remove();});
  let at=box.firstElementChild;
  for(const[k,html,cls]of L){
    let n=old.get(k);
    if(!n){n=document.createElement('section');n.dataset.k=k;n.className='obturn '+cls+' new';n.innerHTML=n._h=html;box.insertBefore(n,at);fresh=true;continue;}
    if(n!==at)box.insertBefore(n,at);else at=at.nextElementSibling;
    if(n._h!==html){const f=document.activeElement,id=n.contains(f)&&f.id,pct=n.querySelector('.prog i')?.style.width;n.innerHTML=n._h=html;slide(n.querySelector('.prog i'),pct);if(id)document.getElementById(id)?.focus({preventScroll:true});}
    n.className='obturn '+cls;
  }
  return fresh;
}
const calm=()=>FAST||matchMedia('(prefers-reduced-motion: reduce)').matches;
function toEnd(jump){requestAnimationFrame(()=>{const t=$('#thread'),hd=AI.querySelector('header').offsetHeight,n=t&&t.querySelector('#tin>:last-child');if(!n)return;
  const top=Math.min(t.scrollHeight-t.clientHeight,n.offsetTop+$('#tin').offsetTop-hd-16);                 // a tall step starts at its heading
  t.scrollTo({top:n.offsetHeight>t.clientHeight-hd-56?top:t.scrollHeight,behavior:jump||calm()?'auto':'smooth'});});}

/* ---------- where the chat sits ---------- */
function stage(){                                         // before the windows are drawn
  afterTally(nextStep());
}
function mount(){                                         // the chat is a part of the browser window
  const web=$('#w-web'),host=web&&(inChat()||S.mode)?web:$('#dock'),moved=AI.parentNode!==host,app=S.page==='app';if(moved)host.append(AI);AI.style.display=app?'none':'';   // in the product, Neo is the product's own
  const next=!!web&&beside(),full=inChat()&&!next,slid=AI.classList.contains('full')!==full;AI.classList.toggle('full',full);AI.classList.toggle('zbeside',next);AI.classList.toggle('zsetup',inChat());if(web)web.classList.toggle('sided',host===web&&!full&&!next&&!app);
  if(slid&&!moved&&!calm())setTimeout(()=>toEnd(true),480);
  return moved||slid;
}
function drawAI(){
  const moved=mount(),st=nextStep(),at=setupAt(),names=STEPS.map(x=>x[0]),n=5;
  AI.dataset.menu=S.menu||'';AI.classList.toggle('asks',!S.mode||!S.installed)   /* who does the clicking matters only from Tally on */;
  $('#progBtn').hidden=asksNow()||at>=n;   // once setup is done, the progress has nothing left to say
  setHTML($('#progBtn'),`<b>${at>=n?'Setup done':names[Math.max(0,at)]}</b><span>${Math.min(n,Math.max(0,at)+1)} of ${n}</span>${ic('chevron-down',14)}`);
  setHTML($('#progList'),names.map((t,i)=>`<li class="${i===at?'c':''}"${i===at?' aria-current="step"':''}>${ck(i<at?'done':i===at?'doing':'later',20)}${t}</li>`).join(''));
  setHTML($('#seg'),[['auto','Do it for me','I click, and ask before changing anything'],['manual','Guide me','I point, you click']].map(([v,l,d])=>`<button aria-pressed="${S.mode===v}" data-a="mode" data-v="${v}"><span>${l}<small>${d}</small></span>${S.mode===v?ic('check',15):''}</button>`).join(''));
  setHTML($('#modeBtn'),(S.mode==='auto'?'Do it for me':'Guide me')+ic('chevron-down',14));
  AI.style.setProperty('--hh',AI.querySelector('header').offsetHeight+'px');
  const fresh=paint(thread(st));if(fresh||moved)toEnd(moved);
  setHTML($('#chips'),S.mode&&!S.settling?[...(S.con.tested===false&&st.plan===3?['Can’t connect']:CHIPS[st.plan]||[])].filter(q=>!S.chat.slice(-6).some(m=>m.me&&m.t===q)).slice(0,2).map(q=>`<button data-a="q" data-v="${q}">${q}</button>`).join(''):'');
  if(LIVE&&billsOn()&&!WebBill.warmed){WebBill.warmed=true;WebBill.warm();}
  drawFace();if(inChat()||S.manual&&S.page==='setup'&&!billsOn())keep();                          // a refresh comes back to this step
}
/* typed, spoken or sent: the same box works before, during and after setup */
function sendText(v){
  if(!v)return;if(asksNow()){S.ob.text=v;A.obAsk();render();return;}
  const st=nextStep();if(st.chat&&/^(yes|yeah|yep|ok|okay|sure|go ahead|haan)\b/i.test(v)){const go={download:'download',connect:'startSync'}[st.id];if(go){A[go]();render();return;}}
  answer(v);
}
Object.assign(A,{
  dlAgain:()=>toast('Downloaded again (simulated)'),
  otherCo:()=>{S.tally.company=null;S.tally.menu=null;S.chat.push({me:1,t:'Another company'},{t:'Open it in Tally and I’ll pick it up here. In this prototype only Vardhan Precision Components can be opened.'});delete S.grants.company;show('tally');}
});
/* the round button turns into send as soon as there is text, also before setup starts */
$('#askIn').addEventListener('input',e=>$('.askrow').classList.toggle('typing',!Voice.listening&&!!e.target.value.trim()));
