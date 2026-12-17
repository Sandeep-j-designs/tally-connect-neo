/* After the sync, AI Accountant is the V2 product (127.0.0.1:4358): its sidebar and top strip, and the Workbench with
   Module view and Voucher view. Upload, review and Sync to Tally keep the actions and targets the flow already uses. */
const V2_NAV=[['WORKSPACE'],['Workbench','inbox','dash'],['Neo','message-square-text','neo'],['Automation','workflow',''],['ACCOUNTING'],['Reports & MIS','panels-top-left',''],['Ledgers & masters','notebook',''],['Sync history','arrow-left-right','']];
function v2Shell(page,rail){
  const wb=['dash','desk','bill'].includes(S.page),need=S.docs.filter(d=>d.status==='review').length;
  const nav=V2_NAV.map(([t,icon,v])=>!icon?`<h6>${t}</h6>`:v==='dash'
    ?`<button class="${wb?'on':''}" ${wb?'aria-current="page"':`data-g="side-desk"`} data-a="page" data-v="${wb?'dash':'desk'}" title="${t}">${ic(icon,18)}<span>${t}</span></button>`
    :`<button data-a="${v==='neo'?'obChat':'soon'}" title="${t}">${ic(icon,18)}<span>${t}</span>${t==='Automation'?ic('chevron-down',14):''}</button>`).join('');
  return`<div class="v2 ${rail?'rail':''}"><nav class="v2side" aria-label="AI Accountant"><span class="v2logo"><img src="assets/aia-mark.png" alt=""><span>AI Accountant</span></span>
    <span class="v2jump">${ic('search',16)}<span>Quick jump</span><kbd>⌘K</kbd></span>${nav}
    <button class="v2ask" data-a="obChat"><span class="v2ask-neo">${palSVG()}</span><span><b>Ask ${NAME} ${ic('arrow-up-right',12)}</b><small>${need?`${need} document${need>1?'s':''} need${need>1?'':'s'} you`:'Ready when you are'}</small></span></button></nav>
    <div class="v2main"><div class="v2top"><span class="v2tog">${ic('panel-left',18)}</span><span class="v2co">${ic('building-2',15)}${esc(bizName())}</span><span class="v2av">${esc((S.ob.name||'A')[0].toUpperCase())}</span></div><div class="v2page body">${page}</div></div></div>`;
}
const longDay=()=>{const d=new Date();return d.toLocaleDateString('en-GB',{weekday:'long'})+', '+d.getDate()+' '+d.toLocaleDateString('en-GB',{month:'long'});};
/* what Neo says on the Workbench, from what has happened so far */
function wbBand(){
  const docs=S.docs.filter(d=>d.status!=='failed'),review=docs.filter(d=>d.status==='review').length,unsent=docs.filter(d=>d.status==='approved'&&d.sync!=='Synced').length;
  const[b,t]=!docs.length?['Your books are in.',`I synced ${CO_SHORT} from Tally. Upload your first bill and I’ll read it.`]
    :docs.some(d=>d.status==='extracting')?['I’m reading your bill.','The form opens as soon as it’s ready.']
    :review?[`${review} bill${review>1?'s':''} need${review>1?'':'s'} you.`,'Open it to check what I read, then approve.']
    :unsent?[`${unsent} bill${unsent>1?'s are':' is'} approved.`,'Send it to Tally when you’re ready.']
    :['Your first bill is in Tally.','Upload the next one any time.'];
  return`<div class="wb-band"><span class="wb-neo">${palSVG()}</span><p><b>${b}</b> ${t}</p></div>`;
}
const PILL={extracting:['Reading','muted'],review:['To review','review'],approved:['Approved','ok'],failed:['Couldn’t read','bad']};
const pill=d=>`<span class="v2pill ${PILL[d.status][1]}"><i></i>${PILL[d.status][0]}</span>`;
function workbenchHTML(view){
  const docs=S.docs,unsent=docs.some(d=>d.status==='approved'&&d.sync!=='Synced');
  const head=`<div class="wb-h"><div><p class="wb-date">${longDay()}</p><h1 class="wb-t">Workbench</h1></div><div class="wb-acts">
    <div class="wb-seg" role="group" aria-label="View"><button class="${view==='module'?'on':''}" aria-pressed="${view==='module'}" data-a="page" data-v="dash">${ic('layout-grid',15)}Module view</button><button class="${view==='voucher'?'on':''}" aria-pressed="${view==='voucher'}" data-a="page" data-v="desk" data-g="v-view">${ic('list',15)}Voucher view</button></div>
    ${unsent?`<button class="btn o" data-a="a2t" data-g="desk-sync">${ic('refresh-cw',15)}Sync to Tally</button>`:''}<button class="btn o" data-a="soon">${ic('plus',15)}Create</button><button class="btn" data-a="up" data-g="desk-upload">${ic('upload',15)}Upload documents</button></div></div>`;
  if(view==='module'){
    const calls=docs.filter(d=>d.status==='review'),booked=docs.filter(d=>d.status==='approved').length,all=docs.filter(d=>d.status!=='failed').length;
    const mod=(name,done,total)=>`<button class="wb-mod" data-a="page" data-v="desk"><span><b>${name}</b><small>${total?`${done} of ${total} booked`:'Nothing yet'}</small>${total?`<i class="wb-bar"><s style="width:${done/total*100}%"></s></i>`:''}</span>${ic('chevron-right',16)}</button>`;
    return`<div class="wb">${head}${wbBand()}<div class="wb-cols"><section><h2>Needs your call${calls.length?` <em>${calls.length}</em>`:''}</h2><div class="wb-card">${calls.length?calls.map(d=>`<button class="wb-call" data-a="openDoc" data-v="${d.id}"><span>Check the bill from ${esc(d.vendor||d.name)}</span><small>1 bill${sum(d).total>0?' · '+inr(sum(d).total):''}</small>${ic('chevron-right',16)}</button>`).join(''):`<p class="wb-empty">Nothing needs you right now.</p>`}</div></section>
      <section><h2>Books this month</h2><div class="wb-card">${mod('Purchases',booked,all)}${mod('Sales',0,0)}${mod('Banking',0,0)}</div></section></div></div>`;
  }
  const tab=TABS.find(t=>t[0]===S.tab)||TABS[0],rows=docs.filter(tab[2]),L={all:'All',review:'Need review',approved:'Approved',failed:'Couldn’t read'};
  return`<div class="wb">${head}${wbBand()}<div class="wb-tools"><div class="wb-tabs" role="tablist">${TABS.map(t=>`<button role="tab" aria-selected="${S.tab===t[0]}" class="${S.tab===t[0]?'on':''}" data-a="tabDesk" data-v="${t[0]}">${L[t[0]]}<span>${docs.filter(t[2]).length}</span></button>`).join('')}</div><span class="wb-search">${ic('search',15)}Search vouchers</span></div>
    ${rows.length?`<div class="wb-table"><table><thead><tr><th>Document</th><th>Voucher type</th><th>Party</th><th class="r">Amount</th><th>Status</th><th>Tally</th><th>Source</th></tr></thead><tbody>${rows.map(d=>`<tr>
      <td>${d.status==='failed'?`<span class="wb-doc">${esc(d.name)}</span>`:`<button class="wb-doc" data-a="openDoc" data-v="${d.id}" data-g="row-${d.id}" title="${esc(d.name)}">${esc(d.no||d.name)}</button>`}</td>
      <td>${['review','approved'].includes(d.status)?'Purchase bill':'—'}</td><td>${esc(d.vendor||'—')}</td><td class="r">${sum(d).total>0?inr(sum(d).total):'—'}</td><td>${pill(d)}</td>
      <td class="wb-sync">${d.status!=='approved'?'—':d.sync==='Synced'?'In Tally':d.sync==='Sync In Progress'?'Sending…':'Not sent'}</td><td>Upload</td></tr>`).join('')}</tbody></table></div>`
    :`<div class="wb-none"><b>${docs.length?'Nothing here':'No documents yet'}</b><span>${docs.length?'Try another tab.':'Upload bills, and I’ll read them and sort them here.'}</span></div>`}</div>`;
}
Object.assign(A,{soon:()=>toast('Not in this prototype. It covers the Workbench and your first bill.')});
