/* "Do it for me" inside Tally: the browser steps back to the taskbar, Tally gets the whole screen, and Neo stays in a small card
   on top: what it is doing now, a Stop button, its questions, and a pause the moment you reach into Tally.
   When the Tally part is done the browser comes back with a list of what changed. "Guide me" keeps the side-by-side view.
   In the real product a web page cannot move the mouse in Tally; the connector does the clicking, so this card is the connector's. */
/* Neo leads the setup in the chat: one window at a time (friction.js), and while the browser is away this card is Neo's widget */
const led=()=>!!(S.chatSetup&&S.mode&&!S.manual);
const stepBack=()=>led()&&(!!S.switching||!S.wins.web.open||!!S.wins.web.min);
const drives=()=>S.mode==='auto'&&stepBack()&&!S.switching;

/* what Neo changed, in words the person can check later */
const DID=[[/^Tally connectivity turned on/,()=>'Set “TallyPrime acts as” to Both'],[/^Port (\d+) filled in by assistant/,m=>`Typed port ${m[1]} in the connector`],
  [/^Connection test passed/,()=>'Tested the connection'],[/^Tally connected on port (\d+)/,m=>'Saved the connector’s configuration'],[/^Company opened in Tally/,()=>'Opened Vardhan Precision Components in Tally']];
const trackBeforeDrive=track;
track=function(e){if(S&&S.mode==='auto'&&!S.paused)for(const[re,f]of DID){const m=e.match(re);if(m){(S.did=S.did||[]).push(f(m));break;}}trackBeforeDrive(e);};

const moodBeforeDrive=baseMood;
baseMood=function(st){if(drives())return S.paused?'care':asking()?'curious':'point';return moodBeforeDrive(st);};

/* the card */
const doing=s=>s.replace(/^(Click|Press|Choose|Open|Set|Type|Test|Save|Pick|Note)\b/,w=>({Click:'Clicking',Press:'Pressing',Choose:'Choosing',Open:'Opening',Set:'Setting',Type:'Typing',Test:'Testing',Save:'Saving',Pick:'Picking',Note:'Noting'})[w]);
function driveHTML(st){
  const q=asking(),where=st.win==='connector'?'the connector':st.win==='web'||st.chat?'the browser':'TallyPrime',n=Math.min(5,setupAt()+1),t=S.tally,both=t.acts==='Both'&&t.seen&&!t.cfg;
  const parts=setupAt()===2?[t.running,t.running&&both,S.con.saved]:null;
  const segs=parts?`<span class="nd-segs" role="img" aria-label="${parts.filter(Boolean).length} of 3 parts done">${parts.map((d,i)=>`<i class="${d?'d':i===parts.findIndex(x=>!x)?'n':''}"></i>`).join('')}</span>`:'';
  if(S.switching)return`<p class="nd-kick">Step ${n} of 5</p><p class="nd-now">${{tally:'Opening TallyPrime…',connector:'Opening the connector…',web:'Back to the browser…'}[S.switching]||'One moment…'}</p>`;
  if(S.mode!=='auto'||st.done)return`<p class="nd-kick">In ${where} · step ${n} of 5</p><p class="nd-now">${esc(line(st))}</p>${segs}
    ${st.done?'':'<div class="nd-acts"><button class="btn" data-a="one">Do this for me</button><button class="btn o" data-a="drvChat">Open the chat</button></div>'}`;
  if(S.paused)return`<p class="nd-kick">${S.stopped?'Stopped':'Paused'}</p><p class="nd-now">${S.stopped?'I’ve stopped.':'You took over, so I’ve stopped.'} Nothing else will change in Tally until you say so.</p>
    <div class="nd-acts"><button class="btn" data-a="drvGo">Let Neo continue</button><button class="btn o" data-a="drvMine">I’ll finish it</button></div><button class="nd-link" data-a="drvChat">Open the chat</button>`;
  if(q)return`<p class="nd-ask">${esc(q.ask)}</p>
    <div class="nd-acts"><button class="btn" data-a="grant" data-v="${q.key||q.id}">${q.yes}</button><button class="btn o" data-a="mode" data-v="manual">I’ll do it</button></div>`;
  return`<p class="nd-kick">Working in ${where} · step ${n} of 5</p><p class="nd-now">${esc(st.id==='accept'?`Pressing Accept to keep port ${S.tally.port}`:doing(st.say))}</p>${segs}
    <div class="nd-acts"><button class="btn o" data-a="drvStop">${ic('square',12)}Stop</button><span class="nd-hint">Or reach into Tally to take over</span></div>`;
}
const card=Object.assign(document.createElement('div'),{id:'drive'});
card.setAttribute('role','region');card.setAttribute('aria-label','Neo is working in Tally');
card.innerHTML=`<span class="nd-face">${palSVG()}</span><div class="nd-body" aria-live="polite"></div>`;
$('#desk').append(card);card.inert=true;

let wasJob=false,wasBack=false;
const renderBeforeDrive=render;
render=function(){
  renderBeforeDrive();
  const st=nextStep(),job=S.mode==='auto'&&tallyJob(st),back=stepBack(),driving=drives();
  /* the browser is back: hand over what changed, in one list */
  if(wasBack&&!back&&S.did&&S.did.length){S.chat.push({t:'Here’s what I changed in Tally:',list:S.did});S.did=[];drawAI();}
  if(!job)S.paused=S.stopped=false;
  wasJob=job;
  const web=$('#w-web');if(web)web.inert=!!S.wins.web.min;   // out of sight is also out of reach for Tab
  document.querySelectorAll('.win').forEach(w=>w.classList.toggle('driven',driving&&!S.paused&&!asking()&&w.dataset.win===st.win));
  card.classList.toggle('on',back);card.inert=!back;card.classList.toggle('ask',driving&&!!asking()&&!S.paused);
  if(back)setHTML(card.querySelector('.nd-body'),driveHTML(st));
  if(back&&!wasBack)track('Browser stepped back; Neo card on top of Tally');
  if(!back&&wasBack&&!job)track('Browser back with the changes listed');
  wasBack=back;
};

function pause(stopped){if(!drives()||S.paused||asking())return;S.paused=true;S.stopped=stopped;Buddy.hide();Voice.hush();
  track(stopped?'Stopped Neo in Tally':'Took over in Tally, Neo paused');Voice.say(stopped?'Okay, I’ve stopped.':'Okay, it’s yours. I’ve stopped.',false,'care');render();}
Object.assign(A,{
  drvStop:()=>pause(true),
  drvGo:()=>{S.paused=S.stopped=false;track('Let Neo continue');},
  drvMine:()=>{S.paused=S.stopped=false;A.mode('manual');},
  drvChat:()=>{track('Opened the chat from the widget');A.open('web');}
});
/* the browser from the taskbar brings the chat back, and pauses Neo first */
const openBeforeDrive=A.open;
A.open=v=>{if(v==='web'&&drives())pause(false);openBeforeDrive(v);};

/* takeover: the person reaches into the window Neo is working in, or presses a key. Neo's own clicks are not trusted events. */
let reach=0;
addEventListener('pointermove',e=>{if(!e.isTrusted||!drives()||S.paused||asking()||!e.target.closest('.win.driven'))return reach=0;
  if((reach+=Math.abs(e.movementX)+Math.abs(e.movementY))>40){reach=0;pause(false);}});
addEventListener('keydown',e=>{if(e.isTrusted&&drives()&&!S.paused&&!asking()&&!e.target.closest('#drive,#bar')&&!['Alt','Shift','Meta','Control','Tab'].includes(e.key))pause(e.key==='Escape');},true);
