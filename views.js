/* Screens. Web mirrors aiaccountant-app-main (get-started, tally-setup-v2); connector mirrors the
   v1.2.60 screenshots; Tally is the real screenshots with click areas on top. */
const LOGO_W='<img src="assets/favicon-dark.svg" alt="">', LOGO_B='<img src="assets/aia-mark.png" alt="">';
/* Windows' minimise, maximise and close, on every window */
const winCtl=(k,name)=>`<span class="wctl"><button data-a="min" data-v="${k}" aria-label="Minimise ${name}">${ic('minus',14)}</button><button data-a="max" data-v="${k}" aria-label="${S.wins[k].max?'Restore':'Maximise'} ${name}">${ic('square',11)}</button><button class="x" data-a="close" data-v="${k}" aria-label="Close ${name}">${ic('x',15)}</button></span>`;
const feat=a=>a.map(f=>`<div class="feat">${ic('check',14)}${f}</div>`).join('');

/* Shell in the ElevenLabs pattern: grey sidebar with a company switcher, slim bar with the page name, white canvas. */
const logo=()=>`<span class="logo">${LOGO_B}AI Accountant</span>`;
const company=()=>`<span class="sw"><i>${esc(bizName()[0].toUpperCase())}</i><span class="swn">${esc(bizName())}</span>${ic('chevron-down',14)}</span>`;
function appShell(page,side,on=0,title='Get started'){
  return `<div class="shell">${side?`<div class="side">${logo()}${company()}${side.map((s,i)=>`${s[4]?`<h6>${s[4]}</h6>`:''}<button class="${i===on?'on':''}" ${i===on?'aria-current="page"':''} data-a="page" data-v="${s[2]||''}" ${s[2]?`data-g="side-${s[2]}"`:''}>${ic(s[1],15)}${s[0]}${s[3]?`<em>${s[3]}</em>`:''}</button>`).join('')}${side===SETUP_SIDE?`<button class="inv" data-a="invite"><span>${ic('user-plus',15)}</span><b>Invite your accountant</b><small>They can connect Tally for you.</small></button>`:''}</div>`:''}
  <div class="col"><div class="top ${side?'':'solo'}">${logo()}${side?`<span class="tt1">${ic('panel-left-close',15)}${title}</span>`:''}${side?'':company()}${S.manual?`<button class="btn o tochat" data-a="obChat"><span class="obmini">${palSVG()}</span>${billsOn()?'Ask '+NAME:'Back to chat'}</button>`:''}<span class="guide">${ic('route',14)}Guide</span><span class="guide sq">${ic('tv',15)}</span><span class="av">${esc((S.ob.name||'T')[0].toUpperCase())}</span></div><div class="page body">${page}</div></div></div>`;
}

/* checklist mark: done = green tick, now = amber dashed ring, later = grey dashed ring */
const ck=(s,z=24,work)=>`<svg class="ck ${s} ${work?'work':''}" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${s==='done'?'<circle class="f" cx="12" cy="12" r="11"/><path class="t" d="m7.5 12.4 3 3 6-6.4"/>':'<circle class="r" cx="12" cy="12" r="10" pathLength="60"/>'}</svg><span class="vh2">${{done:'Done: ',doing:'Now: ',later:'Later: '}[s]}</span>`;
const STEPS=[['Download and install the connector','Install the connector on the system where you run Tally.'],['Log in to the connector','Open the connector on the computer where it is installed.'],['Connect Tally Prime','Allow the connector to establish a secure Tally connection.'],['Choose your company','Select the Tally company that should sync with AI Accountant.'],['Sync your data','We will pull your books and prepare the integration.']];

