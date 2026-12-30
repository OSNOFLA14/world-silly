// WorldOS-ST 0.4.4 X2
// Minimapa en la ventana Historia y rutas con paradas.
export function createMapX2(engine,host){
const MAXSTOPS=5,NS='http://www.w3.org/2000/svg';
let owner='',dialog=null,stops=[];
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;stops=[];if(dialog&&dialog.open)dialog.close();}}
function stateNow(){try{return host.state();}catch{return null;}}
function list(){try{const l=host.places(stateNow());return Array.isArray(l)?l.filter(p=>p&&typeof p.name==='string'&&Number.isFinite(p.x)&&Number.isFinite(p.y)):[];}catch{return [];}}
function here(){try{return String(host.here()||'');}catch{return '';}}
const minutes=(a,b)=>Math.max(2,Math.round(Math.hypot(a.x-b.x,a.y-b.y)*0.6));
function route(names){const l=list(),by=new Map(l.map(p=>[p.name,p])),h=here();let from=by.get(h)||null;const legs=[];let total=0;
 for(const n of (Array.isArray(names)?names:[])){if(legs.length>=MAXSTOPS)break;const p=by.get(n);if(!p||p===from)continue;
  const m=from?minutes(from,p):null;legs.push({name:n,from:from?from.name:'',min:m});if(m)total+=m;from=p;}
 return {start:h,legs,total,known:!!by.get(h)};}
function text(r){if(!r||!r.legs.length)return '';
 const parts=r.legs.map(l=>'\u00ab'+l.name+'\u00bb'+(l.min?' (~'+l.min+' min)':''));
 return 'Hago una ruta'+(r.known?' desde '+r.start:'')+': '+parts.join(', luego ')+'.'+(r.known&&r.total?' En total, unos '+r.total+' min a pie.':'');}
function draftRoute(names){scope();if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const t=text(route(Array.isArray(names)?names:stops));
 if(!t){host.notice('A\u00f1ade al menos una parada distinta de tu ubicaci\u00f3n.');return false;}
 try{return !!host.draft(t);}catch{return false;}}
function miniOn(){try{const s=engine.metadata().mapX2;return !!(s&&s.mini===true);}catch{return false;}}
async function setMini(on){if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 const m=engine.metadata(),prev=m.mapX2===undefined?undefined:JSON.stringify(m.mapX2);
 m.mapX2={...(m.mapX2&&typeof m.mapX2==='object'?m.mapX2:{}),mini:!!on};
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');try{decorate();}catch{}return true;}
 catch(e){if(prev===undefined)delete m.mapX2;else m.mapX2=JSON.parse(prev);host.notice('No se pudo guardar la preferencia.');console.warn('[WorldOS X2]',e);return false;}}
function storyWin(){const root=host.desktop();if(!root||typeof root.querySelector!=='function')return null;
 const c=root.querySelector('.wos-clock');return (c&&c.closest?c.closest('.wos-win'):null)||root.querySelector('.wos-win[data-app="story"]');}
function decorate(){scope();let mobile=false;try{mobile=!!host.mobile();}catch{}
 const w=storyWin();if(!w)return 0;let el=w.querySelector('[data-mini-x2]');
 if(mobile||w.classList.contains('wos-min')){if(el)el.remove();return 0;}
 const on=miniOn(),h=here(),l=list();
 if(!on){if(el)el.remove();return 0;}
 const sig='1|'+h+'|'+l.map(p=>p.name+':'+p.x+':'+p.y).join(';');
 if(el&&el.dataset.sig===sig)return 0;
 try{if(getComputedStyle(w).position==='static')w.style.position='relative';}catch{}
 const box=document.createElement('div');box.dataset.miniX2='1';box.dataset.sig=sig;
 box.style.cssText='position:absolute;top:46px;right:14px;z-index:6;border-radius:10px;background:rgba(17,19,24,.86);box-shadow:0 2px 10px rgba(0,0,0,.35);color:#e5e7eb;font-size:10px';
 if(!on){const b=document.createElement('button');b.type='button';b.textContent='\u{1F5FA}\uFE0F';b.title='Mostrar minimapa';
  b.style.cssText='background:none;border:0;cursor:pointer;font-size:16px;padding:4px 6px;color:inherit';
  b.onclick=e=>{e.stopPropagation();void setMini(true);};box.append(b);}
 else{box.style.width='136px';box.style.padding='4px 5px 5px';
  const top=document.createElement('div');top.style.cssText='display:flex;align-items:center;gap:4px;margin-bottom:2px';
  const t=document.createElement('span');t.textContent=h?'\u{1F4CD} '+(h.length>16?h.slice(0,15)+'\u2026':h):'\u{1F4CD} ubicaci\u00f3n desconocida';
  t.style.cssText='flex:1;overflow:hidden;white-space:nowrap;opacity:.9';
  const x=document.createElement('button');x.type='button';x.textContent='\u2715';x.title='Ocultar minimapa';
  x.style.cssText='background:none;border:0;color:inherit;cursor:pointer;opacity:.7;padding:0 2px';
  x.onclick=e=>{e.stopPropagation();void setMini(false);};top.append(t,x);
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 120 80');s.setAttribute('width','100%');
  s.style.cssText='display:block;border-radius:6px;background:rgba(127,127,127,.15);cursor:pointer';
  const me=l.find(p=>p.name===h);
  for(const p of l){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);
   c.setAttribute('r',p===me?4:2.6);c.setAttribute('fill',p===me?'#3b82f6':'rgba(200,200,200,.55)');
   const tt=document.createElementNS(NS,'title');tt.textContent=p.name;c.append(tt);s.append(c);}
  if(!l.length){const tx=document.createElementNS(NS,'text');tx.setAttribute('x',60);tx.setAttribute('y',43);tx.setAttribute('text-anchor','middle');
   tx.setAttribute('font-size',7);tx.setAttribute('fill','currentColor');tx.textContent='Sin lugares';s.append(tx);}
  s.onclick=e=>{e.stopPropagation();try{host.openMap();}catch{}};box.append(top,s);}
 if(el)el.replaceWith(box);else w.append(box);return 1;}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function btn(label,fn,primary){const b=el('button',label);b.type='button';b.className=primary?'wos-btn wos-btn-primary':'wos-btn';b.onclick=fn;return b;}
