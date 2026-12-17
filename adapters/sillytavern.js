// WorldOS-ST E2
// Adaptador de plataforma para SillyTavern.

export function createSillyTavernAdapter(
    resolveContext=()=>SillyTavern.getContext()
){
    function context(){
        const c=resolveContext();

        if(!c||typeof c!=='object'){
            throw Error('SillyTavern context unavailable');
        }

        return c;
    }

    function chat(){
        return context().chat||[];
    }

    function chatId(){
        return context().getCurrentChatId();
    }

    function scope(){
        const c=context();

        return JSON.stringify([
            c.groupId??c.characterId??'',
            c.getCurrentChatId()
        ]);
    }

    function metadata(key){
        const md=context().chatMetadata;
        return md?(md[key]||={}):{};
    }

    function settings(){
        return context().extensionSettings;
    }

    function saveSettings(){
        return context().saveSettingsDebounced();
    }

    function saveMetadata(){
        return context().saveMetadata();
    }

    function saveChat(){
        return context().saveChat();
    }

    function events(){
        const c=context();
        const types=c.eventTypes||c.event_types;

        if(!types){
            throw Error('SillyTavern event types unavailable');
        }

        return types;
    }

    function on(type,callback){
        const source=context().eventSource;

        if(!source||typeof source.on!=='function'){
            throw Error('SillyTavern event source unavailable');
        }

        if(type==null||typeof callback!=='function'){
            throw Error('Invalid event registration');
        }

        source.on(type,callback);

        let active=true;

        return function unsubscribe(){
            if(!active)return;
            active=false;

            if(typeof source.off==='function'){
                source.off(type,callback);
            }else if(typeof source.removeListener==='function'){
                source.removeListener(type,callback);
            }
        };
    }

    function setPrompt(key,text){
        return context().setExtensionPrompt(
            key,text,1,0,false,0
        );
    }

    function playerName(){
        return context().name1||'';
    }

    function characterName(){
        return context().name2||'';
    }

    function characters(){
        return context().characters||[];
    }

    function groups(){
        return context().groups||[];
    }

    return Object.freeze({
        name:'SillyTavern',
        context,
        chat,
        chatId,
        scope,
        metadata,
        settings,
        saveSettings,
        saveMetadata,
        saveChat,
        events,
        on,
        setPrompt,
        playerName,
        characterName,
        characters,
        groups
    });
}
