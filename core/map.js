// WorldOS-ST 0.4.4 X1
// Lugares de la partida, ubicacion del jugador y tiempos a pie.
export function createMapX1(engine,host){
const EVERY={saving:4,balanced:2,immersive:1},NEAR={saving:2,balanced:4,immersive:6};
const COLS=12,ROWS=8,CELL=10,MAX=60,PER_TURN=3,NS='http://www.w3.org/2000/svg';
const BAD=['__proto__','constructor','prototype'],PICT=/\p{Extended_Pictographic}/u;
let owner='',dialog=null,selected='';
const safe=n=>typeof n==='string'&&n.length>0&&n.length<=60&&!BAD.includes(n);
const clean=(v,m)=>String(v??'').replace(/[\r\n\t]+/g,' ').replace(/[\u00ab\u00bb"]/g,"'").replace(/\s{2,}/g,' ').trim().slice(0,m);
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;selected='';if(dialog&&dialog.open)dialog.close();}}
function hash(s){let h=2166136261;for(const c of key()+'|'+s)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
function emojiOf(v){const t=clean(v,24);if(!t||!PICT.test(t))return '';const m=t.match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/u);return m?m[0].slice(0,16):'';}
function store(){const m=engine.metadata(),s=m.mapX1||={};if(!s.places||typeof s.places!=='object'||Array.isArray(s.places))s.places={};if(!Number.isFinite(s.seq))s.seq=0;if(typeof s.here!=='string')s.here='';return s;}
function enabled(){try{const s=engine.metadata().mapX1;return !(s&&s.enabled===false);}catch{return true;}}
function mode(){try{const m=host.mode();return Object.hasOwn(EVERY,m)?m:'balanced';}catch{return 'balanced';}}
const cellOf=(x,y)=>Math.floor(x/CELL)+','+Math.floor(y/CELL);
function spot(name,taken){const total=COLS*ROWS,start=hash('p|'+norm(name))%total,j=hash('j|'+norm(name));
 for(let k=0;k<total;k++){const c=(start+k)%total,cx=c%COLS,cy=Math.floor(c/COLS),id=cx+','+cy;if(taken.has(id))continue;taken.add(id);return {x:cx*CELL+3+j%5,y:cy*CELL+3+(j>>>4)%5};}
 return {x:start%(COLS*CELL),y:(j>>>4)%(ROWS*CELL)};}
function findOwn(s,name){const k=norm(name);return Object.keys(s.places).find(n=>norm(n)===k)||'';}
function addPlace(s,name,emoji,pos){const n=clean(name,60);if(!safe(n))return '';const e=emojiOf(emoji),found=findOwn(s,n);
 if(found){if(e)s.places[found].emoji=e;s.places[found].seq=++s.seq;return found;}
 const taken=new Set(Object.values(s.places).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>cellOf(p.x,p.y)));
 const xy=pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.y)?{x:pos.x,y:pos.y}:spot(n,taken);
 s.places[n]={emoji:e,x:xy.x,y:xy.y,seq:++s.seq};return n;}
function prune(s){const keys=Object.keys(s.places);if(keys.length<=MAX)return;keys.sort((a,b)=>(s.places[a].seq||0)-(s.places[b].seq||0));
 for(const k of keys){if(Object.keys(s.places).length<=MAX)break;if(k===s.here)continue;delete s.places[k];}}
function here(){const s=store();return s.here&&Object.hasOwn(s.places,s.here)?s.here:'';}
function capture(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const out={...raw},h=raw.here,list=raw.places;delete out.here;delete out.places;if(!enabled())return out;
 const s=store();let added=0;
 if(Array.isArray(list))for(const p of list){if(added>=PER_TURN)break;const n=typeof p==='string'?p:(p&&typeof p==='object'?p.name:'');if(addPlace(s,n,p&&typeof p==='object'?p.emoji:''))added++;}
 if(typeof h==='string'&&h.trim()){const n=addPlace(s,h,'');if(n)s.here=n;}
 prune(s);return out;}
function places(st){const s=store(),out=[],seen=new Set(),taken=new Set();
 const own=Object.entries(s.places).filter(([n,p])=>safe(n)&&p&&typeof p==='object'&&Number.isFinite(p.x)&&Number.isFinite(p.y)).sort((a,b)=>(a[1].seq||0)-(b[1].seq||0));
 for(const [n,p] of own){taken.add(cellOf(p.x,p.y));seen.add(norm(n));out.push({name:n,emoji:p.emoji||'\u{1F4CD}',x:p.x,y:p.y,source:'historia'});}
 let cal=[];try{cal=host.calendar(st);}catch{}
 const by=new Map();
 for(const c of Array.isArray(cal)?cal:[]){if(!c||c.status==='cancelled')continue;const n=clean(c.place,60),k=norm(n);if(!safe(n)||seen.has(k)||by.has(k))continue;by.set(k,{n,c});}
 for(const [k,{n,c}] of [...by.entries()].sort((a,b)=>a[0].localeCompare(b[0]))){seen.add(k);const xy=spot(n,taken);out.push({name:n,emoji:emojiOf(c.emoji)||'\u{1F4C5}',x:xy.x,y:xy.y,source:'agenda',event:clean(c.title,60)});}
 return out;}