function coRow(name,connected){
  return `<div class="co-row row"><div class="row" style="justify-content:flex-start;gap:12px"><span class="tile ctile">${ic('building-2')}</span><div><div class="b">${name}</div><div class="sm mut">Available in Gateway of Tally</div></div></div>
    <button class="btn" ${connected?'disabled':'data-a="webConnect" data-g="web-connect"'}>${connected?'Connected':'Connect'}</button></div>`;
}
function stepPane(i){
  const t=S.tally;
  if(i===0) return `<div class="sect row"><div class="row" style="justify-content:flex-start"><span class="tile">${ic('file-text',20)}</span><div><div class="b">AI_Accountant_Connector.exe</div><div class="sm mut">12 MB</div></div></div><button class="btn" data-a="download" data-g="download">${ic('download')}Download</button></div>
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap"><span class="badge">Windows 10+</span><span class="badge">Works over remote desktop</span><span class="badge">Cloud Tally Users (<span style="color:var(--p)">Contact Us</span>)</span></div>
    <div class="foot" style="text-align:right"><button class="btn g" data-a="nextSt">Next step ${ic('arrow-right')}</button></div>`;
  if(i===1) return `<div class="sect row" style="justify-content:flex-start"><span class="tile">${ic('monitor',20)}</span><div><div class="b">Open AI Accountant Connector</div><div class="sm mut">Find it in your Start Menu or on your Desktop, then sign in with your AI Accountant email</div></div></div>
    <div class="row mut" style="justify-content:flex-start">${ic('circle')}<span class="b">Connector offline</span></div>`;
  if(i===2) return S.con.saved&&t.running
    ?`<div class="okbox"><i>${ic('check')}</i><div><div class="b">Tally Prime Detected on this machine</div><div class="sm">Gateway Server is running and accepting connections</div></div></div>`
    :`<div class="sect row" style="justify-content:flex-start"><span class="tile">${ic('refresh-cw',20)}</span><div><div class="b">${t.running?'Waiting for the connector to reach Tally':'Waiting for Tally Prime to open'}</div><div class="sm mut">This updates by itself.</div></div></div>`;
  if(i===3) return `<div style="display:flex;flex-direction:column;gap:12px">${t.company?coRow(CO,S.connected):'<div class="sm mut">No company is open in Tally yet.</div>'}</div>
    <div class="foot mut">Don't see your company? Open it in Gateway of Tally, and add to startup companies</div>`;
  return syncHTML();
}
function syncHTML(){
  const y=S.sync;if(!y)return'';
  const t=S.tally, lost=y.phase<4&&(!t.running||!t.company), pct=y.phase<0?0:y.pct, done=y.phase>=4;
  const m=done?100:Math.min(100,Math.max(0,Math.round((pct-10)/45*100))), v=done?100:Math.max(0,Math.round((pct-55)/45*100));
  return `<div class="cstrip">${[['Connector',0],['Tally',!t.running],[CO_SHORT,!t.company]].map(x=>`<div class="${x[1]&&!done?'off':''}"><i></i>${x[0]}</div>`).join('')}</div>
  <div class="sect" style="padding:18px 16px;display:flex;flex-direction:column;gap:14px">
  <div class="stages">${['Preparing','Masters','Vouchers','Done'].map((n,i)=>{const d=done||i<y.phase||(i===0&&y.phase>=0);return `<div class="${d?'d':i===Math.max(1,y.phase)?'c':''}">${n}<span>${d?ic('check',12):''}</span></div>`;}).join('')}</div>
  <div class="prog"><i style="width:${pct}%"></i></div>
  <div class="row sm mut"><span>${pct>10?'Masters '+m+'%':'Masters queued'}</span><span>${y.read?y.read.toLocaleString('en-IN')+' vouchers read, '+y.size.toLocaleString('en-IN')+' per request':pct>55?'Vouchers '+v+'%':'Vouchers queued'}</span></div>
  ${done?`<div class="pend" style="border-style:solid"><div class="row" style="justify-content:flex-start;gap:14px"><span class="ok-dot" style="background:var(--okbg);color:var(--ok)">${ic('check')}</span><div><div class="b">Your workspace is ready.</div><div class="mut sm">Your chart of accounts, vendors, customers, and vouchers are loaded.</div></div></div>
      <button class="btn" style="width:100%;margin:14px 0 8px" data-a="enter" data-g="web-enter">${ic('arrow-right')}Enter AI Accountant</button><div class="mut sm" style="text-align:center">Voucher sync is complete.</div></div>`
  :`<div class="pend"><div class="row"><span class="row b" style="justify-content:flex-start;color:var(--fg)">${ic('clock-3')}${lost?'Sync paused':y.paused?'Sync paused':y.phase<0?'Sync is queued':'Preparing your workspace'}</span>
      <span><button class="btn o" style="height:30px" data-a="pause">${ic('pause',14)}${y.paused?'Resume':'Pause'}</button> <button class="btn o danger" style="height:30px" data-a="cancelSync">${ic('circle-x',14)}Cancel Sync</button></span></div>
      <div class="mut" style="margin-top:8px">${lost?'Open Tally and your company to continue.':y.phase<0?'We queued this company for sync. It will start automatically after the current sync finishes.':'We are syncing your Tally data and preparing your workspace.'}</div></div>`}
  </div>`;
}
/* the same five steps drive this page and the chat */
const setupFlags=()=>[S.installed,S.installed&&!S.con.signing,S.con.saved,S.connected,!!(S.sync&&S.sync.phase>=4)];
const setupAt=()=>{const i=setupFlags().findIndex(f=>!f);return i<0?5:i;};
function setupHTML(){
  const t=S.tally, online=S.installed&&!S.con.signing, detected=S.con.saved&&t.running;
  const flags=setupFlags(),cur=Math.min(4,setupAt());
  const pill=(n,on)=>`<div class="${on?'':'off'}"><i></i>${n} <span>${on?'Online':'Offline'}</span></div>`;
  return `<div class="setup"><div class="card"><h1>Set up Tally</h1><p class="mut">We'll walk you through it.</p>
    <div class="strip">${pill('Connector',online)}${pill('Tally',detected)}${pill('Company',S.connected&&!!t.company)}</div>
    <div class="pillstep">Step ${cur+1} of 5</div>
    ${STEPS.map((s,i)=>`<div class="st ${i===cur?'open':i>cur?'locked':S.sync?'dim':''}"><div class="sth">${ck(flags[i]?'done':i===cur?'doing':'later')}<div><h3>${s[0]}</h3><div class="mut">${s[1]}</div></div>${i<4&&!flags[i]?`<span class="dur">${ic('clock-3')}2 min</span>`:''}</div>${i===cur?`<div class="pane">${stepPane(i)}</div>`:''}</div>`).join('')}
  </div></div>`;
}
/* sample figures, so the page looks the way it does after a real sync */
const SETUP_SIDE=[['AI Accountant','settings'],['GST','file'],['Tax & Compliance','file-check']];

