/* The page is the browser: AI Accountant fills the screen. TallyPrime, the connector and the installer are apps on the
   person's computer, so they come forward only when they are in use, on a plain backdrop. Once Tally is part of the
   setup, a small switcher at the bottom stands in for the taskbar, because a web page can't switch apps by itself.
   Neo speaks first: the welcome screen's button is the click that lets the browser play sound. */
const dockOn=()=>!!S&&(S.installed||S.tally.running);

const renderBeforeScene=render;
render=function(){
  renderBeforeScene();
  const st=nextStep(),side=beside(st),computer=!side&&S.focus!=='web',web=$('#w-web');
  document.body.dataset.scene=side?(stepBack(st)?'drive':'beside'):computer?'computer':'app';
  if(web&&!side){web.classList.toggle('away',computer);web.inert=computer;}
  document.querySelectorAll('.win:not(#w-web)').forEach(w=>{const hide=!side&&!computer;w.classList.toggle('behind',hide);w.inert=hide;});
};

/* the welcome: Neo, one sentence on what happens, and the click that turns its voice on */
const helloHTML=()=>`<div class="hello"><span class="logo">${LOGO_B}AI Accountant</span><div class="hello-c">
  <span class="hello-neo">${palSVG()}</span><h1>Hi, I’m ${NAME}</h1>
  <p>I’ll set up AI Accountant with you: your account, the connector and Tally, then your first bill. I’ll talk you through it, so turn your sound on.</p>
  <button class="btn hello-go" data-a="obAuth" data-v="signup">${ic('volume-2',16)}Start with ${NAME}</button>
  <p class="hello-alt">Have an account? <button class="lk" data-a="obAuth" data-v="login">Log in</button><span aria-hidden="true">·</span><button class="lk" data-a="helloQuiet">Start without sound</button></p></div></div>`;
const GREET={signup:'Hi, I’m Neo. Let’s set up AI Accountant together. First, create your account. It takes a minute.',login:'Welcome back. Log in, and I’ll pick up where we left off.'};
const authBeforeHello=A.obAuth;
A.obAuth=v=>{const first=S.page==='hello';authBeforeHello(v);if(!first)return;
  if(!Voice.on)Voice.toggle();Pal.react('happy',1500);Voice.say(GREET[v],false,'happy');track('Started with Neo’s voice');};
A.helloQuiet=()=>{if(Voice.on)Voice.toggle();authBeforeHello('signup');track('Started without sound');};

/* the two opening questions are spoken too; what follows them is read on screen */
let obSaid='';
const plainText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent;};
const frameBeforeScene=frame;
frame=function(){
  frameBeforeScene();
  const o=S.ob;if(S.mode||!asksNow()||o.busy||S.page!=='welcome'||!OB[o.step])return;
  const k=S.run+':'+o.step;if(k===obSaid)return;obSaid=k;
  const[a,q]=OB[o.step].ask(o);Voice.say(plainText(a+' '+q),false,'curious');
};
