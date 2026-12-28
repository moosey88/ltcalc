/* ===== shared UI pieces: editable fields, draft plan, filters ===== */
const view={win:90,m:thisMonthK(),cut:20,period:'latest',compare:'prev',pat:'12',cat:'all',raf:null,open:{},scen:null,planMode:null,nwOpen:{}};
let FC=null,FCkey='';
const fcKey=()=>JSON.stringify([STATE.bank,STATE.asOf,STATE.debtBal,STATE.general,STATE.lumps,STATE.amexOwed,STATE.amexStmt,STATE.taxPay,VERSIONS.map(v=>v.at),Object.keys(TX).map(k=>k+TX[k].length)]);
function fc(){const k=fcKey();if(FC&&FCkey===k)return FC;FC=simulate();FCkey=k;return FC}
const invalidate=()=>{FC=null;PT=null;AXM=null};
/* plan fields are edited on a draft, then saved from a chosen month on */
let DRAFTBASE=null;
/* the draft is next month's plan. One-offs dated this month live only in this month's plan, so they are brought in so they show on Budgets and survive a save */
function draft(){if(!DRAFT){const cm=thisMonthK(),cp=planFor(cm);DRAFT=clone(planFor(nextMonthK()));['oneoffs','oneins'].forEach(l=>(cp[l]||[]).forEach(o=>{if((o.date||'').slice(0,7)===cm&&!(DRAFT[l]=DRAFT[l]||[]).some(z=>z.id===o.id))DRAFT[l].push(clone(o))}));DRAFTBASE=clone(DRAFT)}return DRAFT}
const editing=()=>DRAFT!==null;
function draftDirty(){return DRAFT&&JSON.stringify(DRAFT)!==JSON.stringify(DRAFTBASE||planFor(nextMonthK()))}
function F(root,path,type,val,extra='',nul=false){
  const a=`data-r="${root}" data-p="${path}" data-t="${type}" ${nul?'data-nul="1"':''}`;
  if(type==='bool')return`<input type="checkbox" ${a} ${val?'checked':''} ${extra}>`;
  if(type==='num')return`<input type="number" step="any" ${a} value="${val??''}" ${extra}>`;
  if(type==='date')return`<input type="date" ${a} value="${val||''}" ${extra}>`;
  return`<input type="text" ${a} value="${esc(val)}" ${extra}>`}
const SEL=(root,path,val,opts,t='str')=>`<select data-r="${root}" data-p="${path}" data-t="${t}">${opts.map(([k,l])=>`<option value="${k}" ${String(val)===String(k)?'selected':''}>${l}</option>`).join('')}</select>`;
const KSEL=(root,path,val)=>SEL(root,path,val,[['need','Need'],['want','Want']]);
const delBtn=(root,l,i)=>`<button class="btn danger sm" data-act="del" data-root="${root}" data-list="${l}" data-i="${i}" aria-label="Remove">✕</button>`;
const intro=t=>`<p class="intro">${t}</p>`;
function slider(id,label,val,min,max,step,hint,fmt,base){
  const f=fmt||GBP,pctF=fmt===pct;
  if(base===undefined)return`<div class="sl"><label for="${id}">${label}</label><output id="o_${id}">${f(val)}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-sl="${id}">${hint?`<span class="hint">${hint}</span>`:''}</div>`;
  const changed=Math.abs(val-base)>1e-9;
  return`<div class="sl"><label for="${id}">${label}</label><span class="sv"><input type="number" class="num" id="n_${id}" data-sn="${id}" value="${val}" step="${step}" min="0" aria-label="${label} typed value">${pctF?'<span class="muted">%</span>':''}</span><input type="range" id="${id}" min="${min}" max="${Math.max(max,val)}" step="${step}" value="${val}" data-sl="${id}">
   <span class="hint"><span>Now: <b>${f(base)}</b></span> <button type="button" class="lnk" id="r_${id}" data-reset="${id}" data-base="${base}" ${changed?'':'hidden'}>↺ Back to now</button>${hint?` · ${hint}`:''}</span></div>`}
