// WorldOS-ST 0.4.1 I1
// Une registros duplicados de personajes solo con confirmacion del jugador.

export function createIdentityLinksI1(engine,host){
    const PAIR=/^(.+?)\s*\(([^()]+)\)\s*$/;
    const BAD=['__proto__','constructor','prototype'];

    let dialog=null;
    let saving=false;
    let owner='';

    function safe(n){
        return typeof n==='string'&&n.length>0&&n.length<=120&&!BAD.includes(n);
    }

    function key(n){
        return String(n??'')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g,'')
            .replace(/\s+/g,' ')
            .trim()
            .toLowerCase();
    }

    function store(){
        const m=engine.metadata();
        const s=m.identityI1 ||= {};

        if(!s.links||typeof s.links!=='object'||Array.isArray(s.links))s.links={};
        if(!Array.isArray(s.rejected))s.rejected=[];

        return s;
    }

    function links(){
        const raw=store().links;
        const out=Object.create(null);

        for(const [a,c] of Object.entries(raw)){
            if(!safe(a)||!safe(c)||key(a)===key(c))continue;
            out[a]=c;
        }

        // Sin cadenas: un nombre canonico no puede ser alias de otro.
        for(const a of Object.keys(out)){
            if(out[out[a]]!==undefined)delete out[a];
        }

        return out;
    }

    function candidates(st){
        const chars=st&&st.chars&&typeof st.chars==='object'?st.chars:{};
        const names=Object.keys(chars).filter(safe);
        const l=links();
        const rejected=new Set(store().rejected);
        const out=[];

        for(const canonical of names){
            const m=PAIR.exec(canonical);
            if(!m)continue;

            const inner=key(m[2]);

            for(const alias of names){
                if(alias===canonical||key(alias)!==inner)continue;
                if(l[alias]!==undefined||l[canonical]!==undefined)continue;
                if(rejected.has(alias+'|'+canonical))continue;

                out.push({
                    alias,
                    canonical,
                    aliasStats:chars[alias],
                    canonStats:chars[canonical]
                });
            }
        }

        return out;
    }

    function num(v){
        if(v===null||v===''||typeof v==='boolean')return null;
        const n=Number(v);
        return Number.isFinite(n)?n:null;
    }

    function fold(target,source){
        for(const [k,v] of Object.entries(source||{})){
            if(!safe(k))continue;

            const a=num(target[k]);
            const b=num(v);

            if(a!==null&&b!==null)target[k]=Math.max(a,b);
            else if(!Object.hasOwn(target,k))target[k]=v;
        }
    }

    // Devuelve una copia con los alias unidos. Nunca modifica el estado original.
    function view(st){
        if(!st||typeof st!=='object'||Array.isArray(st))return st;

        const l=links();
        const hadArchive=st.aliasesI1&&typeof st.aliasesI1==='object';
        const archive=hadArchive?{...st.aliasesI1}:{};
        const chars={...(st.chars&&typeof st.chars==='object'?st.chars:{})};

        for(const [alias,entry] of Object.entries(archive)){
            if(!safe(alias)){
                delete archive[alias];
                continue;
            }

            if(entry&&l[alias]===entry.canonical)continue;

            if(!Object.hasOwn(chars,alias)&&entry&&entry.stats&&typeof entry.stats==='object'){
                chars[alias]={...entry.stats};
            }

            delete archive[alias];
        }

        for(const [alias,canonical] of Object.entries(l)){
            if(!Object.hasOwn(chars,alias))continue;

            const stats={...(chars[alias]||{})};
            const target={...(chars[canonical]||{})};

            fold(target,stats);

            chars[canonical]=target;
            delete chars[alias];

            archive[alias]={
                canonical,
                stats:archive[alias]&&archive[alias].stats?archive[alias].stats:stats
            };
        }

        const out={...st,chars};

        if(hadArchive||Object.keys(archive).length)out.aliasesI1=archive;

        return out;
    }

    // Redirige los cambios del narrador hacia el nombre canonico.
    function redirect(raw){
        if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;

        const l=links();
        const pairs=Object.entries(l);

        if(!pairs.length)return raw;

        const byKey=new Map(pairs.map(([a,c])=>[key(a),c]));
        const out={...raw};

        if(raw.chars&&typeof raw.chars==='object'&&!Array.isArray(raw.chars)){
            const chars={};

            for(const [n,v] of Object.entries(raw.chars)){
                const target=byKey.get(key(n))||n;

                if(!safe(target))continue;
                if(target!==n&&Object.hasOwn(raw.chars,target))continue;

                chars[target]=v;
            }

            out.chars=chars;
        }

        if(Array.isArray(raw.cast)){
            out.cast=[...new Set(raw.cast.map(n=>
                typeof n==='string'?(byKey.get(key(n))||n):n
            ))];
        }

        return out;
    }

    async function change(action,alias,canonical){
        if(saving)return false;

        if(!engine.platform.chatId()){
            host.notice('Abre una partida primero.');
            return false;
        }

        if(host.busy()){
            host.notice('Espera a que termine el turno.');
            return false;
        }

        if(!safe(alias)||!safe(canonical)||key(alias)===key(canonical))return false;

        const s=store();
        const before={links:{...s.links},rejected:[...s.rejected]};
        const pair=alias+'|'+canonical;
        const scopeKey=engine.platform.scope();

        if(action==='link'){
            const l=links();

            if(l[canonical]!==undefined||Object.values(l).includes(alias))return false;
            if(l[alias]!==undefined)return false;

            s.links[alias]=canonical;
            s.rejected=s.rejected.filter(x=>x!==pair);

        }else if(action==='reject'){
            if(!s.rejected.includes(pair))s.rejected.push(pair);
            s.rejected=s.rejected.slice(-200);

        }else if(action==='unlink'){
            if(s.links[alias]!==canonical)return false;
            delete s.links[alias];

        }else{
            return false;
        }

        saving=true;

        try{
            if(await engine.platform.saveMetadata()===false){
                throw Error('No se guardaron los metadatos.');
            }

            if(engine.platform.scope()===scopeKey){
                host.rebuild();
                host.refresh();
            }

            return true;

        }catch(error){
            s.links=before.links;
            s.rejected=before.rejected;

            host.notice('No se pudo guardar la identidad.');
            console.error('[WorldOS I1]',error);

            return false;

        }finally{
            saving=false;
            update();
        }
    }

    function statText(stats){
        return Object.entries(stats||{})
            .map(([k,v])=>k+' '+v)
            .join(', ')||'sin datos';
    }

    function update(){
        if(!dialog||!dialog.open)return;

        if(engine.platform.scope()!==owner){
            dialog.close();
            return;
        }

        const area=dialog.querySelector('[data-list-i1]');
        if(!area)return;

        area.replaceChildren();

        const title=text=>{
            const h=document.createElement('h3');
            h.textContent=text;
            h.style.margin='14px 0 7px';
            area.append(h);
        };

        const note=text=>{
            const p=document.createElement('p');
            p.textContent=text;
            p.style.cssText='color:var(--wos-muted);font-size:12px;line-height:1.5;margin:8px 0';
            area.append(p);
        };

        const row=(text,buttons)=>{
            const box=document.createElement('div');
            box.style.cssText='padding:9px 0;border-bottom:1px solid var(--wos-border)';

            const label=document.createElement('div');
            label.textContent=text;
            label.style.marginBottom='6px';

            const actions=document.createElement('div');
            actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';

            for(const [caption,fn,primary] of buttons){
                const b=document.createElement('button');
                b.type='button';
                b.className=primary?'wos-btn wos-btn-primary':'wos-btn';
                b.textContent=caption;
                b.disabled=saving;

                b.onclick=async()=>{
                    for(const x of area.querySelectorAll('button'))x.disabled=true;
                    try{
                        await fn();
                    }finally{
                        update();
                    }
                };

                actions.append(b);
            }

            box.append(label,actions);
            area.append(box);
        };

        let st=null;

        try{
            st=engine.state.currentState();
        }catch{}

        const list=candidates(st);
        const l=links();

        title('Posibles duplicados');

        if(!list.length)note('No hay parejas pendientes en esta partida.');

        for(const c of list){
            row(
                '\u00ab'+c.alias+'\u00bb ('+statText(c.aliasStats)+') \u2192 \u00ab'+
                c.canonical+'\u00bb ('+statText(c.canonStats)+')',
                [
                    ['Unir',()=>change('link',c.alias,c.canonical),true],
                    ['Son personas distintas',()=>change('reject',c.alias,c.canonical),false]
                ]
            );
        }

        title('Identidades unidas');

        const linked=Object.entries(l);

        if(!linked.length)note('Todav\u00eda no hay uniones.');

        for(const [alias,canonical] of linked){
            row(
                '\u00ab'+alias+'\u00bb forma parte de \u00ab'+canonical+'\u00bb',
                [['Deshacer',()=>change('unlink',alias,canonical),false]]
            );
        }

        const rejected=store().rejected;

        if(rejected.length){
            title('Marcadas como personas distintas');

            for(const pair of rejected.slice(-20)){
                const [alias,canonical]=pair.split('|');

                if(!safe(alias)||!safe(canonical))continue;

                row(
                    '\u00ab'+alias+'\u00bb y \u00ab'+canonical+'\u00bb',
                    [['Volver a proponer',()=>change('link',alias,canonical),false]]
                );
            }
        }

        note(
            'Se conserva el nombre largo y el valor m\u00e1s alto de cada estad\u00edstica. '+
            'El narrador recibe la uni\u00f3n de inmediato; la ventana Personajes la mostrar\u00e1 '+
            'tras la pr\u00f3xima respuesta. Los mensajes anteriores no se modifican. '+
            'Deshacer separa de nuevo los registros desde el siguiente turno.'
        );
    }

    function open(){
        const root=host.desktop();
        if(!root)return;

        owner=engine.platform.scope();

        if(dialog&&dialog.open){
            update();
            return;
        }

        const dlg=document.createElement('dialog');
        dialog=dlg;

        dlg.className='wos-store wos-identity-i1';
        dlg.style.width='min(560px,94vw)';
        dlg.style.maxHeight='84dvh';

        const head=document.createElement('header');

        const title=document.createElement('strong');
        title.textContent='\u{1F465} Identidades';

        const close=document.createElement('button');
        close.type='button';
        close.textContent='Cerrar';
        close.onclick=()=>dlg.close();

        head.append(title,close);

        const area=document.createElement('div');
        area.dataset.listI1='1';

        dlg.append(head,area);

        dlg.addEventListener('close',()=>{
            if(dialog===dlg)dialog=null;
            dlg.remove();
        },{once:true});

        root.append(dlg);
        dlg.showModal();

        update();
    }

    function mount(){
        const root=host.desktop();
        if(!root)return;

        const top=root.querySelector('.wos-top-right');

        if(!top||top.querySelector('[data-identity-i1]'))return;

        const btn=document.createElement('button');
        btn.className='wos-btn';
        btn.type='button';
        btn.dataset.identityI1='1';
        btn.textContent='\u{1F465} Identidades';
        btn.title='Unir registros duplicados de personajes';
        btn.onclick=open;

        top.prepend(btn);
    }

    function report(){
        let st=null;

        try{
            st=engine.state.currentState();
        }catch{}

        const rows=[
            ...Object.entries(links()).map(([a,c])=>({tipo:'unida',alias:a,canonico:c})),
            ...candidates(st).map(c=>({tipo:'pendiente',alias:c.alias,canonico:c.canonical}))
        ];

        if(!rows.length){
            console.log('[WorldOS I1] Sin uniones ni duplicados pendientes.');
            return [];
        }

        console.table(rows);
        return rows;
    }

    function expose(){
        globalThis.WorldOSI1=Object.freeze({report,open});
    }

    return Object.freeze({
        key,
        links,
        candidates,
        view,
        redirect,
        change,
        open,
        mount,
        report,
        expose
    });
}
