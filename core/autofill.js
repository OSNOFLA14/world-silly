// WorldOS-ST R2a
// Fichas rellenadas por el narrador, emoji automatico y tarjeta con imagen.
export function createAutoR2(engine,host){
const F=[['occupation',80],['appearance',300],['personality',200],['bio',500]];
const BAD=['__proto__','constructor','prototype'],MAXS=60,MAXI=40,PER=6,MAXLEN=160000;
const FACES=['\u{1F642}','\u{1F60A}','\u{1F60E}','\u{1F920}','\u{1F9D0}','\u{1F60F}','\u{1F970}','\u{1F607}','\u{1F913}','\u{1F98A}','\u{1F43A}','\u{1F338}','\u{1F319}','\u2B50','\u{1F525}','\u{1F340}','\u{1F3AD}'];
const IMG=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
let owner='',dialog=null;
const safe=n=>typeof n==='string'&&n.length>0&&n.length<=120&&!BAD.includes(n);
const clean=(v,m)=>String(v??'').replace(/[\r\n\t]+/g,' ').replace(/\s{2,}/g,' ').trim().slice(0,m);
const low=v=>String(v??'').trim().toLowerCase();
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;if(dialog&&dialog.open)dialog.close();}}
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
function resolve(n){try{const r=host.resolve(n);return safe(r)?r:n;}catch{return n;}}
function isPlayer(n){try{const p=low(host.player());return !!p&&low(n)===p;}catch{return false;}}
function emojiOf(v){const m=String(v??'').match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/u);return m?m[0].slice(0,16):'';}
function sheets(){const m=engine.metadata(),s=m.charactersI2||={};if(!s.sheets||typeof s.sheets!=='object'||Array.isArray(s.sheets))s.sheets={};return s.sheets;}
function auto(){const m=engine.metadata(),s=m.autoR2||={};
 if(!s.filled||typeof s.filled!=='object'||Array.isArray(s.filled))s.filled={};
 if(!s.images||typeof s.images!=='object'||Array.isArray(s.images))s.images={};return s;}
function enabled(){try{const s=engine.metadata().autoR2;return !(s&&s.enabled===false);}catch{return true;}}
function sheetOf(n){const sh=sheets(),k=resolve(n);return safe(k)&&Object.hasOwn(sh,k)&&sh[k]&&typeof sh[k]==='object'?sh[k]:null;}
function locked(name,f){const sh=sheetOf(name);if(!sh||!sh[f])return false;const a=auto().filled,k=resolve(name),r=Object.hasOwn(a,k)?a[k]:null;return !(r&&r[f]===sh[f]);}
function portrait(n){try{const p=host.portrait(n);return p&&typeof p==='object'?p:null;}catch{return null;}}
function image(n){const k=resolve(n),im=auto().images;return safe(k)&&Object.hasOwn(im,k)&&typeof im[k]==='string'&&IMG.test(im[k])?im[k]:'';}
function face(n){const k=resolve(n),sh=sheetOf(k),p=portrait(k);return (sh&&sh.avatar)||(p&&p.emoji)||FACES[hash(key()+'|'+k)%FACES.length];}
const tint=k=>'hsl('+(hash(k)%360)+' 45% 35%)';
function capture(raw){if(!enabled()||!raw||typeof raw!=='object'||Array.isArray(raw))return 0;
 const looks=raw.looks;if(!looks||typeof looks!=='object'||Array.isArray(looks))return 0;
 const sh=sheets(),a=auto();let n=0;
 for(const [name0,v] of Object.entries(looks)){if(n>=PER)break;if(!v||typeof v!=='object'||Array.isArray(v))continue;
  const name=resolve(clean(name0,120));if(!safe(name)||isPlayer(name))continue;
  const vals={};for(const [f,max] of F){const t=clean(v[f],max);if(t)vals[f]=t;}
  const e=emojiOf(v.emoji);if(e)vals.avatar=e;if(!Object.keys(vals).length)continue;
  const exists=Object.hasOwn(sh,name)&&sh[name]&&typeof sh[name]==='object';
  if(!exists&&Object.keys(sh).length>=MAXS)continue;
  const cur=exists?sh[name]:{occupation:'',appearance:'',personality:'',bio:'',avatar:'',color:'',send:true};
  const rec=Object.hasOwn(a.filled,name)&&a.filled[name]&&typeof a.filled[name]==='object'?a.filled[name]:{};
  let changed=false;
  for(const [f,val] of Object.entries(vals)){if(cur[f]&&cur[f]!==rec[f])continue;if(cur[f]===val)continue;cur[f]=val;rec[f]=val;changed=true;}
  if(changed){sh[name]=cur;a.filled[name]=rec;n++;}}
 return n;}
