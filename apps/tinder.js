// WorldOS-ST - Foundation E3.1
// Perfiles, tandas, matches y conversaciones.

export function createTinderApp(engine,host){
    const {
        profiles45,
        MIN40,
        seed45,
        shuffle45,
        worldType45,
        btn45,
        md40,
        playerName40,
        avail40,
        local44,
        saveNet44,
        text20,
        h43,
        attr43,
        seen43,
        read43,
        fmtClock40,
        hhmm40,
        when40,
        waitSel40,
        body43,
        drafts40,
        scopeCheck43
    }=host;

    let person40=host.person40;

    const ctx=engine.platform.context;
    const chat43=engine.platform.scope;
    const enabled20=engine.apps.enabled;
    const view43=engine.social.view;
    const refresh40=engine.ui.refresh;

// E31 DECK BEGIN
function drawDeck45(profiles,records,now,seed){
    const period=259200000;
    const first=records.length?records[0].at:now;
    const round=Math.max(0,Math.floor((now-first)/period));
    const start=first+round*period;

    const previous=new Map();
    const current=new Set();
    const matched=new Set();

    for(const r of records){
        if(r.at>now)continue;
        if(r.match)matched.add(r.profile);
        if(r.at<start)previous.set(r.profile,r);
        else current.add(r.profile);
    }

    const eligible=profiles.filter(p=>{
        const prior=previous.get(p.id);
        if(prior?.match)return false;
        if(prior&&start-prior.at<period)return false;
        return true;
    });

    const batch=shuffle45(
        eligible,
        (seed+Math.imul(round,2654435761))>>>0
    ).slice(0,7);

    return {
        round,
        next:start+period,
        matches:profiles.filter(p=>matched.has(p.id)),
        deck:batch.filter(p=>!current.has(p.id)&&!matched.has(p.id))
    };
}

function matchResult45(trait,choice,score){
    if(choice==='nope')return false;
    if(!['like','super'].includes(choice))return false;
    const limit=choice==='super'?85:
        trait==='bold'?62:
        trait==='shy'?35:48;
    return score<limit;
}
// E31 DECK END

// E31 TINDER LOGIC BEGIN
const profileMap45=new Map(profiles45.map(p=>[p.name,p]));

const personBefore45=person40;

person40=function(name,changes={}){
    const profile=profileMap45.get(name);

    if(!profile)return personBefore45(name,changes);

    return {
        trait:profile.trait,
        sleep:profile.trait==='bold'?[1,8]:[23,7],
        busy:null,
        night:false,
        study:false
    };
};

function tinderAdultAccepted45(){
    return md40().data.tinderAdult45===playerName40();
}

function tinderPage45(){
    return host.page().tinder45 ||= {
        tab:'cards',
        match:'',
        profile:''
    };
}

function tinderState45(v){
    const records=local44(v).filter(e=>
        e.app==='tinder'&&e.kind==='swipe'&&e.at<=v.now
    );

    const data=drawDeck45(
        profiles45,records,v.now,seed45('tinder-deck')
    );

    return {
        ...data,
        last:new Map(records.map(e=>[e.profile,e]))
    };
}

function tinderMessages45(v){
    return [
        ...local44(v),
        ...v.events.filter(e=>e.net44)
    ].filter(e=>
        e.app==='tinder'&&e.kind==='dm'&&e.at<=v.now
    ).sort((a,b)=>a.at-b.at);
}

function conversation45(v,p){
    return tinderMessages45(v).filter(m=>
        m.me?m.profile===p.id:m.name===p.name
    );
}

async function tinderSwipe45(id,choice){
    if(!enabled20('tinder')||!tinderAdultAccepted45())return;
    if(!['nope','like','super'].includes(choice))return;

    const owner=chat43();
    const v=view43();
    const data=tinderState45(v);
    const profile=data.deck[0];

    if(!profile||profile.id!==id)return;

    const score=seed45('match|'+id+'|'+data.round)%100;

    const match=matchResult45(profile.trait,choice,score);

    const ok=await saveNet44('tinder','swipe',{
        profile:id,
        choice,
        match,
        respond:false,
        helloDue:v.now+(5+seed45('hello|'+id)%36)*MIN40
    });

    if(!ok||chat43()!==owner)return;

    if(match){
        const page=tinderPage45();

        page.match=id;
        page.tab='match';

        toastr.success('¡Hiciste match con '+profile.display+'!');
    }

    refresh40();
}

async function tinderSend45(id){
    if(!enabled20('tinder')||!tinderAdultAccepted45())return;

    const v=view43();
    const profile=tinderState45(v).matches.find(p=>p.id===id);

    if(!profile)return;

    const key='tinder:dm:'+id;
    const text=text20(drafts40.get(key),600);

    if(!text)return;

    await saveNet44('tinder','dm',{
        profile:id,
        to:profile.name,
        text,
        respond:true
    },[key]);
}

async function acceptTinder45(){
    const owner=chat43();
    const d=md40().data;
    const old=d.tinderAdult45;

    try{
        d.tinderAdult45=playerName40();

        if(await ctx().saveMetadata()===false)
            throw Error('No se pudo guardar.');

        if(chat43()===owner)refresh40();

    }catch(error){
        d.tinderAdult45=old;
        toastr.error('No se pudo guardar la preferencia.');
    }
}
// E31 TINDER LOGIC END

// E31 TINDER UI BEGIN
function tinderCard45(profile,data){
    if(!profile){
        return `<div class="wos-tin40">
            <div class="wos-match40">
                <h3>Se terminó esta tanda</h3>
                <p>Próxima renovación</p>
                <b>${h43(fmtClock40(data.next))}</b>
                <p>${waitSel40()}</p>
            </div>
        </div>`;
    }

    const place={
        modern:'En tu ciudad',
        school:'Centro de la ciudad',
        magic:'Distrito mágico',
        fantasy:'Reino vecino',
        future:'Sector orbital'
    }[worldType45()];

    return `<div class="wos-tin40">
        <small>${data.deck.length} perfiles disponibles</small>

        <div class="wos-tincard40">
            <div class="wos-tinemoji40">${profile.emoji}</div>

            <div class="wos-tininfo40">
                <h3>${h43(profile.display)}
                    <span>${profile.age}</span>
                </h3>

                <small>📍 ${h43(place)}</small>

                <p>${h43(profile.bio)}</p>

                <div class="wos-tags40">
                    ${profile.tags.map(x=>`<span>${h43(x)}</span>`).join('')}
                </div>
            </div>
        </div>

        <div class="wos-tinbtns40">
            <button type="button" data-world45="swipe"
                data-id45="${profile.id}" data-tin40="nope"
                title="Descartar">✕</button>

            <button type="button" data-world45="swipe"
                data-id45="${profile.id}" data-tin40="super"
                title="Súper like">★</button>

            <button type="button" data-world45="swipe"
                data-id45="${profile.id}" data-tin40="like"
                title="Me gusta">♥</button>
        </div>

        <small>Descartar · Súper like · Me gusta</small>
    </div>`;
}

function tinderChat45(profile,v){
    const messages=conversation45(v,profile);
    const status=avail40(profile.name,v.now,v.profiles);
    const key='tinder:dm:'+profile.id;

    return `<div class="wos-head40">
        ${btn45('matches','←','','wos-back40')}
        <span class="wos-av40">${profile.emoji}</span>

        <div>
            <b>${h43(profile.display)}, ${profile.age}</b>
            <small>${h43(status.label)}</small>
        </div>

        ${waitSel40()}
    </div>

    <div class="wos-wamsgs40" data-tinderchat45
        style="min-height:180px;max-height:48vh">

        ${messages.slice(-120).map(m=>`
            <div class="wos-bub40 ${m.me?'wos-me40':''}">
                ${h43(m.text)}
                <small>
                    ${h43(when40(m.at,v.now))}
                    ${m.me?(v.done.has(m.id)
                        ?'<span class="wos-read40">✓✓</span>':'✓'):''}
                </small>
            </div>
        `).join('')||
        '<p class="wos-empty">¡Hicieron match! Rompe el hielo.</p>'}

    </div>

    <div class="wos-compose40">
        <textarea maxlength="600" rows="2"
            data-draft40="${attr43(key)}"
            placeholder="Escribe un mensaje…">${h43(drafts40.get(key))}</textarea>
        ${btn45('send','Enviar',profile.id,'wos-pill40')}
    </div>`;
}

function renderTinder45(st){
    const body=body43('tinder');

    if(!body||!enabled20('tinder'))return;

    const page=tinderPage45();
    const v=view43(st);
    const data=tinderState45(v);

    let html='';

    if(!tinderAdultAccepted45()){
        html=`<div class="wos-tin40">
            <div class="wos-match40">
                <h2>🔥 Tinder</h2>
                <p>Perfiles ficticios y humor absurdo.</p>
                <p>Aplicación de citas para personajes adultos.</p>

                ${btn45(
                    'adult',
                    'Mi personaje tiene 18 años o más',
                    '',
                    'wos-pill40'
                )}
            </div>
        </div>`;

    }else{
        const chat=data.matches.find(x=>x.id===page.profile);
        const match=data.matches.find(x=>x.id===page.match);

        if(page.tab==='chat'&&!chat)page.tab='matches';
        if(page.tab==='match'&&!match)page.tab='cards';

        if(page.tab!=='chat'){
            html+=`<div class="wos-tabs40">
                ${btn45('cards','🔥 Descubrir','',
                    page.tab==='cards'?'wos-active':'')}
                ${btn45('matches','💞 Matches ('+data.matches.length+')','',
                    page.tab==='matches'?'wos-active':'')}
            </div>`;
        }

        if(page.tab==='chat'){
            html+=tinderChat45(chat,v);

        }else if(page.tab==='matches'){
            html+=data.matches.map(profile=>{
                const messages=conversation45(v,profile);
                const last=messages.at(-1);
                const unread=messages.filter(m=>!m.me&&!seen43(m)).length;

                return btn45('chat',`
                    <span class="wos-av40">${profile.emoji}</span>
                    <div>
                        <b>${h43(profile.display)}, ${profile.age}</b>
                        <p>${last?h43((last.me?'Tú: ':'')+last.text):
                            '¡Hicieron match!'}</p>
                    </div>
                    <div>
                        ${unread?`<span class="wos-badge40">${unread}</span>`:''}
                    </div>
                `,profile.id,'wos-row40');
            }).join('')||
                '<p class="wos-empty">Todavía no tienes matches.</p>';

            html+=`<div class="wos-calbtns40">${waitSel40()}</div>`;

        }else if(page.tab==='match'){
            html+=`<div class="wos-tin40">
                <div class="wos-match40">
                    <h2>¡Es un match!</h2>
                    <span class="wos-av40 wos-lg40">${match.emoji}</span>
                    <h3>${h43(match.display)}, ${match.age}</h3>
                    <p>Se han gustado mutuamente.</p>

                    ${btn45('chat','Escribirle',match.id,'wos-pill40')}
                    ${btn45('cards','Seguir descubriendo')}
                </div>
            </div>`;

        }else{
            html+=tinderCard45(data.deck[0],data);
        }
    }

    body.innerHTML=`<div class="wos-app40">${html}</div>`;

    const box=body.querySelector('[data-tinderchat45]');

    if(box){
        box.scrollTop=box.scrollHeight;

        if(body.getClientRects().length){
            const p=data.matches.find(x=>x.id===page.profile);

            if(p)read43(conversation45(v,p).filter(m=>!m.me));
        }
    }

    if(body.dataset.tinderBound45)return;

    body.dataset.tinderBound45='1';

    body.addEventListener('click',event=>{
        const b=event.target.closest('[data-world45]');

        if(!b||!body.contains(b))return;

        scopeCheck43();

        if(!enabled20('tinder'))return;

        const act=b.dataset.world45;
        const id=b.dataset.id45;
        const page=tinderPage45();

        if(act==='adult'){
            void acceptTinder45();
            return;
        }

        if(!tinderAdultAccepted45())return;

        if(act==='swipe'){
            void tinderSwipe45(id,b.dataset.tin40)
                .catch(error=>console.error('[WorldOS Tinder]',error));
            return;
        }

        if(act==='send'){
            void tinderSend45(id)
                .catch(error=>console.error('[WorldOS Tinder]',error));
            return;
        }

        if(act==='cards'){
            page.tab='cards';
            page.match='';
        }

        if(act==='matches'){
            page.tab='matches';
            page.profile='';
        }

        if(act==='chat'){
            const current=view43();
            const profile=tinderState45(current).matches.find(p=>p.id===id);

            if(!profile)return;

            page.tab='chat';
            page.profile=id;

            read43(conversation45(current,profile).filter(m=>!m.me));
        }

        refresh40();
    });

    body.addEventListener('keydown',event=>{
        if(event.key!=='Enter'||event.shiftKey||event.isComposing)return;

        if(!event.target.dataset?.draft40?.startsWith('tinder:dm:'))return;

        event.preventDefault();
        event.stopPropagation();

        void tinderSend45(tinderPage45().profile)
            .catch(error=>console.error('[WorldOS Tinder]',error));
    });
}
// E31 TINDER UI END

    return Object.freeze({
        person40,
        drawDeck45,
        matchResult45,
        tinderAdultAccepted45,
        tinderPage45,
        tinderState45,
        tinderMessages45,
        conversation45,
        tinderSwipe45,
        tinderSend45,
        tinderCard45,
        tinderChat45,
        renderTinder45
    });
}
