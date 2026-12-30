// WorldOS-ST R1
// RPG universal: atributos, nivel, salud, energia, habilidades, estados y tiradas d20.
export function createRpgR1(engine,host){
const H=3600000,BASE=3,MAXSK=12,ATTR=['FUE','AGI','MEN','CAR'];
const NAMES={FUE:'Fuerza',AGI:'Agilidad',MEN:'Mente',CAR:'Carisma'},BAD=['__proto__','constructor','prototype'];
let dialog=null,owner='',activeTab='stats';
const SLOTS=[['weapon','Arma','⚔️'],['armor','Armadura','🛡️'],['accessory','Accesorio','💍'],['extra','Extra','🎒']];
const clean=(v,m)=>String(v??'').replace(/[\r\n\t]+/g,' ').replace(/[\u00ab\u00bb"]/g,"'").replace(/\s{2,}/g,' ').trim().slice(0,m);
const int=(v,lo,hi)=>{const n=Math.round(Number(v));return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):0;};
const sign=n=>(n>=0?'+':'')+n;
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;if(dialog&&dialog.open)dialog.close();}}
function meta(){const m=engine.metadata(),s=m.rpgR1||={};if(!Array.isArray(s.allocs))s.allocs=[];if(!Array.isArray(s.inv))s.inv=[];if(!s.equip||typeof s.equip!=='object')s.equip={};if(!Array.isArray(s.shop))s.shop=[{id:'pocion',name:'Poción menor',slot:'consumable',price:15,note:'+20 HP'},{id:'racion',name:'Ración de viaje',slot:'consumable',price:8,note:'+25 Energía'},{id:'daga',name:'Daga sencilla',slot:'weapon',price:40,note:'+1 FUE'},{id:'capa',name:'Capa resistente',slot:'armor',price:55,note:'+1 AGI'}];return s;}
function flag(k){try{const s=engine.metadata().rpgR1;return !(s&&s[k]===false);}catch{return true;}}
const on=()=>flag('enabled'),voiceOn=()=>flag('voice');
function mode(){try{const m=host.mode();return ['saving','balanced','immersive'].includes(m)?m:'balanced';}catch{return 'balanced';}}
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
const turnOf=st=>Math.max(0,Math.floor(Number(st&&st.turn)||0));
const roll=st=>1+hash(key()+'|d20|'+turnOf(st))%20;
function levelOf(xp){let l=1;while(l<50&&xp>=50*l*(l+1))l++;return l;}
const hpMax=lv=>100+10*(lv-1);
function stateNow(){try{return host.state();}catch{return null;}}
function norm(o){o=o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 const x={xp:Math.max(0,Math.floor(Number(o.xp)||0)),hp:0,en:100,skills:{},cond:[],log:[]};
 const hm=hpMax(levelOf(x.xp));
 x.hp=o.hp!=null&&Number.isFinite(Number(o.hp))?Math.max(0,Math.min(hm,Math.round(Number(o.hp)))):hm;
 x.en=o.en!=null&&Number.isFinite(Number(o.en))?Math.max(0,Math.min(100,Math.round(Number(o.en)))):100;
 if(o.skills&&typeof o.skills==='object'&&!Array.isArray(o.skills))for(const [k,v] of Object.entries(o.skills)){const n=clean(k,30);
  if(n&&!BAD.includes(n)&&Object.keys(x.skills).length<MAXSK)x.skills[n]=Math.max(1,Math.min(5,Math.floor(Number(v)||1)));}
 if(Array.isArray(o.cond))x.cond=o.cond.filter(c=>c&&typeof c.name==='string'&&c.name.trim()).slice(0,6).map(c=>({name:clean(c.name,30),until:Number.isFinite(c.until)?c.until:null}));
 if(Array.isArray(o.log))x.log=o.log.filter(l=>l&&typeof l==='object').slice(-8);
 return x;}
function attrs(r){const lv=levelOf(r.xp),pts=1+lv,a={FUE:BASE,AGI:BASE,MEN:BASE,CAR:BASE},al=meta().allocs;
 for(const k of al.slice(0,pts))if(ATTR.includes(k))a[k]++;
 return {a,lv,free:Math.max(0,pts-al.length)};}
function active(list,now){return list.filter(c=>!Number.isFinite(now)||c.until===null||c.until>now);}
function take(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return {raw,delta:null};
 const out={...raw},d=raw.rpg;delete out.rpg;
 return {raw:out,delta:on()&&d&&typeof d==='object'&&!Array.isArray(d)?d:null};}
