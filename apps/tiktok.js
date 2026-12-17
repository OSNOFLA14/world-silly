// WorldOS-ST 0.4.5 C1
// TikTok: videos creados por el narrador y por el jugador.
export function createTikTokC1(engine,host){
const EVERY={saving:4,balanced:2,immersive:1},WINDOW=6*3600000,MAX=60,PER_TURN=2,BAD=['__proto__','constructor','prototype'];
let owner='',dialog=null,tab='feed';
const clean=(v,m)=>String(v??'').replace(/[\r\n\t]+/g,' ').replace(/[\u00ab\u00bb"]/g,"'").replace(/\s{2,}/g,' ').trim().slice(0,m);
const low=v=>String(v??'').trim().toLowerCase();
function key(){try{return String(engine.platform.scope());}catch{return '';}}
function scope(){const k=key();if(k!==owner){owner=k;tab='feed';if(dialog&&dialog.open)dialog.close();}}
function store(){const m=engine.metadata(),s=m.tiktokC1||={};if(!Array.isArray(s.clips))s.clips=[];
 if(!s.offers||typeof s.offers!=='object'||Array.isArray(s.offers))s.offers={};if(!Number.isFinite(s.seq))s.seq=0;return s;}
function enabled(){try{const s=engine.metadata().tiktokC1;return !(s&&s.enabled===false);}catch{return true;}}
function mode(){try{const m=host.mode();return Object.hasOwn(EVERY,m)?m:'balanced';}catch{return 'balanced';}}
function nowOf(){try{const n=host.now();return Number.isFinite(n)?n:NaN;}catch{return NaN;}}
function resolve(n){try{const r=host.resolve(n);return typeof r==='string'&&r?r:n;}catch{return n;}}
function player(){try{return clean(host.player(),60);}catch{return '';}}
function isPlayer(n){const p=low(player());return !!p&&low(n)===p;}
function emojis(v){const m=String(v??'').match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/gu);return m?m.slice(0,3).join(''):'';}
function push(s,c){s.clips.push(c);if(s.clips.length>MAX)s.clips.splice(0,s.clips.length-MAX);}
function turnOf(st){return Math.max(0,Math.floor(Number(st&&st.turn)||0));}
function capture(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const out={...raw},list=raw.clips;delete out.clips;if(!enabled()||!Array.isArray(list))return out;
 const s=store(),now=nowOf();let n=0;
 for(const c of list){if(n>=PER_TURN)break;if(!c||typeof c!=='object'||Array.isArray(c))continue;
  const author=resolve(clean(c.author,60)),text=clean(c.text,160);
  if(!author||BAD.includes(author)||isPlayer(author)||!text)continue;
  const likes=Math.max(0,Math.min(9999999,Math.floor(Number(c.likes)||0)));
  push(s,{id:'tt'+(++s.seq),author,emoji:emojis(c.emoji)||'\u{1F3B5}',text,likes,at:Number.isFinite(now)?now:null,me:false,mine:false});n++;}
 return out;}
function visible(){const now=nowOf();return store().clips.filter(c=>c&&typeof c==='object'&&(!Number.isFinite(now)||!Number.isFinite(c.at)||c.at<=now));}
function rule(st){scope();if(!enabled())return '';if(turnOf(st)%EVERY[mode()]!==0)return '';
 return '\nTikTok opcional: solo si tiene sentido, a\u00f1ade en el mismo JSON "clips":[{"author":"nombre de un personaje","emoji":"1-3 emojis","text":"de qu\u00e9 trata el v\u00eddeo, m\u00e1x. 120 caracteres","likes":n\u00famero}] (m\u00e1x. 1). Humor, baile o hechos p\u00fablicos; nunca informaci\u00f3n privada. Normalmente om\u00edtelo.';}
function info(st){scope();if(!enabled())return '';const now=nowOf();if(!Number.isFinite(now))return '';
 const t=turnOf(st),s=store();
 const mine=visible().filter(c=>c.me&&Number.isFinite(c.at)&&now-c.at<=WINDOW).filter(c=>{const o=s.offers[c.id];return !Array.isArray(o)||o.includes(t)||o.length<2;}).sort((a,b)=>b.at-a.at);
 if(!mine.length)return '';const c=mine[0];
 if(!Array.isArray(s.offers[c.id]))s.offers[c.id]=[];if(!s.offers[c.id].includes(t))s.offers[c.id].push(t);
 const k=Object.keys(s.offers);if(k.length>100)for(const x of k.slice(0,k.length-100))delete s.offers[x];
 return '\nV\u00eddeo reciente del jugador en TikTok (p\u00fablico: otros personajes pueden haberlo visto y comentarlo si encaja, sin forzarlo): '+c.emoji+' \u00ab'+c.text+'\u00bb, '+c.likes+' me gusta.';}
async function save(change){if(!engine.platform.chatId()){host.notice('Abre una partida primero.');return false;}
 if(host.busy()){host.notice('Espera a que termine el turno.');return false;}
 const m=engine.metadata(),before=JSON.stringify(m.tiktokC1??null);change();
 try{if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');try{host.rebuild();}catch{}update();return true;}
 catch(e){const prev=JSON.parse(before);if(prev===null)delete m.tiktokC1;else m.tiktokC1=prev;host.notice('No se pudo guardar.');console.warn('[WorldOS C1]',e);return false;}}
function publish(text,emoji){const t=clean(text,160);if(!t){host.notice('Describe tu v\u00eddeo antes de publicar.');return Promise.resolve(false);}
 const now=nowOf();
 return save(()=>{const s=store();push(s,{id:'tt'+(++s.seq),author:player()||'T\u00fa',emoji:emojis(emoji)||'\u{1F3AC}',text:t,likes:0,at:Number.isFinite(now)?now:null,me:true,mine:false});});}
function like(id){if(!store().clips.some(c=>c&&c.id===id))return Promise.resolve(false);
 return save(()=>{const c=store().clips.find(x=>x&&x.id===id);if(c){c.mine=!c.mine;c.likes=Math.max(0,(Number(c.likes)||0)+(c.mine?1:-1));}});}
function set(on){return save(()=>{store().enabled=!!on;});}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function btn(label,fn,primary){const b=el('button',label);b.type='button';b.className=primary?'wos-btn wos-btn-primary':'wos-btn';b.onclick=fn;return b;}
function fmt(t){try{return String(host.format(t));}catch{return '';}}
function card(c){const box=el('div',null,'border-radius:14px;padding:12px;margin:8px 0;background:rgba(127,127,127,.12)');
 box.append(el('div',c.emoji,'font-size:44px;text-align:center;margin:4px 0 8px'));
 box.append(el('b','@'+c.author+(c.me?' (t\u00fa)':''),'display:block'));
 box.append(el('p',c.text,'margin:4px 0'));
 const row=el('div',null,'display:flex;align-items:center;gap:8px');
 const b=btn((c.mine?'\u2764\uFE0F ':'\u{1F90D} ')+(Number(c.likes)||0),()=>{void like(c.id);});b.style.fontSize='12px';row.append(b);
 if(Number.isFinite(c.at))row.append(el('small',fmt(c.at),'color:var(--wos-muted)'));
 box.append(row);return box;}
function update(){if(!dialog||!dialog.open)return;if(key()!==owner){dialog.close();return;}const a=dialog.querySelector('[data-area-c1]');if(a){a.replaceChildren();draw(a);}}
function draw(area){const muted='color:var(--wos-muted);font-size:12px;margin:6px 0';
 const tabs=el('div',null,'display:flex;gap:6px;margin-bottom:8px');
 for(const [id,label] of [['feed','Para ti'],['mine','Mis v\u00eddeos'],['new','\uFF0B Publicar']]){
  const b=btn(label,()=>{tab=id;update();},tab===id);tabs.append(b);}
 area.append(tabs);
 if(tab==='new'){const e=el('input');e.maxLength=24;e.placeholder='Emojis del v\u00eddeo, por ejemplo \u{1F57A}\u{1F3B6}';e.style.cssText='display:block;width:100%;margin:6px 0';
  const t=el('textarea');t.maxLength=160;t.rows=3;t.placeholder='\u00bfDe qu\u00e9 trata tu v\u00eddeo?';t.style.cssText='display:block;width:100%;margin:6px 0';
  const p=btn('Publicar',async()=>{p.disabled=true;if(await publish(t.value,e.value)){tab='mine';update();}else p.disabled=false;},true);
  area.append(e,t,p,el('p','Es p\u00fablico: el narrador sabr\u00e1 que otros personajes pueden verlo.',muted));return;}
 const list=visible().filter(c=>tab==='mine'?c.me:true).sort((a,b)=>(Number(b.at)||0)-(Number(a.at)||0)||String(b.id).localeCompare(String(a.id)));
 if(!list.length){area.append(el('p',tab==='mine'?'Todav\u00eda no has publicado v\u00eddeos.':'Todav\u00eda no hay v\u00eddeos. El narrador los ir\u00e1 a\u00f1adiendo.',muted));return;}
 for(const c of list.slice(0,40))area.append(card(c));}
function open(){const root=host.desktop();if(!root)return;scope();if(dialog&&dialog.open){update();return;}
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-tiktok-c1';d.style.width='min(440px,94vw)';d.style.maxHeight='88dvh';
 const head=document.createElement('header');head.append(el('strong','\u{1F3B5} TikTok'),btn('Cerrar',()=>d.close()));
 const area=el('div');area.dataset.areaC1='1';d.append(head,area);
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});
 root.append(d);d.showModal();update();}
function mount(){const root=host.desktop();if(!root)return;const top=root.querySelector('.wos-top-right');if(!top||top.querySelector('[data-tiktok-c1]'))return;
 const b=btn('\u{1F3B5} TikTok',open);b.dataset.tiktokC1='1';b.title='V\u00eddeos cortos de la partida';top.prepend(b);}
function report(){scope();const rows=visible().slice(-10).map(c=>({autor:c.author,emoji:c.emoji,texto:c.text.slice(0,60),likes:c.likes,propio:c.me?'si':'no'}));
 console.log('[WorldOS C1] TikTok '+(enabled()?'activo':'desactivado')+' \u00b7 modo '+mode()+' \u00b7 v\u00eddeos: '+visible().length);
 if(rows.length)console.table(rows);return rows;}
function expose(){globalThis.WorldOSC1=Object.freeze({report,open,on:()=>set(true),off:()=>set(false)});}
return Object.freeze({capture,visible,rule,info,publish,like,set,open,mount,report,expose});
}
