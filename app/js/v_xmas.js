/* Christmas tab: who gets what, what it cost, and Christmas payments from Day to day waiting to be given to someone */
const XM_CATS=[{id:'c_gift',name:'People'},{id:'c_wrap',name:'Decorations and cards'},{id:'c_food',name:'Food'},{id:'c_act',name:'Activities'}];
function xmX(){if(!STATE.xmas)STATE.xmas={cats:XM_CATS.map(c=>({...c})),years:{},alloc:{}};const X=STATE.xmas;if(!X.cats||!X.cats.length)X.cats=XM_CATS.map(c=>({...c}));if(!X.years)X.years={};if(!X.alloc)X.alloc={};return X}
const xmYear=()=>{const X=xmX(),ys=xmYears();return view.xy&&ys.includes(view.xy)?view.xy:String(new Date().getFullYear())};
function xmYears(){const X=xmX(),cur=String(new Date().getFullYear());return[...new Set(Object.keys(X.years).concat(cur))].sort().reverse()}
function xmData(y){const X=xmX();if(!X.years[y])X.years[y]={people:[],cards:[]};const D=X.years[y];if(!D.people)D.people=[];if(!D.cards)D.cards=[];return D}
const xmCatName=id=>{const c=xmX().cats.find(x=>x.id===id);return c?c.name:''};
/* Christmas payments in Day to day for this season (September to January) */
function xmTx(y){const out=[],from=y+'-09-01',to=(+y+1)+'-01-31';
  Object.keys(TX).forEach(k=>{(TX[k]||[]).forEach(t=>{if(t.c==='v_xmas'&&t.a<0&&t.d>=from&&t.d<=to&&t.s!=='tick'&&!(typeof ptOf==='function'&&ptOf(t)))out.push({t,m:k})})});
  return out.sort((a,b)=>a.t.d<b.t.d?1:-1)}
function xmSpend(y){const D=xmData(y),X=xmX(),o={};
  D.people.forEach(p=>{let per=0,bus=0;(p.items||[]).forEach(i=>{if(i.biz)bus+=+i.a||0;else per+=+i.a||0});o[p.id]={per,bus}});
  xmTx(y).forEach(({t})=>{const a=X.alloc[t.id];if(!a||!a.parts)return;a.parts.forEach(pt=>{if(o[pt.pid])o[pt.pid].per+=+pt.a||0})});
  return o}