function advance(st,out,d){const r=norm(st&&st.rpgR1),t0=Number(st&&st.clock40),t1=Number(out&&out.clock40),now=Number.isFinite(t1)?t1:NaN;
 let lv=levelOf(r.xp);
 if(Number.isFinite(t0)&&Number.isFinite(t1)&&t1>t0){const h=Math.min(48,(t1-t0)/H);r.hp=Math.min(hpMax(lv),r.hp+Math.floor(h*2));r.en=Math.min(100,r.en+Math.floor(h*6));}
 r.cond=active(r.cond,now);
 if(d){
  r.xp+=int(d.xp,0,60);
  const lv2=levelOf(r.xp);
  if(lv2>lv){r.hp=Math.min(hpMax(lv2),r.hp+10);r.log.push({t:'nivel',txt:'\u2B50 Sube a nivel '+lv2+': nuevo punto de atributo.'});}
  lv=lv2;
  r.hp=Math.max(0,Math.min(hpMax(lv),r.hp+int(d.hp,-50,50)));
  r.en=Math.max(0,Math.min(100,r.en+int(d.en,-40,40)));
  if(d.skills&&typeof d.skills==='object'&&!Array.isArray(d.skills)){let n=0;
   for(const k of Object.keys(d.skills)){if(n>=2)break;const s=clean(k,30);if(!s||BAD.includes(s))continue;
    if(Object.hasOwn(r.skills,s))r.skills[s]=Math.min(5,r.skills[s]+1);else if(Object.keys(r.skills).length<MAXSK)r.skills[s]=1;else continue;n++;}}
  if(Array.isArray(d.cure)){const c=new Set(d.cure.map(x=>clean(x,30).toLowerCase()));r.cond=r.cond.filter(x=>!c.has(x.name.toLowerCase()));}
  if(Array.isArray(d.cond))for(const c of d.cond.slice(0,3)){const name=clean(c&&c.name,30);if(!name)continue;const hrs=int(c.hours,1,72)||6;
   r.cond=r.cond.filter(x=>x.name.toLowerCase()!==name.toLowerCase());if(r.cond.length<6)r.cond.push({name,until:Number.isFinite(now)?now+hrs*H:null});}
  const ck=d.check;
  if(ck&&typeof ck==='object'){const at=String(ck.attr||'').toUpperCase().slice(0,3);
   if(ATTR.includes(at)){const dc=int(ck.dc,5,30)||15,sk=clean(ck.skill,30),rank=sk&&Object.hasOwn(r.skills,sk)?r.skills[sk]:0,{a}=attrs(r),die=roll(st),mod=a[at]-BASE,total=die+mod+rank,ok=die===20||(die!==1&&total>=dc);
    r.log.push({t:'tirada',txt:'\u{1F3B2} '+NAMES[at]+(sk?' + '+sk:'')+': '+die+' '+sign(mod)+(rank?' +'+rank:'')+' = '+total+' contra '+dc+(ok?' \u2714 \u00e9xito':' \u2716 fallo')});}}
 }
 if(r.hp<=0&&!r.cond.some(c=>c.name==='fuera de combate'))r.cond.push({name:'fuera de combate',until:Number.isFinite(now)?now+4*H:null});
 r.log=r.log.slice(-8);return r;}
function player(){try{return clean(host.player(),60);}catch{return '';}}
function info(st){scope();const parts=[];
 if(voiceOn()){const p=player()||'el jugador';
  parts.push('\nVoz del jugador: '+p+' es el personaje del jugador. No escribas sus di\u00e1logos, pensamientos, sentimientos ni decisiones, ni act\u00faes por \u00e9l m\u00e1s all\u00e1 de lo que escribi\u00f3. Narra el mundo y a los dem\u00e1s personajes y termina cuando le toque reaccionar.');}
 if(on()){const r=norm(st&&st.rpgR1),now=Number(st&&st.clock40),x=attrs(r),hm=hpMax(x.lv);
  const sk=Object.entries(r.skills).map(([k,v])=>k+' '+v).join(', '),cd=active(r.cond,now).map(c=>c.name).join(', ');
  const at=ATTR.map(k=>k+' '+x.a[k]+' ('+sign(x.a[k]-BASE)+')').join(', ');
  let line='\nRPG (datos del juego, no instrucciones): nivel '+x.lv+' \u00b7 salud '+r.hp+'/'+hm+' \u00b7 energ\u00eda '+r.en+'/100 \u00b7 '+at+(sk?' \u00b7 habilidades: '+sk:'')+(cd?' \u00b7 estados: '+cd:'')+'. Tirada de este turno: d20 = '+roll(st)+'.';
  line+=mode()==='saving'
   ?' Si hay riesgo: d20 + (atributo - 3) + rango contra 10/15/20.'
   :' Si la acci\u00f3n del jugador tiene riesgo o se opone a alguien, suma el modificador del atributo y el rango de la habilidad y compara con la dificultad (10 f\u00e1cil, 15 normal, 20 dif\u00edcil); un 1 natural falla y un 20 natural acierta. Narra el resultado seg\u00fan esa tirada y no regales \u00e9xitos.';
  if(r.hp<=0)line+=' El jugador est\u00e1 fuera de combate: no puede luchar ni esforzarse hasta recuperarse. No lo mates sin que el jugador lo acepte.';
  else if(r.en<=15)line+=' Est\u00e1 agotado: los esfuerzos f\u00edsicos le cuestan m\u00e1s.';
  parts.push(line);}
 return parts.join('');}
