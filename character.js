/* Neo, the cobalt pocket-ledger robot from AI Accountant V2, travelling with a cobalt arrow. The arrow points, Neo reacts.
   The rig is the Workflow Builder's (components/neo/neo-mark.tsx) in plain JS: each render is split into body, eyeless head,
   visor mask and front layers, so any head sits on any body and the eyes are drawn live on the visor.
   The arrow and its flight (arc, 0.6-1.4s, size pulse) are ported from Clicky, MIT, see LICENSE-clicky.txt. */
const NAME='Neo';
/* The ten moods the flow already uses, each as a pose: which arms, which head and how it tilts, the eyes, where they look,
   the code rain in the visor, a doodle beside the head and a beat when the mood arrives. The second field is when it is used. */
const MOODS={
  calm:    [{body:'ready',   head:'ready',                    eyes:'open',  look:'mouse',rain:'drift'},'Nothing to do yet. Eyes follow your mouse.'],
  point:   [{body:'review',  head:'ready',   nod:8,  lift:2,  eyes:'open',  look:'mouse',rain:'drift'},'Showing you where to click.'],
  curious: [{body:'review',  head:'review',                   eyes:'wide',  look:'mouse',rain:'off',  visor:'pulse',doodle:'ask',beat:'lean'},'Asking for permission before a change.'],
  listen:  [{body:'ready',   head:'review',  nod:-10,         eyes:'wide',  look:'you',  rain:'slow', doodle:'listen'},'You are talking.'],
  think:   [{body:'thinking',head:'thinking',                 eyes:'open',  look:'scan', rain:'fast', doodle:'think',sway:1},'Working out an answer.'],
  happy:   [{body:'answered',head:'ready',   nod:8,           eyes:'happy', look:'you',  rain:'off',  beat:'hop',blink:0},'A step is done.'],
  proud:   [{body:'answered',head:'answered',                 eyes:'happy', look:'you',  rain:'off',  visor:'tick',doodle:'sparkles',beat:'greet',blink:0},'Everything is connected.'],
  care:    [{body:'review',  head:'review',  nod:10, lift:3,  eyes:'open',  look:'mouse',rain:'slow', beat:'lean'},'You have been on one step for a while, or clicked elsewhere.'],
  worry:   [{body:'ready',   head:'review',  nod:16, lift:8,  eyes:'low',   look:'down', rain:'red',  doodle:'warn',beat:'shake',drop:.02,red:1},'The connection test failed, or the sync paused.'],
  sleepy:  [{body:'thinking',head:'ready',   nod:16, lift:5,  eyes:'closed',look:'you',  rain:'frozen',doodle:'zz',breath:6,blink:0},'Waiting for a long sync.']};
const NEO_POSES=['ready','thinking','review','answered'];
/* where each head meets its body, and each head's eyes [x,y,w,h,tilt], in the renders' 384-unit space (measured off the baked eyes) */
const NEO_NECK={ready:[205,215],thinking:[185,205],review:[188,210],answered:[183,209]};
const NEO_EYES={ready:[[214.7,149.2,15,29,6],[263.4,154.7,13,27,6]],thinking:[[200.5,139.4,15,27,-8],[249.5,132.5,13,25,-8]],
  review:[[204.4,142.6,15,29,-6],[254,136.1,14,27,-8]],answered:[[194,142,15,27,-4],[248.5,133,14,25,-6]]};
const NEO_RAIN=[148,163,181,194,212,229,241,258,273,289].map((x,i)=>[x,34+((i*13)%4)*8,1.7+((i*7)%5)*.35,-((i*11)%10)*.33]);
const NEO_ART='assets/neo/';
/* an eye's neoBar for a shape: width, height, how far it sits down, extra slant */
function neoBar(e,shape,i){const w=e[2],h=e[3];
  return shape==='wide'?[w*1.2,h*1.12,0,0]:shape==='closed'?[w*1.25,4.5,h*.2,0]:shape==='low'?[w*1.6,h*.36,h*.25,i?18:-18]:[w,h,0,0];}