function webHTML(){
  const page=S.page==='signup'||S.page==='login'?authHTML():S.page==='welcome'?welcomeHTML():S.page==='setup'?appShell(setupHTML(),SETUP_SIDE,0,'Set up Tally'):S.page==='app'?appHTML():'';
  let over='';
  if(S.dl>=0) over+=`<div class="dl" role="status"><div class="row" style="justify-content:flex-start"><span class="tile">${ic('file-text',20)}</span><div><div class="b">AI_Accountant_Connector.exe</div><div class="sm mut">${(12*S.dl/100).toFixed(1)} of 12 MB</div></div></div><div class="prog" style="margin-top:10px"><i style="width:${S.dl}%"></i></div></div>`;
  if(S.downloaded&&!S.installed&&S.install<0) over+=`<div class="dl"><div class="row" style="justify-content:flex-start"><span class="tile">${ic('file-text',20)}</span><div><div class="b">AI_Accountant_Connector.exe</div><div class="sm mut">12 MB · Done</div></div></div><button class="btn" style="margin-top:10px;width:100%" data-a="openFile" data-g="open-file">Open file</button></div>`;
  if(S.voucherModal){const bad=!(+S.vouchers>=100&&+S.vouchers<=5000);
    over+=`<div class="modal"><div class="dlg"><header>Connect ${CO_SHORT}<button data-a="vBack" class="close" aria-label="Close">${ic('x',18)}</button></header><div class="c"><div>Choose how many historical vouchers Tally returns per request. The default is 1,000; a smaller size can reduce load on Tally.</div>
    <div class="b" style="margin:14px 0 6px">Vouchers per request</div><input id="vou" type="number" value="${esc(S.vouchers)}" style="width:190px"><div class="mut sm" style="margin-top:6px">Enter a value from 100 to 5,000.</div>
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn o" data-a="vBack">Back</button><button class="btn" id="vgo" data-a="startSync" data-g="web-start" ${bad?'disabled':''}>Connect and start sync</button></div></div></div></div>`;}
  if(S.upload)over+=uploadHTML();if(S.a2t)over+=a2tHTML();
  const path={app:'workbench',dash:'workbench',desk:'workbench?view=vouchers',login:'login',signup:'sign-up',welcome:'welcome',bill:'vouchers/'+(cur()?cur().id:'')}[S.page]||'get-started',
    title={app:'Workbench',dash:'Workbench',desk:'Workbench',login:'Log in',signup:'Sign up',welcome:'Set up',bill:'Review bill'}[S.page]||'Get started';
  return `<div class="tbar chrome"><span class="ctab"><img src="assets/aia-mark.png" alt="" width="16" height="16"><span>${title} · AI Accountant</span>${ic('x',12)}</span><span class="cplus" aria-hidden="true">${ic('plus',16)}</span>${winCtl('web','Chrome')}</div>
  <div class="ctool" aria-hidden="true"><span class="cnav">${ic('arrow-left',16)}${ic('arrow-right',16)}${ic('refresh-cw',15)}</span><span class="omni">${ic('sliders-horizontal',14)}<span><b>app.uat.korefi.io</b>/${path}</span>${ic('star',15)}</span><span class="cprof">${esc((S.ob.name||'A')[0].toUpperCase())}</span>${ic('ellipsis-vertical',16)}</div>
  <div style="flex:1;min-height:0;display:flex;flex-direction:column;position:relative">${page}${over}</div>`;
}