function known(st){const cast=Array.isArray(st&&st.cast21)?st.cast21:[],chars=st&&st.chars&&typeof st.chars==='object'?Object.keys(st.chars):[],seen=new Set(),out=[];
 for(const n of [...cast,...chars]){if(typeof n!=='string')continue;const k=resolve(clean(n,120));if(!safe(k)||isPlayer(k)||seen.has(k))continue;seen.add(k);out.push(k);}return out;}
function missing(st){return known(st).filter(n=>{const s=sheetOf(n);return !s||!s.occupation||!s.appearance;}).slice(0,4);}
function rule(st){scope();if(!enabled())return '';const list=missing(st);if(!list.length)return '';
 return '\nFichas autom\u00e1ticas (obligatorio para estos personajes cuando aparezcan o se mencionen): incluye en el mismo JSON "looks":{"Nombre exacto":{"emoji":"un emoji","desc":"aspecto y rol, m\u00e1x. 120","mood":"c\u00f3mo est\u00e1 ahora, m\u00e1x. 80","occupation":"m\u00e1x. 60","appearance":"aspecto f\u00edsico, m\u00e1x. 200","personality":"m\u00e1x. 120","bio":"qui\u00e9n es y su relaci\u00f3n con el jugador, m\u00e1x. 250"}}. Usa solo lo que muestre o sugiera la historia. Pendientes: '+JSON.stringify(list)+'.';}
async function save(change){if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.autoR2??null);change();
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');try{host.rebuild();}catch{}try{host.refresh();}catch{}return true;}
 catch(e){const prev=JSON.parse(before);if(prev===null)delete m.autoR2;else m.autoR2=prev;host.notice('No se pudo guardar.');console.warn('[WorldOS R2]',e);return false;}}
function setImage(name,url){const k=resolve(name);if(!safe(k)||typeof url!=='string'||url.length>MAXLEN||!IMG.test(url))return Promise.resolve(false);
 const im=auto().images;if(!Object.hasOwn(im,k)&&Object.keys(im).length>=MAXI){host.notice('L\u00edmite de '+MAXI+' im\u00e1genes por partida.');return Promise.resolve(false);}
 return save(()=>{auto().images[k]=url;});}
function removeImage(name){const k=resolve(name);if(!image(k))return Promise.resolve(false);return save(()=>{delete auto().images[k];});}
function set(on){return save(()=>{auto().enabled=!!on;});}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function btn(label,fn){const b=el('button',label);b.type='button';b.className='wos-btn';b.onclick=fn;return b;}
async function upload(k,f){if(!/^image\//.test(f.type||'')){host.notice('Elige un archivo de imagen.');return;}
 try{const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>rej(r.error);r.readAsDataURL(f);});
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(Error('imagen'));i.src=url;});
  const s=Math.min(1,256/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  let out=c.toDataURL('image/jpeg',0.82);if(out.length>MAXLEN)out=c.toDataURL('image/jpeg',0.6);
  if(await setImage(k,out)){host.notice('Imagen guardada.');open(k);}
 }catch(e){host.notice('No se pudo leer la imagen.');console.warn('[WorldOS R2]',e);}}