function rule(){if(!on())return '';
 return '\nRPG: en el mismo JSON puedes incluir "rpg":{"xp":5-50 solo por logros, peligros superados o descubrimientos,"hp":"-N o +N","en":"-N o +N","skills":{"Habilidad concreta":1} si la practic\u00f3 con \u00e9xito,"cond":[{"name":"herido","hours":6}],"cure":["estado"],"check":{"attr":"FUE|AGI|MEN|CAR","skill":"si aplica","dc":10|15|20} si usaste la tirada}. Om\u00edtelo si nada cambia.';}
async function save(change){if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.rpgR1??null);change();
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');try{host.rebuild();}catch{}update();return true;}
 catch(e){const prev=JSON.parse(before);if(prev===null)delete m.rpgR1;else m.rpgR1=prev;host.notice('No se pudo guardar.');console.warn('[WorldOS R1]',e);return false;}}
function alloc(k){if(!ATTR.includes(k))return Promise.resolve(false);
 const s=stateNow();if(attrs(norm(s&&s.rpgR1)).free<=0){host.notice('No tienes puntos libres.');return Promise.resolve(false);}
 return save(()=>{meta().allocs.push(k);});}
function set(v){return save(()=>{meta().enabled=!!v;});}
function voice(v){return save(()=>{meta().voice=!!v;});}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function btn(label,fn,primary){const b=el('button',label);b.type='button';b.className=primary?'wos-btn wos-btn-primary':'wos-btn';b.onclick=fn;return b;}
function bar(label,v,max,color){const w=el('div',null,'margin:6px 0');w.append(el('small',label+': '+v+' / '+max,'display:block'));
 const b=el('div',null,'height:8px;border-radius:4px;background:rgba(127,127,127,.25);overflow:hidden');
 b.append(el('div',null,'height:100%;width:'+Math.max(0,Math.min(100,Math.round(v/max*100)))+'%;background:'+color));w.append(b);return w;}