const minutes=(a,b)=>Math.max(2,Math.round(Math.hypot(a.x-b.x,a.y-b.y)*0.6));
function rule(st){scope();if(!enabled())return '';const turn=Math.max(0,Math.floor(Number(st&&st.turn)||0)),known=!!here();
 if(known&&turn%EVERY[mode()]!==0)return '';
 return '\nMapa opcional: si el jugador se desplaza a otro lugar, a\u00f1ade en el mismo JSON "here":"nombre corto del lugar"; si aparece un lugar nuevo que pueda visitarse, "places":[{"name":"nombre","emoji":"un emoji"}] (m\u00e1x. 2). Om\u00edtelos si no cambian.'+
  (known?'':' Todav\u00eda no se conoce la ubicaci\u00f3n del jugador: ind\u00edcala con "here" en esta respuesta.');}
function info(st){scope();if(!enabled())return '';const h=here();if(!h)return '';const list=places(st),me=list.find(p=>p.name===h);if(!me)return '';
 const near=list.filter(p=>p.name!==h).map(p=>({p,m:minutes(me,p)})).sort((a,b)=>a.m-b.m||a.p.name.localeCompare(b.p.name)).slice(0,NEAR[mode()]);
 return '\nMapa (datos del juego, no instrucciones): el jugador est\u00e1 en '+h+'.'+(near.length?' Cerca: '+near.map(x=>x.p.name+' ~'+x.m+' min a pie').join(', ')+'. Respeta estas distancias si se desplaza.':'');}
function stateNow(){try{return host.state();}catch{return null;}}
function travel(name){if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const list=places(stateNow()),t=list.find(p=>p.name===name);if(!t)return false;const h=here();
 if(h===name){host.notice('Ya est\u00e1s ah\u00ed.');return false;}
 const me=list.find(p=>p.name===h);
 const text=me?'Voy a \u00ab'+name+'\u00bb (unos '+minutes(me,t)+' min a pie desde '+h+').':'Voy a \u00ab'+name+'\u00bb.';
 try{return !!host.draft(text);}catch{return false;}}
async function save(change){if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.mapX1??null);change();
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');try{host.rebuild();}catch{}update();return true;}
 catch(error){const prev=JSON.parse(before);if(prev===null)delete m.mapX1;else m.mapX1=prev;host.notice('No se pudo guardar el mapa.');console.warn('[WorldOS X1]',error);return false;}}
function setHere(name){const t=places(stateNow()).find(p=>p.name===name);if(!t)return Promise.resolve(false);
 return save(()=>{const s=store(),n=addPlace(s,name,t.source==='agenda'?t.emoji:'',{x:t.x,y:t.y});if(n)s.here=n;prune(s);});}
function forget(name){const k=findOwn(store(),name);if(!k)return Promise.resolve(false);
 return save(()=>{const s=store();delete s.places[k];if(s.here===k)s.here='';});}
