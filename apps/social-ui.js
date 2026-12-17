// WorldOS-ST E3.2
// Perfiles, conversaciones e interacciones sociales.

import {renderInstagramPostE32} from './instagram.js';
import {renderTwitterPostE32} from './twitter.js';

export function createSocialUIE32(engine,host){
    const {
        body43,
        netPage44,
        avatar44,
        handle44,
        button44,
        key43,
        good43,
        text20,
        attr43,
        h43,
        playerName40,
        waitSel40,
        when40,
        hhmm40,
        drafts40,
        seen43,
        read43,
        scopeCheck43,
        publicTopics44,
        combined44,
        known44,
        saveNet44,
        avail40
    }=host;

    const currentState=engine.state.currentState;
    const enabled20=engine.apps.enabled;
    const view43=engine.social.view;
    const refresh40=engine.ui.refresh;

// E32 SOCIAL ORIGINAL BEGIN
function composer44(app){
    const ig=app==='instagram';
    const limit=ig?700:280;
    const k=app+':post';

    return `<div class="wos-gmform40">
        ${ig?`<input maxlength="30" data-draft40="${app}:emoji"
            placeholder="Imagen con emojis: 🌅🌊✨"
            value="${attr43(drafts40.get(app+':emoji'))}">`:''}
        <textarea rows="3" maxlength="${limit}" data-draft40="${k}"
            placeholder="${ig?'Comparte un momento…':'¿Qué está pasando?'}">${h43(drafts40.get(k))}</textarea>
        <div class="wos-calbtns40">
            ${button44('publish','Publicar','','wos-pill40')}
            ${!ig?button44('ask','Preguntar al mundo'):''}
            <small>Máximo ${limit} caracteres</small>
        </div>
    </div>`;
}

function comments44(app,post){
    const k=app+':comment:'+post.id;

    const comments=post.comments.slice(-30).map(c=>`
        <p>
            <b>${h43(c.author||'Usuario')}</b>
            ${h43(c.text)}
            ${c.pending?'<small class="wos-pend40">Pendiente</small>':''}
        </p>
    `).join('');

    return `<div class="${app==='instagram'?'wos-igcom40':'wos-xreplies40'}">
        ${comments||'<small>Sin comentarios todavía.</small>'}
        <div class="wos-compose40">
            <input maxlength="280" data-draft40="${attr43(k)}"
                placeholder="Escribe una respuesta…"
                value="${attr43(drafts40.get(k))}">
            ${button44('comment','Enviar',post.id,'wos-pill40')}
        </div>
    </div>`;
}

function post44(app,post,page,v){
    const author=post.name;
    const ig=app==='instagram';
    const isMe=post.me||key43(author)===key43(playerName40());
    const date=Number.isFinite(post.at)
        ?when40(post.at,v.now)
        :post.time||'';

    const authorBtn=button44(
        'profile',
        '<b>'+h43(author)+'</b>',
        author,
        'wos-back40'
    );

    const like=button44(
        'like',
        (post.mine?'❤️':'🤍')+(ig?'':' '+post.count),
        post.id,
        post.mine?'wos-on40':''
    );

    const reply=button44(
        'expand',
        '💬 '+post.comments.length,
        post.id,
        ''
    );

    const dm=isMe?'':button44('dm','✉️',author,'');

    const pending=post.me&&post.respond&&!v.done.has(post.id)
        ?'<small class="wos-pend40">Esperando reacciones</small>':'';

    if(ig){
        return renderInstagramPostE32({app,post,page,v,author,authorBtn,date,like,reply,dm,pending,avatar44,handle44,button44,comments44,h43});
    }

    return renderTwitterPostE32({app,post,page,v,author,authorBtn,date,like,reply,dm,pending,avatar44,handle44,button44,comments44,h43});
}

function profile44(app,n,net,v,page){
    const posts=net.posts.filter(p=>key43(p.name)===key43(n));
    const mine=key43(n)===key43(playerName40());
    const likes=posts.reduce((sum,p)=>sum+p.count,0);

    return `${button44('home','← Volver','','wos-back40')}
        <div class="wos-igprof40">
            ${avatar44(n,true)}
            <div>
                <b>${h43(n)}</b>
                <p>${h43(handle44(n))}</p>
                <div class="wos-igstats40">
                    <span><b>${posts.length}</b>Publicaciones</span>
                    <span><b>${likes}</b>Me gusta</span>
                </div>
                ${mine?'':button44('dm','✉️ Mensaje privado',n,'wos-pill40')}
            </div>
        </div>

        ${app==='instagram'?`<div class="wos-iggrid40">
            ${posts.slice(0,30).map(p=>
                `<div data-net44="focus" data-netid44="${attr43(p.id)}">
                    ${h43(p.emoji||'📷')}
                </div>`
            ).join('')}
        </div>`:''}

        ${posts.length
            ?posts.slice(0,page.limit).map(p=>post44(app,p,page,v)).join('')
            :'<p class="wos-empty">Todavía no hay publicaciones.</p>'}
        ${posts.length>page.limit?button44('more','Ver más'):''}`;
}

function dm44(app,net,v,page,st){
    const n=page.dm;

    if(!n){
        const names=known44(st,v,app);
        const latest=new Map();

        for(const m of net.messages){
            latest.set(m.me?m.to:m.name,m);
        }

        names.sort((a,b)=>
            (latest.get(b)?.at??-Infinity)-
            (latest.get(a)?.at??-Infinity)||
            a.localeCompare(b)
        );

        return `<div class="wos-head40">
            <b>Mensajes privados</b>
            ${waitSel40()}
        </div>`+(names.map(name=>{
            const m=latest.get(name);
            const unread=net.messages.filter(x=>
                !x.me&&x.name===name&&!seen43(x)
            ).length;

            return `<div class="wos-row40"
                data-net44="dm" data-netid44="${attr43(name)}">
                ${avatar44(name)}
                <div>
                    <b>${h43(name)}</b>
                    <p>${m?h43((m.me?'Tú: ':'')+m.text):'Enviar mensaje'}</p>
                </div>
                <div>
                    ${unread?`<span class="wos-badge40">${unread}</span>`:''}
                </div>
            </div>`;
        }).join('')||'<p class="wos-empty">Todavía no hay usuarios conocidos.</p>');
    }

    const messages=net.messages.filter(m=>
        key43(m.me?m.to:m.name)===key43(n)
    );

    const k=app+':dm:'+n;
    const availability=avail40(n,v.now,v.profiles);

    return `<div class="wos-head40">
        ${button44('dms','←','','wos-back40')}
        ${avatar44(n)}
        <div>
            <b>${h43(n)}</b>
            <small>${h43(availability.label)}</small>
        </div>
        ${waitSel40()}
    </div>

    <div class="wos-wamsgs40" data-netconversation44>
        ${messages.slice(-100).map(m=>`
            <div class="wos-bub40 ${m.me?'wos-me40':''}">
                ${h43(m.text)}
                <small>${hhmm40(m.at)}
                    ${m.me?(v.done.has(m.id)
                        ?'<span class="wos-read40">✓✓</span>'
                        :'✓') :''}
                </small>
            </div>
        `).join('')||'<p class="wos-empty">Inicia una conversación privada.</p>'}
    </div>

    <div class="wos-compose40">
        <textarea maxlength="600" rows="2"
            data-draft40="${attr43(k)}"
            placeholder="Mensaje privado…">${h43(drafts40.get(k))}</textarea>
        ${button44('sendDM','Enviar',n,'wos-pill40')}
    </div>`;
}

function renderNet44(app,st,v){
    const body=body43(app);
    if(!body||!enabled20(app))return;

    const page=netPage44(app);
    const net=combined44(st,v,app);
    const ig=app==='instagram';

    const unread=net.messages.filter(x=>!x.me&&!seen43(x)).length;

    const tabs=[
        ['home',ig?'📸 Inicio':'𝕏 Inicio'],
        ['new','＋ Publicar'],
        ['dms','✉️ DM'+(unread?' ('+unread+')':'')],
        ['mine','Mi perfil']
    ];

    let html=`<div class="wos-tabs40">
        ${tabs.map(([id,label])=>button44(id,label,'',
            (page.tab==='feed'&&id==='home')||
            page.tab===id?'wos-active':''
        )).join('')}
    </div>`;

    if(page.tab==='new'){
        html+=composer44(app);

    }else if(page.tab==='dms'){
        html+=dm44(app,net,v,page,st);

    }else if(page.tab==='profile'||page.tab==='mine'){
        html+=profile44(app,page.profile,net,v,page);

    }else{
        if(!ig){
            const topics=[...new Set([
                ...publicTopics44(v),
                ...net.posts.map(p=>p.topic).filter(Boolean)
            ])].slice(0,6);

            if(topics.length){
                html+=`<div class="wos-xtrend40">
                    ${button44('topic','Todos','')}
                    ${topics.map(t=>button44(
                        'topic','#'+h43(t),t,
                        page.topic===t?'wos-pill40':'wos-ghost40'
                    )).join('')}
                </div>`;
            }
        }

        const posts=net.posts.filter(p=>
            !page.topic||
            key43(p.topic)===key43(page.topic)||
            String(p.text).toLowerCase().includes(page.topic.toLowerCase())
        );

        html+=posts.slice(0,page.limit)
            .map(p=>post44(app,p,page,v)).join('')||
            `<p class="wos-empty">
                ${page.topic?'Todavía no hay opiniones sobre este tema.':
                'Todavía no hay publicaciones. Comparte algo o continúa la historia.'}
            </p>`;

        if(posts.length>page.limit){
            html+=button44('more','Ver más publicaciones');
        }
    }

    const scroll=body.scrollTop;

    body.innerHTML=`<div class="wos-app40">${html}</div>`;

    if(page.tab==='dms'&&page.dm){
        const box=body.querySelector('[data-netconversation44]');
        if(box){
            box.style.minHeight='180px';
            box.style.maxHeight='50vh';
            box.scrollTop=box.scrollHeight;
        }
    }

    body.scrollTop=page.top?0:scroll;
    page.top=false;

    if(body.dataset.bound44)return;
    body.dataset.bound44='1';

    body.addEventListener('click',e=>{
        const t=e.target.closest('[data-net44]');
        if(!t||!body.contains(t))return;

        void action44(app,t.dataset.net44,t.dataset.netid44||'')
            .catch(error=>{
                console.error('[WorldOS C]',error);
                toastr.error('No se pudo completar la acción social.');
            });
    });

    body.addEventListener('keydown',e=>{
        if(e.key!=='Enter'||e.shiftKey||e.isComposing)return;

        const k=e.target.dataset?.draft40;
        if(!k)return;

        if(k.startsWith(app+':dm:')){
            e.preventDefault();
            e.stopPropagation();
            void action44(app,'sendDM',netPage44(app).dm);
        }

        if(k.startsWith(app+':comment:')){
            e.preventDefault();
            e.stopPropagation();
            void action44(app,'comment',k.slice((app+':comment:').length));
        }
    });
}

// Interacciones del jugador.

async function action44(app,act,id){
    scopeCheck43();
    if(!enabled20(app))return;

    const st=currentState();
    const v=view43(st);
    const net=combined44(st,v,app);
    const page=netPage44(app);
    const post=net.posts.find(x=>x.id===id);
    const ig=app==='instagram';

    switch(act){
        case 'home':
            page.tab='feed';
            page.topic='';
            page.post='';
            page.top=true;
            break;

        case 'new':
            page.tab='new';
            page.top=true;
            break;

        case 'mine':
            page.tab='mine';
            page.profile=playerName40();
            page.top=true;
            break;

        case 'profile':
            if(!good43(id))return;
            page.tab='profile';
            page.profile=id;
            page.top=true;
            break;

        case 'more':
            page.limit+=20;
            break;

        case 'topic':
            page.topic=id;
            page.top=true;
            break;

        case 'expand':
            page.post=page.post===id?'':id;
            break;

        case 'focus':
            page.post=id;
            refresh40();

            requestAnimationFrame(()=>{
                const body=body43(app);
                const el=[...body.querySelectorAll('[data-net44="expand"]')]
                    .find(x=>x.dataset.netid44===id);

                el?.closest('article')?.scrollIntoView({
                    behavior:'smooth',
                    block:'start'
                });
            });
            return;

        case 'like':
            if(!post)return;

            await saveNet44(app,'like',{
                post:id,
                active:!post.mine,
                respond:false
            });
            return;

        case 'publish':
        case 'ask':{
            const k=app+':post';
            const emojiKey=app+':emoji';
            const text=text20(drafts40.get(k),ig?700:280);

            if(!text){
                toastr.info('Escribe algo antes de publicar.');
                return;
            }

            const ok=await saveNet44(app,'post',{
                text,
                emoji:ig?(text20(drafts40.get(emojiKey),30)||'📷'):'',
                topic:page.topic||'',
                question:act==='ask',
                likes:0,
                respond:true
            },[k,emojiKey]);

            if(!ok)return;

            page.tab='feed';
            page.topic='';
            page.top=true;

            toastr.success('Publicación compartida.');
            break;
        }

        case 'comment':{
            if(!post)return;

            const k=app+':comment:'+id;
            const text=text20(drafts40.get(k),280);

            if(!text)return;

            const target=post.me?'':post.name;

            const ok=await saveNet44(app,'comment',{
                post:id,
                to:target,
                text,
                respond:true
            },[k]);

            if(!ok)return;
            page.post=id;
            break;
        }

        case 'dms':
            page.tab='dms';
            page.dm='';
            page.top=true;
            break;

        case 'dm':
            if(!good43(id)||key43(id)===key43(playerName40()))return;

            page.tab='dms';
            page.dm=id;
            page.top=true;

            read43(net.messages.filter(m=>!m.me&&m.name===id));
            break;

        case 'sendDM':{
            const name=page.dm;
            if(!good43(name)||key43(name)===key43(playerName40()))return;

            const k=app+':dm:'+name;
            const text=text20(drafts40.get(k),600);

            if(!text)return;

            await saveNet44(app,'dm',{
                to:name,
                text,
                respond:true
            },[k]);

            return;
        }

        default:return;
    }

    refresh40();
}
// E32 SOCIAL ORIGINAL END

    return Object.freeze({
        composer44,
        comments44,
        post44,
        profile44,
        dm44,
        renderNet44,
        action44
    });
}
