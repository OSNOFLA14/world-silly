// WorldOS-ST 0.4.6 - Silent Pocket FIX1
// Interfaz local. Sin dependencias externas.

export function createSilentPocket46(host){

    let mounted=false;
    let sheet=null;
    let plus=null;
    let resizeFrame=0;

    const stats={
        clears:0,
        blockedTurns:0,
        blockedProcessing:0,
        blockedSeeds:0,
        blockedStudio:0,
        lastClear:null,
        lastError:null
    };

    function silent(){
        return host.settings().silent46!==false;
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
        if(!silent())return false;
        if(kind==='turn')stats.blockedTurns++;
        if(kind==='process')stats.blockedProcessing++;
        if(kind==='seed')stats.blockedSeeds++;
        if(kind==='studio')stats.blockedStudio++;
        return true;
    }

    function report(){
        const result={
            version:'0.4.6 Silent Pocket FIX1',
            silent:silent(),
            narratorInjection:silent()
                ?'Bloqueada por WorldOS'
                :'Comportamiento anterior',
            automaticState:silent()?'Pausado':'Disponible',
            secondaryTurnModel:silent()?'Bloqueado':'Segun configuracion',
            screen:typeof window==='undefined'
                ?null
                :{
                    width:window.innerWidth,
                    height:window.innerHeight,
                    visibleHeight:window.visualViewport?.height||window.innerHeight
                },
            ...stats
        };
        console.table(result);
        return result;
    }

    function syncSettings(){
        const box=document.getElementById('wos-silent46');
        if(box)box.checked=silent();

        const note=document.getElementById('wos-silent-note46');

        if(note){
            note.textContent=silent()
                ?'Silent activo: sin instrucciones de WorldOS al narrador. Estado automatico pausado.'
                :'Modo integrado: se utiliza la configuracion anterior.';
        }

        const mode=document.getElementById('wos-mode');
        const profile=document.getElementById('wos-profile');

        if(mode)mode.disabled=silent();
        if(profile)profile.disabled=silent();

        const root=host.desktop();

        if(root){
            root.dataset.silent46=silent()?'1':'0';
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

            if(silent())clear();
            else host.rebuild();

            host.save();
            syncSettings();

            host.notice(silent()
                ?'Silent activado. Actualizacion automatica pausada.'
                :'Silent desactivado. Motor anterior recuperado.');

        }catch(error){
            host.settings().silent46=old;
            syncSettings();
            console.error('[WorldOS Silent]',error);
            host.notice('No se pudo cambiar el modo.');
        }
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
            '<b>Silent · Preset independiente</b></label>'+
            '<small id="wos-silent-note46"></small>'+
            '<small>Este ajuste es global. No modifica el preset guardado.</small>'+
            '<button type="button" class="menu_button" id="wos-diagnostic46">'+
            'Diagnostico Silent</button>';

        anchor.after(section);

        section.querySelector('#wos-silent46')
            .addEventListener('change',e=>setSilent(e.target.checked));

        section.querySelector('#wos-diagnostic46')
            .addEventListener('click',()=>{
                const r=report();

                alert(
                    'WorldOS Silent\n\n'+
                    'Estado: '+(r.silent?'ACTIVO':'INACTIVO')+'\n'+
                    'Limpiezas de prompt: '+r.clears+'\n'+
                    'Turnos bloqueados: '+r.blockedTurns+'\n'+
                    'Procesamientos bloqueados: '+r.blockedProcessing+'\n'+
                    'Inicios IA bloqueados: '+r.blockedSeeds+'\n'+
                    'Ultimo error: '+(r.lastError||'Ninguno')
                );
            });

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
            sheet.setAttribute('aria-label','Aplicaciones de WorldOS');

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
            '<strong>WorldOS</strong>'+
            '<button type="button" aria-label="Cerrar menu">×</button>';

        head.querySelector('button').onclick=closeSheet;

        const grid=document.createElement('div');
        grid.className='wos-grid46';

        const footer=document.createElement('div');
        footer.className='wos-foot46';
        footer.textContent=silent()
            ?'Silent · Estado automatico pausado'
            :'Motor integrado';

        sheet.append(head,grid,footer);

        const seen=new Set();

        tile(grid,'📖','Historia',()=>host.show('story'));
        seen.add('story');

        for(const app of host.apps()){
            if(!app?.id||seen.has(app.id))continue;
            if(!host.enabled(app.id))continue;

            const win=[...root.querySelectorAll('.wos-win')]
                .find(w=>w.dataset.app===app.id);

            if(!win||win.hidden)continue;

            seen.add(app.id);

            tile(grid,app.icon||'◇',app.title||app.id,
                ()=>host.show(app.id));
        }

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
        plus.title='Aplicaciones';
        plus.setAttribute('aria-label','Abrir aplicaciones');
        plus.setAttribute('aria-haspopup','dialog');
        plus.addEventListener('click',openSheet);

        input.prepend(plus);

        const nav=root.querySelector('.wos-mobile30');
        const apps=nav?.querySelector('[data-mobileapps30]');

        if(apps){
            apps.onclick=openSheet;
            apps.innerHTML='▦<small>Apps</small>';
        }

        window.addEventListener('resize',queueViewport,{passive:true});

        window.visualViewport?.addEventListener(
            'resize',queueViewport,{passive:true}
        );

        root.addEventListener('focusin',queueViewport);
        root.addEventListener('focusout',queueViewport);

        root.addEventListener('click',event=>{
            const studio=event.target.closest?.('[data-ai]');

            if(studio&&studio.closest('.wos-studio30')&&block('studio')){
                event.preventDefault();
                event.stopImmediatePropagation();
                host.notice('Silent: sugerencias de IA desactivadas.');
            }
        },true);

        viewport();
    }

    return Object.freeze({
        silent,
        clear,
        block,
        mount,
        report,
        setSilent,
        syncSettings,
        openSheet,
        closeSheet
    });
}
