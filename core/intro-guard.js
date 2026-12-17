// WorldOS-ST C5
// Cierra la introduccion antigua (0.3) para que solo quede la de C3.
export function createIntroGuardC5(host){
const MARK='Usar mi persona de SillyTavern',LATER='M\u00e1s tarde';
let obs=null,count=0;
function sweep(){const root=host.desktop();if(!root||typeof root.querySelectorAll!=='function')return 0;let n=0;
 for(const d of root.querySelectorAll('dialog')){
  if(!d||!d.open)continue;
  if(d.classList&&d.classList.contains('wos-intro-c3'))continue;
  if(!String(d.textContent||'').includes(MARK))continue;
  const b=[...d.querySelectorAll('button')].find(x=>String(x.textContent||'').trim()===LATER);
  try{if(b)b.click();if(d.open)d.close();}catch{}
  n++;}
 count+=n;return n;}
function watch(){const root=host.desktop();if(!root||obs||typeof MutationObserver!=='function')return false;
 let t=0;obs=new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;sweep();},0);});
 obs.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});return true;}
function report(){console.log('[WorldOS C5] Introducciones antiguas cerradas en esta sesion: '+count);return count;}
return Object.freeze({sweep,watch,report});
}
