// WorldOS-ST 0.4.3 L1
// Clima diario, estado del dia de los personajes con ficha y periodico.

export function createLivingL1(engine,host){
    const DAY=86400000;
    const NAMES={saving:1,balanced:3,immersive:6};
    const BAD=['__proto__','constructor','prototype'];

    const SKY={
        winter:[['\u2600\uFE0F','despejado y fr\u00edo',30],['\u2601\uFE0F','nublado',30],['\u{1F327}\uFE0F','lluvioso',20],['\u{1F32B}\uFE0F','con niebla',10],['\u2744\uFE0F','con nieve',10]],
        spring:[['\u2600\uFE0F','soleado',35],['\u26C5','con nubes y claros',30],['\u{1F326}\uFE0F','con chubascos',25],['\u{1F32C}\uFE0F','ventoso',10]],
        summer:[['\u2600\uFE0F','soleado y caluroso',50],['\u26C5','con nubes y claros',25],['\u26C8\uFE0F','con tormenta',15],['\u{1F975}','bochornoso',10]],
        autumn:[['\u26C5','con nubes y claros',30],['\u2601\uFE0F','nublado',25],['\u{1F327}\uFE0F','lluvioso',25],['\u{1F32C}\uFE0F','ventoso',10],['\u{1F32B}\uFE0F','con niebla',10]]
    };

    const TEMP={winter:[-2,12],spring:[10,22],summer:[22,35],autumn:[8,20]};

    const MOODS=[
        'buen humor','calma','cansancio','ganas de hablar','irritabilidad',
        'nostalgia','nervios','mucha energ\u00eda','distracci\u00f3n','cari\u00f1o'
    ];

    const ACTS={
        dawn:['durmiendo'],
        morning:['haciendo recados','desayunando sin prisa','haciendo ejercicio','ocup\u00e1ndose de sus obligaciones'],
        afternoon:['en casa','con amistades','de compras','descansando un rato'],
        night:['cenando','viendo una serie','mirando el m\u00f3vil','saliendo a dar una vuelta']
    };

    const LABEL={
        dawn:'de madrugada',
        morning:'por la ma\u00f1ana',
        afternoon:'por la tarde',
        night:'por la noche'
    };

    let owner='';
    let history=[];
    let dialog=null;

    function safe(n){
        return typeof n==='string'&&n.length>0&&n.length<=120&&!BAD.includes(n);
    }

    function clean(v,max){
        return String(v??'')
            .replace(/[\r\n\t]+/g,' ')
            .replace(/\s{2,}/g,' ')
            .trim()
            .slice(0,max);
    }

    function scopeKey(){
        try{
            return String(engine.platform.scope());
        }catch{
            return '';
        }
    }

    function scope(){
        const k=scopeKey();

        if(k!==owner){
            owner=k;
            history=[];

            if(dialog&&dialog.open)dialog.close();
        }
    }

    function hash(s){
        let h=2166136261;

        for(const ch of String(s))h=Math.imul(h^ch.codePointAt(0),16777619)>>>0;

        return h;
    }

    function seed(k){
        return hash(scopeKey()+'|'+k);
    }

    function resolve(n){
        try{
            const r=host.resolve(n);
            return safe(r)?r:n;
        }catch{
            return n;
        }
    }

    function currentMode(){
        try{
            const m=host.mode();
            return Object.hasOwn(NAMES,m)?m:'balanced';
        }catch{
            return 'balanced';
        }
    }

    function enabled(){
        try{
            const s=engine.metadata().livingL1;
            return !(s&&s.enabled===false);
        }catch{
            return true;
        }
    }

    function kind(){
        let w={};

        try{
            w=engine.world()||{};
        }catch{}

        const s=[w.name,w.rules].join(' ')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g,'')
            .toLowerCase();

        if(/espacial|galaxia|orbital|futur|cyberpunk|androide/.test(s))return 'future';
        if(/magia|magic|hechiz|pocion|bruj|encantamiento/.test(s))return 'magic';

        return 'other';
    }

    function weather(now){
        if(!Number.isFinite(now))return null;

        const day=Math.floor(now/DAY);
        const m=new Date(now).getUTCMonth();

        const season=m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'autumn';
        const list=SKY[season];

        let r=seed('w|'+day)%100;
        let pick=list[0];

        for(const it of list){
            if(r<it[2]){
                pick=it;
                break;
            }

            r-=it[2];
        }

        const [lo,hi]=TEMP[season];

        let temp=lo+seed('t|'+day)%(hi-lo+1);
        let emoji=pick[0];
        let text=pick[1];

        if(text==='con nieve')temp=Math.min(temp,1);

        const k=kind();

        if(k==='magic'&&seed('x|'+day)%8===0){
            emoji='\u2728';
            text+=' y destellos m\u00e1gicos en el aire';
        }

        if(k==='future'&&seed('x|'+day)%6===0){
            text+=' y neblina sobre la ciudad';
        }

        return {emoji,text,temp,season,day};
    }

    function period(now){
        const h=new Date(now).getUTCHours();
        return h<7?'dawn':h<13?'morning':h<20?'afternoon':'night';
    }

    function dayState(name,sheet,now){
        const day=Math.floor(now/DAY);
        const per=period(now);

        const mood=MOODS[seed('m|'+name+'|'+day)%MOODS.length];
        const acts=ACTS[per];

        let activity=acts[seed('a|'+name+'|'+day+'|'+per)%acts.length];

        const occ=sheet&&typeof sheet.occupation==='string'?clean(sheet.occupation,50):'';

        if(per==='morning'&&occ&&seed('o|'+name+'|'+day)%2===0){
            activity='trabajando ('+occ+')';
        }

        return {mood,activity,period:per};
    }

    function people(st){
        let all={};

        try{
            all=host.sheets()||{};
        }catch{}

        const cast=new Set(
            (Array.isArray(st&&st.cast21)?st.cast21:[])
                .filter(x=>typeof x==='string')
                .map(resolve)
        );

        const names=Object.keys(all).filter(n=>
            safe(n)&&all[n]&&typeof all[n]==='object'&&all[n].send!==false
        );

        names.sort((a,b)=>(cast.has(b)?1:0)-(cast.has(a)?1:0)||a.localeCompare(b));

        return names.map(n=>({name:n,sheet:all[n],cast:cast.has(n)}));
    }

    function nowOf(st){
        try{
            return host.now(st);
        }catch{
            return NaN;
        }
    }

    // Una linea de fondo para el narrador. Determinista para el mismo estado.
    function prompt(st){
        scope();

        if(!enabled())return '';

        const now=nowOf(st);
        const w=weather(now);

        if(!w)return '';

        const parts=[];

        for(const p of people(st).slice(0,NAMES[currentMode()])){
            const d=dayState(p.name,p.sheet,now);

            const doing=d.activity==='durmiendo'
                ?'a esta hora suele estar durmiendo'
                :LABEL[d.period]+' suele estar '+d.activity;

            parts.push(clean(p.name+' \u2014 \u00e1nimo: '+d.mood+'; '+doing,160));
        }

        const turn=Math.max(0,Math.floor(Number(st&&st.turn)||0));

        if(!history.length||history[history.length-1].turno!==turn){
            history.push({turno:turn,clima:w.emoji+' '+w.temp+' \u00b0C',personajes:parts.length});
            history=history.slice(-10);
        }

        return '\nMundo vivo (fondo opcional: \u00fasalo solo si encaja y no lo repitas cada turno): clima '+
            w.text+', '+w.temp+' \u00b0C'+
            (parts.length?'. Estado de hoy: '+parts.join(' | '):'')+'.';
    }

    function paper(st){
        const now=nowOf(st);
        const feeds=st&&st.feeds&&typeof st.feeds==='object'?st.feeds:{};
        const rows=x=>Array.isArray(x)?x:[];

        const news=rows(feeds.news).filter(r=>r&&r.title).slice(0,8).map(r=>({
            title:clean(r.title,100),
            text:clean(r.text,300),
            source:clean(r.source,80),
            time:clean(r.time,40)
        }));

        const events=rows(feeds.events).filter(r=>r&&r.title&&r.publicity===true).slice(0,6).map(r=>({
            title:clean(r.title,100),
            text:clean(r.text,300),
            time:clean(r.time,40)
        }));

        const agenda=rows(st&&st.calendar45).filter(c=>
            c&&c.status!=='cancelled'&&Number.isFinite(c.at)&&Number.isFinite(now)&&
            c.at>=now&&c.at-now<=7*DAY
        ).sort((a,b)=>a.at-b.at).slice(0,5).map(c=>({
            title:clean(c.title,80),
            place:clean(c.place,60),
            at:c.at
        }));

        return {now,weather:weather(now),news,events,agenda};
    }

    function fmt(t){
        try{
            return String(host.format(t));
        }catch{
            return new Date(t).toISOString().slice(0,16).replace('T',' ');
        }
    }

    function openPaper(){
        const root=host.desktop();
        if(!root)return;

        scope();

        if(dialog&&dialog.open)dialog.close();

        let st=null;

        try{
            st=host.state();
        }catch{}

        const data=paper(st);

        let worldName='la ciudad';

        try{
            worldName=clean(engine.world()?.name,60)||worldName;
        }catch{}

        const dlg=document.createElement('dialog');
        dialog=dlg;

        dlg.className='wos-store wos-paper-l1';
        dlg.style.width='min(600px,94vw)';
        dlg.style.maxHeight='86dvh';

        const head=document.createElement('header');

        const title=document.createElement('strong');
        title.textContent='\u{1F4F0} El Diario de '+worldName;

        const close=document.createElement('button');
        close.type='button';
        close.textContent='Cerrar';
        close.onclick=()=>dlg.close();

        head.append(title,close);

        const area=document.createElement('div');

        const add=(tag,text,css)=>{
            const x=document.createElement(tag);
            x.textContent=text;
            if(css)x.style.cssText=css;
            area.append(x);
            return x;
        };

        const muted='color:var(--wos-muted);font-size:12px;margin:2px 0 8px';

        if(Number.isFinite(data.now))add('p',fmt(data.now),muted);

        if(data.weather){
            add('h3','El tiempo','margin:12px 0 4px');
            add('p',data.weather.emoji+' D\u00eda '+data.weather.text+', '+data.weather.temp+' \u00b0C.');
        }

        add('h3','Noticias','margin:14px 0 4px');

        if(!data.news.length)add('p','Sin noticias p\u00fablicas por ahora.',muted);

        for(const n of data.news){
            add('b',n.title,'display:block;margin-top:8px');
            if(n.text)add('p',n.text,'margin:2px 0');
            if(n.source||n.time)add('small',[n.source&&('Fuente: '+n.source),n.time].filter(Boolean).join(' \u00b7 '),muted+';display:block');
        }

        if(data.events.length){
            add('h3','Se comenta en la ciudad','margin:14px 0 4px');

            for(const e of data.events){
                add('b',e.title,'display:block;margin-top:8px');
                if(e.text)add('p',e.text,'margin:2px 0');
            }
        }

        if(data.agenda.length){
            add('h3','Agenda de la semana','margin:14px 0 4px');

            for(const c of data.agenda){
                add('p','\u{1F4C5} '+fmt(c.at)+' \u2014 '+c.title+(c.place?' ('+c.place+')':''),'margin:4px 0');
            }
        }

        dlg.append(head,area);

        dlg.addEventListener('close',()=>{
            if(dialog===dlg)dialog=null;
            dlg.remove();
        },{once:true});

        root.append(dlg);
        dlg.showModal();
    }

    // Clima junto al reloj de la ventana Historia.
    function decorate(){
        const root=host.desktop();

        if(!root||typeof root.querySelector!=='function')return 0;

        const clock=root.querySelector('.wos-clock');

        if(!clock)return 0;

        let st=null;

        try{
            st=host.state();
        }catch{}

        const w=weather(nowOf(st));

        if(!w)return 0;

        let chip=clock.querySelector('[data-weather-l1]');

        if(!chip){
            chip=document.createElement('small');
            chip.dataset.weatherL1='1';
            chip.style.cssText='opacity:.85;font-size:12px;white-space:nowrap';
            clock.append(chip);
        }

        const text=w.emoji+' '+w.temp+' \u00b0C';

        if(chip.textContent!==text)chip.textContent=text;

        chip.title='Clima: '+w.text;

        return 1;
    }

    function mount(){
        const root=host.desktop();
        if(!root)return;

        const top=root.querySelector('.wos-top-right');

        if(!top||top.querySelector('[data-paper-l1]'))return;

        const btn=document.createElement('button');
        btn.className='wos-btn';
        btn.type='button';
        btn.dataset.paperL1='1';
        btn.textContent='\u{1F4F0} Peri\u00f3dico';
        btn.title='Noticias, clima y agenda';
        btn.onclick=openPaper;

        top.prepend(btn);
    }

    async function set(on){
        const m=engine.metadata();
        const prev=m.livingL1;

        m.livingL1={...(prev&&typeof prev==='object'?prev:{}),enabled:!!on};

        try{
            if(await engine.platform.saveMetadata()===false)throw Error('No se guardo.');

            try{
                host.rebuild();
            }catch{}

            console.log('[WorldOS L1] Mundo vivo '+(on?'activado':'desactivado')+' para el narrador.');

            return true;

        }catch(error){
            if(prev===undefined)delete m.livingL1;
            else m.livingL1=prev;

            console.warn('[WorldOS L1] No se pudo guardar la preferencia.',error);

            return false;
        }
    }

    function report(){
        scope();

        let st=null;

        try{
            st=host.state();
        }catch{}

        const now=nowOf(st);
        const w=weather(now);

        console.log('[WorldOS L1] '+(enabled()?'Activo':'Desactivado')+' \u00b7 modo '+currentMode()+
            (w?' \u00b7 hoy '+w.emoji+' '+w.text+', '+w.temp+' \u00b0C':''));

        const states=Number.isFinite(now)?people(st).map(p=>{
            const d=dayState(p.name,p.sheet,now);
            return {personaje:p.name,animo:d.mood,actividad:d.activity,en_escena:p.cast?'si':'no'};
        }):[];

        if(states.length)console.table(states);
        else console.log('[WorldOS L1] Ningun personaje con ficha enviada al narrador.');

        if(history.length)console.table(history.slice(-6));

        return {weather:w,states,history:history.slice()};
    }

    function expose(){
        globalThis.WorldOSL1=Object.freeze({
            report,
            on:()=>set(true),
            off:()=>set(false),
            paper:openPaper
        });
    }

    return Object.freeze({
        weather,
        dayState,
        prompt,
        paper,
        decorate,
        mount,
        set,
        report,
        expose
    });
}
