// WorldOS-ST Foundation E4.1
export function createContextE41(engine,host){

    const MODES=Object.freeze({
        saving:{
            title:'Ahorro',
            rows:1,
            memories:1,
            incoming:1,
            suggestions:1,
            ambientEvery:4,
            recentBudget:650,
            recentText:55
        },

        balanced:{
            title:'Equilibrado',
            rows:2,
            memories:2,
            incoming:2,
            suggestions:1,
            ambientEvery:1,
            recentBudget:1600,
            recentText:75
        },

        immersive:{
            title:'Inmersivo',
            rows:3,
            memories:3,
            incoming:2,
            suggestions:2,
            ambientEvery:1,
            recentBudget:4000,
            recentText:90
        }
    });

    const protectedApps=new Set([
        'inventory',
        'quests'
    ]);

    let owner='';
    let main=null;
    let secondary=null;
    let lastPlan=null;
    let dialog=null;
    let refreshFrame=0;
    let saving=false;
    let stats={};

    function currentMode(){
        const value=engine.metadata().contextModeE41;

        return Object.hasOwn(MODES,value)
            ?value:'balanced';
    }

    function policy(){
        return MODES[currentMode()];
    }

    function count(text){
        const length=String(text??'').length;

        return {
            chars:length,
            estimate:Math.ceil(length/3.5)
        };
    }

    function scope(){
        const key=engine.platform.scope();

        if(key===owner)return;

        owner=key;
        main=null;
        secondary=null;
        lastPlan=null;
        stats={};

        if(dialog){
            dialog.close();
            dialog=null;
        }
    }

    function recent(records){
        scope();

        const cfg=policy();
        const result=Object.create(null);
        const details=Object.create(null);

        let used=2;

        const entries=Object.entries(records||{});

        for(const [name,rows] of entries){
            if(!protectedApps.has(name))continue;
            if(!Array.isArray(rows)||!rows.length)continue;

            result[name]=rows;
            details[name]=JSON.stringify(rows).length;
        }

        const optional=entries.filter(([name,rows])=>
            !protectedApps.has(name)&&
            Array.isArray(rows)&&rows.length
        );

        optional.sort((a,b)=>{
            const priority=id=>
                id==='events'?0:
                id==='news'?1:
                id==='journal'?2:3;

            return priority(a[0])-priority(b[0]);
        });

        for(let i=0;i<cfg.rows;i++){
            for(const [name,rows] of optional){
                const row=rows[i];

                if(!Array.isArray(row))continue;

                const item=[
                    row[0],
                    String(row[1]??'').slice(0,70),
                    String(row[2]??'').slice(0,cfg.recentText)
                ];

                const cost=JSON.stringify(item).length+
                    (result[name]?1:name.length+6);

                if(used+cost>cfg.recentBudget)continue;

                (result[name]||=[]).push(item);

                used+=cost;
            }
        }

        for(const [name,rows] of Object.entries(result)){
            details[name]=JSON.stringify(rows).length;
        }

        stats={
            recent:details,
            optionalChars:used-2,
            optionalLimit:cfg.recentBudget
        };

        return result;
    }

    function tune(plan){
        scope();

        const cfg=policy();

        const copy={
            ...plan,
            groups:plan.groups||[],
            on:[...(plan.on||[])],
            network44:{
                ...(plan.network44||{}),
                items:[...(plan.network44?.items||[])],
                suggestions:[...(plan.network44?.suggestions||[])]
            }
        };

        const turn=Math.max(
            0,
            Math.floor(Number(plan.st?.turn)||0)
        );

        const ambient=turn%cfg.ambientEvery===0;

        if(!ambient){
            copy.on=[];
            copy.canMail=false;
            copy.network44.suggestions=[];
        }else{
            const list=copy.network44.suggestions;

            if(list.length>cfg.suggestions){
                const start=Math.floor(
                    turn/cfg.ambientEvery
                )%list.length;

                copy.network44.suggestions=[
                    ...list.slice(start),
                    ...list.slice(0,start)
                ].slice(0,cfg.suggestions);
            }

            if(currentMode()==='saving'){
                copy.on=copy.on.slice(0,3);
            }
        }

        lastPlan={
            mode:currentMode(),
            groups:copy.groups.length,
            network:copy.network44.items.length,
            ambient,
            suggestions:copy.network44.suggestions.length,
            whatsapp:copy.on.length,
            mail:!!copy.canMail
        };

        return copy;
    }

    function memoryPlan(plan){
        const cfg=policy();

        if(!plan?.v)return plan;

        const v=plan.v;

        const relevant=new Set([
            ...(plan.st?.cast21||[]),
            ...(plan.groups||[]).map(g=>g.name),
            ...(plan.network44?.items||[]).map(g=>g.to)
        ].filter(Boolean).map(x=>
            engine.identity.normalizeName(x)
        ));

        const notes=(v.notes||[]).filter(n=>
            engine.apps.enabled(n.app)
        );

        const preferred=notes.filter(n=>
            relevant.has(
                engine.identity.normalizeName(n.name)
            )
        );

        const others=notes.filter(n=>
            !relevant.has(
                engine.identity.normalizeName(n.name)
            )
        );

        const selected=[
            ...others,
            ...preferred
        ].slice(-cfg.memories);

        const incoming=(v.events||[]).filter(e=>
            !e.me&&
            ['whatsapp','mail'].includes(e.app)&&
            engine.apps.enabled(e.app)&&
            e.at>plan.now-3*3600000&&
            e.at<=plan.now&&
            e.tab!=='spam'
        ).slice(-cfg.incoming);

        return {
            ...plan,
            v:{
                ...v,
                notes:selected,
                events:incoming
            }
        };
    }

    function measureMain(text){
        scope();

        const source=String(text||'');

        const boundary=source.indexOf('\n\n[Obligatorio]');

        main={
            ...count(source),
            state:count(
                boundary<0?source:source.slice(0,boundary)
            ),
            rules:count(
                boundary<0?'':source.slice(boundary)
            ),
            mode:currentMode(),
            recordedAt:Date.now()
        };

        updatePanel();

        return text;
    }

    function measureProfile(messages){
        scope();

        const list=Array.isArray(messages)?messages:[];

        const system=list.filter(m=>m.role==='system')
            .map(m=>String(m.content||'')).join('\n');

        const input=list.filter(m=>m.role!=='system')
            .map(m=>String(m.content||'')).join('\n');

        secondary={
            ...count(system+input),
            system:count(system),
            input:count(input),
            mode:currentMode(),
            recordedAt:Date.now()
        };

        updatePanel();
    }

    function snapshot(){
        scope();

        return {
            mode:currentMode(),
            main,
            secondary,
            plan:lastPlan,
            stats
        };
    }

    function visible(app){
        const root=host.desktop();

        if(!root||root.classList.contains('wos-hidden')){
            return false;
        }

        const body=host.body(app);

        if(!body)return false;

        const win=body.closest('.wos-win');

        if(!win||win.hidden||win.classList.contains('wos-min')){
            return false;
        }

        if(host.mobile()&&
            !win.classList.contains('wos-mobile-active30')){
            return false;
        }

        return true;
    }

    function schedule(){
        if(refreshFrame)return;

        refreshFrame=requestAnimationFrame(()=>{
            refreshFrame=0;

            const root=host.desktop();

            if(!root||root.classList.contains('wos-hidden')){
                return;
            }

            engine.ui.refresh();
        });
    }

    async function setMode(value){
        if(!Object.hasOwn(MODES,value))return;

        scope();

        if(saving)return;

        if(!engine.platform.chatId()){
            host.notice('Abre una partida antes de guardar.');
            return;
        }

        if(host.busy()){
            host.notice('Espera a que termine el turno.');
            return;
        }

        const currentOwner=owner;
        const metadata=engine.metadata();
        const previous=metadata.contextModeE41;

        saving=true;

        try{
            metadata.contextModeE41=value;

            const saved=await engine.platform.saveMetadata();

            if(saved===false){
                throw Error('No se guardaron las preferencias.');
            }

            if(engine.platform.scope()!==currentOwner)return;

            main=null;
            secondary=null;
            stats={};
            lastPlan=null;

            host.rebuild();

            updatePanel();

        }catch(error){
            if(previous===undefined){
                delete metadata.contextModeE41;
            }else{
                metadata.contextModeE41=previous;
            }

            if(engine.platform.scope()===currentOwner){
                host.notice('No se pudo guardar el modo de contexto.');
                host.rebuild();
                updatePanel();
            }

            console.error('[WorldOS E4.1]',error);

        }finally{
            saving=false;
        }
    }

    function formatNumber(n){
        return Number(n||0).toLocaleString('es-MX');
    }

    function description(){
        const value=currentMode();

        if(value==='saving'){
            return 'Menos registros secundarios. Actividad ambiental cada cuatro turnos.';
        }

        if(value==='immersive'){
            return 'Mayor cantidad de registros y oportunidades de actividad social.';
        }

        return 'Equilibrio entre actividad del mundo y contexto adicional.';
    }

    function updatePanel(){
        if(!dialog||!dialog.open)return;

        const area=dialog.querySelector('[data-metrics41]');
        if(!area)return;

        area.replaceChildren();

        function heading(text){
            const el=document.createElement('h3');
            el.textContent=text;
            el.style.margin='14px 0 7px';
            area.append(el);
        }

        function line(label,value){
            const row=document.createElement('div');

            row.style.cssText=
                'display:flex;justify-content:space-between;'+
                'gap:12px;padding:7px 0;'+
                'border-bottom:1px solid var(--wos-border)';

            const a=document.createElement('span');
            const b=document.createElement('strong');

            a.textContent=label;
            b.textContent=String(value);

            row.append(a,b);
            area.append(row);
        }

        function note(text){
            const el=document.createElement('p');
            el.textContent=text;

            el.style.cssText=
                'color:var(--wos-muted);font-size:12px;'+
                'line-height:1.5;margin:8px 0';

            area.append(el);
        }

        const selected=dialog.querySelector('[data-mode41]');

        if(selected){
            selected.value=currentMode();
        }

        note(description());

        heading('Narrador principal');

        if(main){
            line(
                'Tokens estimados',
                '~'+formatNumber(main.estimate)
            );

            line(
                'Caracteres del contexto',
                formatNumber(main.chars)
            );

            line(
                'Estado y memoria',
                formatNumber(main.state.chars)+' caracteres'
            );

            line(
                'Reglas e instrucciones',
                formatNumber(main.rules.chars)+' caracteres'
            );

        }else{
            note('Todavia no hay una medicion disponible.');
        }

        if(host.profileActive()){
            heading('Modelo secundario');

            if(secondary){
                line(
                    'Tokens estimados',
                    '~'+formatNumber(secondary.estimate)
                );

                line(
                    'Reglas',
                    formatNumber(secondary.system.chars)+
                    ' caracteres'
                );

                line(
                    'Estado, accion y narracion',
                    formatNumber(secondary.input.chars)+
                    ' caracteres'
                );

                note(
                    'Ultima solicitud preparada para el perfil. '+
                    'Incluye la accion y la narracion del turno.'
                );
            }else{
                note(
                    'Se medira al preparar la siguiente solicitud al perfil.'
                );
            }
        }

        heading('Simulacion social');

        if(lastPlan){
            line(
                'WhatsApp y correo pendientes',
                lastPlan.groups
            );

            line(
                'Interacciones de redes pendientes',
                lastPlan.network
            );

            line(
                'Redes con actividad opcional',
                lastPlan.suggestions
            );

            line(
                'Actividad ambiental en este plan',
                lastPlan.ambient?'Permitida':'Reducida'
            );
        }

        line('Aplicaciones activas',host.activeCount());

        heading('Registros secundarios');

        if(stats.recent){
            const limit=stats.optionalLimit;

            line(
                'Presupuesto utilizado',
                formatNumber(stats.optionalChars)+
                ' / '+formatNumber(limit)+' caracteres'
            );

            const progress=document.createElement('progress');

            progress.max=limit;
            progress.value=Math.min(
                limit,
                stats.optionalChars
            );

            progress.style.cssText=
                'width:100%;height:12px;'+
                'accent-color:var(--wos-accent);'+
                'margin:8px 0';

            area.append(progress);

            for(const [id,size] of Object.entries(stats.recent)){
                const label=host.appTitle(id)||id;

                line(
                    label+(protectedApps.has(id)?' *':''),
                    formatNumber(size)+' caracteres'
                );
            }

            note(
                '* Inventario y misiones conservan sus registros '+
                'previos fuera del presupuesto secundario.'
            );
        }else{
            note('No hay registros recientes medidos.');
        }

        note(
            'Las estimaciones usan 3.5 caracteres por token. '+
            'El total real depende del tokenizador. '+
            'La medicion del narrador excluye la ficha, '+
            'el historial general y el preset de SillyTavern.'
        );

        note(
            'Este panel no realiza solicitudes adicionales a la IA.'
        );
    }

    function open(){
        scope();

        const root=host.desktop();

        if(!root)return;

        if(dialog?.open){
            updatePanel();
            return;
        }

        const dlg=document.createElement('dialog');

        dialog=dlg;

        dlg.className='wos-store wos-context41';

        dlg.style.width='min(500px,94vw)';
        dlg.style.maxHeight='84dvh';

        const head=document.createElement('header');

        const title=document.createElement('strong');
        title.textContent='🧠 Contexto de WorldOS';

        const close=document.createElement('button');
        close.type='button';
        close.textContent='Cerrar';
        close.onclick=()=>dlg.close();

        head.append(title,close);

        const label=document.createElement('label');

        label.textContent='Modo de simulacion';

        const select=document.createElement('select');

        select.dataset.mode41='1';

        select.style.cssText=
            'width:100%;display:block;margin:8px 0';

        for(const [id,cfg] of Object.entries(MODES)){
            const opt=document.createElement('option');
            opt.value=id;
            opt.textContent=cfg.title;
            select.append(opt);
        }

        select.value=currentMode();

        select.onchange=async()=>{
            select.disabled=true;

            try{
                await setMode(select.value);
            }finally{
                select.value=currentMode();
                select.disabled=false;
            }
        };

        label.append(select);

        const area=document.createElement('div');
        area.dataset.metrics41='1';

        dlg.append(head,label,area);

        dlg.addEventListener('close',()=>{
            if(dialog===dlg)dialog=null;
            dlg.remove();
        },{once:true});

        root.append(dlg);

        dlg.showModal();

        updatePanel();
    }

    function mount(){
        const root=host.desktop();

        if(!root)return;

        const top=root.querySelector('.wos-top-right');

        if(!top||top.querySelector('[data-context41]')){
            return;
        }

        const btn=document.createElement('button');

        btn.className='wos-btn';
        btn.type='button';
        btn.dataset.context41='1';
        btn.textContent='🧠 Contexto';
        btn.title='Consumo y configuracion de WorldOS';
        btn.onclick=open;

        top.prepend(btn);
    }

    return Object.freeze({
        count,
        policy,
        currentMode,
        recent,
        tune,
        memoryPlan,
        measureMain,
        measureProfile,
        snapshot,
        visible,
        schedule,
        setMode,
        open,
        mount
    });
}