const xmPot=()=>{try{const p=potOf(planFor(thisMonthK()),'v_xmas');return p?p.total:0}catch(e){return 0}};
function vXmas(){
  const X=xmX(),y=xmYear(),D=xmData(y),sp=xmSpend(y),txs=xmTx(y),cur=String(new Date().getFullYear()),isCur=y===cur;
  const todo=txs.filter(({t})=>!X.alloc[t.id]),done=txs.filter(({t})=>X.alloc[t.id]&&X.alloc[t.id].parts&&X.alloc[t.id].parts.length);
  const known=new Set(X.cats.map(c=>c.id)),catOf=p=>known.has(p.cat)?p.cat:X.cats[0].id,tab=(view.xt&&known.has(view.xt))?view.xt:X.cats[0].id,tabName=xmCatName(tab),noun=tab===X.cats[0].id?'person':'item';
  const budget=sum(D.people,p=>+p.budget||0),per=sum(D.people,p=>sp[p.id].per),bus=sum(D.people,p=>sp[p.id].bus),bank=-sum(txs,x=>x.t.a),unall=-sum(todo,x=>x.t.a),pot=isCur?xmPot():0;
  const left=pot?pot-bank:budget-per;
  const byName=(a,b)=>{const x=(a.name||'').trim().toLowerCase()||'￿',z=(b.name||'').trim().toLowerCase()||'￿';return x<z?-1:x>z?1:0};
  const whoOpts=(tb,sel,pick)=>`<option value="">${pick||'Choose'}</option>`+D.people.map((p,i)=>({p,i})).filter(r=>catOf(r.p)===tb).sort((a,b)=>byName(a.p,b.p)).map(r=>`<option value="${r.p.id}" ${sel===r.p.id?'selected':''}>${esc(r.p.name||'(no name)')}</option>`).join('');
  const allWho=(pick)=>`<option value="">${pick}</option>`+X.cats.map(c=>{const L=D.people.filter(p=>catOf(p)===c.id).sort(byName);return L.length?`<optgroup label="${esc(c.name)}">${L.map(p=>`<option value="${p.id}">${esc(p.name||'(no name)')}</option>`).join('')}</optgroup>`:''}).join('');
  const tabOpts=sel=>X.cats.map(c=>`<option value="${c.id}" ${sel===c.id?'selected':''}>${esc(c.name)}</option>`).join('');
  const ys=xmYears().map(v=>`<button class="btn ${v===y?'':'ghost'} sm" data-act="xyear" data-id="${v}">${v}</button>`).join(' ');
  const pay=t=>t.p==='cash'?'Cash':(t.p==='amex'||t.s==='amex')?'Amex':'Debit card';
  const inp=(path,val,o)=>{o=o||{};return`<input class="xin" ${o.num?'type="number" step="0.01" data-t="num"':'type="text"'} data-xe="${path}" value="${o.num&&!val?'':esc(val==null?'':val)}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.w?`style="width:${o.w}px"`:''}>`};
  const base='xmas.years.'+y+'.people.',splitOpen=view.xsplit,rt=view.xrt=view.xrt||{};
  const splitRow=({t})=>{const L=[0,1,2].map(i=>`<div class="row" style="gap:6px;margin:4px 0"><select id="xs_p${i}">${allWho(i?'Another (optional)':'Who or what')}</select><input id="xs_a${i}" class="xin" type="number" step="0.01" placeholder="£" style="width:90px"></div>`).join('');
      return`<tr><td colspan="6"><div class="small muted">Split ${GBP2(-t.a)} between up to 3. The amounts must add up to ${GBP2(-t.a)}.</div>${L}<button class="btn sm" data-act="xsplitsave" data-id="${esc(t.id)}">Save split</button> <button class="btn ghost sm" data-act="xsplit" data-id="">Cancel</button></td></tr>`};
  const todoRows=todo.map(x=>{const t=x.t,m=x.m,tb=known.has(rt[t.id])?rt[t.id]:tab;return`<tr><td>${fdate(parseISO(t.d))}</td><td>${esc(cleanD(t.t||'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).slice(0,42))}</td><td class="n">${GBP2(-t.a)}</td><td>${pay(t)}</td><td><select data-xtab="${esc(t.id)}" aria-label="Tab">${tabOpts(tb)}</select></td><td><select data-xal="${esc(t.id)}" data-w="p" aria-label="Who or what">${whoOpts(tb,'','Choose')}</select></td><td><button class="btn ghost sm" data-act="xsplit" data-id="${esc(t.id)}">Split</button> <select class="rcat" data-rc="${esc(t.id)}" data-m="${m}" aria-label="Not Christmas, move to" title="Not Christmas? Move it to another category"><option value="">Not Christmas…</option>${catOptions('',null,activeVars().filter(v=>v.id!=='v_xmas'))}</select></td></tr>${splitOpen===t.id?splitRow(x):''}`}).join('');
  const todoPanel=todo.length?`<div class="panel" style="border:1px solid var(--warn,#e0a030)"><h3>To place <span class="pill warn">${todo.length}</span></h3><p class="small muted">These came through as Christmas in Day to day. Pick the tab, then who or what it was for.</p><div style="overflow-x:auto"><table style="width:100%"><tr><th>Date</th><th>Shop</th><th class="n">Amount</th><th>Paid with</th><th>Tab</th><th>Who / what</th><th></th></tr>${todoRows}</table></div></div>`:(txs.length?`<div class="panel"><p class="small muted">Every Christmas payment in Day to day has been placed.</p></div>`:`<div class="panel"><p class="small muted">No Christmas payments in Day to day for ${y} yet. When you categorise one as "Christmas and gifts" it will show here to place.</p></div>`);
  const L=D.people.map((p,i)=>({p,i})).filter(r=>catOf(r.p)===tab).sort((a,b)=>byName(a.p,b.p));
  const rows=L.map(({p,i})=>{const s=sp[p.id],al=done.filter(({t})=>X.alloc[t.id].parts.some(q=>q.pid===p.id)),op=!!(view.xo||{})[p.id],lf=(+p.budget||0)-s.per;
    const items=(p.items||[]).map((it,j)=>`<tr><td>${inp(base+i+'.items.'+j+'.what',it.what,{ph:'What',w:190})}</td><td class="n">${inp(base+i+'.items.'+j+'.a',it.a,{num:1,w:80})}</td><td colspan="2"><select data-xe="${base}${i}.items.${j}.biz" data-t="flag"><option value="0" ${it.biz?'':'selected'}>Personal</option><option value="1" ${it.biz?'selected':''}>Business</option></select></td><td><button class="btn danger sm" data-act="xdelitem" data-i="${i}" data-j="${j}" aria-label="Remove">✕</button></td></tr>`).join('');
    const alRows=al.map(({t})=>{const pt=X.alloc[t.id].parts.filter(q=>q.pid===p.id);return`<tr><td class="small muted">${fdate(parseISO(t.d))} · ${esc(cleanD(t.t||'').slice(0,30))}</td><td class="n small">${GBP2(sum(pt,q=>+q.a||0))}</td><td colspan="2"></td><td><button class="btn ghost sm" data-act="xunalloc" data-id="${esc(t.id)}">Undo</button></td></tr>`}).join('');
    return`<tr><td><button class="btn ghost sm" data-act="xopen" data-id="${p.id}" aria-expanded="${op}">${op?'▾':'▸'}</button> ${inp(base+i+'.name',p.name,{ph:'Name',w:170})}</td><td class="n">${inp(base+i+'.budget',p.budget,{num:1,w:80})}</td><td class="n">${GBP2(s.per)}</td><td class="n">${GBP2(s.bus)}</td><td class="n ${lf<-0.005?'neg':''}">${lf<-0.005?'−':''}${GBP2(Math.abs(lf))}</td></tr>${op?items+alRows+`<tr><td colspan="5"><button class="btn ghost sm" data-act="xadditem" data-i="${i}">+ Add what was bought</button> <select data-xe="${base}${i}.cat" aria-label="Move to another tab">${tabOpts(catOf(p))}</select> <button class="btn danger sm" data-act="xdelperson" data-i="${i}">Remove ${esc(p.name||noun)}</button></td></tr>`:''}`}).join('');
  const tt=sum(L,r=>+r.p.budget||0),tp=sum(L,r=>sp[r.p.id].per),tbz=sum(L,r=>sp[r.p.id].bus);
  const tabBtns=X.cats.map(c=>`<button class="btn ${c.id===tab?'':'ghost'}" data-act="xtab" data-id="${c.id}">${esc(c.name)} <span class="small" style="opacity:.7">${GBP(sum(D.people.filter(p=>catOf(p)===c.id),p=>+p.budget||0))}</span></button>`).join('');
  const cards=D.cards.map((c,i)=>`<div class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-xe="xmas.years.${y}.cards.${i}.done" data-t="bool" ${c.done?'checked':''} aria-label="Got it">${inp('xmas.years.'+y+'.cards.'+i+'.t',c.t,{w:240})}<button class="btn danger sm" data-act="xdelcard" data-i="${i}" aria-label="Remove">✕</button></div>`).join('');
  const cardsPanel=tab==='c_wrap'?`<h3 style="margin-top:16px">Cards to get</h3>${cards||'<p class="small muted">None yet.</p>'}<div class="row" style="gap:6px;margin-top:6px"><input id="xcd_t" class="xin" placeholder="e.g. Mum, from the girls" style="width:240px"><button class="btn ghost sm" data-act="xaddcard">+ Add card</button></div>`:'';
  const others=xmYears().filter(v=>v!==y&&xmData(v).people.length);
  return`<div class="panel"><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${ys}</div><h2>Christmas ${y}${isCur?'':' <span class="pill info">past year</span>'}</h2>
    <div class="kpis"><div class="kpi"><small>${isCur&&pot?'Shared pot (Nov + Dec)':'Budget'}</small><b>${GBP(isCur&&pot?pot:budget)}</b><span class="small muted">${isCur&&pot?GBP(bank)+' spent from the bank and Amex':'all tabs'}</span></div>
    <div class="kpi"><small>Given out</small><b>${GBP2(per+bus)}</b><span class="small muted">${GBP2(per)} personal · ${GBP2(bus)} business</span></div>
    <div class="kpi" ${unall>0.005?'style="border:1px solid var(--warn,#e0a030)"':''}><small>Not placed yet</small><b>${GBP2(unall)}</b><span class="small muted">${todo.length} payment${todo.length===1?'':'s'} to place</span></div>
    <div class="kpi"><small>${pot&&isCur?'Left in the pot':'Left of the budget'}</small><b class="${left<0?'neg':''}">${left<0?'−':''}${GBP(Math.abs(left))}</b></div></div></div>
  ${todoPanel}
  <div class="panel"><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${tabBtns}<input id="xc_name" class="xin" placeholder="New tab" style="width:110px"><button class="btn ghost sm" data-act="xaddcat">+ Add tab</button></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h3>${esc(tabName)}</h3><span class="row" style="gap:6px"><input id="xp_name" class="xin" placeholder="New ${noun}" style="width:150px"><button class="btn ghost sm" data-act="xaddperson">+ Add ${noun}</button></span></div>
  ${L.length?`<div style="overflow-x:auto"><table style="width:100%"><tr><th>${noun==='person'?'Who':'Item'}</th><th class="n">Budget</th><th class="n">Personal</th><th class="n">Business</th><th class="n">Left</th></tr>${rows}<tr style="font-weight:700"><td>${esc(tabName)} total</td><td class="n">${GBP2(tt)}</td><td class="n">${GBP2(tp)}</td><td class="n">${GBP2(tbz)}</td><td class="n">${GBP2(tt-tp)}</td></tr></table></div>`:`<p class="small muted">Nothing on ${esc(tabName)} for ${y} yet.</p>`}
  <p class="small muted" style="margin-top:6px">Tap ▸ to see what was bought and add items, or move something to another tab. Tabs and names are kept for every year.</p>
  ${others.length?`<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">${others.map(v=>`<button class="btn ghost sm" data-act="xcopy" data-id="${v}">Copy ${v} list into ${y}</button>`).join(' ')}</div>`:''}
  ${cardsPanel}</div>`}
function xmasAct(a,d){
  if(!a||a[0]!=='x'||!/^(xtab|xyear|xopen|xsplit|xsplitsave|xaddperson|xaddcat|xadditem|xdelitem|xdelperson|xunalloc|xcopy|xaddcard|xdelcard)$/.test(a))return false;
  const X=xmX(),y=xmYear(),D=xmData(y),save=()=>{invalidate();persistAll();render()};
  if(a==='xtab'){view.xt=d.id;view.xsplit='';render()}
  else if(a==='xyear'){view.xy=d.id;view.xsplit='';render()}
  else if(a==='xopen'){const o=view.xo=view.xo||{};o[d.id]=!o[d.id];render()}
  else if(a==='xsplit'){view.xsplit=d.id||'';render()}
  else if(a==='xaddperson'){const n=(document.getElementById('xp_name')||{}).value;if(!n||!n.trim()){toast('Type a name first');return true}D.people.push({id:'p_'+uid(),name:n.trim(),budget:0,cat:(view.xt&&X.cats.some(c=>c.id===view.xt))?view.xt:X.cats[0].id,items:[]});audit('Christmas: person added',n.trim()+' ('+y+')');save()}
  else if(a==='xaddcat'){const n=(document.getElementById('xc_name')||{}).value;if(!n||!n.trim()){toast('Type a category name first');return true}const nid='c_'+uid();X.cats.push({id:nid,name:n.trim()});view.xt=nid;save()}
  else if(a==='xadditem'){const p=D.people[+d.i];if(p){(p.items=p.items||[]).push({id:uid(),what:'',a:0,biz:false});(view.xo=view.xo||{})[p.id]=true;save()}}
  else if(a==='xdelitem'){const p=D.people[+d.i];if(p){p.items.splice(+d.j,1);save()}}
  else if(a==='xdelperson'){const p=D.people[+d.i];if(p&&confirm('Remove '+(p.name||'this person')+' from '+y+'? Payments given to them go back to "To give to someone".')){Object.keys(X.alloc).forEach(k=>{const al=X.alloc[k];al.parts=(al.parts||[]).filter(q=>q.pid!==p.id);if(!al.parts.length)delete X.alloc[k]});D.people.splice(+d.i,1);save()}}
  else if(a==='xunalloc'){delete X.alloc[d.id];save()}
  else if(a==='xcopy'){const from=xmData(d.id);if(D.people.length&&!confirm('This replaces nothing, it adds '+from.people.length+' people from '+d.id+' to '+y+'. Carry on?'))return true;
    from.people.forEach(p=>{if(!D.people.some(q=>(q.name||'').trim().toLowerCase()===(p.name||'').trim().toLowerCase()))D.people.push({id:'p_'+uid(),name:p.name,budget:p.budget||0,cat:p.cat||'c_gift',items:[]})});
    from.cards.forEach(c=>{if(!D.cards.some(q=>q.t===c.t))D.cards.push({t:c.t,done:false})});view.xy=y;audit('Christmas: list copied',d.id+' to '+y);save()}
  else if(a==='xaddcard'){const n=(document.getElementById('xcd_t')||{}).value;if(!n||!n.trim()){toast('Type the card first');return true}D.cards.push({t:n.trim(),done:false});save()}
  else if(a==='xdelcard'){D.cards.splice(+d.i,1);save()}
  else if(a==='xsplitsave'){const t=Object.values(TX).flat().find(x=>x.id===d.id);if(!t)return true;const parts=[];
    for(let i=0;i<3;i++){const pid=document.getElementById('xs_p'+i).value,a1=parseFloat(document.getElementById('xs_a'+i).value);if(pid&&a1>0)parts.push({pid,a:Math.round(a1*100)/100})}
    const tot=Math.round(sum(parts,q=>q.a)*100)/100;if(!parts.length||Math.abs(tot-(-t.a))>0.005){toast('The amounts add up to '+GBP2(tot)+', they need to add up to '+GBP2(-t.a));return true}
    X.alloc[t.id]={parts};view.xsplit='';audit('Christmas: split',GBP2(-t.a)+' "'+(t.t||'').slice(0,30)+'"');save()}
  return true}
function xmasChange(el,d){
  const X=xmX();
  if(d.xal!==undefined){/* one row: pick person, then it is given straight away using the category in the same row */
    if(d.w==='p'){if(!el.value)return;const t=Object.values(TX).flat().find(x=>x.id===d.xal);if(!t)return;X.alloc[t.id]={parts:[{pid:el.value,a:-t.a}]};audit('Christmas: given to a person',GBP2(-t.a)+' "'+(t.t||'').slice(0,30)+'"');invalidate();persistAll();render();toast('Given')}
    return}
  if(d.xtab!==undefined){(view.xrt=view.xrt||{})[d.xtab]=el.value;render();return}
  if(d.xe!==undefined){let v=d.t==='num'?(el.value===''?0:parseFloat(el.value)):d.t==='bool'?el.checked:d.t==='flag'?el.value==='1':el.value;setPath(STATE,d.xe,v);invalidate();persistAll();render()}}
