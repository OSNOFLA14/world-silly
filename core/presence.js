// WorldOS-ST 0.4.1 I3
// Avatares de fichas, redibujado selectivo e historial de consumo por partida.

export function createPresenceI3(engine,host){
    const HEX=/^#[0-9a-f]{6}$/i;
    const MAX_HISTORY=50;

    const written=new WeakMap();

    let started=false;
    let skipped=0;
    let redrawn=0;

    function look(name){
        let sh=null;

        try{
            sh=host.sheet(name);
        }catch{}

        if(!sh||typeof sh!=='object')return null;

        const avatar=typeof sh.avatar==='string'?sh.avatar.slice(0,8):'';
        const color=typeof sh.color==='string'&&HEX.test(sh.color)?sh.color:'';

        if(!avatar&&!color)return null;

        return {avatar,color};
    }

    function avatar(name,cls=''){
        const sh=look(name);

        if(!sh)return host.fallback(name,cls);

        const initial=(Array.from(String(name||'?'))[0]||'?').toUpperCase();
        const text=sh.avatar||initial;
        const bg=sh.color||('hsl('+(host.hash(name)%360)+' 45% 32%)');
        const safeCls=String(cls||'').replace(/[^a-z0-9_ -]/gi,'');

        return '<span class="wos-av40 '+safeCls+'" data-avatar-i3="1" style="background:'+
            bg+';color:white">'+host.esc(text)+'</span>';
    }

    // Solo reescribe si el contenido cambio o la ventana se vacio.
    function setHtml(el,html){
        if(!el)return false;

        const prev=written.get(el);

        if(prev&&prev.html===html&&prev.first&&prev.first.isConnected!==false&&el.firstElementChild===prev.first){
            skipped++;
            return false;
        }

        el.innerHTML=html;
        written.set(el,{html,first:el.firstElementChild||null});
        redrawn++;

        return true;
    }

    function single(text){
        const t=String(text||'').trim();
        return !!t&&Array.from(t).length<=2&&!/\s/.test(t);
    }

    // Busca el circulo con la inicial junto al nombre en la ventana Personajes.
    function decorate(){
        let body=null;

        try{
            body=host.body('chars');
        }catch{}

        if(!body||typeof body.querySelectorAll!=='function')return 0;

        let changed=0;

        for(const el of body.querySelectorAll('b,strong,h3,h4,span,div')){
            if(el.children&&el.children.length)continue;
            if(el.dataset&&el.dataset.avatarI3)continue;

            const name=String(el.textContent||'').trim();

            if(!name||name.length>120||single(name))continue;

            const sh=look(name);

            if(!sh)continue;

            let row=el;

            for(let i=0;i<4;i++){
                row=row.parentElement;

                if(!row||row===body)break;

                const target=[...row.querySelectorAll('*')].find(x=>
                    x!==el&&
                    !(x.children&&x.children.length)&&
                    single(x.textContent)&&
                    (el.compareDocumentPosition(x)&2)
                );

                if(!target)continue;

                if(sh.avatar)target.textContent=sh.avatar;
                if(sh.color)target.style.background=sh.color;

                target.dataset.avatarI3='1';
                changed++;
                break;
            }
        }

        return changed;
    }

    function store(){
        const m=engine.metadata();

        if(!Array.isArray(m.historyI3))m.historyI3=[];

        return m.historyI3;
    }

    // Se guarda con el chat en el siguiente guardado normal de SillyTavern.
    function record(){
        let snap=null;

        try{
            snap=host.snapshot();
        }catch{}

        const main=snap&&snap.main;

        if(!main||!Number.isFinite(main.chars))return null;

        let turn=0;
        let time='';

        try{
            turn=host.turn();
        }catch{}

        try{
            time=String(host.state()?.time||'').slice(0,20);
        }catch{}

        const list=store();
        const entry={
            turno:turn,
            hora:time,
            modo:snap.mode||'',
            caracteres:main.chars,
            tokens:main.estimate
        };

        if(list.length&&list[list.length-1].turno===turn)list[list.length-1]=entry;
        else list.push(entry);

        if(list.length>MAX_HISTORY)list.splice(0,list.length-MAX_HISTORY);

        return entry;
    }

    function report(){
        const list=store();

        if(list.length)console.table(list.slice(-15));
        else console.log('[WorldOS I3] Todavia no hay historial en esta partida.');

        const tokens=list.map(x=>x.tokens).filter(Number.isFinite);
        const media=tokens.length?Math.round(tokens.reduce((a,b)=>a+b,0)/tokens.length):0;

        const summary={
            entradas:list.length,
            tokens_medios:media,
            redibujados:redrawn,
            omitidos:skipped
        };

        console.table([summary]);

        return {historial:list.slice(),resumen:summary};
    }

    function start(){
        globalThis.WorldOSI3=Object.freeze({report});

        if(started)return;

        started=true;

        try{
            const type=host.events().MESSAGE_RECEIVED;

            host.on(type,()=>{
                try{
                    record();
                }catch(error){
                    console.warn('[WorldOS I3]',error);
                }
            });
        }catch(error){
            console.warn('[WorldOS I3] Historial no disponible:',error);
        }
    }

    return Object.freeze({
        avatar,
        setHtml,
        decorate,
        record,
        report,
        start
    });
}