function getRoot(r){return r==='plan'?draft():r==='state'?STATE:null}
function setPath(o,path,val){const ks=path.split('.');for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null)o[ks[i]]={};o=o[ks[i]]}o[ks[ks.length-1]]=val}
function draftBar(){return`<div id="draftHost">${draftBarInner()}</div>`}
function draftBarInner(){
  if(!editing()||!draftDirty())return'';
  const nm=nextMonthK(),cm=thisMonthK(),start=isStartPlan();
  const mo=`<option value="month">This month only (${fmonthLong(cm)}), then back to normal</option>`;
  const opts=start?`<option value="${nm}">From ${fmonthLong(nm)} onwards</option>${mo}<option value="correct">Correct the starting plan (changes every month)</option>`:`<option value="${nm}">From ${fmonthLong(nm)} onwards (next month)</option>${mo}<option value="${cm}">From this month, ${fmonthLong(cm)} onwards</option><option value="correct">Fix a mistake in the current plan</option>`;
  return`<div class="draftbar"><span><b>You have unsaved plan changes.</b> <span class="small">Nothing changes until you save. Past months never change.</span></span><span class="row"><label class="small">Apply <select id="draftFrom">${opts}</select></label><button class="btn pri" data-act="savedraft">Save plan</button><button class="btn ghost" data-act="discard">Discard</button></span></div>`}
/* a one-off belongs to the month of its date: make sure the plan version covering that month (this month or later) has it, whichever "apply from" was chosen */
function carryOneOffs(src,base){const cm=thisMonthK();['oneins','oneoffs'].forEach(l=>((base&&base[l])||[]).forEach(o=>{const mk=(o.date||'').slice(0,7);if(!mk||mk<cm||(src[l]||[]).some(z=>z.id===o.id))return;const v=versionFor(mk);if(v&&v.plan&&v.plan[l])v.plan[l]=v.plan[l].filter(z=>z.id!==o.id)}));['oneins','oneoffs'].forEach(l=>(src[l]||[]).forEach(o=>{const mk=(o.date||'').slice(0,7);if(!mk||mk<cm)return;const v=versionFor(mk);if(!v||!v.plan)return;const arr=v.plan[l]=v.plan[l]||[];if(!arr.some(z=>z.id===o.id))arr.push(clone(o))}))}
async function saveDraft(){
  const sel=$('#draftFrom'),from=sel?sel.value:nextMonthK();
  await refreshPlan();
  /* anything the other person changed in the meantime is kept: only what this draft changed is applied on top of the newest plan */
  if(DRAFTBASE&&from!=='month'){const latest=planFor(from==='correct'?thisMonthK():from),merged=merge3(DRAFTBASE,DRAFT,latest);if(!jEq(merged,DRAFT)){DRAFT=merged;toast('Merged with changes saved by someone else')}}
  if(from==='month'){const cm=thisMonthK(),nm=nextMonthK(),back=clone(planFor(nm));
    commitPlan(DRAFT,cm,'This month only',ME.name||'');
    commitPlan(back,nm,'Back to normal after a one-month change',ME.name||'');
    carryOneOffs(DRAFT,DRAFTBASE);
    DRAFT=null;DRAFTBASE=null;resetHist();invalidate();persistAll();toast('Saved for '+fmonthLong(cm)+' only. '+fmonthLong(nm)+' goes back to your normal plan.');render();return}
  if(from==='correct'){commitPlan(DRAFT,thisMonthK(),'Corrected',ME.name||'',true)}
  else commitPlan(DRAFT,from,'Plan changed',ME.name||'');
  carryOneOffs(DRAFT,DRAFTBASE);
  DRAFT=null;DRAFTBASE=null;resetHist();invalidate();persistAll();toast('Plan saved'+(from==='correct'?'':' from '+fmonthLong(from)));render()}