function open(name){const root=host.desktop();if(!root||!safe(name))return;scope();if(dialog&&dialog.open)dialog.close();
 const k=resolve(name),p=portrait(k),sh=sheetOf(k),img=image(k);let stats=null;try{stats=host.stats(name);}catch{}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-card-r2';d.style.cssText='width:min(440px,94vw);max-height:90dvh;padding:12px';
 const hero=el('div',null,'position:relative;height:280px;border-radius:16px;overflow:hidden;margin-bottom:12px;display:flex;align-items:center;justify-content:center;'+
  (img?'background:#111 center/cover no-repeat url("'+img+'")':'background:linear-gradient(160deg,'+tint(k)+',#111827)'));
 if(!img)hero.append(el('div',face(k),'font-size:110px;line-height:1'));
 hero.append(el('div',k,'position:absolute;left:16px;bottom:14px;right:64px;font-size:24px;font-weight:800;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.85)'));
 const file=document.createElement('input');file.type='file';file.accept='image/*';file.style.display='none';
 file.onchange=()=>{const f=file.files&&file.files[0];if(f)void upload(k,f);};
 const round='position:absolute;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;border:0;cursor:pointer;';
 const cam=btn('\u{1F4F7}',()=>file.click());cam.title='Subir imagen';cam.style.cssText=round+'right:12px;bottom:12px;padding:6px 9px';
 const x=btn('\u2715',()=>d.close());x.style.cssText=round+'right:10px;top:10px;padding:4px 9px';
 hero.append(cam,x,file);d.append(hero);
 const h3='margin:12px 0 4px;font-size:15px';
 if(p&&p.mood)d.append(el('p','\u201C'+p.mood+'\u201D','font-style:italic;margin:2px 0 8px;opacity:.9'));
 d.append(el('h3','Descripci\u00f3n',h3),el('p',(p&&p.desc)||(sh&&sh.appearance)||'El narrador todav\u00eda no lo ha descrito. Lo har\u00e1 en cuanto aparezca en la escena.','margin:3px 0'));
 const labels={occupation:'\u{1F4BC} Ocupaci\u00f3n',appearance:'\u{1F464} Aspecto',personality:'\u{1F9E0} Personalidad',bio:'\u{1F4D6} Historia'};
 const rows=sh?F.filter(([f])=>sh[f]):[];
 if(rows.length){d.append(el('h3','Ficha',h3));
  for(const [f] of rows){const w=el('div',null,'margin:6px 0');w.append(el('b',labels[f]+' '),el('small',locked(k,f)?'(tuyo)':'(narrador)','opacity:.6'),el('div',sh[f],'margin-top:2px'));d.append(w);}}
 if(stats&&typeof stats==='object'){const r=Object.entries(stats).filter(([s])=>safe(s));if(r.length){d.append(el('h3','Estad\u00edsticas',h3));for(const [s,v] of r)d.append(el('p',s+': '+clean(v,40),'margin:3px 0'));}}
 const row=el('div',null,'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px');
 row.append(btn('\u{1FAAA} Editar ficha',()=>{d.close();try{host.openSheets();}catch{}}));
 if(img)row.append(btn('Quitar imagen',async()=>{if(await removeImage(k))open(k);}));
 if(p)row.append(btn('Olvidar retrato',async()=>{if(!confirm('\u00bfOlvidar el retrato de '+k+'?'))return;try{if(await host.forget(k))d.close();}catch{}}));
 d.append(row,el('p','Los campos que edites en Fichas quedan fijados: el narrador ya no los cambia.','color:var(--wos-muted);font-size:12px;margin:8px 0 0'));
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});root.append(d);d.showModal();}
function charsBody(){let b=null;try{b=host.body('chars');}catch{}if(b)return b;const root=host.desktop();if(!root||typeof root.querySelectorAll!=='function')return null;
 for(const w of root.querySelectorAll('.wos-win')){if(w.dataset&&w.dataset.app==='chars')return w.querySelector('.wos-win-body');
  const h=w.firstElementChild;if(h&&/Personajes/i.test(h.textContent||''))return w.querySelector('.wos-win-body');}return null;}
const single=t=>{t=String(t||'').trim();return !!t&&Array.from(t).length<=3&&!/\s/.test(t)&&!/^[-+]?\d+$/.test(t);};
function decorate(){scope();const body=charsBody();if(!body||typeof body.querySelectorAll!=='function')return 0;
 if(!body.dataset.cardR2){body.dataset.cardR2='1';body.addEventListener('click',e=>{const row=e.target&&e.target.closest?e.target.closest('[data-portrait-l2]'):null;
  if(!row||!body.contains(row))return;e.stopImmediatePropagation();e.stopPropagation();e.preventDefault();open(row.dataset.portraitL2);},true);}
 let n=0;
 for(const row of body.querySelectorAll('[data-portrait-l2]')){const name=row.dataset.portraitL2;
  const leaves=[...row.querySelectorAll('*')].filter(x=>!x.children.length);
  const label=leaves.find(x=>String(x.textContent||'').trim()===name);
  const av=leaves.find(x=>(x.dataset&&x.dataset.avatarR2)||(x!==label&&single(x.textContent)&&(!label||(label.compareDocumentPosition(x)&2))));
  if(!av)continue;av.dataset.avatarR2='1';
  const img=image(name),sh=sheetOf(name);
  if(img){if(av.textContent)av.textContent='';av.style.backgroundImage='url("'+img+'")';av.style.backgroundSize='cover';av.style.backgroundPosition='center';}
  else{const f=face(name);if(av.textContent!==f)av.textContent=f;av.style.backgroundImage='';}
  if(sh&&/^#[0-9a-f]{6}$/i.test(sh.color||''))av.style.backgroundColor=sh.color;n++;}
 return n;}
function report(){scope();const a=auto(),rows=Object.entries(a.filled).map(([n,r])=>({personaje:n,campos_narrador:Object.keys(r||{}).join(', '),imagen:image(n)?'si':'no'}));
 console.log('[WorldOS R2] Fichas autom\u00e1ticas '+(enabled()?'activas':'desactivadas')+' \u00b7 im\u00e1genes: '+Object.keys(a.images).length);
 if(rows.length)console.table(rows);else console.log('[WorldOS R2] El narrador todavia no ha rellenado fichas.');return rows;}
function expose(){globalThis.WorldOSR2=Object.freeze({report,open,on:()=>set(true),off:()=>set(false)});}
return Object.freeze({capture,rule,missing,face,image,setImage,removeImage,set,decorate,open,report,expose});
}
