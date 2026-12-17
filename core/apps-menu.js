// WorldOS-ST R3
// Menu desplegable de apps y perfil de apps segun el tipo de mundo.
export function createAppsR3(engine,host){
const KINDS={modern:'Moderno',school:'Escolar',magic:'M\u00e1gico',fantasy:'Fantas\u00eda medieval',future:'Futurista',wasteland:'Postapocal\u00edptico'};
const OFF={wasteland:['tiktok'],fantasy:['tiktok']};
const OPTIONAL=['tiktok'];
const STORE={magic:['Tinder'],fantasy:['Tinder','Instagram','Twitter','WhatsApp','Correo'],wasteland:['Tinder','Instagram','Twitter','Correo']};
const IDEAS={wasteland:['\u{1F4FB} Radio de onda corta','\u{1F392} Refugio','\u2622\uFE0F Contador Geiger'],fantasy:['\u{1F4DC} Tabl\u00f3n de encargos','\u{1F426}\u200D\u2B1B Mensajes por cuervo'],magic:['\u{1F989} Lechucer\u00eda','\u{1F4DA} Libro de hechizos'],future:['\u{1F6F0}\uFE0F Red orbital'],school:['\u{1F4CB} Horario de clases']};
const BTNS=['[data-context41]','[data-identity-i1]','[data-characters-i2]','[data-paper-l1]','[data-mapbtn-x1]','[data-route-x2]','[data-tiktok-c1]','[data-rpg-r1]'];
let docBound=false;
function meta(){const m=engine.metadata(),s=m.appsR3||={};return s;}
function detect(){let w={};try{w=engine.world()||{};}catch{}
 const s=String((w.name||'')+' '+(w.rules||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/apocalip|postapo|yermo|wasteland|refugio|zombi|radiacion/.test(s))return 'wasteland';
 if(/espacial|galaxia|orbital|futur|cyberpunk|androide/.test(s))return 'future';
 if(/magia|magic|hechiz|pocion|bruj|mago/.test(s))return 'magic';
 if(/reino|medieval|caballer|dragon|elfo/.test(s))return 'fantasy';
 if(/escuela|instituto|academia|colegio|universidad/.test(s))return 'school';
 return 'modern';}
function kind(){try{const k=engine.metadata().appsR3?.kind;if(Object.hasOwn(KINDS,k))return k;}catch{}return detect();}
async function setKind(k){if(k!==''&&!Object.hasOwn(KINDS,k))return false;
 if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.appsR3??null);
 if(k)meta().kind=k;else delete meta().kind;
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');return true;}
 catch(e){const p=JSON.parse(before);if(p===null)delete m.appsR3;else m.appsR3=p;host.notice('No se pudo guardar.');return false;}}
async function apply(){if(host.busy()){host.notice('Espera a que termine el turno.');return [];}
 const k=kind(),off=OFF[k]||[],done=[];
 for(const id of OPTIONAL){const on=!off.includes(id);let ok=false;try{ok=await host.toggle(id,on);}catch{}if(ok)done.push(id+(on?' activada':' desactivada'));}
 const store=STORE[k]||[];
 host.notice('Perfil '+KINDS[k]+' aplicado.'+(store.length?' Desact\u00edvalas en la Tienda si quieres: '+store.join(', ')+'.':''));
 return done;}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function info(box){box.replaceChildren();const k=kind(),muted='color:var(--wos-muted);font-size:12px;margin:4px 0';
 box.append(el('b','\u{1F30D} Mundo: '+KINDS[k],'display:block;margin-bottom:4px'));
 const sel=document.createElement('select');sel.style.cssText='width:100%;margin:4px 0';
 const auto=document.createElement('option');auto.value='';auto.textContent='Autom\u00e1tico ('+KINDS[detect()]+')';sel.append(auto);
 for(const [id,t] of Object.entries(KINDS)){const o=document.createElement('option');o.value=id;o.textContent=t;sel.append(o);}
 let cur='';try{cur=engine.metadata().appsR3?.kind||'';}catch{}sel.value=Object.hasOwn(KINDS,cur)?cur:'';
 sel.onchange=async()=>{sel.disabled=true;await setKind(sel.value);sel.disabled=false;info(box);};box.append(sel);
 const st=STORE[k]||[],id=IDEAS[k]||[];
 if((OFF[k]||[]).length)box.append(el('p','Aplicar perfil desactiva: TikTok.',muted));
 if(st.length)box.append(el('p','Recomendado apagar en la Tienda: '+st.join(', ')+'.',muted));
 if(id.length)box.append(el('p','Ideas de apps propias para crear en la Tienda: '+id.join(', ')+'.',muted));
 const row=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px');
 const a=el('button','Aplicar perfil');a.type='button';a.className='wos-btn wos-btn-primary';a.onclick=async()=>{a.disabled=true;await apply();a.disabled=false;};
 const s=el('button','\u{1F6CD}\uFE0F Tienda');s.type='button';s.className='wos-btn';s.onclick=()=>{try{host.store();}catch{}};
 row.append(a,s);box.append(row);}
function mount(){const root=host.desktop();if(!root||typeof root.querySelector!=='function')return 0;const top=root.querySelector('.wos-top-right');if(!top)return 0;
 let wrap=top.querySelector('[data-apps-r3]');
 if(!wrap){wrap=el('span',null,'position:relative;display:inline-block');wrap.dataset.appsR3='1';
  const b=el('button','\u{1F4F1} Apps');b.type='button';b.className='wos-btn';b.title='Apps de WorldOS';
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
 return n;}
function report(){const k=kind();console.log('[WorldOS R3] Mundo: '+KINDS[k]+' (detectado: '+KINDS[detect()]+')');return {kind:k,detected:detect()};}
function expose(){globalThis.WorldOSR3=Object.freeze({report,apply,kind:k=>setKind(k||'')});}
return Object.freeze({detect,kind,setKind,apply,mount,report,expose});
}
