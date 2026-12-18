/* After the sync, the real AI Accountant (../app, served on 127.0.0.1:4362) opens inside the browser window.
   It is handed who signed up, their two answers and what the sync read (sync-result.js), and starts on its first day.
   When a voucher reaches Tally there, it tells this page, and TallyPrime on the desktop shows it in the Day Book. */
/* published, the app sits next to this page in app/ (same origin); locally it is its own server */
const APP_HOME=LIVE?new URL('app/',location.href).href:'http://127.0.0.1:4362/',APP=new URL(APP_HOME).origin;

/* inside the app the app says what comes next (app/guide.js); every one is the person's click, so Neo points and speaks */
const TALLY_SAVE_MS=2200,TALLY_LOOK_MS=4500;
const GUIDE_PLAN={'call-upload':8,sample:8,reading:9,workbench:9,'bill-row':10,opening:10,'call-check':10,approve:10,'call-sync':11,'sync-open':11,'sync-start':11,'sync-progress':11,'sync-done':11,'first-done':12};
function appStep(){
  if(S.page!=='app')return{id:'enter',plan:7,chat:true,user:true,target:'web-enter',say:'Open AI Accountant'};
  const g=S.appGuide;
  if(S.firstDone)return g?.key==='first-done'?{done:true,user:true,plan:12,win:'web',app:true,target:'app-first-done',say:g.say}:{done:true,plan:12,say:'Your first bill is done.'};
  if(S.inTally)return{done:true,user:true,plan:12,win:'tally',target:'tally-row',say:'Here it is in Tally’s Day Book. Your first bill is done.'};   // Tally jumps to the front, so Neo shows what changed
  if(!g)return{wait:true,plan:9,reading:!!S.appGuideSeen,say:'Your first bill is waiting on the Workbench'};
  return{id:'app-'+g.key,plan:GUIDE_PLAN[g.key]||8,user:true,win:'web',app:true,target:'app-'+g.key,say:g.say};
}
/* the button inside the frame, as something the pointer can aim at: the frame's place on the page plus the button's place in the frame */
function appTarget(){
  const g=S.appGuide,f=$('.appframe');if(!g||!f)return null;
  const o=f.getBoundingClientRect(),l=o.left+g.rect.x,t=o.top+g.rect.y,box={left:l,top:t,width:g.rect.w,height:g.rect.h,right:l+g.rect.w,bottom:t+g.rect.h,x:l,y:t};
  if(box.bottom<o.top||box.top>o.bottom)return null;
  return{dataset:{g:'app-'+g.key,side:g.side||''},getBoundingClientRect:()=>box,matches:()=>false,closest:s=>s==='#w-web'?$('#w-web'):null,contains:()=>false};   // not a real node, so it claims no window whose buttons it must step around
}
/* what the sync counted; a skipped sync (prototype bar) never counted, so it falls back to what Tally holds */
const readCount=()=>S.sync?.read||SYNC_RESULT.vouchers;
/* the answers are only real when Neo asked them; manual setup never did */
function appSrc(){
  const o=S.ob,asked=S.chatSetup&&o.done;
  const handoff={at:Date.now(),name:o.name,email:o.email,goal:asked?o.goal:'',goalLabel:asked&&o.goal?label(GOALS,o.goal):'',whereLabel:asked&&o.where?label(WHERE,o.where):'',read:{...SYNC_RESULT,vouchers:readCount()}};
  return APP_HOME+'?firstday='+encodeURIComponent(JSON.stringify(handoff))+'#workbench';
}
function enterApp(){
  if(!billsOn())return;
  Object.assign(S,{appSrc:S.appSrc||appSrc(),page:'app',voucherModal:false});S.wins.web.max=true;
  show('web');track('Opened AI Accountant');
}
/* the page must render the same string every time, or the app inside reloads and loses its place */
const appHTML=()=>`<iframe class="appframe" src="${esc(S.appSrc)}" title="AI Accountant"></iframe>`;

/* Tally's Day Book, drawn over the Gateway screen, with what AI Accountant just sent */
const tallyDate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'}).replace(/ /g,'-');
function dayBook(pos){
  const rows=S.inTally.map((v,i)=>`<tr${i===S.inTally.length-1?' data-g="tally-row"':''}><td>${tallyDate(v.date)}</td><td>${esc(v.party)}</td><td>Purchase</td><td>${esc(v.no)}</td><td class="r">${plain(v.amount)}</td></tr>`).join('');
  return`<div class="tdb" style="${pos(230,96,980,250)}"><div class="tdb-h"><b>Day Book</b><span>${CO}</span><span>${tallyDate(new Date())}</span></div>
    <table><thead><tr><th>Date</th><th>Particulars</th><th>Vch Type</th><th>Vch No.</th><th class="r">Debit Amount</th></tr></thead><tbody>${rows}</tbody></table>
    <p>Sent from AI Accountant</p></div>`;
}

addEventListener('message',e=>{
  if(e.origin!==APP||!S||e.data?.type!=='aia:guide')return;
  if((S.appGuide&&S.appGuide.key)!==(e.data.guide&&e.data.guide.key))S.appGuideAt=Date.now();S.appGuide=e.data.guide;if(S.appGuide)S.appGuideSeen=true;
});
addEventListener('message',e=>{
  if(e.origin!==APP||!S||e.data?.type!=='aia:posted')return;
  const vouchers=e.data.vouchers,run=S.run;
  // the result window says it went first; then Tally, which takes a moment to save it, comes forward
  setTimeout(()=>{if(run!==S.run)return;
    S.inTally=[...(S.inTally||[]),...vouchers];
    Object.assign(S.tally,{menu:null,cfg:false,company:S.tally.company||CO});
    show('tally');track('First bill in Tally (value reached)');
    // after a look at the Day Book, the browser comes back full size on the Workbench, where the day goes on
    setTimeout(()=>{if(run!==S.run||S.firstDone)return;S.firstDone=true;S.wins.web.max=true;
      $('.appframe')?.contentWindow?.postMessage({type:'aia:home'},APP);render();
      wait(1300).then(()=>{if(run===S.run&&S.focus!=='web')show('web');});},calm()?400:TALLY_LOOK_MS);},calm()?200:TALLY_SAVE_MS);
});
