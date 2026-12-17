/* Neo speaks first. Browsers only play sound after a click, so the first click on the log in page (Create Account, or
   logging in) is when Neo says hello; from then on it reads its opening questions aloud, and the rest of the setup as before. */
const GREET='Hi, I’m Neo. Let’s set up AI Accountant together. First, create your account. It takes a minute.';
let greeted=false;
const authBeforeTalk=A.obAuth;
A.obAuth=v=>{authBeforeTalk(v);if(v!=='signup'||greeted)return;greeted=true;Pal.react('happy',1500);Voice.say(GREET,false,'happy');track('Neo said hello');};

/* the two opening questions are spoken too; what follows them is read on screen */
let obSaid='';
const plainText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent;};
const frameBeforeTalk=frame;
frame=function(){
  frameBeforeTalk();
  const o=S.ob;if(S.mode||!asksNow()||o.busy||S.page!=='welcome'||!OB[o.step])return;
  const k=S.run+':'+o.step;if(k===obSaid)return;obSaid=k;greeted=true;
  const[a,q]=OB[o.step].ask(o);Voice.say(plainText(a+' '+q),false,'curious');
};
