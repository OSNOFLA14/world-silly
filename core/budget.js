// WorldOS-ST Foundation E4.3
// Limite total del contexto adicional por modo.

export function createBudgetE43(engine,host){
    const LIMITS=Object.freeze({
        saving:{total:5200,names:3,agenda:2},
        balanced:{total:7000,names:5,agenda:3},
        immersive:{total:9500,names:8,agenda:4}
    });

    const EVENTS_RULE='events: Hechos ya ocurridos';
    const EVENTS_DUP='apps.events admite importance de 1 a 5';
    const SOCIAL='Personas disponibles y publicaciones recientes: ';
    const AGENDA='Pr\u00f3ximos eventos: ';

    // Orden de retirada cuando se supera el limite.
    const DROP=['Redes opcionales','achievements:','journal:','news:'];

    let owner='';
    let history=[];

    function scope(){
        let key='';

        try{
            key=engine.platform.scope();
        }catch{}

        if(key!==owner){
            owner=key;
            history=[];
        }
    }

    function currentMode(){
        let value='';

        try{
            value=host.mode();
        }catch{}

        return Object.hasOwn(LIMITS,value)?value:'balanced';
    }

    function norm(value){
        return String(value??'').trim().toLocaleLowerCase('es');
    }

    function arrayEnd(text,from){
        if(text[from]!=='[')return -1;

        let depth=0;
        let inString=false;
        let escaped=false;

        for(let i=from;i<text.length;i++){
            const c=text[i];

            if(inString){
                if(escaped)escaped=false;
                else if(c==='\\')escaped=true;
                else if(c==='"')inString=false;
                continue;
            }

            if(c==='"')inString=true;
            else if(c==='[')depth++;
            else if(c===']'){
                depth--;
                if(depth===0)return i+1;
            }
        }

        return -1;
    }

    function editArray(line,token,fn){
        const at=line.indexOf(token);

        if(at<0)return line;

        const start=at+token.length;
        const end=arrayEnd(line,start);

        if(end<0)return line;

        let list;

        try{
            list=JSON.parse(line.slice(start,end));
        }catch{
            return line;
        }

        if(!Array.isArray(list))return line;

        return line.slice(0,start)+
            JSON.stringify(fn(list))+
            line.slice(end);
    }

    function apply(text){
        const source=String(text??'');

        if(!source)return source;

        const cfg=LIMITS[currentMode()];
        const changes=[];

        let lines=source.split('\n');

        const worldLine=lines.find(l=>l.startsWith('Mundo: '));
        const world=norm(worldLine?worldLine.slice(7):'');

        if(source.includes(EVENTS_RULE)){
            const before=lines.length;
            lines=lines.filter(l=>!l.startsWith(EVENTS_DUP));

            if(lines.length<before)changes.push('regla de eventos duplicada');
        }

        lines=lines.map(line=>{
            let next=line;

            if(next.includes(SOCIAL)){
                next=editArray(next,SOCIAL,list=>list.map(item=>{
                    if(!item||typeof item!=='object'||!Array.isArray(item.names)){
                        return item;
                    }

                    return {
                        ...item,
                        names:item.names
                            .filter(n=>!world||norm(n)!==world)
                            .slice(0,cfg.names)
                    };
                }));

                if(next!==line)changes.push('lista social reducida');
            }

            if(next.includes(AGENDA)){
                const before=next;

                next=editArray(next,AGENDA,list=>list.slice(0,cfg.agenda));

                if(next!==before)changes.push('agenda reducida');
            }

            return next;
        });

        let total=lines.join('\n').length;

        for(const prefix of DROP){
            if(total<=cfg.total)break;

            const i=lines.findIndex(l=>l.startsWith(prefix));

            if(i<0)continue;

            total-=lines[i].length+1;
            lines.splice(i,1);
            changes.push('retirado: '+prefix.replace(':',''));
        }

        const out=lines.join('\n');

        scope();

        history.push({
            modo:currentMode(),
            limite:cfg.total,
            antes:source.length,
            despues:out.length,
            ahorro:source.length-out.length,
            cambios:changes.join(', ')||'ninguno'
        });

        history=history.slice(-10);

        return out;
    }

    function report(){
        scope();

        const rows=history.slice(-4);

        if(!rows.length){
            console.log('[WorldOS E4.3] Todavia no hay mediciones en esta partida.');
            return [];
        }

        console.table(rows);
        return rows;
    }

    function expose(){
        globalThis.WorldOSE43=Object.freeze({report});
    }

    return Object.freeze({
        apply,
        report,
        expose,
        currentMode
    });
}