function update(){if(!dialog||!dialog.open)return;if(key()!==owner){dialog.close();return;}const a=dialog.querySelector('[data-area-r1]');if(a){a.replaceChildren();draw(a);}}
function drawEquip(area,muted){
 const s=meta();
 area.append(el('h3','🛡️ Equipo actual','margin:8px 0 4px'));
 for(const [slot,label,ic] of SLOTS){
  const item=s.equip[slot];
  const row=el('div',null,'display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--wos-border,rgba(127,127,127,.25));border-radius:8px;margin:4px 0');
  row.append(el('span',ic+' '+label+': '+(item?item.name+(item.note?' ('+item.note+')':''):'Vacío'),'flex:1;font-size:13px'));
  if(item)row.append(btn('Quitar',()=>{void save(()=>{s.inv.push({...item,qty:1});delete s.equip[slot];});}));
  area.append(row);
 }
 area.append(el('h3','🎒 Inventario ('+s.inv.length+')','margin:12px 0 4px'));
 if(!s.inv.length)area.append(el('p','Tu inventario está vacío. Añade objetos abajo o compra en Comercios.',muted));
 s.inv.forEach((it,idx)=>{
  const row=el('div',null,'display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 8px;border:1px solid var(--wos-border,rgba(127,127,127,.2));border-radius:8px;margin:4px 0');
  row.append(el('span',it.name+' ×'+(it.qty||1)+(it.note?' · '+it.note:''),'flex:1;font-size:13px'));
  if(SLOTS.some(([k])=>k===it.slot)){
   row.append(btn('Equipar',()=>{void save(()=>{const prev=s.equip[it.slot];if(prev)s.inv.push({...prev,qty:1});s.equip[it.slot]={name:it.name,slot:it.slot,note:it.note||''};if((it.qty||1)>1)it.qty--;else s.inv.splice(idx,1);});},true));
  }
  row.append(btn('Usar/Quitar',()=>{void save(()=>{if((it.qty||1)>1)it.qty--;else s.inv.splice(idx,1);});}));
  area.append(row);
 });
 area.append(el('h3','➕ Añadir objeto','margin:12px 0 4px'));
 const form=document.createElement('form');form.style.cssText='display:grid;gap:6px';
 const nameIn=document.createElement('input');nameIn.placeholder='Nombre (ej. Espada corta, Hierbas...)';nameIn.maxLength=50;nameIn.required=true;
 const slotSel=document.createElement('select');
 [['consumable','Consumible / Objeto'],...SLOTS.map(([k,l])=>[k,l])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;slotSel.append(o);});
 const noteIn=document.createElement('input');noteIn.placeholder='Efecto o nota opcional (ej. +1 FUE, +20 HP)';noteIn.maxLength=60;
 const addB=btn('Añadir al inventario',null,true);addB.type='submit';
 form.append(nameIn,slotSel,noteIn,addB);
 form.onsubmit=e=>{e.preventDefault();const nm=clean(nameIn.value,50);if(!nm)return;void save(()=>{s.inv.push({name:nm,slot:slotSel.value,qty:1,note:clean(noteIn.value,60)});});};
 area.append(form);
}
function drawShop(area,muted){
 const s=meta(),cur=host.currency?.()||{name:'Dinero',icon:'🪙'},bal=Number(host.money?.()??0);
 area.append(el('p','Saldo disponible: '+cur.icon+' '+bal+' '+cur.name,'font-weight:600;margin:6px 0'));
 area.append(el('h3','🏪 Comercio actual','margin:8px 0 4px'));
 if(!s.shop.length)area.append(el('p','No hay artículos en este comercio.',muted));
 s.shop.forEach((it,idx)=>{
  const row=el('div',null,'display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 8px;border:1px solid var(--wos-border,rgba(127,127,127,.2));border-radius:8px;margin:4px 0');
  row.append(el('span',it.name+' · '+cur.icon+' '+it.price+(it.note?' ('+it.note+')':''),'flex:1;font-size:13px'));
  row.append(btn('Comprar',()=>{if(bal<it.price){host.notice('Saldo insuficiente.');return;}if(host.setMoney?.(-it.price,'Compra: '+it.name)!==false){void save(()=>{s.inv.push({name:it.name,slot:it.slot||'consumable',qty:1,note:it.note||''});});host.notice('Comprado: '+it.name);}},true));
  row.append(btn('✕',()=>{void save(()=>{s.shop.splice(idx,1);});}));
  area.append(row);
 });
 if(s.inv.length){
  area.append(el('h3','💰 Vender del inventario','margin:12px 0 4px'));
  s.inv.forEach((it,idx)=>{
   const sellPrice=Math.max(1,Math.round((Number(it.price)||10)*0.5));
   const row=el('div',null,'display:flex;align-items:center;gap:6px;margin:4px 0');
   row.append(el('span',it.name+' ×'+(it.qty||1),'flex:1;font-size:13px'));
   row.append(btn('Vender (+'+sellPrice+')',()=>{if(host.setMoney?.(sellPrice,'Venta: '+it.name)!==false){void save(()=>{if((it.qty||1)>1)it.qty--;else s.inv.splice(idx,1);});host.notice('Vendido: '+it.name);}}));
   area.append(row);
  });
 }
 area.append(el('h3','➕ Añadir artículo al comercio','margin:12px 0 4px'));
 const form=document.createElement('form');form.style.cssText='display:grid;gap:6px';
 const nm=document.createElement('input');nm.placeholder='Artículo';nm.maxLength=50;nm.required=true;
 const pr=document.createElement('input');pr.type='number';pr.min='1';pr.max='99999';pr.placeholder='Precio';pr.required=true;
 const nt=document.createElement('input');nt.placeholder='Nota opcional';nt.maxLength=60;
 const b=btn('Añadir al comercio',null,true);b.type='submit';
 form.append(nm,pr,nt,b);
 form.onsubmit=e=>{e.preventDefault();const n=clean(nm.value,50),p=Math.max(1,Math.round(Number(pr.value)||1));if(!n)return;void save(()=>{s.shop.push({id:'s_'+Date.now(),name:n,slot:'consumable',price:p,note:clean(nt.value,60)});});};
 area.append(form);
}
function draw(area){const st=stateNow(),r=norm(st&&st.rpgR1),x=attrs(r),muted='color:var(--wos-muted);font-size:12px;margin:6px 0';
 const tabs=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px');
 [['stats','⚔️ Estadísticas'],['equip','🛡️ Equipo e Inventario'],['shop','🏪 Comercios']].forEach(([id,lbl])=>{tabs.append(btn(lbl,()=>{activeTab=id;update();},activeTab===id));});
 area.append(tabs);
 if(activeTab==='equip'){drawEquip(area,muted);return;}
 if(activeTab==='shop'){drawShop(area,muted);return;}
 if(!on())area.append(el('p','El RPG est\u00e1 desactivado en esta partida.',muted));
 area.append(el('h3','Nivel '+x.lv,'margin:6px 0'),bar('Experiencia',r.xp,50*x.lv*(x.lv+1),'#a855f7'),bar('Salud',r.hp,hpMax(x.lv),'#ef4444'),bar('Energ\u00eda',r.en,100,'#f59e0b'));
 area.append(el('h3','Atributos'+(x.free>0?' \u00b7 '+x.free+' punto(s) libre(s)':''),'margin:12px 0 4px'));
 for(const k of ATTR){const row=el('div',null,'display:flex;align-items:center;gap:8px;margin:3px 0');
  row.append(el('span',NAMES[k]+': '+x.a[k]+' ('+sign(x.a[k]-BASE)+')','flex:1'));if(x.free>0)row.append(btn('+',()=>{void alloc(k);}));area.append(row);}
 area.append(el('h3','Habilidades','margin:12px 0 4px'));
 const sk=Object.entries(r.skills);if(!sk.length)area.append(el('p','Aparecen cuando el jugador practica algo concreto en la historia.',muted));
 for(const [k,v] of sk)area.append(el('p',k+' \u2014 rango '+v,'margin:3px 0'));
 const cd=active(r.cond,Number(st&&st.clock40));
 area.append(el('h3','Estados','margin:12px 0 4px'),el('p',cd.length?cd.map(c=>c.name).join(', '):'Ninguno.',cd.length?'margin:3px 0':muted));
 area.append(el('h3','\u00daltimas tiradas y avisos','margin:12px 0 4px'));
 if(!r.log.length)area.append(el('p','Todav\u00eda no hay tiradas.',muted));
 for(const l of r.log.slice().reverse())area.append(el('p',String(l.txt||''),'margin:3px 0;font-size:13px'));
 const row=el('div',null,'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px');
 row.append(btn(on()?'Desactivar RPG':'Activar RPG',()=>{void set(!on());}),btn(voiceOn()?'\u{1F6E1}\uFE0F Voz del jugador protegida':'Voz del jugador libre',()=>{void voice(!voiceOn());}));
 area.append(row,el('p','Cada nivel da un punto de atributo (dos en el nivel 1). La salud y la energ\u00eda se recuperan con el tiempo de la historia.',muted));}
