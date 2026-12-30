// WorldOS-ST 0.5.0 - WorldOS Groups (modulo independiente para chats grupales)
// Modo clasico por turnos o Modo Narrador unificado + fondo dinamico entre personajes del grupo.
export function createGroups50(host) {
    const GRP_SLOT = 'worldos-groups50';


    function cfg() {
        const s = host.settings();
        if (!s.groups50 || typeof s.groups50 !== 'object') {
            s.groups50 = {
                enabled: false,
                mode: 'classic',   // 'classic' | 'unified'
                dynamicBg: true
            };
        }
        return s.groups50;
    }

    let busy=false,version=0;
    const albums=new Map();
    function inject(){
        if(!cfg().enabled||cfg().mode!=='unified')host.setPrompt(GRP_SLOT,'');
    }
    async function send(e){
        if(e.defaultPrevented||!cfg().enabled||cfg().mode!=='unified')return;
        const c=host.ctx();
        if(c.groupId==null)return;
        if(e.type==='keydown'){
            if(e.target.id!=='send_textarea'||e.key!=='Enter'||e.isComposing||e.shiftKey||e.altKey||e.metaKey||!c.shouldSendOnEnter())return;
        }else if(!e.target.closest?.('#send_but'))return;
        const text=document.querySelector('#send_textarea')?.value||'';
        if(text.trimStart().startsWith('/')||(e.ctrlKey&&!text))return;
        const members=activeMembers50(c);
        if(!members.length)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(busy||host.busy()||e.repeat)return;
        busy=true;
        try{
            const names=members.map(m=>m.name).join(', ');
            host.setPrompt(GRP_SLOT,`Narra en un único turno por el grupo (${names}). Distingue voces y acciones. No hables por el usuario.`);
            c.swipe.hide();
            await c.generate('normal',{force_chid:c.characters.indexOf(members[0])});
        }catch(error){console.warn('[WorldOS Groups]',error);toastr.error('No se pudo generar el turno.','WorldOS Groups');}
        finally{busy=false;host.setPrompt(GRP_SLOT,'');c.swipe.show();}
    }
    async function photos(m){
        if(!albums.has(m.name)){
            const load=async()=>{
                const r=await fetch('/api/images/list',{method:'POST',headers:host.ctx().getRequestHeaders(),body:JSON.stringify({folder:m.name})});
                if(!r.ok)return [];
                const files=await r.json();
                return files.filter(x=>typeof x==='string'&&/\.(png|jpe?g|webp|gif)$/i.test(x)).map(x=>
                    '/user/images/'+encodeURIComponent(m.name)+'/'+encodeURIComponent(x.split('/').pop()));
            };
            albums.set(m.name,load().catch(()=>[]));
        }
        return albums.get(m.name);
    }
    let timer,scope='',offset=0;
    function minutes(){return Math.min(60,Math.max(0,Math.round(Number(cfg().minutes??3)||0)));}
    async function rotateBg(tick=false){
        const seq=++version,c=host.ctx(),members=activeMembers50(c);
        const key=JSON.stringify([c.groupId,c.getCurrentChatId?.(),members.map(m=>m.avatar),minutes(),cfg().enabled,cfg().dynamicBg]);
        if(key!==scope){
            scope=key;offset=0;clearInterval(timer);timer=null;albums.clear();
        }
        if(!cfg().enabled||!cfg().dynamicBg||!members.length){host.background('group','');return;}
        if(!timer&&minutes())timer=setInterval(()=>{if(!document.hidden)rotateBg(true);},minutes()*60000);
        const turns=c.chat.filter(m=>!m.is_user&&!m.is_system);
        const pos=Math.max(0,turns.length-1);
        const speaker=cfg().mode==='classic'&&members.find(m=>m.name===turns.at(-1)?.name);
        if(tick===true)offset++;else offset=0;
        const start=speaker?members.indexOf(speaker):pos%members.length;
        const target=members[(start+offset)%members.length];
        const base=host.getMemberPhoto(target)||'/characters/'+encodeURIComponent(target.avatar);
        const round=Math.floor(pos/members.length)+Math.floor(offset/members.length);
        const list=round?[base,...await photos(target)]:[base];
        if(seq===version)host.background('group',list[round%list.length]);
    }
    function onMessage(){return rotateBg();}
    function start(){
        document.addEventListener('click',send,true);document.addEventListener('keydown',send,true);
        mountSettings();rotateBg();
    }
    function syncPanel() {
        const box = document.getElementById('wos-groups50-panel');
        if (!box) return;
        const c = cfg();
        box.querySelector('#wos-min51').value=minutes();
        box.querySelector('#wos-grp-on50').checked = !!c.enabled;
        box.querySelector('#wos-grp-mode50').value = c.mode || 'classic';
        box.querySelector('#wos-grp-bg50').checked = !!c.dynamicBg;
    }

    function mountSettings() {
        if (document.getElementById('wos-groups50-panel')) { syncPanel(); return; }
        const anchor = document.getElementById('wos-sysui50-panel') || document.getElementById('wos-memory50-panel');
        if (!anchor) return;
        const box = document.createElement('div');
        box.id = 'wos-groups50-panel';
        box.style.cssText = 'padding:12px;margin:12px 0;border:1px solid #34d39966;border-radius:12px;display:grid;gap:6px';
        box.innerHTML =
            '<label class="checkbox_label"><input type="checkbox" id="wos-grp-on50"> <b>👥 WorldOS Groups (chats grupales)</b></label>' +
            '<small>Mejora los chats grupales de SillyTavern con modo Narrador unificado y fondo dinámico entre personajes.</small>' +
            '<label style="font-size:12px">Modo de respuesta<select id="wos-grp-mode50" class="text_pole" style="margin-top:4px">' +
            '<option value="classic">Clásico (cada personaje por turno)</option>' +
            '<option value="unified">Narrador unificado (Enviar / Enter)</option>' +
            '</select></label>' +
            '<label class="checkbox_label"><input type="checkbox" id="wos-grp-bg50"> Fondo rotativo · retratos y álbum</label>';
        const label=document.createElement('label');
        label.innerHTML='Rotar cada (minutos) · 0 = solo turnos<input type="number" min="0" max="60" step="1" class="text_pole" id="wos-min51">';
        box.append(label);
        label.querySelector('input').onchange=e=>{cfg().minutes=Number(e.target.value);cfg().minutes=minutes();upd();};
        anchor.after(box);
        const upd = () => { host.save(); inject(); rotateBg(); syncPanel(); };
        box.querySelector('#wos-grp-on50').onchange = e => { cfg().enabled = !!e.target.checked; upd(); };
        box.querySelector('#wos-grp-mode50').onchange = e => { cfg().mode = e.target.value; upd(); };
        box.querySelector('#wos-grp-bg50').onchange = e => { cfg().dynamicBg = !!e.target.checked; upd(); };
        syncPanel();
    }

    return Object.freeze({ start, mountSettings, onMessage, inject, rotateBg });
}

export function activeMembers50(c){
    if(c.groupId==null)return [];
    const g=c.groups?.find(x=>String(x.id)===String(c.groupId));
    return (g?.members||[]).filter(a=>!g.disabled_members?.includes(a)).map(a=>c.characters.find(m=>m.avatar===a)).filter(Boolean);
}
