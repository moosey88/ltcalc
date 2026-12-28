/* ===== Simplified dashboard, first cut: main menu with More, Forecast that carries over month to month, manual Tax payments, To check list ===== */
const MAIN_TABS=['today','forecast','daily','xmas','networth','debts','taxpay','settings'];

/* ---- menu: the eight main tabs, and everything else under More (nothing is deleted) ---- */
function navHTML(){
  const btn=([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${l}${k==='today'&&reviewCount()?` <span class="nbadge">${reviewCount()}</span>`:''}</button>`;
  const main=MAIN_TABS.map(k=>TABS.find(t=>t[0]===k)).filter(Boolean),rest=TABS.filter(t=>!MAIN_TABS.includes(t[0])),inMore=rest.some(t=>t[0]===tab);
  if(inMore)view.moreOpen=true;
  let h=`<div class="navg"><div class="ng"><div>${main.map(btn).join('')}<button data-act="moretoggle" class="morebtn" aria-selected="${inMore}">More ${view.moreOpen?'▴':'▾'}</button></div></div></div>`;
  if(view.moreOpen){const groups=[...new Set(rest.map(t=>t[3]))];h+='<div class="navg navmore">'+groups.map(g=>`<div class="ng"><small>${g}</small><div>${rest.filter(t=>t[3]===g).map(btn).join('')}</div></div>`).join('')+'</div>'}
  return h}

/* ---- one-time start-up data: the two tax payments you gave, the business accounts under Assets, and the To check list ---- */
const TODO_SEED=[
 'Mark Sander\'s pay and Niamh\'s rent as received when they land (they arrive about the 30th and pay for next month). If it is not marked, it has not happened.',
 'Confirm the cash in hand (assumed £1,025) on the Cash and bank tab.',
 'Erin owes her share of the car insurance (£2,321.71 on Amex, 6 Dec). She paid £350 last year, on 22 Jan 2026. Add the real amount under Budgets, One-off money in, when it arrives.',
 'Budgets are lower than what really happens. Six-month averages (Jun to Nov 2026): Shopping £923 against £650, General merchandise £788 against £200, Holiday £316, Entertainment £164, Car £387 (includes a £2,127 July one-off), Wellbeing £87, Other £100, Kids £38. Decide the real figures with Annie, then change them on Budgets.',
 'Yolanda, £55 a month (Wellbeing). Not in the plan yet.',
 'Sander\'s pay: £1,500 with £500 kept as spending money, so £1,000 reaches the joint account. The plan has £1,000 in and £0 spending money. Decide how to show it.',
 'Premium Bonds: £100 a month is the minimum and we add as much as we can. The Forecast keeps £100 in and shows what could move on top.',
 'House value: £600,000 (dashboard) or £650,000 (spreadsheet)?',
 'Mortgage fix ends 30 Apr 2028. Update the rate and payment at the time.',
 'Car insurance renews 6 Dec 2027 on Amex, so it leaves the bank in Jan 2028. The next tax payments (Jan 2028) are after the Forecast ends. Add them when known.',
 'Ikea loans: the £62.50 loan ends Apr 2027 and the £71 loan Oct 2028. The app works the end date out from the balances on Debts, so check those balances.',
 'The spreadsheet December tab is not filled in and some of its figures are old (broadband £9.10 against £43.50 paid, phones £82.49 against £131.89, Netflix £20.99 against £18.99). The app uses what the bank shows.',
 'Add the balances of the Apex Business Compliance, The Farnham Handyman and Home Help Heroes accounts under Assets.',
 'Van loan: Sander\'s personal loan, £237.16 a month, paid outside the joint account. It sits under Assets for visibility only.',
 'Add the December transactions still to be entered.',
 'Christmas: £750 pot for Nov and Dec. Check the monthly split.',
 'Month tabs on Forecast run 12 months ahead. Is that far enough?',
 'The Admiral Moto extras (£114 to £346 a few times a year) are paid by the kids, so they are not in the household plan.'];
function redoInit(){let ch=false;
  if(!Array.isArray(STATE.taxPay)){STATE.taxPay=[{id:'tp1',name:'Self Assessment balance 2025-26',date:'2027-01-31',amt:6816.72,paid:false},{id:'tp2',name:'Second payment on account',date:'2027-07-31',amt:2605.58,paid:false}];ch=true}
  if(!Array.isArray(STATE.todo)){STATE.todo=TODO_SEED.map((t,i)=>({id:'td'+i,t,done:false}));ch=true}
  if(false){(STATE.assets=STATE.assets||[]);
    ['Apex Business Compliance account','The Farnham Handyman account','Home Help Heroes Ltd account'].forEach((n,i)=>{if(!STATE.assets.some(a=>a.name===n))STATE.assets.push({id:'a_biz'+i,group:'other',owner:'',name:n,value:null})})}
  if(!STATE.taxV2){STATE.taxV2=1;ch=true;const L=STATE.taxPay=STATE.taxPay||[],nm={tp1:['Self Assessment balance 2025-26','Sander: Self Assessment balance 2025-26'],tp2:['Second payment on account','Sander: second payment on account']};
    L.forEach(t=>{const r=nm[t.id];if(r&&t.name===r[0])t.name=r[1]});
    [['tp3','Annie: Self Assessment balance 2025-26','2027-01-31',3306.91],['tp4','Annie: second payment on account','2027-07-31',2268.97]].forEach(([id,name,date,amt])=>{if(!L.some(t=>t.id===id))L.push({id,name,date,amt,paid:false})});
    L.sort((x,y)=>(x.date||'').localeCompare(y.date||''));
    (STATE.todo=STATE.todo||[]);['Tax: is the Farnham Handyman account a limited company or a sole trader? That decides the cheapest way to use the roughly £4,000 in it.',
     'Tax: decide how to pay the January bills (Sander £6,816.72 and Annie £3,306.91): savings first, then a payment plan with HMRC for the rest. HMRC charges interest of roughly 8% while on a plan. Confirm the current rate on GOV.UK.',
     'Tax: ask the accountant whether the July payments on account (Sander £2,605.58, Annie £2,268.97) can be reduced if this year\'s income is lower.',
     'Tax: January 2028 will bring another bill of similar size. Start a monthly tax pot (about £780 a month for Sander and Annie together is a starting guess) and put 30 to 35% of any untaxed income aside the day it arrives.',
     'Tax: HMRC tax on shares, £1,000 a month, about £29,900 outstanding to Sep 2029. Ask whether interest is running and whether it is already a payment plan (it may stop the online plan for the Self Assessment).',
     'Savings: how much is in Premium Bonds and other savings today? Needed to decide how much of the tax can be paid without a payment plan.'].forEach((t,i)=>{if(!STATE.todo.some(x=>x.id==='td_tx'+i))STATE.todo.push({id:'td_tx'+i,t,done:false})})}
  if(!STATE.acctV3){STATE.acctV3=1;ch=true;const A=STATE.assets=STATE.assets||[],d=todayISO();
    STATE.assets=A.filter(x=>!/^a_biz\d$/.test(x.id));/* my first start-up added duplicates of accounts you already had */
    const setV=(id,v)=>{const x=STATE.assets.find(q=>q.id===id);if(x){x.value=v;x.updated=d}};
    setV('a_13drcp',4522);setV('a_lrqmiq',30000);setV('a_hhh',768);
    const pb=STATE.assets.find(q=>q.id==='a_pbA'),ps=STATE.assets.find(q=>q.id==='a_pbS');if(pb&&ps){pb.value=6000-(ps.value||0);pb.updated=d}
    STATE.tbc=[{id:'tbc_erin',name:'Erin: what we said we would pay (£4,300 less £450 car insurance already paid for her)',amt:3850,dir:'out'}];
    const T={td2:{t:'Erin: we said we would pay her £4,300, and £380 plus £70 of her car insurance has already been paid, so £3,850 is left to pay. Date to be confirmed. It is listed under the chart on Forecast; pick a month there to count it in.'},
      td6:{t:'Premium Bonds: £100 a month is the minimum and we add as much as we can. About £6,000 is in Premium Bonds now.'},td8:{done:true},td9:{done:true},td10:{done:true},td11:{done:true},td12:{t:'Business account balances entered under Assets (Handyman £4,522, Apex £30,000, Home Help Heroes £768). Still to do: add the December transactions that are missing.'},
      td15:{done:true},td_tx0:{t:'Tax: Farnham Handyman is a limited company. The accountant has worked out the personal tax. HMRC has to be phoned to pay in instalments.',done:true},
      td_tx2:{t:'Tax: the July payments can probably be reduced, but whatever is not paid then will have to be paid later.'},
      td_tx3:{t:'Tax pot: parked for now. Decide the monthly amount later.'},td_tx4:{t:'HMRC tax on shares: the £1,000 a month already includes the interest, which was added at the start and split across the instalments.',done:true},
      td_tx5:{t:'Savings: about £6,000 in Premium Bonds. Assets also show Handyman £4,522, Apex £30,000, Home Help Heroes £768. Check the split between Annie and Sander.',done:true}};
    (STATE.todo||[]).forEach(x=>{const u=T[x.id];if(u)Object.assign(x,u)})}
  if(!STATE.erin46){STATE.erin46=1;ch=true;(STATE.fcOne=STATE.fcOne||[]).push({id:'fo_erin46',m:'2027-01',day:2,name:'Erin: payment to her, early January',amt:4600,dir:'out'})}
  if(!STATE.ctaxFree){STATE.ctaxFree=1;ch=true;const E=STATE.fcEdit=STATE.fcEdit||[];['2027-02','2027-03'].forEach(m=>{if(!E.some(e=>e.id==='b_ctax'&&e.m===m))E.push({id:'b_ctax',m,mode:'one',amt:0})})}
  if(STATE.fcMin==null){STATE.fcMin=100;ch=true}
  if(ch){invalidate();try{persistAll()}catch(e){}}return ch}

/* ---- Forecast: nothing moves into savings except the minimum, so you see what really builds up in the bank ---- */
let FL=null,FLk='';
function fcLeft(){const k=fcKey()+JSON.stringify([STATE.fcMin,STATE.fcRest,STATE.asOf,todayISO(),STATE.fcEdit,STATE.fcOne]);if(FL&&FLk===k)return FL;
  const now=thisMonthK(),cut=(STATE.asOf&&STATE.asOf.slice(0,7)===now?STATE.asOf:todayISO()).slice(8)*1;
  const planOf=m=>{const p=clone(planFor(m));fcApplyEdits(p,m);p.savings.sweep=false;p.savings.monthly=Math.max(p.savings.monthly||0,STATE.fcMin||0);
    if(m===now&&!STATE.fcRest){/* the bank balance you typed already has everything up to its date; spending not marked has not happened */
      {const ts=(p.transfers||[]).find(x=>x.id==='t_sander'),is=p.income.find(x=>x.id==='i_sander');if(ts&&is&&ts.amount>0&&(ts.day||2)<=cut)is.amount=Math.max(0,is.amount-ts.amount)}/* his spending money comes out of the pay he has not received yet */
      p.vars.forEach(v=>{v.budget=0;v.pot=null});p.bills=p.bills.filter(b=>(b.day||1)>cut);p.debts=p.debts.filter(d=>(d.day||1)>cut);p.transfers=(p.transfers||[]).filter(x=>(x.day||2)>cut)}
    return p};
  FL=simulate({planOf,overdue:false});FLk=k;return FL}
function trendOf(vals){const n=vals.length,mx=(n-1)/2,my=sum(vals,v=>v)/n;let sxy=0,sxx=0;vals.forEach((v,i)=>{sxy+=(i-mx)*(v-my);sxx+=(i-mx)**2});const b=sxx?sxy/sxx:0;return{a:my-b*mx,b}}
function bigOf(S,m,P){const cards=new Set((P.bills||[]).filter(b=>b.card).map(b=>b.name));return sum(S.events.filter(e=>ym(e.t)===m&&['yearly','one','lump'].includes(e.k)&&!cards.has(e.n)),e=>-e.a)}
function forecastTop(S){
  const buf=STATE.buffer||0,ms=S.months.slice(0,13),t0=S.days[0].t,days13=S.days.filter(d=>d.t<=t0+395*DAY),low=days13.reduce((a,b)=>b.tru<a.tru?b:a,days13[0]);
  const T=trendOf(ms.map(x=>x.endBank)),rows=ms.map((x,i)=>{const y=+x.k.slice(0,4),mo=+x.k.slice(5,7)-1;return{t:U(y,mo,1),end:x.endBank,trend:T.a+T.b*i}});
  const room=low.tru-buf,banner=room>=0?`<div class="note" style="border-color:var(--good)"><b class="pos">${GBP(room)} could move to savings now.</b> The lowest cash ahead is ${GBP(low.tru)} on ${fdate(low.t)} (after setting aside what you owe Amex), less your ${GBP(buf)} buffer.</div>`
    :`<div class="note" style="border-color:var(--bad)"><b class="neg">About ${GBP(-room)} has to come from savings or elsewhere before ${fdate(low.t)}.</b> The lowest cash ahead is ${GBP(low.tru)} (after setting aside what you owe Amex), against your ${GBP(buf)} buffer.</div>`;
  return`<div class="panel c12"><div class="row" style="justify-content:space-between;align-items:flex-end;gap:10px"><h2 style="margin:0">Cash left at the end of each month <span class="muted small">carried over month to month</span></h2>
    <label class="small">Minimum into Premium Bonds each month £ ${F('state','fcMin','num',STATE.fcMin??100,'style="width:80px"')}</label></div>
   <p class="small ink2" style="margin:6px 0 8px">If every budget is kept and nothing else moves into savings. The start is your real bank balance, so typing today's balance on Today or Cash and bank resets it. For the rest of this month only what is still due after that balance's date counts, and spending you have not marked counts as not happened. The trend line is heading <b>${T.b>=0?'up':'down'} about ${GBP(Math.abs(T.b))} a month</b>.</p>
   ${banner}${fcTbc()}${lineChart('fcl',rows,{label:'Cash left at the end of each month',buffer:buf,series:[{k:'end',c:'var(--good)',name:'Cash left'},{k:'trend',c:'var(--muted)',name:'Trend',dash:1}]})}</div>`}

/* ---- Tax: payments you type in, taken from the bank on their date ---- */
function vTaxPay(){
  const L=STATE.taxPay||[],todo=sum(L.filter(t=>!t.paid),t=>t.amt||0),paid=sum(L.filter(t=>t.paid),t=>t.amt||0);
  return intro('Your tax payments, filled in by hand. Each one comes out of the bank on its date and shows on the Forecast under Big and irregular. Tick Paid once it has left the bank and it stops being counted ahead.')+`
  <div class="kpis"><div class="kpi"><span>Still to pay</span><b>${GBP2(todo)}</b></div><div class="kpi"><span>Paid so far</span><b class="pos">${GBP2(paid)}</b></div></div>
  <div class="panel"><div class="tblwrap"><table><thead><tr><th>What</th><th>Due on</th><th class="n">Amount £</th><th style="text-align:center">Paid</th><th></th></tr></thead><tbody>
   ${L.map((t,i)=>`<tr><td>${F('state',`taxPay.${i}.name`,'str',t.name,'style="min-width:240px"')}</td><td>${F('state',`taxPay.${i}.date`,'date',t.date)}</td><td class="n">${F('state',`taxPay.${i}.amt`,'num',t.amt,'style="width:120px"')}</td><td style="text-align:center">${F('state',`taxPay.${i}.paid`,'bool',t.paid)}</td><td>${delBtn('state','taxPay',i)}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">No tax payments yet.</td></tr>'}</tbody></table></div>
   <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="addtaxpay">+ Add a tax payment</button><span class="small muted">The HMRC tax on shares (£1,000 a month) is on the Debts tab. The old tax savings planner is under More.</span></div></div>`}

/* ---- To check: things to come back to ---- */
const STARTING=[
 {id:'i_niamhrent',what:'Niamh: rent, £150 a month, arrives on the 30th (in the bank on 30 Nov, not in the plan)',has:p=>p.income.some(i=>i.id==='i_niamhrent'),add:p=>p.income.push({id:'i_niamhrent',name:'Niamh: rent',amount:150,day:30})},
 {id:'i_sander15',what:'Sander: pay £1,500 a month with £500 spending money, so £1,000 still reaches the joint account',has:p=>{const i=p.income.find(x=>x.id==='i_sander'),t=(p.transfers||[]).find(x=>x.id==='t_sander');return!i||!t||(i.amount>=1500&&t.amount>=500)},add:p=>{const i=p.income.find(x=>x.id==='i_sander'),t=(p.transfers||[]).find(x=>x.id==='t_sander');if(i)i.amount=1500;if(t)t.amount=500}},
 {id:'v_pets',what:'Pets and grooming budget £58 a month (the Wuff Society groomer)',has:p=>{const v=p.vars.find(x=>x.id==='v_pets');return!v||v.budget>0},add:p=>{const v=p.vars.find(x=>x.id==='v_pets');if(v)v.budget=58}},
 {id:'yearly_membership',what:'Membership fee, £300 each August, on Amex',has:p=>p.bills.some(b=>b.id==='yearly_membership'||/membership/i.test(b.name||'')),add:p=>p.bills.push({id:'yearly_membership',name:'Membership fee (on Amex)',amount:300,day:5,month:8,kind:'want',freq:'yearly',spread:false,card:true,match:'membership'})}];
function vToCheck(){
  const p=draft(),todo=STATE.todo||[],open=todo.filter(t=>!t.done).length,pending=STARTING.filter(s=>!s.has(p));
  return draftBar()+intro('Things to check and come back to. Tick one off when it is sorted, edit the wording, or add your own.')+`
  ${pending.length?`<div class="panel" style="border-color:var(--good)"><h2>Starting changes to the plan <span class="muted small">from what you told me</span></h2>
   <ul class="small ink2" style="margin:6px 0 10px">${pending.map(s=>`<li>${esc(s.what)}</li>`).join('')}</ul>
   <button class="btn pri" data-act="applystart">Put these in my draft</button> <span class="small muted">Nothing is saved yet. They go into the draft, then press Save plan. Choose "From this month" so December picks up the rent.</span></div>`:''}
  <div class="panel"><h2>To check <span class="muted small">${open} open of ${todo.length}</span></h2>
   <div class="list">${todo.map((t,i)=>`<div class="item" style="align-items:flex-start;gap:10px;${t.done?'opacity:.55':''}"><span style="padding-top:6px">${F('state',`todo.${i}.done`,'bool',t.done)}</span><span style="flex:1"><textarea data-r="state" data-p="todo.${i}.t" data-t="str" rows="2" style="width:100%;font:inherit">${esc(t.t)}</textarea></span>${delBtn('state','todo',i)}</div>`).join('')||'<p class="muted">Nothing to check.</p>'}</div>
   <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="addtodo">+ Add something to check</button></div></div>`}

/* clicks from the new tabs: returns true when it handled the click */
function redoAct(a,d){
  if(a==='moretoggle'){view.moreOpen=!view.moreOpen;render();return true}
  if(a==='addtaxpay'){(STATE.taxPay=STATE.taxPay||[]).push({id:'tp'+uid(),name:'Tax payment',date:addDays(todayISO(),30),amt:0,paid:false});invalidate();persistAll();render();return true}
  if(a==='addtodo'){(STATE.todo=STATE.todo||[]).push({id:'td'+uid(),t:'',done:false});persistAll();render();return true}
  if(a==='applystart'){const p=draft();STARTING.forEach(s=>{if(!s.has(p))s.add(p)});toast('Added to your draft. Press Save plan.');render();return true}
  if(a==='tbcin'){const t=(STATE.tbc||[]).find(x=>x.id===d.id),sel=$('#tbc_'+d.id);if(t&&sel){(STATE.fcOne=STATE.fcOne||[]).push({id:'fo'+uid(),m:sel.value,name:t.name,amt:t.amt,dir:t.dir});STATE.tbc=STATE.tbc.filter(x=>x.id!==d.id);invalidate();persistAll();render()}return true}
  if(a==='tbcdel'){STATE.tbc=(STATE.tbc||[]).filter(x=>x.id!==d.id);persistAll();render();return true}
  if(a==='fcreset'){STATE.fcEdit=[];STATE.fcOne=[];invalidate();persistAll();render();return true}
  if(a==='fcdel'){STATE.fcOne=(STATE.fcOne||[]).filter(o=>o.id!==d.id);invalidate();persistAll();render();return true}
  if(a==='fcadd'){const n=($('#fo_n').value||'').trim(),v=parseFloat($('#fo_a').value);if(!n||!(v>0)){toast('Add a name and an amount.');return true}(STATE.fcOne=STATE.fcOne||[]).push({id:'fo'+uid(),m:d.m,name:n,amt:v,dir:d.dir});invalidate();persistAll();render();return true}
  return false}

/* ---- change a figure for one month, or from that month on, and the Forecast moves (the saved plan is not touched) ---- */
function fcPick(id,k){let one=null,fr=null;(STATE.fcEdit||[]).forEach(e=>{if(e.id!==id)return;if(e.mode==='one'&&e.m===k)one=e;else if(e.mode==='from'&&e.m<=k&&(!fr||e.m>=fr.m))fr=e});return one||fr}
const fcVal=(id,k,def)=>{const e=fcPick(id,k);return e?e.amt:def};
function fcApplyEdits(p,k){const g=id=>fcPick(id,k);
  p.income.forEach(i=>{const e=g(i.id);if(e)i.amount=e.amt});p.bills.forEach(b=>{const e=g(b.id);if(e)b.amount=e.amt});
  p.debts.forEach(d=>{const e=g(d.id);if(e){d.pay=e.amt;d.extra=0}});p.vars.forEach(v=>{const e=g(v.id);if(e)v.budget=e.amt});(p.transfers||[]).forEach(x=>{const e=g(x.id);if(e)x.amount=e.amt});
  (STATE.fcOne||[]).filter(o=>o.m===k).forEach(o=>{const y=+k.slice(0,4),mo=+k.slice(5,7)-1,n=dim(y,mo),now=thisMonthK(),day=o.day?Math.min(o.day,n):k===now?Math.min(n,(+todayISO().slice(8))+1):Math.min(15,n),date=k+'-'+String(day).padStart(2,'0');
    if(o.dir==='in')(p.oneins=p.oneins||[]).push({id:o.id,name:o.name,amount:o.amt,date});else(p.oneoffs=p.oneoffs||[]).push({id:o.id,name:o.name,amount:o.amt,date,pay:'bank'})})}
function fcAmt(id,m,val,plain){const e=fcPick(id,m);if(plain)return`<span class="am">${GBP(val)}</span>`;
  return`<input class="fe${e?' ch':''}" type="number" step="0.01" data-fe="${id}" data-m="${m}" value="${+(+val).toFixed(2)}" title="${e?'Changed from the plan. ':''}Type a new figure">`}
function fcEditBar(m){const n=(STATE.fcEdit||[]).length+(STATE.fcOne||[]).length,ap=view.fcApply||'from';
  return`<div class="fcbar"><span class="small ink2">Change any figure below and the Forecast moves. Apply it to:</span>
   <label><input type="radio" name="fcap" data-fa="from" ${ap==='from'?'checked':''}> ${fmonth(m)} and every month after</label>
   <label><input type="radio" name="fcap" data-fa="one" ${ap==='one'?'checked':''}> ${fmonth(m)} only</label>
   ${n?`<button class="btn ghost sm" data-act="fcreset">Put everything back to the plan (${n})</button>`:''}</div>`}
function fcOnePanel(m){const L=(STATE.fcOne||[]).filter(o=>o.m===m);
  return`<div class="panel c12"><div class="lbl">One-off money in or big expenses in ${fmonth(m)}</div>
   ${L.map(o=>`<div class="fld"><i class="fdt"></i><span class="nm">${esc(o.name)} <span class="muted small">${o.dir==='in'?'money in':'big expense'}</span></span><span class="fill"></span><span class="am ${o.dir==='in'?'pos':''}">${o.dir==='in'?'+':'−'}${GBP(o.amt)}</span><button class="btn ghost sm" data-act="fcdel" data-id="${o.id}" style="margin-left:8px">✕</button></div>`).join('')||'<p class="muted small" style="margin:4px 0">None added for this month.</p>'}
   <div class="row" style="gap:6px;margin-top:6px"><input id="fo_n" placeholder="What" style="width:200px"><input id="fo_a" type="number" step="0.01" placeholder="£" style="width:100px">
   <button class="btn ghost sm" data-act="fcadd" data-dir="in" data-m="${m}">+ Money in</button><button class="btn ghost sm" data-act="fcadd" data-dir="out" data-m="${m}">+ Big expense</button></div></div>`}
function fcEditChange(el,d){const m=d.m,id=d.fe,v=parseFloat(el.value);if(!(v>=0)){render();return}
  const mode=view.fcApply||'from',E=(STATE.fcEdit=STATE.fcEdit||[]).filter(e=>!(e.id===id&&e.m===m)&&!(mode==='from'&&e.id===id&&e.mode==='from'&&e.m>m));
  E.push({id,m,mode,amt:v});STATE.fcEdit=E;invalidate();persistAll();setTimeout(render,0)}

/* money we have agreed to pay but not dated yet: not counted until you pick a month */
function fcTbc(){const L=STATE.tbc||[];if(!L.length)return'';const ms=fcLeft().months.slice(0,12);
  return`<div class="note" style="border-color:var(--warn,#d99a00)"><b>Not counted yet, date to be confirmed</b>${L.map(t=>`<div class="row" style="gap:8px;margin-top:6px;align-items:center"><span style="flex:1">${esc(t.name)}</span><b>${GBP2(t.amt)}</b><select id="tbc_${t.id}">${ms.map(x=>`<option value="${x.k}">${fmonth(x.k)}</option>`).join('')}</select><button class="btn ghost sm" data-act="tbcin" data-id="${t.id}">Count it in</button><button class="btn ghost sm" data-act="tbcdel" data-id="${t.id}">✕</button></div>`).join('')}</div>`}

/* ---- Mortgage month by month: what each payment does, and what is left ---- */
function mortRows(d,n){const rows=[];let bal=debtTotal(d);if(!(bal>0)||!(d.pay>0)||d.apr==null)return rows;
  const a=parseISO(STATE.asOf||todayISO()),dA=+((STATE.asOf||todayISO()).slice(8)),pay=(d.pay||0)+(d.extra||0);let k=ym(a);if((d.day||1)<=dA)k=addMonthsK(k,1);let intSum=0,paidSum=0;
  for(let i=0;i<n&&bal>0.005;i++){const int=bal*d.apr/1200,p=Math.min(pay,bal+int),princ=p-int;intSum+=int;paidSum+=p;rows.push({k,open:bal,pay:p,int,princ,close:bal-princ,intSum,paidSum});bal-=princ;k=addMonthsK(k,1)}
  return rows}
function mortPanel(){const p=draft(),d=p.debts.find(x=>x.type==='mortgage');if(!d)return'';
  if(d.apr==null)return'<div class="panel c12"><h2>Mortgage month by month</h2><p class="muted">Add the interest rate on the mortgage card first.</p></div>';
  const R=mortRows(d,420);if(!R.length)return'<div class="panel c12"><h2>Mortgage month by month</h2><p class="muted">Add the balance and monthly payment first.</p></div>';
  const fixEnd='2028-04',sel=R.find(r=>r.k===view.mortM)||R[0],at=R.find(r=>r.k===fixEnd),cur=R[0],last=R[R.length-1];
  const cell=(l,v,c='')=>`<div class="c ${c}"><span class="lbl">${l}</span><b>${v}</b></div>`;
  return`<div class="panel c12"><div class="row" style="justify-content:space-between;align-items:flex-end;gap:10px"><h2 style="margin:0">Mortgage month by month <span class="muted small">${esc(d.name)} at ${d.apr}%</span></h2>
   <label class="small">Month <select data-mortm="1">${R.slice(0,72).map(r=>`<option value="${r.k}" ${r.k===sel.k?'selected':''}>${fmonth(r.k)}</option>`).join('')}</select></label></div>
   <p class="small ink2" style="margin:6px 0 10px">Each payment is split into interest and what really pays the loan down. Interest is worked out monthly on what is left, so it can differ from Halifax by a few pounds.</p>
   <div class="strip" style="grid-template-columns:1fr auto 1fr auto 1fr auto 1.1fr">${cell('Owed at the start of '+fmonth(sel.k),GBP2(sel.open))}<span class="op">−</span>${cell('Paid off the loan',GBP2(sel.princ),'')}<span class="op">=</span>${cell('Still owed after the payment',GBP2(sel.close),'res')}</div>
   <div class="kpis" style="margin-top:12px"><div class="kpi"><span>Payment</span><b>${GBP2(sel.pay)}</b><small>on the ${ord(d.day||1)}</small></div><div class="kpi"><span>Of which interest</span><b class="neg">${GBP2(sel.int)}</b><small>${Math.round(sel.int/sel.pay*100)}% of the payment</small></div><div class="kpi"><span>Of which paying the loan</span><b class="pos">${GBP2(sel.princ)}</b><small>${Math.round(sel.princ/sel.pay*100)}% of the payment</small></div><div class="kpi"><span>Interest paid up to ${fmonth(sel.k)}</span><b>${GBP2(sel.intSum)}</b><small>from ${fmonth(cur.k)}</small></div></div>
   ${at?`<div class="note" style="margin-top:10px">When the fixed deal ends in ${fmonth(fixEnd)} you will still owe <b>${GBP2(at.close)}</b> and will have paid <b>${GBP2(at.intSum)}</b> in interest from ${fmonth(cur.k)}. At today's rate and payment it is clear in <b>${fmonth(last.k)}</b>.</div>`:''}
   <div class="tblwrap" style="max-height:340px;overflow:auto;margin-top:10px"><table><thead><tr><th>Month</th><th class="n">Owed at start</th><th class="n">Payment</th><th class="n">Interest</th><th class="n">Paid off</th><th class="n">Still owed</th></tr></thead><tbody>
   ${R.slice(0,72).map(r=>`<tr ${r.k===sel.k?'style="background:var(--surface2,#eef3f8);font-weight:650"':''}><td>${fmonth(r.k)}${r.k===fixEnd?' <span class="pill info">fix ends</span>':''}</td><td class="n">${GBP2(r.open)}</td><td class="n">${GBP2(r.pay)}</td><td class="n">${GBP2(r.int)}</td><td class="n">${GBP2(r.princ)}</td><td class="n">${GBP2(r.close)}</td></tr>`).join('')}</tbody></table></div></div>`}
const _vDebts=vDebts;vDebts=function(){let h=_vDebts();const m='<div class="panel c12"><h2>Where each debt stands';const i=h.indexOf(m);return i>=0?h.slice(0,i)+mortPanel()+h.slice(i):h+mortPanel()};