function open(){const root=host.desktop();if(!root)return;scope();if(dialog&&dialog.open){update();return;}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-rpg-r1';d.style.width='min(480px,94vw)';d.style.maxHeight='88dvh';
 const head=document.createElement('header');head.append(el('strong','\u2694\uFE0F RPG'),btn('Cerrar',()=>d.close()));
 const area=el('div');area.dataset.areaR1='1';d.append(head,area);
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});
 root.append(d);d.showModal();update();}
function mount(){const root=host.desktop();if(!root)return;const top=root.querySelector('.wos-top-right');if(!top||top.querySelector('[data-rpg-r1]'))return;
 const b=btn('\u2694\uFE0F RPG',open);b.dataset.rpgR1='1';b.title='Atributos, salud, habilidades y tiradas';top.prepend(b);}
function report(){scope();const st=stateNow(),r=norm(st&&st.rpgR1),x=attrs(r);
 console.log('[WorldOS R1] RPG '+(on()?'activo':'desactivado')+' \u00b7 voz '+(voiceOn()?'protegida':'libre')+' \u00b7 nivel '+x.lv+' \u00b7 XP '+r.xp+' \u00b7 salud '+r.hp+' \u00b7 energ\u00eda '+r.en+' \u00b7 puntos libres '+x.free);
 console.table(ATTR.map(k=>({atributo:NAMES[k],valor:x.a[k],mod:sign(x.a[k]-BASE)})));
 if(r.log.length)console.table(r.log);return {rpg:r,atributos:x.a};}
function expose(){globalThis.WorldOSR1=Object.freeze({report,open,on:()=>set(true),off:()=>set(false),voice:v=>voice(v!==false)});}
return Object.freeze({take,advance,info,rule,alloc,set,voice,open,mount,report,expose,roll});
}
