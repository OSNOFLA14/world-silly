// WorldOS-ST 0.5.0 - WorldOS System UI (modulo independiente)
// Galeria de inicio, fondo de card, modal de borrado Swipe/Mensaje y desglose de prompts en Markdown.
export function createSystemUi50(host) {

    let obs = null;

    function cfg() {
        const s = host.settings();
        if (!s.systemUi50 || typeof s.systemUi50 !== 'object') {
            s.systemUi50 = {
                enabled: false,
                gallery: true,
                cardBg: true,
                deleteModal: true
            };
        }
        return s.systemUi50;
    }

    function gallery(){
        const c=host.ctx(),chat=document.querySelector('#chat');
        document.getElementById('wos-home50')?.remove();
        if(!chat||!cfg().enabled||!cfg().gallery||!isHome50(c,!!chat.querySelector('.welcomePanel')))return;
        const home=document.createElement('section');home.id='wos-home50';
        home.innerHTML='<header><b>WorldOS UI</b><input type="search" class="text_pole" placeholder="Buscar personaje…" aria-label="Buscar personaje"></header><div></div>';
        const input=home.querySelector('input'),grid=home.lastElementChild;
        function draw(){
            const q=input.value.toLocaleLowerCase().trim();grid.replaceChildren();
            for(const ch of c.characters||[]){
                if(!ch?.name?.toLocaleLowerCase().includes(q))continue;
                const btn=document.createElement('button'),img=new Image();
                img.loading='lazy';img.alt='';img.src='/thumbnail?type=avatar&file='+encodeURIComponent(ch.avatar);
                btn.type='button';btn.append(img,ch.name);
                btn.onclick=async()=>{
                    const now=host.ctx(),id=now.characters.findIndex(x=>x.avatar===ch.avatar);
                    if(id>=0)await now.selectCharacterById(id,{switchMenu:false});
                };
                grid.append(btn);
            }
            if(!grid.childElementCount)grid.textContent='Sin personajes coincidentes';
        }
        input.oninput=draw;draw();chat.prepend(home);
    }
    function applyBg(){
        const c=host.ctx();
        const a=cfg().enabled&&cfg().cardBg&&c.groupId==null&&c.characters?.[c.characterId]?.avatar;
        host.background('card',a?'/characters/'+encodeURIComponent(a):'');
    }
    function modal(title){
        const d=document.createElement('dialog');d.className='wos-dialog50';
        const h=document.createElement('h3');h.textContent=title;d.append(h);
        document.body.append(d);d.onclose=()=>d.remove();
        return d;
    }
    function button(d,text,fn){
        const b=document.createElement('button');b.type='button';b.className='menu_button';
        b.textContent=text;b.onclick=fn;d.append(b);return b;
    }
    function openDeleteModal(id){
        const c=host.ctx(),m=c.chat[id],sid=m.swipe_id,chat=c.getCurrentChatId();
        const d=modal('¿Qué quieres borrar?');
        const remove=async swipe=>{
            if(!d.open)return;d.close();
            const now=host.ctx();
            if(now.getCurrentChatId()!==chat||now.chat[id]!==m||m.swipe_id!==sid||host.busy()||!cfg().enabled)return;
            if(swipe&&!canSwipe50(m))return;
            try{await now.deleteMessage(id,swipe?sid:undefined,false);}
            catch{toastr.error('No se pudo borrar.','WorldOS UI');}
        };
        button(d,'Cancelar',()=>d.close());
        button(d,'Borrar solo este swipe',()=>remove(true)).disabled=!canSwipe50(m);
        button(d,'Borrar mensaje completo',()=>remove(false)).classList.add('wos-danger50');
        d.showModal();
    }
    function intercept(e){
        if(!cfg().enabled||!cfg().deleteModal||e.defaultPrevented)return;
        const row=e.target.closest?.('#chat .mes .mes_edit_delete')?.closest('.mes[mesid]');
        if(!row)return;
        const id=Number(row.getAttribute('mesid')),c=host.ctx();
        if(!Number.isInteger(id)||!c.chat[id]||!c.deleteMessage)return;
        e.preventDefault();e.stopImmediatePropagation();if(!host.busy())openDeleteModal(id);
    }
    function openBreakdown(){
        const c=host.ctx(),rows=promptRows50(host.prompts(),c.chat);
        const d=modal('Prompt Breakdown · WorldOS UI'),pre=document.createElement('pre');
        const lines=rows.map(([name,text])=>`- ${name}: ~${Math.ceil(text.length/4)} tokens (${text.length} caracteres)`);
        const total=rows.reduce((n,[,text])=>n+Math.ceil(text.length/4),0);
        const md=['# WorldOS UI · Desglose de prompts',rows.source,'',...lines,'',`Total estimado: ${total} tokens. Cálculo local: 4 caracteres por token. No incluye costes de formato.`].join('\n');
        pre.textContent=md;d.append(pre);
        button(d,'Cerrar',()=>d.close());
        button(d,'Exportar Markdown',()=>{
            const a=document.createElement('a');a.download='WorldOS-prompt.md';
            a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));
            a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
        });d.showModal();
    }
    function setGlass(){
        const pct=Math.min(85,Math.max(30,Number(cfg().shade)||62));
        document.documentElement.style.setProperty('--wos-shade51',pct+'%');
        const label=document.getElementById('wos-shade-value51');
        if(label)label.textContent=pct+'%';
    }
    function syncPanel() {
        const box = document.getElementById('wos-sysui50-panel');
        if (!box) return;
        const c = cfg();
        box.querySelector('#wos-sui-on50').checked = !!c.enabled;
        box.querySelector('#wos-sui-gal50').checked = !!c.gallery;
        box.querySelector('#wos-sui-bg50').checked = !!c.cardBg;
    }

    function mountSettings() {
        if (document.getElementById('wos-sysui50-panel')) { syncPanel(); return; }
        const anchor = document.getElementById('wos-memory50-panel') || document.getElementById('wos-silent-settings46');
        if (!anchor) return;
        const box = document.createElement('div');
        box.id = 'wos-sysui50-panel';
        box.style.cssText = 'padding:12px;margin:12px 0;border:1px solid #a78bfa66;border-radius:12px;display:grid;gap:6px';
        box.innerHTML =
            '<label class="checkbox_label"><input type="checkbox" id="wos-sui-on50"> <b>✨ WorldOS System UI (independiente)</b></label>' +
            '<small>Mejora visual de SillyTavern (galería de inicio, fondo de card, borrado Swipe/Mensaje y desglose de prompts). Funciona con WorldOS apagado o encendido.</small>' +
            '<label class="checkbox_label"><input type="checkbox" id="wos-sui-gal50"> Galería de tarjetas en inicio</label>' +
            '<label class="checkbox_label"><input type="checkbox" id="wos-sui-bg50"> Fondo automático con la foto de la card</label>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' +
            '<button type="button" class="menu_button" id="wos-sui-bd50">📊 Desglose de Prompts</button>' +
            '</div>';
        const shade=document.createElement('label');
        shade.innerHTML='Oscurecimiento del chat y escritorio · <output id="wos-shade-value51"></output><input type="range" min="30" max="85" style="width:100%">';
        const range=shade.querySelector('input');range.value=cfg().shade||62;
        range.oninput=()=>{cfg().shade=Number(range.value);setGlass();};
        range.onchange=()=>host.save();box.append(shade);
        anchor.after(box);setGlass();
        const upd = () => { host.save(); apply(); syncPanel(); };
        box.querySelector('#wos-sui-on50').onchange = e => { cfg().enabled = !!e.target.checked; upd(); };
        box.querySelector('#wos-sui-gal50').onchange = e => { cfg().gallery = !!e.target.checked; upd(); };
        box.querySelector('#wos-sui-bg50').onchange = e => { cfg().cardBg = !!e.target.checked; upd(); };
        box.querySelector('#wos-sui-bd50').onclick = openBreakdown;
        syncPanel();
    }

    function apply(){
        document.removeEventListener('click',intercept,true);
        if(cfg().enabled)document.addEventListener('click',intercept,true);
        obs?.disconnect();
        setGlass();applyBg();gallery();
        const chat=document.getElementById('chat');
        if(cfg().enabled&&cfg().gallery&&chat){
            obs=new MutationObserver(records=>{
                const panelChanged=records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>
                    n.matches?.('.welcomePanel')||n.querySelector?.('.welcomePanel')));
                if(panelChanged)gallery();
            });
            obs.observe(chat,{childList:true});
        }
    }
    return {mountSettings,apply,openBreakdown};
}
export function canSwipe50(m){
    return !m.is_user&&Array.isArray(m.swipes)&&m.swipes.length>1&&Number.isInteger(m.swipe_id)&&m.swipe_id>=0&&m.swipe_id<m.swipes.length;
}
export function promptRows50(items,chat){
    const rows=[];
    const add=(name,v)=>{if(v)rows.push([name,typeof v==='string'?v:JSON.stringify(v)]);};
    const item=items?.filter(x=>chat[x.mesId]).sort((a,b)=>b.mesId-a.mesId)[0];
    const raw=item?.rawPrompt||item?.finalPrompt;
    if(Array.isArray(raw)&&raw.length){
        rows.source=`Prompt registrado · mensaje ${item.mesId}`;
        raw.forEach((v,i)=>add(`${i+1} · ${v.role||'texto'}`,v.content??v));
    }else if(item?.storyString||item?.mesSendString){
        rows.source=`Bloques registrados · mensaje ${item.mesId} (parcial)`;
        add('Historia',item.storyString);add('Ejemplos',item.examplesString);add('Chat',item.mesSendString);add('Sesgo',item.promptBias);
    }else if(typeof raw==='string'&&raw){
        rows.source=`Prompt registrado · mensaje ${item.mesId} (sin bloques)`;add('Texto',raw);
    }else{
        rows.source='Sin prompt registrado. Solo historial local, no equivale al contexto enviado.';
        chat.forEach((m,i)=>add(`${i} · ${m.is_user?'Usuario':m.is_system?'Sistema':'Personaje'}`,m.mes));
    }
    return rows;
}

export function isHome50(c,welcome){
    return c.groupId==null&&c.characterId==null&&(welcome||!c.chat?.some(m=>!m.is_system));
}
