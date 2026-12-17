// WorldOS-ST Foundation E4.2
// Unifica instrucciones heredadas y elimina repeticiones.

export function createCompactE42(engine){
    const MONEY='"money":"-5","money_reason":"motivo",';
    const ECONOMY='Econom\u00eda validada:';
    const TIME='"time":"fecha tras esta escena",';
    const CLOCK_RULE='Usa clock en formato AAAA-MM-DD HH:MM';
    const CLOCK='"clock":"AAAA-MM-DD HH:MM",';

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

    function compact(text,label='narrador'){
        const source=String(text??'');

        if(!source)return source;

        let out=source;
        const changes=[];

        if(out.includes(ECONOMY)&&out.includes(MONEY)){
            out=out.split(MONEY).join('');
            changes.push('dinero unificado en economy');
        }

        if(out.includes(CLOCK_RULE)&&out.includes(TIME)){
            out=out.split(TIME).join(CLOCK);
            changes.push('tiempo unificado en clock');
        }

        const seen=new Set();
        const kept=[];
        let removed=0;

        for(const line of out.split('\n')){
            const key=line.trim();

            if(key.length>=40){
                if(seen.has(key)){
                    removed++;
                    continue;
                }

                seen.add(key);
            }

            kept.push(line);
        }

        out=kept.join('\n').replace(/\n{3,}/g,'\n\n');

        if(removed)changes.push(removed+' lineas repetidas');

        scope();

        history.push({
            modelo:label,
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
            console.log('[WorldOS E4.2] Todavia no hay mediciones en esta partida.');
            return [];
        }

        console.table(rows);
        return rows;
    }

    function expose(){
        globalThis.WorldOSE42=Object.freeze({
            report,
            last:()=>{
                scope();
                return history.at(-1)||null;
            }
        });
    }

    return Object.freeze({
        compact,
        report,
        expose
    });
}
