// WorldOS-ST E2
// Referencias estables sin modificar personajes existentes.

function clean(value){
    return String(value??'')
        .normalize('NFKC')
        .trim();
}

function validateNamespace(value){
    const id=clean(value).toLowerCase();

    if(!/^[a-z][a-z0-9_-]{0,63}$/.test(id)){
        throw Error('Invalid identity namespace');
    }

    return id;
}

export function createIdentityService(){
    function reference(source,id){
        const namespace=validateNamespace(source);
        const value=clean(id);

        if(!value||value.length>256){
            throw Error('Invalid identity identifier');
        }

        return namespace+':'+encodeURIComponent(value);
    }

    function parse(referenceValue){
        const text=String(referenceValue??'');
        const at=text.indexOf(':');

        if(at<=0)return null;

        try{
            const source=validateNamespace(text.slice(0,at));
            const id=decodeURIComponent(text.slice(at+1));

            if(reference(source,id)!==text)return null;

            return {source,id};
        }catch{
            return null;
        }
    }

    function normalizeName(name){
        return clean(name)
            .replace(/\s+/g,' ')
            .toLocaleLowerCase('es');
    }

    function sameName(a,b){
        const first=normalizeName(a);
        const second=normalizeName(b);

        return !!first&&first===second;
    }

    function candidates(name,entries){
        if(!Array.isArray(entries))return [];

        const key=normalizeName(name);

        if(!key)return [];

        return entries.filter(entry=>{
            if(!entry)return false;

            const names=[
                entry.name,
                entry.display,
                ...(Array.isArray(entry.aliases)
                    ?entry.aliases:[])
            ];

            return names.some(n=>normalizeName(n)===key);
        });
    }

    function resolveKnown(referenceValue,links){
        if(!parse(referenceValue))return null;

        if(!links||typeof links!=='object'){
            return referenceValue;
        }

        const seen=new Set();
        let current=referenceValue;

        while(Object.hasOwn(links,current)){
            if(seen.has(current))return null;

            seen.add(current);

            if(seen.size>32)return null;

            const next=links[current];

            if(!parse(next))return null;

            current=next;
        }

        return current;
    }

    return Object.freeze({
        reference,
        parse,
        normalizeName,
        sameName,
        candidates,
        resolveKnown
    });
}