/* doodles: neoInk line work beside the head, drawn in once (from the Workflow Builder's character study) */
const NEO_BUBBLE='M14 6 H62 Q74 6 74 18 V40 Q74 52 62 52 H30 L16 64 L19 52 H14 Q2 52 2 40 V18 Q2 6 14 6 Z';
const neoStar=(x,y,r)=>`M${x} ${y-r}C${x+r*.12} ${y-r*.25} ${x+r*.25} ${y-r*.12} ${x+r} ${y}C${x+r*.25} ${y+r*.12} ${x+r*.12} ${y+r*.25} ${x} ${y+r}C${x-r*.12} ${y+r*.25} ${x-r*.25} ${y+r*.12} ${x-r} ${y}C${x-r*.25} ${y-r*.12} ${x-r*.12} ${y-r*.25} ${x} ${y-r}Z`;
const neoInk=(d,i=0,c='',w=5,fill=false)=>`<path class="neo-ink${c?' '+c:''}${fill?' fill':''}" pathLength="1" d="${d}" style="--i:${i}" stroke-width="${w}"/>`;
const neoDot=(x,y,r=3,i=0,c='')=>`<circle class="neo-dot${c?' '+c:''}" cx="${x}" cy="${y}" r="${r}" style="--i:${i}"/>`;
const NEO_DOODLES={
  ask:neoInk(NEO_BUBBLE)+neoInk('M24 16 A7 7 0 1 1 23.9 16 Z',1,'',4)+neoInk('M12 44 Q24 30 36 44',2,'',4)+neoInk('M44 30 L51 37 L64 22',3,'acc'),
  listen:neoInk('M10 26 Q20 40 10 54')+neoInk('M24 16 Q40 40 24 64',1)+neoInk('M38 6 Q60 40 38 74',2),
  think:neoDot(2,78,3.5)+neoDot(12,66,5,1)+neoInk('M22 34 Q14 18 30 12 Q38 0 52 6 Q66 2 72 16 Q84 22 76 36 Q80 50 64 52 Q54 62 40 54 Q24 58 22 46 Q12 42 22 34 Z',1)
    +neoInk('M38 18 H60 Q63 18 63 21 V44 Q63 47 60 47 H38 Q35 47 35 44 V21 Q35 18 38 18 Z',2,'',4)+neoInk('M40 24 H58',3,'acc',4)+[0,1,2].map(c=>[0,1].map(r=>neoDot(42+c*7,33+r*7,2,4)).join('')).join(''),
  sparkles:neoInk(neoStar(40,34,20),0,'acc',2,true)+neoInk(neoStar(70,8,8),1,'acc',2,true)+neoInk(neoStar(10,62,6),2,'acc',2,true),
  warn:neoInk('M38 6 L72 64 H4 Z',0,'red')+neoInk('M38 26 V44',1,'red')+neoDot(38,54,3.5,2,'red'),
  zz:neoInk('M6 54 H20 L6 68 H20',0,'',4)+neoInk('M28 28 H48 L28 48 H48',1)+neoInk('M56 2 H72 L56 18 H72',2,'',4)};

