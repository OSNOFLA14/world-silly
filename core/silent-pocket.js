// WorldOS-ST 0.4.6 - Silent Engine + Pocket
// Control granular de llamadas IA, reglas OOC configurables y Panel movil.

export function createSilentPocket46(host){

    let mounted=false;
    let sheet=null;
    let diagDialog=null;
    let plus=null;
    let resizeFrame=0;

    const stats={
        clears:0,
        blockedTurns:0,
        blockedProcessing:0,
        blockedSeeds:0,
        blockedStudio:0,
        blockedWait:0,
        lastClear:null,
        lastError:null
    };

    function rules(){
        const s=host.settings();
        if(!s.silentRules46||typeof s.silentRules46!=='object'){
            s.silentRules46={
                allowNarrator:false,
                allowAutoState:false,
                allowSeed:false,
                allowStudio:false
            };
        }
        return s.silentRules46;
    }

    function silent(){
        return host.settings().silent46!==false;
    }

    function oocRules(){
        return String(host.settings().oocRules46||'').trim();
    }

    function allowNarrator(){
        if(host.settings().enabled===false||silent())return false;
        return !!rules().allowNarrator;
    }

    function clear(){
        try{
            host.clearPrompt();
            stats.clears++;
            stats.lastClear=Date.now();
            stats.lastError=null;
        }catch(error){
            stats.lastError=String(error);
            console.error('[WorldOS Silent]',error);
            throw error;
        }
    }

    function block(kind){
        const r=rules();
        let blocked=host.settings().enabled===false||silent();
        if(!blocked){
            if(kind==='turn')blocked=!r.allowAutoState;
            else if(kind==='process')blocked=!r.allowAutoState;
            else if(kind==='seed')blocked=!r.allowSeed;
            else if(kind==='studio')blocked=!r.allowStudio;
            else if(kind==='wait')blocked=!r.allowAutoState;
        }
        if(!blocked)return false;
        if(kind==='turn')stats.blockedTurns++;
        if(kind==='process')stats.blockedProcessing++;
        if(kind==='seed')stats.blockedSeeds++;
        if(kind==='studio')stats.blockedStudio++;
        if(kind==='wait')stats.blockedWait++;
        return true;
    }

    function report(){
        const r=rules();
        const totalAiBlocked=stats.blockedTurns+stats.blockedProcessing+stats.blockedSeeds+stats.blockedStudio+stats.blockedWait;
        const result={
            version:'0.4.6 Silent Engine',
            silentMaster:silent(),
            narratorInjection:allowNarrator()?'Activa':'Bloqueada (preset protegido)',
            autoState:(!silent()&&r.allowAutoState)?'Activo':'Pausado',
            aiSeed:(!silent()&&r.allowSeed)?'Activo':'Bloqueado',
            aiStudio:(!silent()&&r.allowStudio)?'Activo':'Bloqueado',
            oocRulesLength:oocRules().length,
            totalAiBlocked,
            ...stats,
            screen:typeof window==='undefined'
                ?null
                :{
                    width:window.innerWidth,
                    height:window.innerHeight,
                    visibleHeight:window.visualViewport?.height||window.innerHeight
                }
        };
        console.table(result);
        return result;
    }

    function showDiagnostic(){
        const r=report();
        if(diagDialog?.open)diagDialog.close();
        diagDialog=document.createElement('dialog');
        diagDialog.className='wos-store wos-diag46';
        diagDialog.style.cssText='width:min(440px,92vw);max-height:84dvh';
        const head=document.createElement('header');
        head.innerHTML='<strong>Diagnostico Silent Engine</strong><button type="button" aria-label="Cerrar">×</button>';
        head.querySelector('button').onclick=()=>diagDialog?.close();
        const body=document.createElement('div');
        body.style.cssText='display:grid;gap:6px;font-size:13px;padding:6px 0';
        const rows=[
            ['Modo maestro Silent', r.silentMaster?'ACTIVO (cero llamadas IA)':'Personalizado'],
            ['Inyeccion al narrador', r.narratorInjection],
            ['Estado/reloj automatico', r.autoState],
            ['Analisis IA de ficha', r.aiSeed],
            ['Sugerencias App Studio', r.aiStudio],
            ['Reglas OOC configuradas', r.oocRulesLength?r.oocRulesLength+' caracteres':'Ninguna'],
            ['Total llamadas IA bloqueadas', String(r.totalAiBlocked)],
            ['Limpiezas de prompt', String(r.clears)],
            ['Ultimo error', r.lastError||'Ninguno']
        ];
        for(const [k,v] of rows){
            const p=document.createElement('div');
            p.style.cssText='display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--wos-border,rgba(127,127,127,.25));padding:4px 0';
            const b=document.createElement('b');b.textContent=k;
            const s=document.createElement('span');s.textContent=v;
            p.append(b,s);
            body.append(p);
        }
        const note=document.createElement('small');
        note.style.cssText='color:var(--wos-muted);margin-top:4px';
        note.textContent='En local (sin IA) siguen activos: edicion manual de fichas, reloj, mapa/rutas, diario, perfil de mundo y Panel.';
        body.append(note);
        diagDialog.append(head,body);
        diagDialog.addEventListener('close',()=>{diagDialog?.remove();diagDialog=null;},{once:true});
        (host.desktop()||document.body).append(diagDialog);
        diagDialog.showModal();
    }

    function syncSettings(){
        const s=silent();
        const r=rules();
        const box=document.getElementById('wos-silent46');
        if(box)box.checked=s;

        const note=document.getElementById('wos-silent-note46');
        if(note){
            note.textContent=s
                ?'El motor no añade instrucciones ni actualiza el estado con IA. Las casillas se conservan en pausa. Memoria y las acciones manuales tienen controles propios.'
                :'Modo personalizado: elige abajo que funciones de IA o inyeccion permites.';
        }

        const map=[
            ['wos-sr-narrator46','allowNarrator'],
            ['wos-sr-state46','allowAutoState'],
            ['wos-sr-seed46','allowSeed'],
            ['wos-sr-studio46','allowStudio']
        ];
        for(const [id,key] of map){
            const el=document.getElementById(id);
            if(!el)continue;
            el.checked=!!r[key];
            el.disabled=s;
        }

        const ooc=document.getElementById('wos-ooc-rules46');
        if(ooc){
            if(document.activeElement!==ooc)ooc.value=oocRules();
            ooc.disabled=s||!r.allowNarrator;
        }

        const mode=document.getElementById('wos-mode');
        const profile=document.getElementById('wos-profile');
        if(mode)mode.disabled=s;
        if(profile)profile.disabled=s;

        const root=host.desktop();
        if(root){
            root.dataset.silent46=s?'1':'0';
        }
    }

    function setSilent(value){
        if(host.busy()){
            host.notice('Espera a que termine el turno actual.');
            syncSettings();
            return;
        }
        const old=host.settings().silent46;
        try{
            host.settings().silent46=!!value;
            if(!allowNarrator())clear();
            else host.rebuild();
            host.save();
            syncSettings();
            host.notice(silent()
                ?'Silent activado: automatismos del motor en pausa.'
                :'Silent desactivado: aplican los interruptores de Silent Engine.');
        }catch(error){
            host.settings().silent46=old;
            syncSettings();
            console.error('[WorldOS Silent]',error);
            host.notice('No se pudo cambiar el modo.');
        }
    }

    function setRule(key,value){
        if(host.busy()){
            host.notice('Espera a que termine el turno actual.');
            syncSettings();
            return;
        }
        rules()[key]=!!value;
        if(key==='allowNarrator'){
            if(!allowNarrator())clear();
            else host.rebuild();
        }
        host.save();
        syncSettings();
    }

    function settingsPanel(){
        if(document.getElementById('wos-silent46'))return;
        const enabled=document.getElementById('wos-enabled');
        const anchor=enabled?.closest('label');
        if(!anchor)return;

        const section=document.createElement('div');
        section.id='wos-silent-settings46';
        section.style.cssText=
            'padding:12px;margin:12px 0;border:1px solid #8b5cf666;'+
            'border-radius:12px;display:grid;gap:8px';

        section.innerHTML=
            '<label class="checkbox_label">'+
            '<input type="checkbox" id="wos-silent46">'+
            '<b>Silent · Pausar IA automática del motor</b></label>'+
            '<small id="wos-silent-note46"></small>'+
            '<div style="display:grid;gap:4px;padding:6px 0 2px 12px;border-left:2px solid #8b5cf644">'+
            '<label class="checkbox_label"><input type="checkbox" id="wos-sr-narrator46"> Permitir inyeccion al narrador</label>'+
            '<label class="checkbox_label"><input type="checkbox" id="wos-sr-state46"> Actualizar estado y reloj con IA</label>'+
            '<label class="checkbox_label"><input type="checkbox" id="wos-sr-seed46"> Analizar ficha con IA al iniciar</label>'+
            '<label class="checkbox_label"><input type="checkbox" id="wos-sr-studio46"> Sugerencias IA en App Studio</label>'+
            '</div>'+
            '<label style="display:grid;gap:4px;font-size:12px">'+
            '<span>Reglas OOC opcionales (solo si activas inyeccion al narrador):</span>'+
            '<textarea id="wos-ooc-rules46" rows="2" maxlength="600" placeholder="Ej: Mantener tono realista, sin saltos de tiempo bruscos..." style="width:100%;resize:vertical"></textarea>'+
            '</label>'+
            '<small>No modifica tu preset guardado. Silent también bloquea Chispa IA de Lore, pero no los resúmenes de Memoria ni el narrador de Groups.</small>'+
            '<button type="button" class="menu_button" id="wos-diagnostic46">'+
            'Diagnostico Silent Engine</button>';

        anchor.after(section);

        section.querySelector('#wos-silent46')
            .addEventListener('change',e=>setSilent(e.target.checked));
        section.querySelector('#wos-sr-narrator46')
            .addEventListener('change',e=>setRule('allowNarrator',e.target.checked));
        section.querySelector('#wos-sr-state46')
            .addEventListener('change',e=>setRule('allowAutoState',e.target.checked));
        section.querySelector('#wos-sr-seed46')
            .addEventListener('change',e=>setRule('allowSeed',e.target.checked));
        section.querySelector('#wos-sr-studio46')
            .addEventListener('change',e=>setRule('allowStudio',e.target.checked));
        section.querySelector('#wos-ooc-rules46')
            .addEventListener('change',e=>{
                host.settings().oocRules46=String(e.target.value||'').trim().slice(0,600);
                host.save();
                if(allowNarrator())host.rebuild();
            });
        section.querySelector('#wos-diagnostic46')
            .addEventListener('click',showDiagnostic);

        syncSettings();
    }

    function closeSheet(){
        if(sheet?.open)sheet.close();
    }

    function tile(grid,icon,title,action){
        const b=document.createElement('button');
        b.type='button';
        b.className='wos-tile46';

        const symbol=document.createElement('span');
        symbol.textContent=icon||'◇';

        const label=document.createElement('small');
        label.textContent=title;

        b.append(symbol,label);

        b.addEventListener('click',()=>{
            closeSheet();
            try{
                action();
            }catch(error){
                console.error('[WorldOS Pocket]',error);
                host.notice('No se pudo abrir esta opcion.');
            }
        });

        grid.append(b);
    }

    function openSheet(){
        const root=host.desktop();
        if(!root||!host.mobile())return;

        if(sheet?.open){
            closeSheet();
            return;
        }

        if(!sheet){
            sheet=document.createElement('dialog');
            sheet.className='wos-sheet46';
            sheet.setAttribute('aria-label','Panel de WorldOS');
            root.append(sheet);

            sheet.addEventListener('click',e=>{
                if(e.target!==sheet)return;
                const r=sheet.getBoundingClientRect();
                if(e.clientY<r.top||e.clientY>r.bottom||
                   e.clientX<r.left||e.clientX>r.right){
                    closeSheet();
                }
            });
        }

        sheet.replaceChildren();

        const head=document.createElement('header');
        head.innerHTML=
            '<strong>Panel · WorldOS</strong>'+
            '<button type="button" aria-label="Cerrar panel">×</button>';
        head.querySelector('button').onclick=closeSheet;

        const grid=document.createElement('div');
        grid.className='wos-grid46';

        const footer=document.createElement('div');
        footer.className='wos-foot46';
        const wName=host.worldName?.();
        footer.textContent=(wName?'🌍 '+wName+' · ':'')+(silent()
            ?'Silent · Estado automatico pausado'
            :'Motor personalizado');

        sheet.append(head,grid,footer);

        const seen=new Set();

        tile(grid,'📖','Historia',()=>host.show('story'));
        seen.add('story');

        for(const app of host.apps()){
            if(!app?.id||seen.has(app.id))continue;
            if(!host.enabled(app.id))continue;
            if(host.worldHidden?.(app.id))continue;

            const win=[...root.querySelectorAll('.wos-win')]
                .find(w=>w.dataset.app===app.id);

            if(!win||win.hidden)continue;

            seen.add(app.id);
            const lbl=host.appLabel?.(app)||{icon:app.icon||'◇',title:app.title||app.id};

            tile(grid,lbl.icon||'◇',lbl.title||app.id,
                ()=>host.show(app.id));
        }

        tile(grid,'👥','Personajes',()=>host.characters?.());
        tile(grid,'🏕️','Supervivencia',()=>host.survival?.());
        tile(grid,'🗺️','Mapa',()=>host.map());
        tile(grid,'⚔️','RPG',()=>host.rpg());
        tile(grid,'🛍️','Tienda',()=>host.store());
        tile(grid,'💾','Guardar',()=>host.checkpoint());
        tile(grid,'📂','Cargar',()=>host.load());
        tile(grid,'⚙️','Ajustes',()=>host.openSettings());
        tile(grid,'↩','SillyTavern',()=>host.leave());

        sheet.showModal();
    }

    function viewport(){
        const root=host.desktop();
        if(!root)return;

        if(!host.mobile()){
            root.style.removeProperty('--wos-vh46');
            root.classList.remove('wos-keyboard46');
            closeSheet();
            return;
        }

        const v=window.visualViewport;
        const h=Math.round(v?.height||window.innerHeight);
        root.style.setProperty('--wos-vh46',h+'px');

        const typing=
            document.activeElement?.matches?.('input,textarea,[contenteditable="true"]');
        const keyboard=
            !!typing&&window.innerHeight-h>110&&
            (!v||Math.abs(v.scale-1)<0.05);
        root.classList.toggle('wos-keyboard46',keyboard);
    }

    function queueViewport(){
        if(resizeFrame)return;
        resizeFrame=requestAnimationFrame(()=>{
            resizeFrame=0;
            viewport();
        });
    }

    function mount(){
        settingsPanel();
        syncSettings();

        if(mounted)return;
        const root=host.desktop();
        if(!root)return;
        const input=root.querySelector('.wos-input');
        if(!input)return;

        mounted=true;

        plus=document.createElement('button');
        plus.type='button';
        plus.id='wos-plus46';
        plus.textContent='＋';
        plus.title='Panel';
        plus.setAttribute('aria-label','Abrir panel');
        plus.setAttribute('aria-haspopup','dialog');
        plus.addEventListener('click',openSheet);

        input.prepend(plus);

        const nav=root.querySelector('.wos-mobile30');
        const apps=nav?.querySelector('[data-mobileapps30]');
        if(apps){
            apps.onclick=openSheet;
            apps.innerHTML='⊞<small>Panel</small>';
        }

        window.addEventListener('resize',queueViewport,{passive:true});
        window.visualViewport?.addEventListener('resize',queueViewport,{passive:true});
        root.addEventListener('focusin',queueViewport);
        root.addEventListener('focusout',queueViewport);

        root.addEventListener('click',event=>{
            const studio=event.target.closest?.('[data-ai]');
            if(studio&&studio.closest('.wos-studio30')&&block('studio')){
                event.preventDefault();
                event.stopImmediatePropagation();
                host.notice('Silent Engine: sugerencias de IA desactivadas.');
            }
        },true);

        viewport();
    }

    return Object.freeze({
        silent,
        allowNarrator,
        oocRules,
        clear,
        block,
        mount,
        report,
        showDiagnostic,
        setSilent,
        syncSettings,
        openSheet,
        closeSheet
    });
}
