// WorldOS-ST 0.4.2 S3
// Fichas en perfiles de redes y WhatsApp, y publicaciones del jugador hacia el narrador.

export function createSocialS3(engine,host){
    const WINDOW=6*3600000;
    const MAX_OFFERS=2;
    const HEX=/^#[0-9a-f]{6}$/i;

    let owner='';
    let offers=new Map();
    let history=[];

    function scope(){
        let k='';

        try{
            k=engine.platform.scope();
        }catch{}

        if(k!==owner){
            owner=k;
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

    function look(name){
        if(!name)return null;

        let sh=null;

        try{
            sh=host.sheet(name);
        }catch{}

        return sh&&typeof sh==='object'?sh:null;
    }

    function active(app){
        try{
            return !!engine.apps.enabled(app);
        }catch{
            return false;
        }
    }

    function paint(av,sh){
        if(!av||!sh)return false;

        let did=false;

        if(typeof sh.avatar==='string'&&sh.avatar){
            av.textContent=sh.avatar.slice(0,8);
            did=true;
        }

        if(typeof sh.color==='string'&&HEX.test(sh.color)){
            av.style.background=sh.color;
            av.style.color='white';
            did=true;
        }

        if(did)av.dataset.socialS3='1';

        return did;
    }

    function summary(sh){
        return [
            sh.occupation?'\u{1F4BC} '+clean(sh.occupation,80):'',
            sh.bio?clean(sh.bio,140):''
        ].filter(Boolean).join(' \u00b7 ');
    }

    function decorateNet(app){
        let body=null;

        try{
            body=host.body(app);
        }catch{}

        if(!body||typeof body.querySelectorAll!=='function')return 0;

        let n=0;

        for(const art of body.querySelectorAll('article.wos-ig40,article.wos-x40')){
            const btn=art.querySelector('[data-net44="profile"]');
            const av=art.querySelector('.wos-av40');

            if(!btn||!av||av.dataset.socialS3)continue;

            if(paint(av,look(btn.dataset.netid44||'')))n++;
        }

        const prof=body.querySelector('.wos-igprof40');

        if(prof&&!prof.querySelector('[data-social-s3-bio]')){
            const b=prof.querySelector('b');
            const sh=b?look(String(b.textContent||'').trim()):null;

            if(sh){
                paint(prof.querySelector('.wos-av40'),sh);

                const text=summary(sh);

                if(text){
                    const p=document.createElement('p');
                    p.dataset.socialS3Bio='1';
                    p.textContent=text;
                    p.style.cssText='margin:4px 0;font-size:12px;opacity:.85';
                    (b.nextElementSibling||b).after(p);
                }

                n++;
            }
        }

        return n;
    }

    function decorateWa(){
        let body=null;

        try{
            body=host.body('whatsapp');
        }catch{}

        if(!body||typeof body.querySelector!=='function')return 0;

        const b=body.querySelector('.wos-wachat40 .wos-head40 b');

        if(!b)return 0;

        const box=b.parentElement;

        if(!box||box.querySelector('[data-social-s3-bio]'))return 0;

        const sh=look(String(b.textContent||'').trim());

        if(!sh||!sh.occupation)return 0;

        const s=document.createElement('small');
        s.dataset.socialS3Bio='1';
        s.textContent='\u{1F4BC} '+clean(sh.occupation,80);
        s.style.cssText='display:block;opacity:.8';
        box.append(s);

        return 1;
    }

    function decorate(){
        let n=0;

        for(const app of ['instagram','twitter']){
            try{
                if(active(app))n+=decorateNet(app);
            }catch(error){
                console.warn('[WorldOS S3]',error);
            }
        }

        try{
            if(active('whatsapp'))n+=decorateWa();
        }catch(error){
            console.warn('[WorldOS S3]',error);
        }

        return n;
    }

    function postKey(p){
        return String(p.id||(p.app+'|'+p.at));
    }

    // Publicaciones del jugador recientes. Deterministas por turno.
    function prompt(st){
        scope();

        let now=NaN;
        let list=[];

        try{
            now=host.now(st);
            list=host.posts(st);
        }catch{
            return '';
        }

        if(!Number.isFinite(now)||!Array.isArray(list))return '';

        const turn=Math.max(0,Math.floor(Number(st&&st.turn)||0));

        const items=list.filter(p=>
            p&&p.me&&
            Number.isFinite(p.at)&&p.at<=now&&now-p.at<=WINDOW&&
            clean(p.text,1)
        ).filter(p=>{
            const s=offers.get(postKey(p));
            return !s||s.has(turn)||s.size<MAX_OFFERS;
        });

        if(!items.length)return '';

        items.sort((a,b)=>b.at-a.at);

        const it=items[0];
        const k=postKey(it);

        let s=offers.get(k);

        if(!s){
            s=new Set();
            offers.set(k,s);
        }

        s.add(turn);

        if(offers.size>300)offers.delete(offers.keys().next().value);

        const app=it.app==='instagram'?'Instagram':'Twitter';
        const c=Array.isArray(it.comments)?it.comments.length:0;

        if(!history.length||history[history.length-1].turno!==turn){
            history.push({turno:turn,red:app,texto:clean(it.text,80),comentarios:c});
            history=history.slice(-10);
        }

        return '\nPublicaci\u00f3n reciente del jugador en '+app+
            ' (p\u00fablica: otros personajes pueden haberla visto y reaccionar si encaja, sin forzarlo): \u00ab'+
            clean(it.text,140)+'\u00bb'+(c?', con '+c+' comentario(s)':'')+'.';
    }

    function report(){
        scope();

        if(history.length)console.table(history.slice(-6));
        else console.log('[WorldOS S3] Todavia no se ha mencionado ninguna publicacion tuya.');

        return history.slice();
    }

    function expose(){
        globalThis.WorldOSS3=Object.freeze({report,decorate});
    }

    return Object.freeze({
        decorate,
        prompt,
        report,
        expose
    });
}