document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="neoRain" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-50" y2="0"><stop class="neo-rt" offset="0" stop-color="#4a72ff" stop-opacity="0"/><stop class="neo-rh" offset="1" stop-color="#7d9bff"/></linearGradient>
  <filter id="neoGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/><feColorMatrix in="b" values="0 0 0 0 0.36  0 0 0 0 0.47  0 0 0 0 1  0 0 0 0.9 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>`);
const neoEye=i=>`<g class="neo-eye"><g class="neo-lid"><g class="neo-slant"><rect class="neo-bar"/></g><path class="neo-arc" pathLength="1" d="M-9.5 7.5A9.5 15 0 0 1 9.5 7.5"/></g></g>`;
const palSVG=()=>`<span class="pal" aria-hidden="true"><span class="neo-beat"><span class="neo-drop"><span class="neo-breath">
  ${NEO_POSES.map(p=>`<img class="neo-l neo-body" data-p="${p}" src="${NEO_ART}${p}-body.webp" alt="" draggable="false">`).join('')}
  <span class="neo-head">${NEO_POSES.map(p=>`<span class="neo-l neo-h" data-p="${p}"><img src="${NEO_ART}${p}-head.webp" alt="" draggable="false"><span class="neo-visor"><svg class="neo-rain" viewBox="0 0 384 384">${NEO_RAIN.map(r=>`<line x1="${r[0]}" x2="${r[0]}" y1="${-r[1]}" y2="0" stroke="url(#neoRain)" style="--rd:${r[2]}s;animation-delay:${r[3]}s"/>`).join('')}</svg></span></span>`).join('')}
    <svg class="neo-face" viewBox="0 0 384 384"><g class="neo-gaze" filter="url(#neoGlow)">${neoEye(0)}${neoEye(1)}<g class="neo-voice">${[0,1,2,3,4].map(i=>`<rect class="neo-vb" x="${-17+i*8}" y="-6" width="4.5" height="12" rx="2.2"/>`).join('')}</g><path class="neo-tick" pathLength="1" d=""/></g></svg></span>
  ${NEO_POSES.map(p=>`<img class="neo-l neo-front" data-p="${p}" src="${NEO_ART}${p}-front.webp" alt="" draggable="false">`).join('')}
  </span></span></span><svg class="neo-doodle" viewBox="0 0 384 384"><g transform="translate(292 14)"><g class="neo-dl"></g></g></svg></span>`;

const Pal=(()=>{ // one mood for every copy on the screen; each copy keeps its own eyes, blinks and gaze
  let base='calm',over=null,timer=0,talk=0,gx=innerWidth/2,gy=innerHeight/2;
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||FAST;
  const rand=(a,b)=>a+Math.random()*(b-a);
  const BEATS={hop:[[{transform:'none'},{transform:'translateY(-7%)'},{transform:'none'}],{duration:500,easing:'cubic-bezier(.33,0,.2,1)'}],
    greet:[[{transform:'none'},{transform:'translateY(-7%) rotate(-5deg)',offset:.35},{transform:'translateY(-2%) rotate(4deg)',offset:.7},{transform:'none'}],{duration:640,easing:'cubic-bezier(.33,0,.2,1)'}],
    lean:[[{transform:'none'},{transform:'scale(1.05)'},{transform:'none'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'}],
    shake:[[{transform:'none'},{transform:'translateX(-3%)'},{transform:'translateX(3%)'},{transform:'translateX(-2%)'},{transform:'translateX(1%)'},{transform:'none'}],{duration:450,delay:100,easing:'ease-out'}],
    squash:[[{transform:'none'},{transform:'scale(1.03,.95)'},{transform:'scale(.99,1.02)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'}]};
  const beat=(p,kind)=>{if(!still()&&BEATS[kind])p.querySelector('.neo-beat').animate(...BEATS[kind]);};
  function set(p,m){
    const d=MOODS[m][0],was=p.dataset.mood&&MOODS[p.dataset.mood][0];
    Object.assign(p.dataset,{mood:m,body:d.body,head:d.head,rain:d.rain,visor:d.visor||''});
    p.classList.toggle('sway',!!d.sway);p.classList.toggle('red',!!d.red);p.style.setProperty('--breath',(d.breath||3.6)+'s');
    const[hx,hy]=NEO_NECK[d.head],[bx,by]=NEO_NECK[d.body],h=p.querySelector('.neo-head');   // the head moves onto the body's neck, then tilts
    h.style.transformOrigin=`${hx/3.84}% ${hy/3.84}%`;h.style.transform=`translate(${((bx-hx)/3.84).toFixed(2)}%,${((by-hy+(d.lift||0))/3.84).toFixed(2)}%) rotate(${d.nod||0}deg)`;
    p.querySelector('.neo-drop').style.transform=d.drop?`translateY(${d.drop*100}%)`:'';
    const eyes=p.querySelectorAll('.neo-eye');
    NEO_EYES[d.head].forEach((e,i)=>{const g=eyes[i],[w,ht,dy,r]=neoBar(e,d.eyes,i),sl=g.querySelector('.neo-slant');
      g.style.transform=`translate(${e[0]}px,${e[1]}px) rotate(${e[4]}deg)`;g.classList.toggle('arc',d.eyes==='happy');
      sl.style.transform=`rotate(${r}deg)`;
      Object.assign(g.querySelector('.neo-bar').style,{x:-w/2+'px',y:(-ht/2+dy)+'px',width:w+'px',height:ht+'px',rx:Math.min(w,ht)*.45+'px'});});
    const c=NEO_EYES[d.head],cx=(c[0][0]+c[1][0])/2,cy=(c[0][1]+c[1][1])/2;
    p.querySelector('.neo-voice').style.transform=`translate(${cx}px,${cy+36}px)`;
    p.querySelector('.neo-tick').setAttribute('d',`M ${cx-15} ${cy+30} l 9 9 l 20 -19`);
    const dl=p.querySelector('.neo-dl');if(dl.dataset.k!==(d.doodle||'')){dl.dataset.k=d.doodle||'';dl.innerHTML=d.doodle?NEO_DOODLES[d.doodle]:'';}
    p._look=null;p._blinkAt=performance.now()+rand(1500,4000);
    const posed=was&&was.body!==d.body;if(posed)beat(p,'squash');
    if(d.beat&&was)setTimeout(()=>beat(p,d.beat),posed?120:0);
  }
  const all=()=>document.querySelectorAll('.pal:not(.fixed)');
  const paint=()=>all().forEach(p=>{const m=over||base;if(p.dataset.mood!==m)set(p,m);});
  addEventListener('mousemove',e=>{gx=e.clientX;gy=e.clientY;});
  /* eyes: follow the mouse, scan while thinking, look down when worried; each copy blinks at its own pace */
  setInterval(()=>{paint();const now=performance.now(),calm=still();
    document.querySelectorAll('.pal').forEach(p=>{const r=p.getBoundingClientRect();if(!r.width)return;
      p.classList.toggle('small',r.width<48);
      const d=MOODS[p.dataset.mood||'calm'][0];let x=0,y=0;
      if(d.look==='mouse'&&!calm){const dx=gx-r.left-r.width*.62,dy=gy-r.top-r.height*.38,n=Math.hypot(dx,dy)||1,k=Math.min(1,n/160);x=dx/n*k*8;y=dy/n*k*6;}
      else if(d.look==='scan'){if(!p._look||now>p._look.t)p._look={right:!(p._look&&p._look.right),t:now+rand(1100,1900)};x=p._look.right?6:-1;y=p._look.right?-5:-6;}
      else if(d.look==='down')y=6;
      p.querySelector('.neo-gaze').style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if(d.blink!==0&&!calm&&now>(p._blinkAt||0)){p._blinkAt=now+rand(2500,6000);p.classList.add('blink');
        setTimeout(()=>{p.classList.remove('blink');if(Math.random()<.2)setTimeout(()=>{p.classList.add('blink');setTimeout(()=>p.classList.remove('blink'),90);},140);},90);}
    });},60);
  const mouth=v=>document.querySelectorAll('.pal .neo-vb').forEach((b,i)=>b.style.transform=`scaleY(${(.35+Math.min(1,v)*(1.6-Math.abs(i-2)*.35)).toFixed(2)})`);
  return{set,mouth,get mood(){return over||base;},base(m){base=m;},
    react(m,ms=1500){const same=(over||base)===m;over=m;clearTimeout(timer);timer=setTimeout(()=>over=null,ms);paint();
      if(same&&MOODS[m][0].beat)all().forEach(p=>beat(p,MOODS[m][0].beat));},   // the same news twice still gets its beat
    /* Neo has no mouth: the voice shows as a level meter on the visor, under the eyes */
    talking(on,live){clearInterval(talk);document.body.classList.toggle('talking',on);if(on&&!live)talk=setInterval(()=>mouth(Math.random()),110);if(!on)mouth(0);}};
})();

const Buddy=(()=>{
  const SZ=66,el=document.createElement('div');el.id='buddy';el.innerHTML=`<svg class="tri" width="22" height="22" viewBox="0 0 22 22"><g stroke-linejoin="round" stroke-linecap="round"><path d="M11 5 16.6 16.4 11 14 5.4 16.4z" fill="#fff" stroke="#fff" stroke-width="7.6"/><path class="arrow" d="M11 5 16.6 16.4 11 14 5.4 16.4z" stroke-width="4"/></g></svg><div class="body"><div class="bob">${palSVG()}</div></div><span class="bub"><em></em><s></s><b></b></span>`;document.body.appendChild(el);
  const body=el.querySelector('.body'),tri=el.querySelector('.tri'),bub=el.querySelector('.bub'),txt=el.querySelector('em'),rest=el.querySelector('s'),act=el.querySelector('.bub b'),spot=document.getElementById('spot');
  let x=innerWidth/2,y=innerHeight/2,mx=x,my=y,mode='hidden',key=null,get=null,flight=0,typed=0,said='';
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;});
  const aim=n=>{const r=n.getBoundingClientRect(),[ax,ay]=n.dataset.g==='drop'?[r.right-90,r.bottom-78]:n.matches('input,select')?[r.right-34,r.top+r.height*.62]:[r.left+Math.min(r.width*.7,230),r.top+r.height*.7];
    return[Math.min(ax,Math.max(r.left+8,innerWidth-SZ-12)),ay];};   // by the right edge Neo slides left along the target, so all of it stays on screen
  const draw=(lean=0,s=1,rot=-35)=>{el.style.transform=`translate(${x-6}px,${y-4}px)`;el.classList.toggle('up',y+SZ>innerHeight);tri.style.transform=`rotate(${rot}deg) scale(${s})`;body.style.transform=`rotate(${lean}deg) scale(${s})`;};
  const quiet=()=>{bub.className='bub';txt.textContent=rest.textContent='';act.innerHTML='';typed++;side=null;spot.style.display='none';};
  let side=null,looked=0;
  /* four places around Neo; take the first that does not hide another button. Looked at a few times a second, not every frame. */
  function place(){
    const w=bub.offsetWidth,h=bub.offsetHeight,n=mode==='point'&&get(),r=n&&n.getBoundingClientRect(),up=r?r.top-y-h-10:-h-6;
    const at={br:[SZ-2,18],bl:[-w-6,18],tr:[y+SZ>innerHeight?SZ:4,up],tl:[-w+20,up]};
    if(!side||performance.now()-looked>300){looked=performance.now();
      const win=n&&n.closest('.win'),others=win?[...win.querySelectorAll('button,input,[data-a]')].filter(o=>o!==n&&!o.contains(n)).map(o=>Object.assign(o.getBoundingClientRect(),{weight:o.readOnly?.1:1})):[],pan=document.getElementById('ai').getBoundingClientRect();if(pan.width&&n&&(n.closest('#w-web')||beside()))others.push(Object.assign(pan,{weight:5}));
      const hit=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
      const cost=k=>{const l=x+at[k][0],t=y+at[k][1],b={left:l,top:t,right:l+w,bottom:t+h};if(l<6||t<6||b.right>innerWidth-6||b.bottom>innerHeight-6)return 1e7;return others.reduce((s,o)=>s+hit(b,o)*(o.weight||1),0)+(r?hit(b,r)*3:0);};
      const c=Object.fromEntries(Object.keys(at).map(k=>[k,cost(k)])),best=Object.keys(at).reduce((a,k)=>c[k]<c[a]?k:a);
      const want=n&&n.dataset&&n.dataset.side;   // a target can ask for a side when what it must not cover is out of sight here
      if(want&&c[want]<1e7)side=want;else if(!side||c[best]<c[side]-200)side=best;}
    const keep=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));   // near a screen edge every side can overflow, so the bubble slides back in
    bub.style.left=keep(x+at[side][0],6,innerWidth-w-6)-x+'px';bub.style.top=keep(y+at[side][1],6,innerHeight-h-6)-y+'px';bub.style.transformOrigin=(side[1]==='r'?'0':'100%')+' '+(side[0]==='b'?'0':'100%');
  }
  function fly(find,fast){
    if(mode==='hidden'){const f=[...document.querySelectorAll('#ai .obface,#face')].map(n=>n.getBoundingClientRect()).filter(r=>r.width).pop();if(f){x=f.left;y=f.top;}}   // leaves from the face in the chat
    const id=++flight,x0=x,y0=y,start=performance.now();quiet();mode='fly';el.style.display='block';
    return new Promise(done=>{const step=()=>{
      if(id!==flight)return done(false);
      const n=find();if(!n)return done(false);
      const[x1,y1]=aim(n),d=Math.hypot(x1-x0,y1-y0),ms=fast?20:Math.min(Math.max(d/800,.6),1.4)*1000;
      const p=Math.min(1,(performance.now()-start)/ms),t=p*p*(3-2*p),u=1-t,cx=(x0+x1)/2,cy=(y0+y1)/2-Math.min(d*.2,80);
      x=u*u*x0+2*u*t*cx+t*t*x1;y=u*u*y0+2*u*t*cy+t*t*y1;
      if(p>=1){draw();return done(true);}
      const tx=2*u*(cx-x0)+2*t*(x1-cx),ty=2*u*(cy-y0)+2*t*(y1-cy);   // the arrow turns along its path
      draw(Math.max(-22,Math.min(22,(x1-x0)/25))*Math.sin(p*Math.PI),1+Math.sin(p*Math.PI)*.25,Math.atan2(ty,tx)*180/Math.PI+90);requestAnimationFrame(step);};step();});
  }
  async function type(text,fast,buttons=''){
    const id=++typed;txt.textContent='';rest.textContent=text;act.innerHTML=buttons;side=null;bub.className='bub on';
    for(let i=1;i<=text.length;i++){if(id!==typed)return;txt.textContent=text.slice(0,i);rest.textContent=text.slice(i);if(!fast)await new Promise(r=>setTimeout(r,18+Math.random()*18));}
  }
  /* every frame the screen draws, so Neo and the highlight move with the target instead of a step behind it */
  let box='';
  const frame=()=>{requestAnimationFrame(frame);
    if(mode==='follow'){x+=(mx+30-x)*.2;y+=(my+26-y)*.2;draw();}
    if(mode==='point'){const n=get();if(!n){spot.style.display='none';box='';return;}
      [x,y]=aim(n);draw();const r=n.getBoundingClientRect(),size=Math.round(r.width)+'x'+Math.round(r.height);
      spot.style.display='block';spot.style.transform=`translate(${r.left-4}px,${r.top-4}px)`;
      if(size!==box){box=size;spot.style.width=r.width+8+'px';spot.style.height=r.height+8+'px';}   // size changes rarely; position moves with the page
      el.classList.toggle('near',mx>x-10&&mx<x+SZ&&my>y-10&&my<y+SZ);}      // step aside when the mouse is here
    else el.classList.remove('near');
    place();
  };
  requestAnimationFrame(frame);
  return{
    async point(k,find,text,fast){if(key===k){if(text!==said&&mode==='point'){said=text;type(text,fast);}return;}   // same target, new words: just say them
      key=k;said=text;get=find;if(await fly(find,fast)&&key===k){mode='point';type(text,fast);}else if(key===k)key=null;},
    drive(find,fast){key=null;return fly(find,fast);},
    again(){key=null;},
    say(text,buttons){if(mode==='point')type(text,FAST,buttons);},
    follow(){if(mode==='follow')return;flight++;key=null;quiet();mode='follow';el.style.display='block';},
    hide(){if(mode==='hidden')return;flight++;key=null;quiet();mode='hidden';el.style.display='none';}
  };
})();
