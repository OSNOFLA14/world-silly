// WorldOS-ST E3.3
// WhatsApp, conversaciones y estados.

export function createWhatsAppE33(engine,host){
    const {
        DAY40,
        MIN40,
        rows43,
        av40,
        button43,
        back43,
        h43,
        attr43,
        seen43,
        read43,
        waitSel40,
        when40,
        hhmm40,
        day40,
        drafts40,
        avail40
    }=host;

    const enabled20=engine.apps.enabled;

// E33 WHATSAPP BEGIN
function markChat43(v){if(!enabled20('whatsapp')||!host.page().wa||host.page().status||!host.desktop()?.querySelector('#wos-body-whatsapp')?.getClientRects().length)return;read43(v.events.filter(e=>e.app==='whatsapp'&&e.name===host.page().wa));}
function waScreen43(st,v){
 const old=rows43(st.feeds?.messages),msgs=v.events.filter(e=>e.app==='whatsapp'),latest=new Map(msgs.map(e=>[e.name,e]));
 const names=[...v.names].sort((a,b)=>(latest.get(b)?.at??-Infinity)-(latest.get(a)?.at??-Infinity)||a.localeCompare(b));
 const status=v.events.filter(e=>e.app==='status'&&e.at>v.now-DAY40&&names.includes(e.name)).slice(-20).reverse();
 const selected=status.find(s=>s.id===host.page().status);if(!selected)host.page().status='';
 if(host.page().wa!=='__old'&&!names.includes(host.page().wa))host.page().wa='';
 const n=host.page().wa,head=`<div class="wos-head40">${back43('waBack')}`;
 let left=status.length?`<div class="wos-wastatus40">${status.map(e=>button43('status',av40(e.name)+`<span>${h43(e.name)}</span>`,e.id,'wos-wastory40 '+(seen43(e)?'wos-seen40':''))).join('')}</div>`:'';
 for(const name of names){const m=latest.get(name),num=msgs.filter(x=>!x.me&&x.name===name&&!seen43(x)).length,a=avail40(name,v.now,v.profiles);
  left+=button43('wa',`${av40(name)}<div><b><i class="wos-dot40 ${a.status==='sleep'?'wos-sleep40':a.status==='away'?'wos-away40':''}"></i>${h43(name)}</b><p>${m?h43((m.me?'Tú: ':'')+m.text):'Escribir mensaje'}</p></div><div>${m?when40(m.at,v.now):''}${num?`<span class="wos-badge40">${num}</span>`:''}</div>`,name,'wos-row40 '+(n===name?'wos-active':''));}
 if(old.length)left+=button43('wa','📁 Mensajes anteriores','__old');
 if(!left)left='<p class="wos-empty">Los contactos aparecen al compartir número o llegar a 20 de confianza.</p>';
 let chat='<p class="wos-empty">Elige un chat.</p>';
 if(selected)chat=`${head}<b>${h43(selected.name)}</b></div><div class="wos-stview40"><big>${h43(selected.emoji)}</big>${h43(selected.text)}</div>${button43('replyStatus','Responder al estado',selected.id)}`;
 else if(n==='__old')chat=`${head}Mensajes anteriores</div><div class="wos-wamsgs40">${old.map(x=>`<div class="wos-bub40"><b>${h43(x.from||x.title)}</b> ${h43(x.text)}<small>${h43(x.time)}</small></div>`).join('')}</div>`;
 else if(n){const a=avail40(n,v.now,v.profiles),k='wa:'+n,history=msgs.filter(e=>e.name===n),limit=host.page().limit||120;let day='',body=history.length>limit?button43('more','Ver anteriores'):'';
  for(const e of history.slice(-limit)){const date=day40(e.at);if(day!==date){day=date;body+=`<div class="wos-day40">${day}</div>`;}
   const read=e.read||v.done.has(e.id)||(e.legacy&&!v.queue.some(q=>q.name===n&&q.app==='whatsapp')),delivered=read||e.at+MIN40<=v.now;
   const tag=e.me?` <span class="${read?'wos-read40':''}" title="${read?'Leído':delivered?'Entregado':'Enviado'}">${delivered?'✓✓':'✓'}</span>`:'';
   body+=`<div class="wos-bub40 ${e.me?'wos-me40':''}">${h43(e.text)}<small>${hhmm40(e.at)}${tag}</small></div>`;}
  const pending=v.queue.some(q=>q.name===n&&q.app==='whatsapp');
  chat=`${head}${av40(n,'wos-sm40')}<div><b>${h43(n)}</b><small>${h43(a.label)} · ${hhmm40(v.now)}</small></div>${waitSel40()}</div><div class="wos-wamsgs40">${body||'<p class="wos-empty">Escribe el primer mensaje.</p>'}${pending?'<small class="wos-pend40">Pendiente</small>':''}</div><div class="wos-compose40"><textarea data-draft40="${attr43(k)}" rows="2" maxlength="600" placeholder="Mensaje">${h43(drafts40.get(k))}</textarea>${button43('waSend','Enviar','','wos-pill40')}</div>`;
 }
 return `<div class="wos-wa40 ${n||selected?'wos-open40':''}"><div class="wos-walist40">${left}</div><div class="wos-wachat40">${chat}</div></div>`;
}
// E33 WHATSAPP END

    return Object.freeze({
        markChat43,
        waScreen43
    });
}
