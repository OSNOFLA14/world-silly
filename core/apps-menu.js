// WorldOS-ST R3 + Worlds (0.4.6)
// Menu desplegable de apps y perfil de ambientacion por partida sin perder datos.
export function createAppsR3(engine,host){
const KINDS={
 neutral:'B\u00e1sico / Neutral',
 modern:'Contempor\u00e1neo',
 historical:'Hist\u00f3rico / Antiguo',
 fantasy:'Fantas\u00eda',
 future:'Futurista',
 custom:'Personalizado',
 school:'Escolar',
 magic:'M\u00e1gico',
 wasteland:'Postapocal\u00edptico'
};
const HIDDEN={
 neutral:['whatsapp','instagram','twitter','tinder','tiktok'],
 modern:[],
 custom:[],
 school:[],
 historical:['instagram','twitter','tinder','tiktok'],
 fantasy:['instagram','twitter','tinder','tiktok'],
 magic:['instagram','twitter','tinder','tiktok'],
 wasteland:['instagram','twitter','tinder','tiktok'],
 future:['tinder']
};
const LABELS={
 historical:{
  whatsapp:{title:'Cartas',icon:'\u2709\uFE0F'},
  mail:{title:'Correspondencia',icon:'\u{1F4DC}'},
  news:{title:'Gaceta',icon:'\u{1F5DE}\uFE0F'},
  social:{title:'Rumores',icon:'\u{1F5E3}\uFE0F'},
  forum:{title:'Tabl\u00f3n p\u00fablico',icon:'\u{1F4CC}'},
  wallet:{title:'Monedero',icon:'\u{1FA99}'},
  chars:{title:'Registro',icon:'\u{1F4D6}'},
  calendar:{title:'Almanaque',icon:'\u{1F4C5}'}
 },
 fantasy:{
  whatsapp:{title:'Mensajeros',icon:'\u{1FAB6}'},
  mail:{title:'Cartas',icon:'\u{1F4DC}'},
  news:{title:'Pregonero',icon:'\u{1F4E3}'},
  social:{title:'Taberna',icon:'\u{1F37B}'},
  forum:{title:'Tabl\u00f3n del gremio',icon:'\u{1F4CC}'},
  quests:{title:'Encargos',icon:'\u2694\uFE0F'},
  wallet:{title:'Bolsa',icon:'\u{1FA99}'},
  calendar:{title:'Almanaque',icon:'\u{1F319}'}
 },
 magic:{
  whatsapp:{title:'Lechucer\u00eda',icon:'\u{1F989}'},
  mail:{title:'Cartas',icon:'\u{1F4DC}'},
  news:{title:'El Profeta',icon:'\u{1F4F0}'},
  social:{title:'Sala com\u00fan',icon:'\u2728'},
  forum:{title:'Tabl\u00f3n m\u00e1gico',icon:'\u{1F4CC}'},
  wallet:{title:'B\u00f3veda',icon:'\u{1FA99}'}
 },
 future:{
  whatsapp:{title:'Comunicador',icon:'\u{1F4E1}'},
  mail:{title:'Transmisiones',icon:'\u{1F4E8}'},
  news:{title:'Red p\u00fablica',icon:'\u{1F6F0}\uFE0F'},
  social:{title:'HoloRed',icon:'\u{1F310}'},
  forum:{title:'Nodos',icon:'\u{1F4BB}'},
  wallet:{title:'Cr\u00e9ditos',icon:'\u{1F4B3}'},
  calendar:{title:'Cron\u00f3metro',icon:'\u23F1\uFE0F'}
 },
 wasteland:{
  whatsapp:{title:'Radio',icon:'\u{1F4FB}'},
  mail:{title:'Mensajes',icon:'\u{1F4E1}'},
  news:{title:'Frecuencia',icon:'\u{1F4E1}'},
  social:{title:'Refugio',icon:'\u{1F3DA}\uFE0F'},
  forum:{title:'Tabl\u00f3n',icon:'\u{1F4CC}'},
  wallet:{title:'Chapas',icon:'\u{1FA99}'}
 }
};
const OFF={neutral:['tiktok'],wasteland:['tiktok'],fantasy:['tiktok'],historical:['tiktok'],magic:['tiktok']};
const OPTIONAL=['tiktok'];
const IDEAS={
 wasteland:['\u{1F4FB} Radio de onda corta','\u{1F392} Refugio','\u2622\uFE0F Contador Geiger'],
 fantasy:['\u{1F4DC} Tabl\u00f3n de encargos','\u{1F426}\u200D\u2B1B Mensajes por cuervo'],
 historical:['\u{1F4DC} Cr\u00f3nica','\u2696\uFE0F Reputaci\u00f3n'],
 magic:['\u{1F989} Lechucer\u00eda','\u{1F4DA} Libro de hechizos'],
 future:['\u{1F6F0}\uFE0F Red orbital'],
 school:['\u{1F4CB} Horario de clases']
};
const BTNS=['[data-context41]','[data-identity-i1]','[data-characters-i2]','[data-paper-l1]','[data-mapbtn-x1]','[data-route-x2]','[data-tiktok-c1]','[data-rpg-r1]','[data-surv-btn50]'];
let docBound=false;
function meta(){const m=engine.metadata(),s=m.appsR3||={};return s;}
function detect(){let w={};try{w=engine.world()||{};}catch{}
 const s=String((w.name||'')+' '+(w.rules||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/apocalip|postapo|yermo|wasteland|refugio|zombi|radiacion/.test(s))return 'wasteland';
 if(/espacial|galaxia|orbital|futur|cyberpunk|androide|nave espacial/.test(s))return 'future';
 if(/magia|magic|hechiz|pocion|bruj|mago|hogwarts/.test(s))return 'magic';
 if(/reino|medieval|caballer|dragon|elfo|espada|gremio/.test(s))return 'fantasy';
 if(/siglo|victoriano|antiguo|roma|egipto|pirata|oeste|feudal|samurai|historico/.test(s))return 'historical';
 if(/escuela|instituto|academia|colegio|universidad/.test(s))return 'school';
 if(/moderno|actual|contemporaneo|ciudad|celular|smartphone/.test(s))return 'modern';
 return 'neutral';}
function kind(){try{const k=engine.metadata().appsR3?.kind;if(Object.hasOwn(KINDS,k))return k;}catch{}return detect();}
function kindLabel(k){return KINDS[k||kind()]||KINDS.neutral;}
function isHiddenByWorld(id){
 const k=kind();
 if(k==='custom'||k==='modern')return false;
 return (HIDDEN[k]||[]).includes(id);
}
function appLabel(app){
 const id=typeof app==='string'?app:app?.id;
 const origTitle=typeof app==='string'?app:(app?.title||id||'');
 const origIcon=typeof app==='string'?'\u25c7':(app?.icon||'\u25c7');
 const k=kind();
 const ov=LABELS[k]?.[id];
 if(!ov)return {title:origTitle,icon:origIcon};
 return {title:ov.title||origTitle,icon:ov.icon||origIcon};
}
function syncUI(){
 const root=host.desktop();if(!root)return;
 const k=kind();
 root.dataset.worldKind=k;
 for(const win of root.querySelectorAll('.wos-win')){
  const id=win.dataset.app;if(!id||id==='story')continue;
  const hidden=isHiddenByWorld(id);
  if(hidden){win.dataset.worldHidden='1';win.style.display='none';}
  else if(win.dataset.worldHidden==='1'){delete win.dataset.worldHidden;win.style.removeProperty('display');}
  const titleEl=win.querySelector('.wos-win-title, header strong, .wos-title');
  if(titleEl){
   if(!titleEl.dataset.origText)titleEl.dataset.origText=titleEl.textContent||'';
   const ov=LABELS[k]?.[id];
   titleEl.textContent=ov?(ov.icon+' '+ov.title):titleEl.dataset.origText;
  }
 }
 for(const dockBtn of root.querySelectorAll('.wos-dock-btn[data-app],[data-dock-app],[data-app-btn]')){
  const id=dockBtn.dataset.app||dockBtn.dataset.dockApp||dockBtn.dataset.appBtn;if(!id)continue;
  const hidden=isHiddenByWorld(id);
  if(hidden){dockBtn.dataset.worldHidden='1';dockBtn.style.display='none';}
  else if(dockBtn.dataset.worldHidden==='1'){delete dockBtn.dataset.worldHidden;dockBtn.style.removeProperty('display');}
  const ov=LABELS[k]?.[id];
  if(dockBtn.classList.contains('wos-dock-btn')){
   if(!dockBtn.dataset.origIcon)dockBtn.dataset.origIcon=dockBtn.textContent||'';
   if(!dockBtn.dataset.origTitle)dockBtn.dataset.origTitle=dockBtn.title||'';
   dockBtn.textContent=ov?.icon||dockBtn.dataset.origIcon;
   dockBtn.title=ov?.title||dockBtn.dataset.origTitle;
  }
 }
 for(const tk of root.querySelectorAll('[data-tiktok-c1]')){
  tk.style.display=isHiddenByWorld('tiktok')?'none':'';
 }
 const survOn=k==='wasteland'||!!engine.metadata().appsR3?.survival;
 for(const sb of root.querySelectorAll('[data-surv-btn50]')){
  sb.style.display=survOn?'':'none';
 }
}
async function setKind(k){if(k!==''&&!Object.hasOwn(KINDS,k))return false;
 if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.appsR3??null);
 if(k)meta().kind=k;else delete meta().kind;
 try{
  if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');
  syncUI();
  try{host.refresh?.();}catch{}
  return true;
 }catch(e){
  const p=JSON.parse(before);if(p===null)delete m.appsR3;else m.appsR3=p;
  host.notice('No se pudo guardar.');return false;
 }}
async function apply(){if(host.busy()){host.notice('Espera a que termine el turno.');return [];}
 const k=kind(),off=OFF[k]||[],done=[];
 for(const id of OPTIONAL){const on=!off.includes(id);let ok=false;try{ok=await host.toggle(id,on);}catch{}if(ok)done.push(id+(on?' activada':' desactivada'));}
 syncUI();
 try{host.refresh?.();}catch{}
 host.notice('Perfil '+KINDS[k]+' aplicado sin perder datos.');
 return done;}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function info(box){box.replaceChildren();const k=kind(),muted='color:var(--wos-muted);font-size:12px;margin:4px 0';
 box.append(el('b','\u{1F30D} Mundo: '+KINDS[k],'display:block;margin-bottom:4px'));
 const sel=document.createElement('select');sel.style.cssText='width:100%;margin:4px 0';
 const auto=document.createElement('option');auto.value='';auto.textContent='Autom\u00e1tico ('+KINDS[detect()]+')';sel.append(auto);
 for(const [id,t] of Object.entries(KINDS)){const o=document.createElement('option');o.value=id;o.textContent=t;sel.append(o);}
 let cur='';try{cur=engine.metadata().appsR3?.kind||'';}catch{}sel.value=Object.hasOwn(KINDS,cur)?cur:'';
 sel.onchange=async()=>{sel.disabled=true;await setKind(sel.value);sel.disabled=false;info(box);};box.append(sel);
 const hid=HIDDEN[k]||[],id=IDEAS[k]||[];
 if(k==='custom')box.append(el('p','Modo personalizado: se respetan todas tus apps activas.',muted));
 else if(hid.length)box.append(el('p','Ocultas en esta \u00e9poca (sin perder datos): '+hid.join(', ')+'.',muted));
 if(id.length)box.append(el('p','Ideas de apps para la Tienda: '+id.join(', ')+'.',muted));
 const row=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px');
 const a=el('button','Aplicar perfil');a.type='button';a.className='wos-btn wos-btn-primary';a.onclick=async()=>{a.disabled=true;await apply();a.disabled=false;};
 const s=el('button','\u{1F6CD}\uFE0F Tienda');s.type='button';s.className='wos-btn';s.onclick=()=>{try{host.store();}catch{}};
 const survActive=k==='wasteland'||!!engine.metadata().appsR3?.survival;
 const sv=el('button',survActive?'\u{1F3D5}\uFE0F Supervivencia: ON':'\u{1F3D5}\uFE0F Activar Supervivencia');sv.type='button';sv.className='wos-btn';
 sv.onclick=async()=>{meta().survival=!meta().survival;await engine.platform.saveMetadata();syncUI();info(box);};
 row.append(a,s,sv);box.append(row);}
function mount(){const root=host.desktop();if(!root||typeof root.querySelector!=='function')return 0;const top=root.querySelector('.wos-top-right');if(!top)return 0;
 let wrap=top.querySelector('[data-apps-r3]');
 if(!wrap){wrap=el('span',null,'position:relative;display:inline-block');wrap.dataset.appsR3='1';
  const b=el('button','\u{1F4F1} Apps');b.type='button';b.className='wos-btn';b.title='Apps y perfil de mundo';
  const panel=el('div',null,'display:none;position:absolute;right:0;top:calc(100% + 6px);z-index:60;min-width:240px;max-height:80vh;overflow:auto;padding:10px;border-radius:12px;background:var(--wos-panel,#1f2229);border:1px solid var(--wos-border,rgba(127,127,127,.35));box-shadow:0 8px 24px rgba(0,0,0,.45)');
  panel.dataset.panelR3='1';const list=el('div',null,'display:flex;flex-direction:column;gap:6px');list.dataset.listR3='1';
  const box=el('div',null,'margin-top:10px;padding-top:8px;border-top:1px solid var(--wos-border,rgba(127,127,127,.35))');box.dataset.infoR3='1';
  panel.append(list,box);
  b.onclick=e=>{e.stopPropagation();const open=panel.style.display!=='none';panel.style.display=open?'none':'block';if(!open)info(box);};
  wrap.append(b,panel);top.prepend(wrap);
  if(!docBound){docBound=true;document.addEventListener('click',e=>{const w=root.querySelector('[data-apps-r3]');const p=w&&w.querySelector('[data-panel-r3]');if(p&&!w.contains(e.target))p.style.display='none';});}}
 const panel=wrap.querySelector('[data-panel-r3]'),list=wrap.querySelector('[data-list-r3]');let n=0;
 for(const sel of BTNS)for(const btn of top.querySelectorAll(sel)){if(list.contains(btn))continue;
  btn.style.width='100%';btn.style.textAlign='left';
  if(!btn.dataset.closeR3){btn.dataset.closeR3='1';btn.addEventListener('click',()=>{panel.style.display='none';});}
  list.append(btn);n++;}
 syncUI();
 return n;}
function report(){const k=kind();console.log('[WorldOS R3] Mundo: '+KINDS[k]+' (detectado: '+KINDS[detect()]+')');return {kind:k,label:KINDS[k],detected:detect(),hidden:HIDDEN[k]||[]};}
function expose(){globalThis.WorldOSR3=Object.freeze({report,apply,kind:k=>setKind(k||''),appLabel,isHiddenByWorld,syncUI});}
return Object.freeze({detect,kind,kindLabel,setKind,apply,appLabel,isHiddenByWorld,syncUI,mount,report,expose});
}
