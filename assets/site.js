'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s)),strings=window.FAVRIN;
const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/[^a-z0-9]/g,'');
const match=(s,q)=>q.trim().split(/\s+/).every(t=>s.includes(clean(t)));
const params=new URLSearchParams(location.search);
window.addEventListener('hashchange',()=>all('.langs a').forEach(el=>el.hash=location.hash));
function retain(){
 const search=params.size?'?'+params:'';
 try{history.replaceState(null,'',location.pathname.split('/').pop()+search+location.hash)}catch{}
 all('.langs a').forEach(el=>{el.search=search;el.hash=location.hash})
}
function setP(k,s){if(s)params.set(k,s);else params.delete(k)}
retain();
const active=document.body.dataset.area;
const direct={projects:'progetti',guides:'guide',company:'azienda',news:'news',contacts:'contatti'};
const current=direct[active]?$('.navin>a[href="'+direct[active]+'.html"]'):$('[data-section="'+active+'"]>button');
if(current)current.setAttribute('aria-current',direct[active]===document.body.dataset.page?'page':'true');
for(let a of all('.drop a'))if(a.getAttribute('href')===document.body.dataset.page+'.html')a.setAttribute('aria-current','page');
const menu=$('.hamb'),nav=$('#mainnav'), toggles=all('.fold>button');
function fold(b,on){b.setAttribute('aria-expanded',on);b.nextElementSibling.hidden=!on}
function closeMenus(){toggles.forEach(b=>fold(b,false));menu.setAttribute('aria-expanded',false);nav.classList.remove('show')}
menu.onclick=()=>{const on=menu.getAttribute('aria-expanded')!=='true';closeMenus();nav.classList.toggle('show',on);menu.setAttribute('aria-expanded',on)};
for(const b of toggles)b.onclick=()=>{const on=b.getAttribute('aria-expanded')!=='true';toggles.forEach(btn=>fold(btn,false));fold(b,on)};
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('header a'))closeMenus()});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeMenus();else toggles.forEach(b=>{if(!b.parentNode.contains(e.target))fold(b,false)})})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=toggles.find(btn=>!btn.nextElementSibling.hidden);if(active){fold(active,false);active.focus()}else if(nav.classList.contains('show')){closeMenus();menu.focus()}}});
all('dialog').forEach(d=>{if($('[data-close]',d))$('[data-close]',d).onclick=()=>d.close();d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})});
const find=$('#finder'),query=$('input',find),hits=$('.hits');
function node(tag,t){const n=document.createElement(tag);if(t)n.textContent=t;return n}
function search(){
 let q=query.value.trim(),v=clean(q);
 const rank=([path,t,g,b])=>clean(t.split(' · ')[0])===v?0:clean(t).includes(v)?1:path.startsWith('m-')?2:3;
 let data=strings.pages.filter(x=>q?match(clean(x.slice(1,4).join(' ')),q):/^(macchine|progetti|laboratorio|noleggio|contatti|documenti|enologia|ortofrutta|industria|funghi)\./.test(x[0]));
 if(q)data.sort((a,b)=>rank(a)-rank(b));
 hits.replaceChildren(node('p',data.length?strings.results+' · '+data.length:strings.empty))
 for(let [url,t,g,b,photo] of data){
  let a=node('a'),div=node('div');a.href=url;
  if(photo){let im=node('img');im.alt='';im.loading='lazy';im.src=photo;a.append(im)}
  div.append(node('small',g),node('b',t));a.append(div,node('span','→'));hits.append(a)
 }
 hits.scrollTop=0
}
all('[data-search]').forEach(b=>b.onclick=()=>{closeMenus();find.showModal();query.focus();search()});
query.oninput=search;query.onkeydown=e=>{if(e.key==='Enter')$('a',hits)?.click()};
const list=$('.list'),more=$('[data-more]');
if(list){
 const fields=all('.filters input,.filters select'),items=all('.card',list);
 const viewButtons=all('[data-layout]'),options=all('button.option',list);
 const filters=$('#filters'),dock=$('#filter-dock'),sheet=$('#filter-sheet'),open=$('[data-open-filters]');
 let limit=Math.max(12,Number(params.get('limit'))||0);
 let layout=['list','grid'].includes(params.get('view'))?params.get('view'):list.dataset.default;
 const wide=window.matchMedia('(min-width:901px)');
 function close(){if(sheet.open)sheet.close();dock.append(filters);open.setAttribute('aria-expanded','false')}
 open.onclick=()=>{sheet.append(filters);sheet.showModal();open.setAttribute('aria-expanded','true');$('[data-shut]').focus()};
 sheet.addEventListener('close',()=>{dock.append(filters);open.setAttribute('aria-expanded','false');open.focus({preventScroll:true})});
 $('[data-shut]').onclick=close;
 $('[data-done]').onclick=()=>{close();$('.counts').scrollIntoView({block:'start'})};
 wide.addEventListener('change',()=>{if(wide.matches)close()});
 for(let f of fields){
  let v=params.get(f.name);
  if(v&&f.type==='hidden'&&!options.some(o=>o.dataset.key===f.name&&o.dataset.value===v))v='';
  if(v){f.value=v;if(f.closest('details'))f.closest('details').open=true}
  f.addEventListener(f.type==='search'?'input':'change',()=>{limit=12;update()});
 }
 function display(){
   list.dataset.view=layout;
   viewButtons.forEach(b=>b.setAttribute('aria-pressed',layout===b.dataset.layout));
   setP('view',layout===list.dataset.default?'':layout);retain()
 }
 for(let b of viewButtons)b.onclick=()=>{layout=b.dataset.layout;display()};
 for(let b of options)b.onclick=()=>{
   const f=fields.find(x=>x.name===b.dataset.key);
   f.value=f.value===b.dataset.value?'':b.dataset.value;limit=12;update()
 };
 function update(){
  let count=0;
  let pairs=fields.filter(f=>f.value).map(f=>[f.name,f.value]);
  for(let f of fields)setP(f.name,f.value);
  for(let el of items){
   let ok=pairs.every(([k,v])=>k==='q'?match(clean(el.dataset.q),v):['sector','phase'].includes(k)?el.dataset.tags.split(' ').includes(v):el.dataset[k].split(' · ').includes(v));
   el.hidden=!ok||++count>limit
  }
  for(const opt of options)opt.setAttribute('aria-pressed',fields.find(f=>f.name===opt.dataset.key).value===opt.dataset.value);
  more.hidden=count<=limit;$('.noresult').hidden=!!count;$('.counts span').textContent=count;
  let unit=$('.counts b');unit.textContent=count===1?unit.dataset.one:unit.dataset.many;
  $('small',open).textContent=pairs.length?'('+pairs.length+')':'';
  $('[data-done] span').textContent='('+count+')';
  let selected=$('.chosen');selected.replaceChildren();selected.hidden=pairs.length===0;
  for(let [key,value] of pairs){
   let field=fields.find(f=>f.name===key),opt=options.find(o=>o.dataset.key===key&&o.dataset.value===value);
   let label=opt?$('span',opt).textContent:value;
   let b=node('button',label+'  ×');b.setAttribute('aria-label',$('[data-reset]').textContent+' '+label);
   b.onclick=()=>{field.value='';limit=12;update();open.focus({preventScroll:true})};selected.append(b);
  }
  setP('limit',limit>12?limit:'');retain()
 }
 more.onclick=()=>{let start=items.filter(el=>!el.hidden).length;limit+=12;update();$('a',items.filter(el=>!el.hidden)[start])?.focus({preventScroll:true})};
 $('[data-reset]').onclick=()=>{fields.forEach(f=>f.value='');limit=12;update()};update();display()
}

