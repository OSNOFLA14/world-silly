// WorldOS-ST 0.4.2 S1
// Ofrece al narrador, de vez en cuando, un eco opcional de lo ocurrido en las apps.

export function createEchoS1(engine,host){
    const EVERY={saving:3,balanced:2,immersive:1};
    const WINDOW=6*3600000;
    const AHEAD=3*3600000;
    const MAX_OFFERS=2;

    const LABEL={
        whatsapp:'WhatsApp',
        status:'Estado de WhatsApp',
        tinder:'Tinder',
        instagram:'Instagram',
        twitter:'Twitter',
        mail:'Correo',
        calendar:'Agenda'
    };

    const PRIORITY={calendar:5,whatsapp:4,tinder:4,status:2,instagram:2,twitter:2,mail:1};
    const PRIVATE=['whatsapp','tinder','mail'];

    let owner='';
    let offers=new Map();
    let history=[];

    function scope(){
        let key='';

        try{
            key=engine.platform.scope();
        }catch{}

        if(key!==owner){
            owner=key;
            offers=new Map();
            history=[];
        }
    }

    function clean(v,max){
        return String(v??'')
            .replace(/[\r\n\t]+/g,' ')
            .replace(/[\u00ab\u00bb"]/g,"'")
            .replace(/\s{2,}/g,' ')
            .trim()
            .slice(0,max);
    }

    function enabled(){
        try{
            const s=engine.metadata().echoS1;
            return !(s&&s.enabled===false);
        }catch{
            return true;
        }
    }

    function currentMode(){
        try{
            const m=host.mode();
            return Object.hasOwn(EVERY,m)?m:'balanced';
        }catch{
            return 'balanced';
        }
    }

    function active(app){
        try{
            return !!engine.apps.enabled(app);
        }catch{
            return false;
        }
    }

    function resolve(n){
        try{
            return host.resolve(n)||n;
        }catch{
            return n;
        }
    }

    function minutes(ms){
        const m=Math.max(0,Math.round(ms/60000));
        return m<60?m+' min':Math.round(m/60)+' h';
    }

    function gather(st){
        const out=[];

        let now=NaN;

        try{
            now=host.now(st);
        }catch{}

        if(!Number.isFinite(now))return out;

        let v=null;

        try{
            v=host.view(st);
        }catch{}

        const events=v&&Array.isArray(v.events)?v.events:[];

        for(const e of events){
            if(!e||e.me||typeof e.app!=='string')continue;
            if(!Object.hasOwn(PRIORITY,e.app)||e.app==='calendar')continue;
            if(!active(e.app==='status'?'whatsapp':e.app))continue;
            if(e.app==='mail'&&e.tab==='spam')continue;
            if(e.app==='tinder'&&e.kind!=='dm')continue;
            if(!Number.isFinite(e.at)||e.at>now||now-e.at>WINDOW)continue;

            const text=clean(e.text,120);
            if(!text)continue;

            const name=clean(resolve(e.name||e.from||''),60);
            const subject=e.app==='mail'&&e.subject?' ('+clean(e.subject,50)+')':'';

            out.push({
                id:String(e.id||(e.app+'|'+name+'|'+e.at)),
                app:e.app,
                name,
                at:e.at,
                key:e.at,
                private:PRIVATE.includes(e.app),
                line:LABEL[e.app]+(name?' de '+name:'')+', hace '+minutes(now-e.at)+subject+
                    ': \u00ab'+text+'\u00bb'
            });
        }

        if(active('calendar')){
            let list=[];

            try{
                list=host.calendar(st)||[];
            }catch{}

            for(const c of Array.isArray(list)?list:[]){
                if(!c||c.status==='cancelled'||!Number.isFinite(c.at))continue;
                if(c.at<=now||c.at-now>AHEAD)continue;

                const title=clean(c.title,80);
                if(!title)continue;

                out.push({
                    id:'cal|'+String(c.id)+'|'+c.at,
                    app:'calendar',
                    name:'',
                    at:c.at,
                    key:-c.at,
                    private:false,
                    line:'Agenda: \u00ab'+title+'\u00bb'+(c.place?' en '+clean(c.place,60):'')+
                        ', dentro de '+minutes(c.at-now)+
                        (c.optional===false?' (compromiso)':' (opcional)')
                });
            }
        }

        return out;
    }

    // Determinista por turno: varias llamadas en el mismo turno dan el mismo eco.
    function prompt(st){
        scope();

        if(!enabled())return '';

        const turn=Math.max(0,Math.floor(Number(st&&st.turn)||0));
        const m=currentMode();

        if(turn%EVERY[m]!==0)return '';

        const items=gather(st).filter(x=>{
            const s=offers.get(x.id);
            return !s||s.has(turn)||s.size<MAX_OFFERS;
        });

        if(!items.length)return '';

        items.sort((a,b)=>PRIORITY[b.app]-PRIORITY[a.app]||b.key-a.key);

        const it=items[0];

        let s=offers.get(it.id);

        if(!s){
            s=new Set();
            offers.set(it.id,s);
        }

        s.add(turn);

        if(offers.size>300)offers.delete(offers.keys().next().value);

        const text='\nEco de las apps (opcional: \u00fasalo solo si encaja de forma natural en la escena; '+
            'puedes ignorarlo y no lo fuerces): '+it.line+
            (it.private?'. Es privado: solo lo saben el jugador y '+(it.name||'el remitente')+'.':'.');

        if(!history.length||history[history.length-1].turno!==turn){
            history.push({turno:turn,modo:m,app:it.app,eco:it.line.slice(0,90)});
            history=history.slice(-10);
        }

        return text;
    }

    async function set(on){
        const m=engine.metadata();
        const prev=m.echoS1;

        m.echoS1={...(prev&&typeof prev==='object'?prev:{}),enabled:!!on};

        try{
            if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');

            try{
                host.rebuild();
            }catch{}

            console.log('[WorldOS S1] Ecos '+(on?'activados':'desactivados')+' en esta partida.');

            return true;

        }catch(error){
            if(prev===undefined)delete m.echoS1;
            else m.echoS1=prev;

            console.warn('[WorldOS S1] No se pudo guardar la preferencia.',error);

            return false;
        }
    }

    function report(){
        scope();

        const m=currentMode();

        console.log('[WorldOS S1] Ecos '+(enabled()?'activados':'desactivados')+
            ' \u00b7 modo '+m+' \u00b7 cada '+EVERY[m]+' turno(s).');

        if(history.length)console.table(history.slice(-6));
        else console.log('[WorldOS S1] Todavia no se ha ofrecido ningun eco.');

        return history.slice();
    }

    function expose(){
        globalThis.WorldOSS1=Object.freeze({
            report,
            on:()=>set(true),
            off:()=>set(false)
        });
    }

    return Object.freeze({
        candidates:gather,
        prompt,
        set,
        report,
        expose
    });
}
