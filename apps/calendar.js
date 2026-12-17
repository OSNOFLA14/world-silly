// WorldOS-ST - Foundation E3.1
// Calendario y actividades del mundo.

export function createCalendarApp(engine,host){
    const {
        activities45,
        DAY40,
        HOUR40,
        MONTHS40,
        seed45,
        random45,
        shuffle45,
        worldType45,
        midnight45,
        btn45,
        clock40,
        mk40,
        parseClock40,
        isoClock40,
        fmtClock40,
        day40,
        num30,
        text20,
        rows43,
        good43,
        clone,
        h43,
        body43,
        waitSel40,
        scopeCheck43,
        isMobile,
        mobileShow30,
        toggleWindow
    }=host;

    const getWorld=engine.world;
    const currentState=engine.state.currentState;
    const enabled20=engine.apps.enabled;
    const refresh40=engine.ui.refresh;

// E31 CALENDAR BEGIN
function calendar45(st,w=getWorld()){
    if(Array.isArray(st.calendar45))return st.calendar45;

    const seed=seed45('calendar');
    const random=random45(seed);
    const start=midnight45(clock40(st,w));

    return shuffle45(activities45[worldType45(w)],seed)
        .slice(0,4)
        .map(([emoji,title,place,text],i)=>{
            const days=1+i*4+Math.floor(random()*3);
            const hour=/astronómica|cine/i.test(title)
                ?21:9+Math.floor(random()*10);

            return {
                id:'cal45_'+seed+'_'+i,
                emoji,title,place,text,
                at:start+days*DAY40+hour*HOUR40,
                optional:true,
                status:'active'
            };
        });
}

function applyCalendar45(out,raw,base,w){
    if(!enabled20('calendar'))return;

    const provisional=!Array.isArray(base.calendar45)&&
        !Number.isFinite(base.clock40)&&
        !parseClock40(w.time?.start)?.dated&&
        !parseClock40(base.time)?.dated;

    const list=clone(calendar45(provisional?out:base,w));
    const source=raw.apps?.calendar;

    const changes=Array.isArray(source)
        ?source:rows43(source?.items);

    for(const x of changes.slice(0,5)){
        const id=text20(x?.id,72);

        if(!good43(id))continue;

        const index=list.findIndex(e=>e.id===id);
        const old=index>=0?list[index]:null;

        if(x.cancel===true||x.remove===true){
            if(old)old.status='cancelled';
            continue;
        }

        let at=old?.at;

        if(x.date!=null||x.at!=null){
            const date=text20(x.date||x.at,40);

            if(!/^\d{3,4}-\d\d-\d\d[ T]\d\d:\d\d$/.test(date))
                continue;

            const parsed=parseClock40(date,out.clock40);
            if(!parsed?.dated)continue;
            at=parsed.ms;
        }

        if(!Number.isFinite(at))continue;

        if(at<out.clock40&&(!old||old.at!==at))continue;

        const title=text20(x.title,100)||old?.title;

        if(!title)continue;

        const event={
            id,title,at,
            place:text20(x.place,100)||old?.place||'',
            text:text20(x.text,300)||old?.text||'',
            emoji:text20(x.emoji,12)||old?.emoji||'📌',
            optional:typeof x.optional==='boolean'
                ?x.optional:(old?.optional??true),
            status:old&&old.at!==at
                ?'moved'
                :x.restore===true?'active':old?.status||'active'
        };

        if(index>=0)list[index]=event;
        else list.push(event);
    }

    const future=list.filter(e=>e.at>=out.clock40)
        .sort((a,b)=>a.at-b.at);

    const past=list.filter(e=>e.at<out.clock40)
        .sort((a,b)=>b.at-a.at);

    out.calendar45=[...future,...past].slice(0,80);
}

function calendarPrompt45(p){
    if(!enabled20('calendar'))return '';

    const events=calendar45(p.st)
        .filter(e=>e.at>=p.base&&e.status!=='cancelled')
        .sort((a,b)=>a.at-b.at)
        .slice(0,4);

    const near=events.some(e=>e.at<=p.now+DAY40);

    const rules='Agenda opcional. Si la historia crea una cita, usa '+
        'apps.calendar:[{id,title,date:"AAAA-MM-DD HH:MM",place,optional}]. '+
        'Mismo id para mover. Cancela con {id,cancel:true}.';

    if(!near&&num30(p.st.turn)%4!==0&&p.target==null)
        return 'Citas nuevas solo si proceden: apps.calendar:[{id,title,date:"AAAA-MM-DD HH:MM",place,optional}].';

    return rules+' Próximos eventos: '+JSON.stringify(
        events.map(e=>[
            e.id,e.title,isoClock40(e.at),
            e.place,e.optional?'opcional':'compromiso'
        ])
    )+'. No des por hecho que el jugador asistirá.';
}

function renderCalendar45(st){
    const body=body43('calendar');
    if(!body||!enabled20('calendar'))return;

    const p=host.page().calendar45 ||= {
        month:null,selected:null,upcoming:true
    };

    const now=clock40(st);
    const today=midnight45(now);
    const d=new Date(p.month??now);
    const y=d.getUTCFullYear(),m=d.getUTCMonth();
    const first=mk40(y,m,1);
    const offset=(new Date(first).getUTCDay()+6)%7;

    const events=[...calendar45(st)].sort((a,b)=>a.at-b.at);
    const selected=p.selected??today;

    let grid=['L','M','X','J','V','S','D']
        .map(x=>`<span>${x}</span>`).join('');

    for(let i=0;i<42;i++){
        const t=first+(i-offset)*DAY40;
        const date=new Date(t);
        const cls=['wos-calday40'];

        if(date.getUTCMonth()!==m)cls.push('wos-other40');
        if(t===today)cls.push('wos-today40');
        if(t===selected&&!p.upcoming)cls.push('wos-sel40');

        if(events.some(e=>
            midnight45(e.at)===t&&e.status!=='cancelled'
        ))cls.push('wos-has40');

        grid+=btn45(
            'day',
            String(date.getUTCDate()),
            String(t),
            cls.join(' ')
        );
    }

    const visible=p.upcoming
        ?events.filter(e=>e.at>=now).slice(0,20)
        :events.filter(e=>midnight45(e.at)===selected);

    body.innerHTML=`<div class="wos-app40">
        <div class="wos-calhead40">
            ${btn45('prev','‹')}
            <strong>${MONTHS40[m]} ${y}</strong>
            ${btn45('next','›')}
        </div>

        <div class="wos-calgrid40">${grid}</div>

        <div class="wos-calbtns40">
            ${btn45('today','Hoy')}
            ${btn45('upcoming','Próximos eventos')}
            ${waitSel40()}
        </div>

        <div class="wos-head40">
            <div>
                <b>${p.upcoming?'Próximos eventos':h43(day40(selected))}</b>
                <small>Ahora · ${h43(fmtClock40(now))}</small>
            </div>
        </div>

        ${visible.map(e=>{
            const past=e.at<now;
            const cancel=e.status==='cancelled';

            const label=cancel?'Cancelado':
                past?'Finalizado':
                e.status==='moved'?'Reprogramado':
                e.optional?'Opcional':'Compromiso';

            return `<article class="wos-calev40 ${
                cancel?'wos-cancel40':
                past?'wos-past40':
                e.status==='moved'?'wos-moved40':''
            }">
                <i></i>
                <div>
                    <b>${h43(e.emoji)} ${h43(e.title)}</b>
                    <small>${h43(fmtClock40(e.at))}</small>
                    <span class="wos-caltag40">${label}</span>
                    ${e.place?`<p>📍 ${h43(e.place)}</p>`:''}
                    ${e.text?`<p>${h43(e.text)}</p>`:''}
                    ${!past&&!cancel?`
                        <div class="wos-calbtns40">
                            ${btn45('prepare','Prepararme',e.id)}
                            ${btn45('go','Ir',e.id,'wos-pill40')}
                        </div>
                    `:''}
                </div>
            </article>`;
        }).join('')||
            '<p class="wos-empty">No hay actividades programadas.</p>'}
    </div>`;

    if(body.dataset.calendarBound45)return;

    body.dataset.calendarBound45='1';

    body.addEventListener('click',event=>{
        const b=event.target.closest('[data-world45]');
        if(!b||!body.contains(b))return;

        scopeCheck43();

        if(!enabled20('calendar'))return;

        const page=host.page().calendar45;
        if(!page)return;

        const act=b.dataset.world45;
        const id=b.dataset.id45;
        const state=currentState();
        const t=clock40(state);

        if(act==='prev'||act==='next'){
            const d=new Date(page.month??t);

            page.month=mk40(
                d.getUTCFullYear(),
                d.getUTCMonth()+(act==='next'?1:-1),
                1
            );

            page.selected=page.month;
            page.upcoming=false;

        }else if(act==='day'){
            page.selected=Number(id);
            page.month=page.selected;
            page.upcoming=false;

        }else if(act==='today'){
            page.month=null;
            page.selected=midnight45(t);
            page.upcoming=false;

        }else if(act==='upcoming'){
            page.month=null;
            page.selected=null;
            page.upcoming=true;

        }else if(act==='prepare'||act==='go'){
            const item=calendar45(state).find(x=>x.id===id);

            if(!item||item.at<t||item.status==='cancelled')return;

            if(!enabled20('story')){
                toastr.info('Activa Historia para preparar esta acción.');
                return;
            }

            const input=host.desktop().querySelector('#wos-input');

            if(!input||input.value.trim()){
                toastr.info('Conservamos tu acción escrita en Historia.');
                return;
            }

            const place=item.place?' en '+item.place:'';
            const date=fmtClock40(item.at);

            input.value=act==='prepare'
                ?'Quiero prepararme para «'+item.title+'»'+place+
                    ', previsto para '+date+'.'
                :'Quiero ir a «'+item.title+'»'+place+
                    ', previsto para '+date+
                    '. Intento llegar a tiempo según las circunstancias.';

            if(isMobile())mobileShow30('story');
            else toggleWindow('story',true);

            input.focus();
            input.setSelectionRange(input.value.length,input.value.length);
            return;
        }

        refresh40();
    });
}
// E31 CALENDAR END

    return Object.freeze({
        calendar45,
        applyCalendar45,
        calendarPrompt45,
        renderCalendar45
    });
}
