// WorldOS-ST R2b
// Periodico con estilo de diario impreso.
export function createPaperR2(engine,host){
const DAY=86400000;
const PAPERS={modern:['El Diario','Noticias de cada d\u00eda'],magic:['El Heraldo Arcano','El peri\u00f3dico del mundo m\u00e1gico'],future:['Noticias Orbitales','Informaci\u00f3n en tiempo real'],wasteland:['La Hoja del Refugio','Lo que se sabe en el yermo'],fantasy:['El Pregonero del Reino','Nuevas de villas y caminos'],school:['La Gaceta Escolar','Lo que pasa en los pasillos']};
let dialog=null;
const clean=(v,m)=>String(v??'').replace(/[\r\n\t]+/g,' ').replace(/\s{2,}/g,' ').trim().slice(0,m);
function world(){try{return engine.world()||{};}catch{return {};}}
function kind(){const w=world(),s=String((w.name||'')+' '+(w.rules||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/apocalip|postapo|yermo|wasteland|refugio|zombi|radiacion/.test(s))return 'wasteland';
 if(/espacial|galaxia|orbital|futur|cyberpunk|androide/.test(s))return 'future';
 if(/magia|magic|hechiz|pocion|bruj|mago/.test(s))return 'magic';
 if(/reino|medieval|caballer|dragon|elfo/.test(s))return 'fantasy';
 if(/escuela|instituto|academia|colegio|universidad/.test(s))return 'school';
 return 'modern';}
function fmt(t){try{return String(host.format(t));}catch{return '';}}
function model(st){let d=null;try{d=host.paper(st);}catch{}d=d&&typeof d==='object'?d:{};
 const w=world(),k=kind(),now=Number(d.now),news=Array.isArray(d.news)?d.news.filter(x=>x&&x.title):[];
 let lead=null;
 if(news.length){const n=news[0],t=clean(n.text,1200),m=t.match(/^(.{20,160}?[.!?])\s+(.+)$/);
  lead={title:clean(n.title,120),source:clean(n.source,60),sub:m?m[1]:'',body:m?m[2]:t};}
 const wt=d.weather&&typeof d.weather==='object'?clean((d.weather.emoji||'')+' D\u00eda '+d.weather.text+', '+d.weather.temp+' \u00b0C',100):'';
 return {kind:k,name:clean(w.paper,40)||PAPERS[k][0],motto:PAPERS[k][1],
  number:Number.isFinite(now)?1000+Math.floor(now/DAY)%9000:1,
  price:'Precio 2 '+(clean(w.currency&&w.currency.name,30)||'monedas'),
  date:Number.isFinite(now)?fmt(now):'',weather:wt,lead,
  others:news.slice(1,5),events:Array.isArray(d.events)?d.events.slice(0,4):[],agenda:Array.isArray(d.agenda)?d.agenda.slice(0,4):[]};}
function el(t,x,css){const e=document.createElement(t);if(x!=null)e.textContent=x;if(css)e.style.cssText=css;return e;}
function open(){const root=host.desktop();if(!root)return;if(dialog&&dialog.open)dialog.close();
 let st=null;try{st=host.state();}catch{}const m=model(st);
 const d=document.createElement('dialog');dialog=d;d.className='wos-store wos-paper-r2';
 d.style.cssText='width:min(720px,96vw);max-height:90dvh;padding:0;border:0;border-radius:10px;overflow:auto;background:#f3ead7;color:#2b2118';
 const page=el('div',null,"font-family:Georgia,'Times New Roman',serif;padding:18px 22px 22px");
 const close=el('button','Cerrar','float:right;font-size:12px;margin:-6px -8px 0 0;background:transparent;border:1px solid #2b2118;border-radius:6px;color:#2b2118;padding:3px 8px;cursor:pointer');
 close.type='button';close.onclick=()=>d.close();
 const top=el('div',null,'display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1px;text-transform:uppercase;border-bottom:1px solid #2b2118;padding-bottom:4px;clear:both');
 top.append(el('span','N.\u00ba '+m.number),el('span','\u2756 \u2756 \u2756'),el('span',m.price));
 const strip=el('div',null,'display:flex;justify-content:space-between;gap:12px;border-top:3px double #2b2118;border-bottom:3px double #2b2118;padding:5px 0;font-size:12px;margin-bottom:12px');
 strip.append(el('span',m.date,'font-variant:small-caps'),el('span',m.weather,'font-style:italic;text-align:right'));
 page.append(close,top,el('div',m.name,'text-align:center;font-size:clamp(30px,6vw,46px);font-weight:700;margin:8px 0 0;line-height:1.1'),
  el('div',m.motto,'text-align:center;font-style:italic;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px'),strip);
 if(m.lead){
  if(m.lead.source)page.append(el('div',m.lead.source.toUpperCase(),'text-align:center;color:#8b1a1a;font-size:11px;letter-spacing:2px;font-weight:700'));
  page.append(el('div',m.lead.title,'text-align:center;font-size:clamp(22px,4.5vw,32px);font-weight:700;line-height:1.15;margin:4px 0'));
  if(m.lead.sub)page.append(el('div',m.lead.sub,'text-align:center;font-style:italic;font-size:14px;margin-bottom:4px'));
  page.append(el('div','Por la redacci\u00f3n de '+m.name,'text-align:center;font-size:11px;font-variant:small-caps;letter-spacing:1px;border-bottom:1px solid rgba(43,33,24,.4);padding-bottom:6px;margin-bottom:8px'));
  const cols=el('div',null,'column-count:2;column-gap:20px;column-rule:1px solid rgba(43,33,24,.35);font-size:14px;line-height:1.5;text-align:justify');
  const p=el('p',null,'margin:0 0 8px'),body=String(m.lead.body||'');
  if(body)p.append(el('span',body.charAt(0),'float:left;font-size:48px;line-height:.85;margin:4px 6px 0 0;color:#8b1a1a;font-weight:700'),document.createTextNode(body.slice(1)));
  cols.append(p);page.append(cols);
 }else page.append(el('p','Sin noticias de primera plana. La vida sigue su curso.','text-align:center;font-style:italic;margin:18px 0'));
 const sec=t=>el('div',t,'margin:14px 0 6px;border-top:1px solid #2b2118;padding-top:6px;font-weight:700;font-variant:small-caps;letter-spacing:1px');
 const list=(title,items)=>{if(!items.length)return;page.append(sec(title));const g=el('div',null,'column-count:2;column-gap:20px;font-size:13px;line-height:1.45');
  for(const [t,x,s] of items){const it=el('div',null,'break-inside:avoid;margin-bottom:10px');it.append(el('div',clean(t,120),'font-weight:700'));
   if(x)it.append(el('div',clean(x,400)));if(s)it.append(el('div',clean(s,60),'font-size:11px;font-style:italic;opacity:.75'));g.append(it);}page.append(g);};
 list('Otras noticias',m.others.map(n=>[n.title,n.text,n.source]));
 list('Se comenta',m.events.map(e=>[e.title,e.text,'']));
 if(m.agenda.length){page.append(sec('Agenda'));for(const c of m.agenda)page.append(el('div','\u{1F4C5} '+fmt(c.at)+' \u2014 '+clean(c.title,80)+(c.place?' ('+clean(c.place,60)+')':''),'font-size:13px;margin:3px 0'));}
 d.append(page);d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();},{once:true});root.append(d);d.showModal();}
function hook(){const root=host.desktop();if(!root||typeof root.querySelector!=='function')return 0;const b=root.querySelector('[data-paper-l1]');
 if(!b||b.dataset.paperR2)return 0;b.dataset.paperR2='1';b.onclick=open;return 1;}
function expose(){globalThis.WorldOSR2b=Object.freeze({paper:open,model:()=>{let st=null;try{st=host.state();}catch{}return model(st);}});}
return Object.freeze({kind,model,open,hook,expose});
}