const zoom=$('#light'), main=$('[data-enlarge]'), thumbs=all('[data-slide]'),counter=$('.counter');
if(main){
 let pos=0,photos=thumbs.length?thumbs.map(t=>$('img',t).dataset.full || $('img',t).src):[$('img',main).src];
 function show(n){
  pos=(n+photos.length)%photos.length;let status=(pos+1)+' / '+photos.length;
  if(counter)counter.textContent=status;
  $('img',main).src=photos[pos];thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',j===pos));
  if(thumbs[pos]){let box=thumbs[pos].parentNode;box.scrollLeft=thumbs[pos].offsetLeft-box.clientWidth/2+30}
  if(zoom.open){$('img',zoom).src=photos[pos];$('img',zoom).alt=$('img',main).alt;$('span',zoom).textContent=status}
 }
 thumbs.forEach((el,n)=>el.onclick=()=>show(n))
 all('[data-slideby]').forEach(b=>b.onclick=()=>show(pos+Number(b.dataset.slideby)));
 all('[data-delta]').forEach(b=>{b.hidden=photos.length===1;b.onclick=()=>show(pos+Number(b.dataset.delta))});
 function open(){zoom.showModal();show(pos)}
 main.onclick=open;if($('[data-zoom]'))$('[data-zoom]').onclick=open;
 document.addEventListener('keydown',e=>{if(zoom.open||e.target.closest('.gallery')){if(['ArrowLeft','ArrowRight'].includes(e.key)){show(pos+(e.key==='ArrowRight'?1:-1));e.preventDefault()}}})
}
const form=$('#request');
if(!form)return;
const F=form.elements,region=$('#region'),areas=all('.europe g[data-iso]'),kinds=all('[data-kind]'),dest=$('#providers'),draft=$('#draft'),body=$('#message');
let kind='sales',country='IT',subj='';
const valid=(s,v)=>[...s.options].some(o=>o.value===v);
const selected=s=>s.selectedOptions[0]?.textContent||'';
function updateRoute(){
 let c=country,name=selected(region),partners=window.FAVRIN_PARTNERS[c]?.[kind]||[];
 $('#selection').textContent=name;
 for(let el of areas){
  let active=el.dataset.iso===c;
  el.setAttribute('aria-pressed',active);el.tabIndex=active||c==='XX'&&el.dataset.iso==='IT'?0:-1
 }
 kinds.forEach(el=>el.setAttribute('aria-pressed',el.dataset.kind===kind));
 $('#contactName').textContent=name+' · '+strings[kind];dest.replaceChildren();
 if(!partners.length)dest.append(node('p',strings.fallback));
 for(let entry of partners){
  dest.append(node('b',entry.name));
  for(let field of ['email','phone'])if(entry[field]){let a=node('a',entry[field]);a.href=(field==='email'?'mailto:':'tel:')+entry[field];dest.append(a)}
 }
 setP('country',c);setP('kind',F.kind.value);retain();
}
function sync(){
 draft.hidden=true;
 let rent=F.kind.value==='rent';
 $('#topic').hidden=rent;$('#rental').hidden=!rent;F.model.required=rent;
 if(rent)country='IT';
 $('#abroad').hidden=country!=='XX';F.countryOther.required=country==='XX';F.countryOther.disabled=country!=='XX';
 F.country.disabled=rent;region.value=F.country.value=country;
 if(['sales','service'].includes(F.kind.value))kind=F.kind.value;
 updateRoute()
}
function route(code,support){
 country=code;F.kind.value=support;sync()
}
region.onchange=()=>route(region.value,kind);
kinds.forEach(el=>el.onclick=()=>route(country,el.dataset.kind));
$('#toform').onclick=()=>{route(country,kind);F.subject.focus({preventScroll:true})};
let ordered=areas.sort((a,b)=>a.getAttribute('aria-label').localeCompare(b.getAttribute('aria-label'),document.documentElement.lang));
ordered.forEach((el,i)=>{
 el.onclick=()=>route(el.dataset.iso,kind);
 el.onkeydown=e=>{
  let step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0;
  if(step){e.preventDefault();let next=ordered[(i+step+ordered.length)%ordered.length];next.onclick();next.focus({preventScroll:true})}
  else if(['Enter',' '].includes(e.key)){e.preventDefault();el.onclick()}
 }
});
if(valid(region,params.get('country')))country=params.get('country');
if(valid(F.kind,params.get('kind')))F.kind.value=params.get('kind');
F.subject.value=(params.get('ref')||'').slice(0,350);
if(valid(F.model,F.subject.value))F.model.value=F.subject.value;
F.kind.onchange=()=>{if(F.kind.value==='rent'){F.model.value=valid(F.model,F.subject.value)?F.subject.value:'';setP('ref',F.model.value)}sync()};
F.model.onchange=()=>{F.subject.value=F.model.value;setP('ref',F.model.value);retain()};
F.country.onchange=()=>{country=F.country.value;sync()};
$('[data-partner]').onclick=()=>{F.kind.value='partner';sync();F.contact.focus()};
form.oninput=()=>{draft.hidden=true};
F.subject.addEventListener('input',()=>{setP('ref','');retain()});
for(let el of [F.contact,F.msg,F.countryOther])el.addEventListener('input',()=>el.setCustomValidity(el.value&&!el.value.trim()?strings.requiredText:'')); 
function mail(){
 $('#mailer').href='mailto:commerciale@favrinsrl.it?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body.value.replace(/\n/g,'\r\n'));
 $('#copied').textContent=''
}
body.oninput=mail;
form.onsubmit=e=>{
 e.preventDefault();
 let request=selected(F.kind),loc=country==='XX'?F.countryOther.value:selected(F.country);
 let ref=F.kind.value==='rent'?selected(F.model):F.subject.value;
 subj=['Favrin',request,loc,ref].filter(Boolean).join(' · ');
 body.value=[['kind',request],['country',loc],['subject',ref],['period',F.kind.value==='rent'?F.period.value:''],['amount',F.amount.value],['contact',F.contact.value],['email',F.email.value],['phone',F.phone.value]].filter(x=>x[1]).map(([k,v])=>strings[k]+': '+v.trim()).join('\n')+'\n\n'+F.msg.value.trim();
 mail();draft.hidden=false;body.focus();draft.scrollIntoView({block:'center'})
};
$('#copy').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText(body.value);ok=true}catch{body.focus();body.select();try{ok=document.execCommand('copy')}catch{}}
 $('#copied').textContent=ok?strings.copied:strings.manualcopy
};
sync();
})();
