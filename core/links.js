// WorldOS-ST 0.4.3 L3
// Consecuencias entre apps: clima y agenda, noticias en Twitter, eventos pasados en WhatsApp.

export function createLinksL3(engine,host){
    const EVERY={saving:4,balanced:2,immersive:1};
    const H=3600000;
    const DAY=86400000;
    const MAX_OFFERS=2;
    const MAX_KEYS=200;

    const OUTDOOR=/aire libre|jardin|parque|plaza|playa|mercado|feria|picnic|excursion|terraza|estadio|festival|piscina|campo|montana/;
    const SEVERE=/tormenta|nieve/;
    const WET=/lluvi|chubasco/;

    let owner='';
    let history=[];

    function scope(){
        let k='';

        try{
            k=String(engine.platform.scope());
        }catch{}

        if(k!==owner){
            owner=k;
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

    function norm(v){
        return String(v??'')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g,'')
            .toLowerCase();
    }

    function rows(x){
        return Array.isArray(x)?x:[];
    }

    function active(app){
        try{
            return !!engine.apps.enabled(app);
        }catch{
            return false;
        }
    }

    function store(){
        const m=engine.metadata();
        const s=m.linksL3 ||= {};

        if(!s.offers||typeof s.offers!=='object'||Array.isArray(s.offers))s.offers={};

        return s;
    }

    function enabled(){
        try{
            const s=engine.metadata().linksL3;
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

    function nowOf(st){
        try{
            return host.now(st);
        }catch{
            return NaN;
        }
    }

    function weatherAt(t){
        try{
            const w=host.weather(t);
            return w&&typeof w==='object'?w:null;
        }catch{
            return null;
        }
    }

    function fmt(t){
        try{
            return String(host.format(t));
        }catch{
            return new Date(t).toISOString().slice(0,16).replace('T',' ');
        }
    }

    function hours(ms){
        const h=Math.max(0,Math.round(ms/H));
        return h<1?'menos de una hora':h+' h';
    }

    function outdoor(c){
        return OUTDOOR.test(norm((c.title||'')+' '+(c.place||'')));
    }

    function forecast(c){
        if(!c||!Number.isFinite(c.at))return null;

        const w=weatherAt(c.at);

        if(!w)return null;

        const out=outdoor(c);
        const text=String(w.text||'');
        const severe=out&&SEVERE.test(norm(text));
        const wet=out&&!severe&&WET.test(norm(text));

        return {emoji:String(w.emoji||''),text,temp:w.temp,outdoor:out,severe,wet};
    }

    function gather(st){
        const out=[];
        const now=nowOf(st);

        if(!Number.isFinite(now))return out;

        const wa=active('whatsapp');

        if(active('calendar')){
            for(const c of rows(st&&st.calendar45)){
                if(!c||c.status==='cancelled'||!Number.isFinite(c.at))continue;

                const title=clean(c.title,80);

                if(!title)continue;

                const id=String(c.id||title);
                const safeId=id.replace(/[^\w-]/g,'').slice(0,72);
                const place=clean(c.place,60);

                if(c.at>now&&c.at-now<=2*DAY){
                    const f=forecast(c);

                    if(f&&(f.severe||f.wet)){
                        out.push({
                            id:'storm|'+safeId+'|'+Math.floor(c.at/DAY),
                            kind:'clima',
                            prio:3,
                            line:'Pron\u00f3stico para \u00ab'+title+'\u00bb'+(place?' en '+place:'')+
                                ' (dentro de '+hours(c.at-now)+'): '+clean(f.text,60)+'.'+
                                (f.severe
                                    ?' Es al aire libre y podr\u00eda cancelarse o aplazarse. Si sucede en la historia, usa apps.calendar:[{id:"'+
                                        safeId+'",cancel:true}] o mu\u00e9velo con una date nueva'+
                                        (wa?'; alguien puede avisar al jugador por WhatsApp':'')+'.'
                                    :' Puede deslucirse o tener menos gente.')
                        });
                    }
                }

                if(wa&&c.at<=now&&now-c.at<=3*H){
                    out.push({
                        id:'missed|'+safeId+'|'+c.at,
                        kind:'agenda',
                        prio:1,
                        line:'\u00ab'+title+'\u00bb'+(place?' en '+place:'')+' empez\u00f3 hace '+hours(now-c.at)+
                            '. Si el jugador no asisti\u00f3, alguien que iba puede coment\u00e1rselo o preguntarle por WhatsApp; si asisti\u00f3, ign\u00f3ralo.'
                    });
                }
            }
        }

        if(active('twitter')){
            const feeds=st&&st.feeds&&typeof st.feeds==='object'?st.feeds:{};

            const news=rows(feeds.news).filter(r=>
                r&&r.title&&(Number(r.importance)||2)>=3
            ).slice(0,2);

            const events=rows(feeds.events).filter(r=>
                r&&r.title&&r.publicity===true&&(Number(r.importance)||2)>=4
            ).slice(0,2);

            for(const r of [...news,...events]){
                out.push({
                    id:'news|'+clean(r.id||r.title,80),
                    kind:'noticia',
                    prio:2,
                    line:'Hecho p\u00fablico reciente: \u00ab'+clean(r.title,90)+
                        '\u00bb. Puede comentarse en apps.twitter con una opini\u00f3n breve de alguien que lo sepa, sin revelar nada privado.'
                });
            }
        }

        return out;
    }

    // Un acontecimiento por turno, determinista para el mismo turno.
    function prompt(st){
        scope();

        if(!enabled())return '';

        const turn=Math.max(0,Math.floor(Number(st&&st.turn)||0));
        const m=currentMode();

        if(turn%EVERY[m]!==0)return '';

        const s=store();

        const items=gather(st).filter(x=>{
            const t=Object.hasOwn(s.offers,x.id)?s.offers[x.id]:null;
            return !Array.isArray(t)||t.includes(turn)||t.length<MAX_OFFERS;
        });

        if(!items.length)return '';

        items.sort((a,b)=>b.prio-a.prio);

        const it=items[0];

        if(!Array.isArray(s.offers[it.id]))s.offers[it.id]=[];
        if(!s.offers[it.id].includes(turn))s.offers[it.id].push(turn);

        const keys=Object.keys(s.offers);

        if(keys.length>MAX_KEYS){
            for(const k of keys.slice(0,keys.length-MAX_KEYS))delete s.offers[k];
        }

        if(!history.length||history[history.length-1].turno!==turn){
            history.push({turno:turn,modo:m,tipo:it.kind,texto:it.line.slice(0,90)});
            history=history.slice(-10);
        }

        return '\nAcontecimiento conectado (opcional: \u00fasalo solo si encaja, sin forzarlo): '+it.line;
    }

    // Prevision junto a cada evento del Calendario.
    function decorate(){
        let body=null;

        try{
            body=host.body('calendar');
        }catch{}

        if(!body||typeof body.querySelectorAll!=='function')return 0;

        let st=null;

        try{
            st=host.state();
        }catch{}

        const list=rows(st&&st.calendar45);
        const now=nowOf(st);

        if(!list.length||!Number.isFinite(now))return 0;

        let n=0;

        for(const art of body.querySelectorAll('article.wos-calev40')){
            if(art.querySelector('[data-forecast-l3]'))continue;

            const b=art.querySelector('b');

            if(!b)continue;

            const sm=art.querySelector('small');
            const bt=String(b.textContent||'').trim();
            const when=sm?String(sm.textContent||'').trim():'';

            const c=list.find(x=>
                x&&x.title&&Number.isFinite(x.at)&&
                bt.endsWith(String(x.title).trim())&&
                (!when||fmt(x.at)===when)
            );

            if(!c||c.status==='cancelled'||c.at<now||c.at-now>7*DAY)continue;

            const f=forecast(c);

            if(!f)continue;

            const chip=document.createElement('small');

            chip.dataset.forecastL3='1';
            chip.textContent=(f.severe?'\u26A0\uFE0F ':'')+'Previsi\u00f3n: '+f.emoji+' '+f.text+', '+f.temp+' \u00b0C'+
                (f.severe?' \u00b7 podr\u00eda cancelarse':'');
            chip.style.cssText='display:block;margin:3px 0;font-size:11px;'+
                (f.severe?'color:#f59e0b;font-weight:600':'opacity:.8');

            (sm||b).after(chip);
            n++;
        }

        return n;
    }

    async function set(on){
        const m=engine.metadata();
        const prev=m.linksL3;
        const before=prev===undefined?undefined:JSON.stringify(prev);

        store().enabled=!!on;

        try{
            if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');

            try{
                host.rebuild();
            }catch{}

            console.log('[WorldOS L3] Acontecimientos conectados '+(on?'activados':'desactivados')+'.');

            return true;

        }catch(error){
            if(before===undefined)delete m.linksL3;
            else m.linksL3=JSON.parse(before);

            console.warn('[WorldOS L3] No se pudo guardar la preferencia.',error);

            return false;
        }
    }

    function report(){
        scope();

        const m=currentMode();

        console.log('[WorldOS L3] '+(enabled()?'Activo':'Desactivado')+' \u00b7 modo '+m+' \u00b7 cada '+EVERY[m]+' turno(s).');

        let st=null;

        try{
            st=host.state();
        }catch{}

        const pending=gather(st).map(x=>({tipo:x.kind,texto:x.line.slice(0,90)}));

        if(pending.length)console.table(pending);
        else console.log('[WorldOS L3] Ningun acontecimiento conectado disponible ahora.');

        if(history.length)console.table(history.slice(-6));

        return {pendientes:pending,historial:history.slice()};
    }

    function expose(){
        globalThis.WorldOSL3=Object.freeze({
            report,
            on:()=>set(true),
            off:()=>set(false)
        });
    }

    return Object.freeze({
        candidates:gather,
        forecast,
        prompt,
        decorate,
        set,
        report,
        expose
    });
}