/* the installer: what is being set up, the step it's on, and that nothing needs choosing */
function instHTML(){
  const p=Math.max(0,S.install),step=p<35?'Copying files':p<70?'Adding the link to Tally':p<100?'Creating shortcuts':'Starting the connector';
  return `<div class="body inst"><div class="inst-h"><span class="inst-ico">${LOGO_B}</span><div><b>AI Accountant Connector</b><small>Version 1.2.60</small></div></div>
  <div><div class="inst-s"><span>${step}…</span><span>${p}%</span></div><div class="prog"><i style="width:${p}%"></i></div></div><p class="inst-n">There’s nothing to choose. The connector opens by itself when it’s ready.</p></div>`;
}
/* The connector: a first install, so nothing syncs until the company is connected from the browser. AI Accountant's own desktop app, so it wears V2's type and colours. Same two screens and controls as before. */
function conHTML(){
  const t=S.tally,c=S.con,live=c.saved&&t.running;
  if(c.signing) return `<div class="body cx"><div class="cx-login"><span class="cx-mark">${LOGO_B}</span><h2>Signing you in</h2><p>Using the account you’re signed in with in your browser.</p><span class="cx-field">${esc(myEmail())}</span><span class="cx-busy">${ic('loader-circle',16,'spin')}Checking your account…</span></div></div>`;
  const state=(ok,yes,no)=>`<span class="cx-pill ${ok?'ok':'bad'}"><i></i>${ok?yes:no}</span>`;
  const card=(name,open,last,syncing)=>`<div class="cx-co"><div class="cx-co-h"><b>${name}</b>${state(open,'Open in Tally','Closed in Tally')}</div>
    <div class="cx-co-f"><span>Last sync: ${last}</span><span class="cx-link ${open?'':'off'}">${ic('refresh-cw',12)}${syncing?'Syncing…':'Sync from Tally'}</span></div></div>`;
  let main;
  if(c.tab==='config') main=`<header class="cx-h"><div><h2>Tally configuration</h2><p>Where the connector finds TallyPrime on this computer.</p></div>${state(c.tested===true||live,'Tally connected','Not connected')}</header>
    <section class="cx-card"><h3>Current configuration</h3><dl class="cx-kv"><div><dt>URL</dt><dd>http://localhost</dd></div><div><dt>Port</dt><dd>${c.saved?esc(c.field):'9000'}</dd></div></dl></section>
    <section class="cx-card"><h3>Update configuration</h3><div class="cx-form"><label>Local host<input value="http://localhost" readonly></label><label for="port">Port<input id="port" value="${esc(c.field)}" data-g="con-port" inputmode="numeric"></label></div>
    ${c.tested===true?`<p class="cx-note ok">${ic('check',14)}Connection successful. Tally answers on port ${esc(c.field)}.</p>`:c.tested===false?`<p class="cx-note bad">${ic('circle-x',14)}Couldn’t reach Tally on port ${esc(c.field)}. Check that Tally is open and the port matches.</p>`:''}
    <div class="cx-acts"><button class="btn o cbtn" data-a="test" data-g="con-test" aria-busy="${!!c.testing}">${c.testing?'Testing…':'Test connection'}</button><button class="btn cbtn" data-a="save" data-g="con-save" aria-busy="${!!c.saving}">${c.saving?'Saving…':'Save configuration'}</button></div></section>
    <section class="cx-help"><h3>${ic('info',14)}Finding the port in Tally</h3><ol><li>Open TallyPrime</li><li>Go to F1: Help → Settings → Connectivity</li><li>Choose Client/Server configuration</li><li>Set TallyPrime acts as to Both, and Enable ODBC to Yes</li><li>Note the port, and enter it above</li></ol></section>`;
  else{
    const run=S.sync&&S.sync.phase<4;
    main=`<header class="cx-h"><div><h2>Connection status</h2><p>Companies open in Tally, and whether they sync with AI Accountant.</p></div>${state(live,'Tally connected','Tally disconnected')}</header>
    <div class="cx-tools"><span class="cx-search">${ic('search',14)}<input placeholder="Search companies" aria-label="Search companies"></span><button class="btn o cbtn">${ic('refresh-cw',14)}Refresh</button></div>
    <div class="cx-cols"><section><h3>Syncing with AI Accountant</h3>${S.connected?card(CO,live&&!!t.company,run?'in progress':'just now',run):'<p class="cx-empty">Nothing syncs yet. A company shows up here once you connect it from AI Accountant.</p>'}</section>
    <section><h3>Not connected yet</h3>${live&&t.company&&!S.connected?`<div class="cx-co"><div class="cx-co-h"><b>${CO}</b>${state(true,'Open in Tally','')}</div><button class="btn o cbtn" data-a="toWeb">Connect in AI Accountant</button></div>`:'<p class="cx-empty">Open a company in Tally’s Gateway, then connect it from AI Accountant in your browser.</p>'}</section></div>`;
  }
  return `<div class="body cx"><div class="cwrap"><nav class="cside" aria-label="Connector"><div class="cbrand">${LOGO_B}<div><b>AI Accountant</b><small>Tally Connector · v1.2.60</small></div></div>
  <button class="${c.tab==='status'?'on':''}" data-a="tab" data-v="status">${ic('monitor',16)}Connection status</button><button class="${c.tab==='config'?'on':''}" data-a="tab" data-v="config" data-g="con-config">${ic('settings',16)}Tally configuration</button>
  <div class="cx-me"><span class="cx-av">${esc((S.ob.name||'S')[0].toUpperCase())}</span><span>${esc(myEmail())}</span>${ic('copy',14)}</div><button class="cx-out">${ic('log-out',16)}Log out</button></nav><div class="cmain">${main}</div></div></div>`;
}