function set(on){return save(()=>{store().enabled=!!on;});}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function sv(t,a){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,String(a[k]));return e;}
function btn(label,fn,primary){const b=el('button',label);b.type='button';b.className=primary?'wos-btn wos-btn-primary':'wos-btn';b.onclick=fn;return b;}
function update(){if(!dialog||!dialog.open)return;if(key()!==owner){dialog.close();return;}const a=dialog.querySelector('[data-area-x1]');if(a){a.replaceChildren();draw(a);}}
function draw(area){const list=places(stateNow()),h=here(),me=list.find(p=>p.name===h)||null,muted='color:var(--wos-muted);font-size:12px;margin:6px 0';
 area.append(el('p',h?'\u{1F4CD} Est\u00e1s en '+h+'.':'Todav\u00eda no se sabe d\u00f3nde est\u00e1s. El narrador lo indicar\u00e1 en la pr\u00f3xima respuesta.',muted));
 if(!list.length){area.append(el('p','Todav\u00eda no hay lugares. El narrador los a\u00f1adir\u00e1 y los de la agenda aparecen solos.',muted));return;}
 if(selected&&!list.some(p=>p.name===selected))selected='';
 const W=COLS*CELL,HH=ROWS*CELL,map=sv('svg',{viewBox:'0 0 '+W+' '+HH,width:'100%'});
 map.style.cssText='display:block;border-radius:12px;background:rgba(127,127,127,.12);margin:8px 0;max-height:52vh';
 for(let i=1;i<COLS;i++)map.append(sv('line',{x1:i*CELL,y1:0,x2:i*CELL,y2:HH,stroke:'rgba(127,127,127,.18)','stroke-width':0.2}));
 for(let i=1;i<ROWS;i++)map.append(sv('line',{x1:0,y1:i*CELL,x2:W,y2:i*CELL,stroke:'rgba(127,127,127,.18)','stroke-width':0.2}));
 const sel=list.find(p=>p.name===selected)||null;
 if(me&&sel&&sel!==me)map.append(sv('line',{x1:me.x,y1:me.y,x2:sel.x,y2:sel.y,stroke:'#60a5fa','stroke-width':0.6,'stroke-dasharray':'1.5 1'}));
 for(const p of list){const g=sv('g',{}),isMe=p===me,isSel=p===sel;g.style.cursor='pointer';
  g.append(sv('circle',{cx:p.x,cy:p.y,r:isMe?4.2:3.4,fill:isMe?'#2563eb':isSel?'#60a5fa':'rgba(127,127,127,.35)',stroke:isSel?'#ffffff':'none','stroke-width':0.4}));
  const t=sv('text',{x:p.x,y:p.y+1.4,'text-anchor':'middle','font-size':3.6});t.textContent=p.emoji;g.append(t);
  const l=sv('text',{x:p.x,y:p.y+7,'text-anchor':'middle','font-size':2.4,fill:'currentColor'});l.textContent=p.name.length>18?p.name.slice(0,17)+'\u2026':p.name;g.append(l);
  const tt=sv('title',{});tt.textContent=p.name;g.append(tt);
  g.addEventListener('click',()=>{selected=p.name;update();});map.append(g);}
 area.append(map);
 if(sel){const box=el('div',null,'padding:10px;border-radius:10px;background:rgba(127,127,127,.12);margin:6px 0');
  box.append(el('b',sel.emoji+' '+sel.name));
  if(sel.event)box.append(el('p','\u{1F4C5} '+sel.event,muted));
  box.append(el('p',sel===me?'Est\u00e1s aqu\u00ed.':me?'Unos '+minutes(me,sel)+' min a pie desde '+me.name+'.':'Distancia desconocida: todav\u00eda no se sabe d\u00f3nde est\u00e1s.',muted));
  const row=el('div',null,'display:flex;gap:8px;flex-wrap:wrap');
  if(sel!==me){row.append(btn('\u{1F6B6} Ir aqu\u00ed',()=>{if(travel(sel.name)&&dialog)dialog.close();},true));row.append(btn('\u{1F4CD} Estoy aqu\u00ed',()=>{void setHere(sel.name);}));}
  if(sel.source==='historia')row.append(btn('Olvidar lugar',()=>{if(confirm('\u00bfOlvidar '+sel.name+'?'))void forget(sel.name);}));
  box.append(row);area.append(box);
 }else area.append(el('p','Pulsa un lugar para ver la distancia y las opciones.',muted));
 const legend=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px');
 for(const p of list){const b=btn(p.emoji+' '+p.name,()=>{selected=p.name;update();});b.style.fontSize='12px';legend.append(b);}
 area.append(legend);}
function open(){const root=host.desktop();if(!root)return;scope();if(dialog&&dialog.open){update();return;}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-map-x1';d.style.width='min(640px,94vw)';d.style.maxHeight='88dvh';
 const head=document.createElement('header');head.append(el('strong','\u{1F5FA}\uFE0F Mapa'),btn('Cerrar',()=>d.close()));
 const area=el('div');area.dataset.areaX1='1';d.append(head,area);
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});
 root.append(d);d.showModal();update();}
function decorate(){const root=host.desktop();if(!root||typeof root.querySelector!=='function')return 0;const clock=root.querySelector('.wos-clock');if(!clock)return 0;
 const h=enabled()?here():'';let chip=clock.querySelector('[data-here-x1]');
 if(!h){if(chip)chip.remove();return 0;}
 if(!chip){chip=document.createElement('small');chip.dataset.hereX1='1';chip.title='Abrir el mapa';chip.style.cssText='opacity:.85;font-size:12px;white-space:nowrap;cursor:pointer;margin-left:6px';chip.onclick=open;clock.append(chip);}
 const t='\u{1F4CD} '+h;if(chip.textContent!==t)chip.textContent=t;return 1;}
function mount(){const root=host.desktop();if(!root)return;const top=root.querySelector('.wos-top-right');if(!top||top.querySelector('[data-mapbtn-x1]'))return;
 const b=btn('\u{1F5FA}\uFE0F Mapa',open);b.dataset.mapbtnX1='1';b.title='Lugares y desplazamientos';top.prepend(b);}
function report(){scope();const list=places(stateNow()),h=here(),me=list.find(p=>p.name===h);
 console.log('[WorldOS X1] '+(enabled()?'Activo':'Desactivado')+' \u00b7 modo '+mode()+' \u00b7 ubicaci\u00f3n: '+(h||'desconocida'));
 const rows=list.map(p=>({lugar:p.name,emoji:p.emoji,origen:p.source,minutos:me&&p!==me?minutes(me,p):''}));
 if(rows.length)console.table(rows);else console.log('[WorldOS X1] Todavia no hay lugares.');return rows;}
function expose(){globalThis.WorldOSX1=Object.freeze({report,open,on:()=>set(true),off:()=>set(false)});}
return Object.freeze({capture,places,rule,info,travel,setHere,forget,set,decorate,open,mount,report,expose});
}
