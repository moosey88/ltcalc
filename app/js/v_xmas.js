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
  const budget=sum(D.people,p=>+p.budget||0),per=sum(D.people,p=>sp[p.id].per),bus=sum(D.people,p=>sp[p.id].bus),bank=-sum(txs,x=>x.t.a),unall=-sum(todo,x=>x.t.a),pot=isCur?xmPot():0;
  const left=pot?pot-bank:budget-per;
  const ppl=(sel,pick)=>`<option value="">${pick||'Choose a person'}</option>`+D.people.map(p=>`<option value="${p.id}" ${sel===p.id?'selected':''}>${esc(p.name||'(no name)')}</option>`).join('');
  const cats=sel=>X.cats.map(c=>`<option value="${c.id}" ${sel===c.id?'selected':''}>${esc(c.name)}</option>`).join('');
  const ys=xmYears().map(v=>`<button class="btn ${v===y?'':'ghost'} sm" data-act="xyear" data-id="${v}">${v}</button>`).join(' ');
  const pay=t=>t.p==='cash'?'Cash':(t.p==='amex'||t.s==='amex')?'Amex':'Debit card';
  const inp=(path,val,o)=>{o=o||{};return`<input class="xin" ${o.num?'type="number" step="0.01" data-t="num"':'type="text"'} data-xe="${path}" value="${o.num&&!val?'':esc(val==null?'':val)}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.w?`style="width:${o.w}px"`:''}>`};
  const base='xmas.years.'+y+'.people.';
  const splitOpen=view.xsplit,
    splitRow=({t,m})=>{const L=[0,1,2].map(i=>`<div class="row" style="gap:6px;margin:4px 0"><select id="xs_p${i}">${ppl('',i?'Another person (optional)':'Choose a person')}</select><select id="xs_c${i}">${cats('')}</select><input id="xs_a${i}" class="xin" type="number" step="0.01" placeholder="£" style="width:90px"></div>`).join('');
      return`<tr><td colspan="7"><div class="small muted">Split ${GBP2(-t.a)} between people. The amounts must add up to ${GBP2(-t.a)}.</div>${L}<button class="btn sm" data-act="xsplitsave" data-id="${esc(t.id)}">Save split</button> <button class="btn ghost sm" data-act="xsplit" data-id="">Cancel</button></td></tr>`};
  const todoRows=todo.map(x=>{const t=x.t,m=x.m;return`<tr><td>${fdate(parseISO(t.d))}</td><td>${esc(cleanD(t.t||'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).slice(0,42))}</td><td class="n">${GBP2(-t.a)}</td><td>${pay(t)}</td><td><select data-xal="${esc(t.id)}" data-w="p">${ppl('')}</select></td><td><select data-xal="${esc(t.id)}" data-w="c">${cats('c_gift')}</select></td><td><button class="btn ghost sm" data-act="xsplit" data-id="${esc(t.id)}">Split</button> <select class="rcat" data-rc="${esc(t.id)}" data-m="${m}" aria-label="Not Christmas, move to" title="Not Christmas? Move it to another category"><option value="">Not Christmas…</option>${catOptions('',null,activeVars().filter(v=>v.id!=='v_xmas'))}</select></td></tr>${splitOpen===t.id?splitRow(x):''}`}).join('');
  const todoPanel=todo.length?`<div class="panel" style="border:1px solid var(--warn,#e0a030)"><h3>To give to someone <span class="pill warn">${todo.length}</span></h3><p class="small muted">These came through as Christmas in Day to day. Pick who each one was for and what kind of spend it was.</p><div class="tablewrap" style="overflow-x:auto"><table style="width:100%"><tr><th>Date</th><th>Shop</th><th class="n">Amount</th><th>Paid with</th><th>For</th><th>Category</th><th></th></tr>${todoRows}</table></div></div>`:(txs.length?`<div class="panel"><p class="small muted">Every Christmas payment in Day to day has been given to someone.</p></div>`:`<div class="panel"><p class="small muted">No Christmas payments in Day to day for ${y} yet. When you categorise one as "Christmas and gifts" it will show here to give to a person.</p></div>`);
  const peopleRows=D.people.map((p,i)=>{const s=sp[p.id],al=done.filter(({t})=>X.alloc[t.id].parts.some(q=>q.pid===p.id)),op=!!(view.xo||{})[p.id],lf=(+p.budget||0)-s.per;
    const items=(p.items||[]).map((it,j)=>`<tr><td></td><td>${inp(base+i+'.items.'+j+'.what',it.what,{ph:'What',w:170})}</td><td>${inp(base+i+'.items.'+j+'.a',it.a,{num:1,w:80})}</td><td><select data-xe="${base}${i}.items.${j}.biz" data-t="flag"><option value="0" ${it.biz?'':'selected'}>Personal</option><option value="1" ${it.biz?'selected':''}>Business</option></select></td><td colspan="2"><button class="btn danger sm" data-act="xdelitem" data-i="${i}" data-j="${j}" aria-label="Remove">✕</button></td></tr>`).join('');
    const alRows=al.map(({t})=>{const pt=X.alloc[t.id].parts.filter(q=>q.pid===p.id);return`<tr><td></td><td class="small muted" colspan="2">${fdate(parseISO(t.d))} · ${esc(cleanD(t.t||'').slice(0,30))} · ${xmCatName(pt[0].cat)}</td><td class="small">${GBP2(sum(pt,q=>+q.a||0))}</td><td colspan="2"><button class="btn ghost sm" data-act="xunalloc" data-id="${esc(t.id)}">Undo</button></td></tr>`}).join('');
    return{p,i,s,h:`<tr><td><button class="btn ghost sm" data-act="xopen" data-id="${p.id}" aria-expanded="${op}">${op?'▾':'▸'}</button> ${inp(base+i+'.name',p.name,{ph:'Name',w:150})}</td><td><select data-xe="${base}${i}.cat">${cats(p.cat||'c_gift')}</select></td><td class="n">${inp(base+i+'.budget',p.budget,{num:1,w:80})}</td><td class="n">${GBP2(s.per)}</td><td class="n">${GBP2(s.bus)}</td><td class="n ${lf<-0.005?'neg':''}">${lf<-0.005?'−':''}${GBP2(Math.abs(lf))}</td></tr>${op?items+alRows+`<tr><td></td><td colspan="5"><button class="btn ghost sm" data-act="xadditem" data-i="${i}">+ Add item</button> <button class="btn danger sm" data-act="xdelperson" data-i="${i}">Remove ${esc(p.name||'person')}</button></td></tr>`:''}`}});
  const nmk=r=>(r.p.name||'').trim().toLowerCase()||'\uffff',known=new Set(X.cats.map(c=>c.id)),secs=X.cats.map(c=>({c,L:peopleRows.filter(r=>(r.p.cat||'c_gift')===c.id)})).concat([{c:{id:'_o',name:'Other'},L:peopleRows.filter(r=>!known.has(r.p.cat||'c_gift'))}]).filter(z=>z.L.length),
    people=secs.map(z=>{z.L.sort((p,q)=>nmk(p)<nmk(q)?-1:nmk(p)>nmk(q)?1:0);return`<tr class="xsec"><td colspan="6"><b>${esc(z.c.name)}</b></td></tr>`+z.L.map(r=>r.h).join('')+`<tr class="xsub"><td>${esc(z.c.name)} total</td><td></td><td class="n">${GBP2(sum(z.L,r=>+r.p.budget||0))}</td><td class="n">${GBP2(sum(z.L,r=>r.s.per))}</td><td class="n">${GBP2(sum(z.L,r=>r.s.bus))}</td><td class="n">${GBP2(sum(z.L,r=>(+r.p.budget||0)-r.s.per))}</td></tr>`}).join('');
  const cards=D.cards.map((c,i)=>`<div class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-xe="xmas.years.${y}.cards.${i}.done" data-t="bool" ${c.done?'checked':''} aria-label="Got it">${inp('xmas.years.'+y+'.cards.'+i+'.t',c.t,{w:240})}<button class="btn danger sm" data-act="xdelcard" data-i="${i}" aria-label="Remove">✕</button></div>`).join('');
  const cmp=(()=>{const o=xmYears().filter(v=>v!==y&&xmData(v).people.length);return''})();
  return`<div class="panel"><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${ys}</div><h2>Christmas ${y}${isCur?'':' <span class="pill info">past year</span>'}</h2>
    <div class="kpis"><div class="kpi"><small>${isCur&&pot?'Shared pot (Nov + Dec)':'Gift budget'}</small><b>${GBP(isCur&&pot?pot:budget)}</b><span class="small muted">${isCur&&pot?GBP(bank)+' spent from the bank and Amex':D.people.length+' people'}</span></div>
    <div class="kpi"><small>Given to people</small><b>${GBP2(per+bus)}</b><span class="small muted">${GBP2(per)} personal · ${GBP2(bus)} business</span></div>
    <div class="kpi" ${unall>0.005?'style="border:1px solid var(--warn,#e0a030)"':''}><small>Not given to anyone yet</small><b>${GBP2(unall)}</b><span class="small muted">${todo.length} payment${todo.length===1?'':'s'} to give out</span></div>
    <div class="kpi"><small>${pot&&isCur?'Left in the pot':'Left of the budget'}</small><b class="${left<0?'neg':''}">${left<0?'−':''}${GBP(Math.abs(left))}</b></div></div></div>
  ${todoPanel}
  <div class="panel"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h3>Gift list</h3><span class="row" style="gap:6px;flex-wrap:wrap"><input id="xp_name" class="xin" placeholder="New name" style="width:130px"><select id="xp_cat">${cats('c_gift')}</select><button class="btn ghost sm" data-act="xaddperson">+ Add to list</button><input id="xc_name" class="xin" placeholder="New category" style="width:130px"><button class="btn ghost sm" data-act="xaddcat">+ Add category</button></span></div>
  ${D.people.length?`<div style="overflow-x:auto"><table style="width:100%"><tr><th>Who</th><th>Category</th><th class="n">Budget</th><th class="n">Personal</th><th class="n">Business</th><th class="n">Left</th></tr>${people}<tr style="font-weight:700"><td>Total</td><td></td><td class="n">${GBP2(budget)}</td><td class="n">${GBP2(per)}</td><td class="n">${GBP2(bus)}</td><td class="n">${GBP2(budget-per)}</td></tr></table></div>`:`<p class="small muted">No one on the list for ${y}.${!isCur?'':' Add a person, or copy last year.'}</p>`}
  <p class="small muted" style="margin-top:6px">Categories: ${X.cats.map(c=>esc(c.name)).join(', ')}. People and categories are kept for every year. Tap ▸ to see and add items.</p>
  ${!isCur?`<div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="xcopy" data-id="${y}">Copy this list into ${cur}</button></div>`:(xmYears().some(v=>v!==y&&xmData(v).people.length)?`<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">${xmYears().filter(v=>v!==y&&xmData(v).people.length).map(v=>`<button class="btn ghost sm" data-act="xcopy" data-id="${v}">Copy ${v} list into ${cur}</button>`).join(' ')}</div>`:'')}</div>
  <div class="panel"><div class="row" style="justify-content:space-between"><h3>Cards to get</h3></div>${cards||'<p class="small muted">None yet.</p>'}<div class="row" style="gap:6px;margin-top:6px"><input id="xcd_t" class="xin" placeholder="e.g. Mum, from the girls" style="width:240px"><button class="btn ghost sm" data-act="xaddcard">+ Add card</button></div></div>`}
function xmasAct(a,d){
  if(!a||a[0]!=='x'||!/^(xyear|xopen|xsplit|xsplitsave|xaddperson|xaddcat|xadditem|xdelitem|xdelperson|xunalloc|xcopy|xaddcard|xdelcard)$/.test(a))return false;
  const X=xmX(),y=xmYear(),D=xmData(y),save=()=>{invalidate();persistAll();render()};
  if(a==='xyear'){view.xy=d.id;view.xsplit='';render()}
  else if(a==='xopen'){const o=view.xo=view.xo||{};o[d.id]=!o[d.id];render()}
  else if(a==='xsplit'){view.xsplit=d.id||'';render()}
  else if(a==='xaddperson'){const n=(document.getElementById('xp_name')||{}).value;if(!n||!n.trim()){toast('Type a name first');return true}D.people.push({id:'p_'+uid(),name:n.trim(),budget:0,cat:((document.getElementById('xp_cat')||{}).value)||'c_gift',items:[]});audit('Christmas: person added',n.trim()+' ('+y+')');save()}
  else if(a==='xaddcat'){const n=(document.getElementById('xc_name')||{}).value;if(!n||!n.trim()){toast('Type a category name first');return true}X.cats.push({id:'c_'+uid(),name:n.trim()});save()}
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
    for(let i=0;i<3;i++){const pid=document.getElementById('xs_p'+i).value,a1=parseFloat(document.getElementById('xs_a'+i).value);if(pid&&a1>0)parts.push({pid,a:Math.round(a1*100)/100,cat:document.getElementById('xs_c'+i).value})}
    const tot=Math.round(sum(parts,q=>q.a)*100)/100;if(!parts.length||Math.abs(tot-(-t.a))>0.005){toast('The amounts add up to '+GBP2(tot)+', they need to add up to '+GBP2(-t.a));return true}
    X.alloc[t.id]={parts};view.xsplit='';audit('Christmas: split',GBP2(-t.a)+' "'+(t.t||'').slice(0,30)+'"');save()}
  return true}
function xmasChange(el,d){
  const X=xmX();
  if(d.xal!==undefined){/* one row: pick person, then it is given straight away using the category in the same row */
    if(d.w==='p'){if(!el.value)return;const t=Object.values(TX).flat().find(x=>x.id===d.xal);if(!t)return;const row=el.closest('tr'),cs=row&&row.querySelector('select[data-w="c"]');X.alloc[t.id]={parts:[{pid:el.value,a:-t.a,cat:cs?cs.value:'c_gift'}]};audit('Christmas: given to a person',GBP2(-t.a)+' "'+(t.t||'').slice(0,30)+'"');invalidate();persistAll();render();toast('Given')}
    return}
  if(d.xe!==undefined){let v=d.t==='num'?(el.value===''?0:parseFloat(el.value)):d.t==='bool'?el.checked:d.t==='flag'?el.value==='1':el.value;setPath(STATE,d.xe,v);invalidate();persistAll();render()}}
