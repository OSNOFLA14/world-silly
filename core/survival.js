// WorldOS-ST 0.5.0 - Supervivencia, Radio y Refugio
// 100% local en JavaScript (0 llamadas IA).
export function createSurvival50(engine,host){
let dialog=null,owner='',tab='surv';
const SIGNALS=[
 {freq:'88.5',name:'Baliza de emergencia',msg:'...señal repetitiva automática. Refugio norte operativo...'},
 {freq:'94.2',name:'Frecuencia comercial',msg:'...intercambio de agua y suministros al amanecer...'},
 {freq:'101.7',name:'Estática lejana',msg:'...solo viento y estática en la banda corta...'},
 {freq:'107.3',name:'Voz desconocida',msg:'...¿hay alguien escuchando en esta frecuencia? Cambio...'}
];
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;if(dialog&&dialog.open)dialog.close();}}
function meta(){
 const m=engine.metadata();
 const s=m.survival50||={};
 if(typeof s.hunger!=='number')s.hunger=85;
 if(typeof s.thirst!=='number')s.thirst=80;
 if(typeof s.rest!=='number')s.rest=90;
 if(typeof s.rad!=='number')s.rad=0;
 if(!s.shelter||typeof s.shelter!=='object')s.shelter={name:'Refugio improvisado',level:1,defense:40,food:3,water:3,meds:1,fuel:1};
 if(!s.radio||typeof s.radio!=='object')s.radio={freq:'88.5',log:[]};
 return s;
}
const clamp=(v,lo=0,hi=100)=>Math.max(lo,Math.min(hi,Math.round(Number(v)||0)));
async function save(fn){
 if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 fn(meta());
 try{await engine.platform.saveMetadata();update();return true;}
 catch(e){console.warn('[WorldOS Survival]',e);host.notice('No se pudo guardar.');return false;}
}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function btn(label,fn,primary){const b=el('button',label);b.type='button';b.className=primary?'wos-btn wos-btn-primary':'wos-btn';b.onclick=fn;return b;}
function bar(label,v,color){
 const w=el('div',null,'margin:6px 0');
 w.append(el('small',label+': '+v+' / 100','display:block'));
 const b=el('div',null,'height:8px;border-radius:4px;background:rgba(127,127,127,.25);overflow:hidden');
 b.append(el('div',null,'height:100%;width:'+clamp(v)+'%;background:'+color));
 w.append(b);return w;
}
function drawSurv(area,s){
 area.append(
  bar('🍖 Saciedad',s.hunger,'#22c55e'),
  bar('💧 Hidratación',s.thirst,'#38bdf8'),
  bar('🛏️ Descanso',s.rest,'#a855f7'),
  bar('☢️ Radiación / Peligro',s.rad,'#ef4444')
 );
 const row=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin-top:10px');
 row.append(
  btn('🍖 Comer (+25)',()=>void save(m=>{m.hunger=clamp(m.hunger+25);if(m.shelter.food>0)m.shelter.food--;})),
  btn('💧 Beber (+30)',()=>void save(m=>{m.thirst=clamp(m.thirst+30);if(m.shelter.water>0)m.shelter.water--;})),
  btn('🛏️ Descansar (+35)',()=>void save(m=>{m.rest=clamp(m.rest+35);m.hunger=clamp(m.hunger-8);m.thirst=clamp(m.thirst-10);})),
  btn('⏳ Pasar 4h',()=>void save(m=>{m.hunger=clamp(m.hunger-12);m.thirst=clamp(m.thirst-16);m.rest=clamp(m.rest-14);}))
 );
 area.append(row);
}
function drawShelter(area,s){
 const sh=s.shelter;
 area.append(el('h3','🏕️ '+sh.name+' (Nivel '+sh.level+')','margin:6px 0'));
 area.append(bar('🛡️ Defensa / Integridad',sh.defense,'#f59e0b'));
 const grid=el('div',null,'display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:8px 0');
 [['food','🍖 Comida'],['water','💧 Agua'],['meds','🩹 Medicina'],['fuel','⛽ Combustible']].forEach(([k,lbl])=>{
  const card=el('div',null,'display:flex;align-items:center;justify-content:space-between;padding:6px 8px;border:1px solid var(--wos-border,rgba(127,127,127,.25));border-radius:8px;font-size:13px');
  card.append(el('span',lbl+': '+sh[k]));
  const grp=el('div',null,'display:flex;gap:4px');
  grp.append(btn('-',()=>void save(m=>{m.shelter[k]=Math.max(0,(m.shelter[k]||0)-1);})),btn('+',()=>void save(m=>{m.shelter[k]=(m.shelter[k]||0)+1;})));
  card.append(grp);grid.append(card);
 });
 area.append(grid);
 const row=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px');
 row.append(
  btn('🔧 Reforzar (+15 defensa)',()=>void save(m=>{m.shelter.defense=clamp(m.shelter.defense+15);})),
  btn('⬆️ Subir nivel',()=>void save(m=>{m.shelter.level=(m.shelter.level||1)+1;m.shelter.defense=clamp(m.shelter.defense+10);}),true)
 );
 area.append(row);
}
function drawRadio(area,s){
 const rd=s.radio;
 area.append(el('h3','📻 Radio de onda corta','margin:6px 0'));
 const barRow=el('div',null,'display:flex;gap:6px;align-items:center;margin:6px 0');
 const inp=document.createElement('input');inp.value=rd.freq||'88.5';inp.maxLength=10;inp.style.width='90px';inp.placeholder='MHz';
 barRow.append(el('span','Frecuencia:'),inp,el('span','MHz'),btn('📡 Escanear',()=>{
  const f=String(inp.value||'88.5').trim();
  const hit=SIGNALS.find(x=>x.freq===f)||SIGNALS[Math.floor(Math.random()*SIGNALS.length)];
  void save(m=>{m.radio.freq=f;m.radio.log.unshift({freq:f,name:hit.name,msg:hit.msg,at:new Date().toLocaleTimeString().slice(0,5)});m.radio.log=m.radio.log.slice(0,10);});
 },true));
 area.append(barRow);
 area.append(el('p','Frecuencias conocidas: '+SIGNALS.map(x=>x.freq+' MHz').join(' · '),'color:var(--wos-muted);font-size:12px;margin:4px 0'));
 if(!rd.log.length)area.append(el('p','Pulsa Escanear para buscar señales cercanas.','color:var(--wos-muted);font-size:12px'));
 for(const l of rd.log){
  const box=el('div',null,'padding:6px 8px;border:1px solid var(--wos-border,rgba(127,127,127,.25));border-radius:8px;margin:4px 0;font-size:12px');
  box.append(el('b',l.freq+' MHz · '+l.name+' ('+l.at+')','display:block'),el('span',l.msg));
  area.append(box);
 }
}
function draw(area){
 const s=meta();
 const tabs=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px');
 [['surv','🧭 Supervivencia'],['shelter','🏕️ Refugio'],['radio','📻 Radio']].forEach(([id,lbl])=>tabs.append(btn(lbl,()=>{tab=id;update();},tab===id)));
 area.append(tabs);
 if(tab==='surv')drawSurv(area,s);
 else if(tab==='shelter')drawShelter(area,s);
 else drawRadio(area,s);
}
function update(){if(!dialog||!dialog.open)return;if(key()!==owner){dialog.close();return;}const a=dialog.querySelector('[data-surv50]');if(a){a.replaceChildren();draw(a);}}
function open(){
 const root=host.desktop();if(!root)return;scope();
 if(dialog&&dialog.open){update();return;}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-surv50';d.style.width='min(480px,94vw)';d.style.maxHeight='88dvh';
 const head=document.createElement('header');head.append(el('strong','🏕️ Supervivencia, Radio y Refugio'),btn('Cerrar',()=>d.close()));
 const area=el('div');area.dataset.surv50='1';d.append(head,area);
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});
 root.append(d);d.showModal();update();
}
function mount(){
 const root=host.desktop();if(!root)return;
 const top=root.querySelector('.wos-top-right');if(!top||top.querySelector('[data-surv-btn50]'))return;
 const b=btn('🏕️ Supervivencia',open);b.dataset.survBtn50='1';b.title='Supervivencia, radio y refugio';top.prepend(b);
}
return Object.freeze({open,mount});
}
