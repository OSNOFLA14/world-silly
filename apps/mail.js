// WorldOS-ST E3.3
// Bandeja, categorias, busqueda y redaccion.

export function createMailE33(engine,host){
    const {
        rows43,
        md40,
        key43,
        drafts40,
        h43,
        attr43,
        button43,
        back43,
        av40,
        waitSel40,
        people40,
        fmtClock40,
        when40,
        gmSocial40,
        seen43
    }=host;

// E33 MAIL BEGIN
function mails43(st,v){return [...v.events.filter(e=>e.app==='mail').reverse(),...rows43(st.feeds?.mail).map((m,i)=>({old:true,read:true,id:'old_'+i,tab:'main',name:m.from||m.title,subject:m.subject||m.title,text:m.text,time:m.time}))].map(m=>({...m,tab:md40().flags43[m.id]?.tab||m.tab||'main'}));}
function mailScreen43(st,v){
 const all=mails43(st,v),open=all.find(m=>m.id===host.page().open),tab=host.page().tab,query=key43(drafts40.get('gm:q'));
 const input=(key,max,label,extra='')=>`<input data-draft40="gm:${key}" maxlength="${max}" placeholder="${label}" value="${attr43(drafts40.get('gm:'+key))}" ${extra}>`;
 const top=`<div class="wos-gmtop40">${input('q',90,'Buscar')}${button43('compose','Redactar','','wos-pill40')}${waitSel40()}</div>`;
 let html='';if(host.page().open==='new')html=`${back43('mailBack')}<div class="wos-gmform40">${input('to',64,'Para','list="wos-to43"')}<datalist id="wos-to43">${people40(st).map(n=>`<option value="${attr43(n)}"></option>`).join('')}</datalist>${input('subj',120,'Asunto')}<textarea data-draft40="gm:body" maxlength="1200" placeholder="Escribe tu correo">${h43(drafts40.get('gm:body'))}</textarea>${button43('mailSend','Enviar','','wos-pill40')}${button43('discard','Descartar borrador')}</div>`;
 else if(open){const m=open;html=`${back43('mailBack')}<div class="wos-gmread40">${m.tab==='spam'?'<div class="wos-gmwarn40">Posible spam</div>':''}<h3>${h43(m.subject)}</h3><div class="wos-gmmeta40">${av40(m.name)}<b>${m.me?'Para: ':''}${h43(m.name)}</b> ${m.at!=null?fmtClock40(m.at):h43(m.time)}</div><div class="wos-gmbody40">${h43(m.text)}</div>${m.me&&v.queue.some(q=>q.id===m.id||q.legacy&&q.name===m.name&&q.app==='mail')?'<p class="wos-pend40">Pendiente</p>':''}${m.me||m.old?'':button43('mailReply','Responder',m.id)+button43('spam',m.tab==='spam'?'No es spam':'Marcar spam',m.id)}</div>`;}
 else{
  const tabs=[['main','Principal'],['social',gmSocial40()],['spam','Spam'],['sent','Enviados']];
  html='<div class="wos-tabs40">'+tabs.map(([k,l])=>{const count=all.filter(m=>!m.me&&!seen43(m)&&m.tab===k).length;return button43('tab',h43(l)+(count?' ('+count+')':''),k,k===tab?'wos-active':'');}).join('')+'</div>';
  const items=all.filter(m=>m.tab===tab&&(!query||[m.name,m.subject,m.text].join(' ').toLocaleLowerCase('es').includes(query)));
  html+=items.slice(0,host.page().maxMail||80).map(m=>button43('mail',`<span>${m.me?'Para: ':''}${h43(m.name)}</span><div><b>${h43(m.subject)}</b> <em>${h43(String(m.text||'').slice(0,90))}</em></div><small>${m.at!=null?when40(m.at,v.now):h43(m.time)}</small>`,m.id,'wos-gmrow40 '+(seen43(m)||m.me?'':'wos-unread40'))).join('')||'<p class="wos-empty">No hay correos aquí.</p>';
  if(items.length>(host.page().maxMail||80))html+=button43('moreMail','Ver anteriores');
 }
 return `<div class="wos-app40">${top}${html}</div>`;
}
// E33 MAIL END

    return Object.freeze({
        mails43,
        mailScreen43
    });
}