function update(){if(!dialog||!dialog.open)return;if(key()!==owner){dialog.close();return;}const a=dialog.querySelector('[data-area-x2]');if(a){a.replaceChildren();draw(a);}}
function draw(area){const l=list(),h=here(),muted='color:var(--wos-muted);font-size:12px;margin:6px 0';
 stops=stops.filter(n=>l.some(p=>p.name===n));
 area.append(el('p',h?'Sales desde '+h+'.':'Todav\u00eda no se sabe d\u00f3nde est\u00e1s: no se puede calcular el primer tramo.',muted));
 if(!l.length){area.append(el('p','Todav\u00eda no hay lugares en el mapa.',muted));return;}
 const r=route(stops);
 area.append(el('h3','Paradas ('+r.legs.length+'/'+MAXSTOPS+')','margin:10px 0 4px'));
 if(!r.legs.length)area.append(el('p','Pulsa lugares de la lista para a\u00f1adirlos en orden.',muted));
 r.legs.forEach((g,i)=>area.append(el('p',(i+1)+'. '+g.name+(g.min?' \u2014 ~'+g.min+' min desde '+g.from:''),'margin:3px 0')));
 if(r.known&&r.total)area.append(el('p','Total: unos '+r.total+' min a pie.','font-weight:600;margin:6px 0'));
 const row=el('div',null,'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0');
 row.append(btn('\u270D\uFE0F Escribir en Historia',()=>{if(draftRoute(stops)){stops=[];if(dialog)dialog.close();}},true),
  btn('Quitar \u00faltima',()=>{stops.pop();update();}),btn('Vaciar',()=>{stops=[];update();}));
 area.append(row);
 area.append(el('h3','Lugares','margin:12px 0 4px'));
 const g=el('div',null,'display:flex;gap:6px;flex-wrap:wrap');
 for(const p of l){const b=btn((p.emoji||'\u{1F4CD}')+' '+p.name+(p.name===h?' (aqu\u00ed)':''),()=>{
   if(stops.length>=MAXSTOPS){host.notice('M\u00e1ximo '+MAXSTOPS+' paradas.');return;}
   if(stops[stops.length-1]===p.name)return;stops.push(p.name);update();});
  b.style.fontSize='12px';g.append(b);}
 area.append(g);}
function open(){const root=host.desktop();if(!root)return;scope();if(dialog&&dialog.open){update();return;}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-route-x2';d.style.width='min(520px,94vw)';d.style.maxHeight='86dvh';
 const head=document.createElement('header');head.append(el('strong','\u{1F9ED} Ruta'),btn('Cerrar',()=>d.close()));
 const area=el('div');area.dataset.areaX2='1';d.append(head,area);
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});
 root.append(d);d.showModal();update();}
function mount(){const root=host.desktop();if(!root)return;const top=root.querySelector('.wos-top-right');if(!top||top.querySelector('[data-route-x2]'))return;
 const b=btn('\u{1F9ED} Ruta',open);b.dataset.routeX2='1';b.title='Planear una ruta con paradas';top.prepend(b);}
function report(){scope();const r=route(stops);
 console.log('[WorldOS X2] Minimapa '+(miniOn()?'visible':'oculto')+' \u00b7 ubicaci\u00f3n: '+(here()||'desconocida')+' \u00b7 paradas: '+r.legs.length);
 if(r.legs.length)console.table(r.legs);return r;}
function expose(){globalThis.WorldOSX2=Object.freeze({report,route:open,mini:on=>setMini(on!==false)});}
return Object.freeze({route,text,draftRoute,setMini,decorate,open,mount,report,expose,stops:()=>stops.slice()});
}