/* Tally: coordinates are pixels in the screenshot; y0 is where the Tally app starts inside it. */
function tallyHTML(){
  const t=S.tally,m=t.menu;
  const scr=t.cfg?['clientserver',1443,31]:m==='help'?['help',1442,3]:m==='settings'?['settings',1442,31]:m==='connectivity'?['connectivity',1445,31]:m==='company'?['company',1440,31]:m==='select'?['select',1440,31]:['gateway',1443,31];
  const [name,W,y0]=scr;
  const pos=(x,y,w,h)=>`left:${x/W*100}%;top:${(y-y0)/827*100}%;width:${w/W*100}%;height:${h/827*100}%`;
  const hs=(x,y,w,h,attrs)=>`<div class="hs" style="${pos(x,y,w,h)}" ${attrs}></div>`;
  const ov=(x,y,w,h,text,style,attrs='')=>`<div class="ov" style="${pos(x,y,w,h)};${style}" ${attrs}>${text}</div>`;
  let o='';
  if(!t.cfg&&m!=='connectivity'&&m!=='select'){
    o+=hs(170,40,84,32,'data-a="menu" data-v="company" data-g="tally-company"')+hs(1288,y0===3?12:40,80,32,'data-a="menu" data-v="help" data-g="tally-help"');
  }
  if(!m&&!t.cfg) [['Demo Retail',212,1],['Demo Retail',268],['Sample Traders',284],['Sample Foods',300]].forEach(([n,y,b])=>o+=ov(20,y,180,17,b?`<b>${n}</b>`:n,'padding-left:6px'));
  if(!m&&!t.cfg&&t.company) o+=ov(20,324,605,18,CO+'<span style="margin-left:auto">1-Apr-27</span>','background:#fff;padding-left:6px');
  if(!m&&!t.cfg&&S.inTally) o+=dayBook(pos);
  if(m==='help') o+=hs(1176,155,264,18,'data-a="menu" data-v="settings" data-g="tally-settings"');
  if(m==='settings') o+=hs(1033,328,138,18,'data-a="menu" data-v="connectivity" data-g="tally-connectivity"');
  if(m==='connectivity') o+=hs(375,193,544,18,'data-a="cfg" data-g="tally-cs"')+hs(1272,73,20,18,'data-a="esc"');
  if(m==='company') o+=hs(174,135,234,18,'data-a="menu" data-v="select" data-g="tally-select"');
  if(m==='select') for(let i=0;i<31;i++) o+=ov(299,304+i*16,320,16,'Sample Company '+String(i+1).padStart(2,'0'),'padding-left:6px');
  if(m==='select') o+=ov(291,288,708,17,'<b>'+CO+'</b><span style="margin-left:36%"><i>(100079)</i></span><i style="margin-left:auto;padding-right:6px">1-Apr-26 to 31-Mar-27</i>','background:#FDC53A;padding-left:14px;cursor:pointer','data-a="company" data-g="tally-co"')+hs(1272,71,20,18,'data-a="esc"');
  if(t.cfg){
    o+=ov(687,456,84,16,`<b>${t.acts}</b>`,'background:#FCE9A8;padding-left:3px');
    o+=ov(688,475,70,15,`<b>${t.acts==='Both'?'Yes':'No'}</b>`,'background:#fff;padding-left:1px');
    o+=ov(688,492,70,16,`<b>${esc(t.port)}</b>`,'background:#fff;padding-left:1px');
    ['Both','Client','None','Server'].forEach((v,i)=>o+=ov(779,456+i*16,174,16,v,`background:${v===t.acts?'#FDC53A':'#E0EEFB'};padding-left:8px;cursor:pointer`,`data-a="acts" data-v="${v}" ${v==='Both'?'data-g="tally-both"':''}`));
    o+=hs(392,836,123,22,'data-a="accept" data-g="tally-accept"');
  }
  return `<div class="tshot"><img src="assets/tally-${name}.png" style="top:${-y0/827*100}%" alt="TallyPrime ${name}">${o}</div>`;
}