/* plain lists of changes between two plans, for the "make this my plan" box */
function changesBetween(a,b){const out=[];
  b.vars.forEach(v=>{const o=a.vars.find(x=>x.id===v.id);if(o&&o.budget!==v.budget)out.push(`${v.name}: ${GBP(o.budget)} → ${GBP(v.budget)} a month`)});
  b.income.forEach(v=>{const o=a.income.find(x=>x.id===v.id);if(o&&o.amount!==v.amount)out.push(`${v.name}: ${GBP(o.amount)} → ${GBP(v.amount)}`)});
  (b.transfers||[]).forEach(v=>{const o=(a.transfers||[]).find(x=>x.id===v.id);if(o&&o.amount!==v.amount)out.push(`${v.name}: ${GBP(o.amount)} → ${GBP(v.amount)}`)});
  b.debts.forEach(v=>{const o=a.debts.find(x=>x.id===v.id);if(o&&(o.extra||0)!==(v.extra||0))out.push(`${v.name} extra: ${GBP(o.extra||0)} → ${GBP(v.extra||0)} a month`)});
  if(a.savings.monthly!==b.savings.monthly)out.push(`Savings: ${GBP(a.savings.monthly)} → ${GBP(b.savings.monthly)} a month`);
  b.tax.forEach(v=>{const o=a.tax.find(x=>x.id===v.id);if(o&&o.adj!==v.adj)out.push(`${v.name}: ${v.adj}% of last year`)});
  if((a.amexShare||0)!==(b.amexShare||0))out.push(`Amex share: ${a.amexShare||0}% → ${b.amexShare||0}%`);
  return out}
/* period filters used by Day to day, Where it goes and Plan vs actual */
const PERIODS=[['latest','Latest month with data'],['this','This month'],['last','Last month'],['3','Last 3 months'],['6','Last 6 months'],['12','Last 12 months'],['year','This year'],['lastyear','Last year']];
const COMPARES=[['last','Last month'],['prev','The period before'],['ly','Same period last year'],['avg3','Average of the last 3 months'],['avg12','Average of the last 12 months'],['none','Nothing']];
function filterBar(opts={}){
  const ps=(opts.periods||PERIODS).map(([k,l])=>`<button data-act="period" data-v="${k}" aria-pressed="${view.period===k}">${l}</button>`).join('');
  const cs=COMPARES.map(([k,l])=>`<option value="${k}" ${view.compare===k?'selected':''}>${l}</option>`).join('');
  const cats=`<option value="all">All categories</option>`+allVars().map(v=>`<option value="${v.id}" ${view.cat===v.id?'selected':''}>${esc(v.name)}</option>`).join('');
  return`<div class="panel filters" style="margin-bottom:16px"><div><div class="lbl">Period</div><div class="tabs2" style="flex-wrap:wrap">${ps}</div></div>
   <div><div class="lbl">Compare with</div><select id="fCompare">${cs}</select></div>
   ${opts.noCat?'':`<div><div class="lbl">Category</div><select id="fCat">${cats}</select></div>`}</div>`}
function compareMonths(p){
  const ks=periodMonths(p);if(view.compare==='none')return null;
  if(view.compare==='last')return shiftMonths(ks,-1);
  if(view.compare==='prev')return shiftMonths(ks,-ks.length);
  if(view.compare==='ly')return shiftYear(ks,-1);
  const lastK=addMonthsK(thisMonthK(),-1);
  if(view.compare==='avg3')return[0,1,2].map(i=>addMonthsK(lastK,-i));
  if(view.compare==='avg12')return Array.from({length:12},(_,i)=>addMonthsK(lastK,-i));
  return null}
const shiftMonths=(ks,n)=>ks.map(k=>addMonthsK(k,n));
function periodLabel(ks){return ks.length===1?fmonthLong(ks[0]):fmonth(ks[0])+' to '+fmonth(ks[ks.length-1])}
function chgCell(a,b,goodDown=true){const d=a-b;if(Math.abs(d)<1)return'<span class="muted">–</span>';
  const p=b>0?`(${Math.round(Math.abs(d)/b*100)}%)`:'(new)';return`<span class="${(d<0)===goodDown?'pos':'neg'}">${d<0?'▼':'▲'} ${GBP(Math.abs(d))} <span class="small">${p}</span></span>`}

function periodBar(){return`<div class="tabs2" style="flex-wrap:wrap;margin-bottom:12px">${PERIODS.map(([k,l])=>`<button data-act="period" data-v="${k}" aria-pressed="${view.period===k}">${l}</button>`).join('')}</div>`}
