// WorldOS-ST E2
// Interfaz interna compartida entre aplicaciones.

import {createStateService} from './state.js';
import {createIdentityService} from './identity.js';

export function createWorldEngine(options){
    const {
        platform,
        key,
        getWorld,
        clone,
        registerApp,
        isEnabled,
        getSocialView,
        refreshUI
    }=options;

    if(!platform||typeof platform.context!=='function'){
        throw Error('WorldOS requires a platform adapter');
    }

    if(typeof getWorld!=='function'){
        throw Error('WorldOS requires a world resolver');
    }

    if(typeof clone!=='function'){
        throw Error('WorldOS requires a clone function');
    }

    if(typeof key!=='string'||!key){
        throw Error('Invalid WorldOS module key');
    }

    const state=createStateService({
        ctx:platform.context,
        getWorld,
        MODULE:key,
        clone
    });

    const identity=createIdentityService();

    const hooks={
        strip:new Set(['mail','messages','whatsapp']),
        prompt:[],
        apply:[],
        render:[],
        deliver:Object.create(null)
    };

    const subscriptions=new Set();

    function metadata(){
        return platform.metadata(key);
    }

    function world(){
        return getWorld();
    }

    function on(type,callback){
        const stop=platform.on(type,callback);
        subscriptions.add(stop);

        return ()=>{
            if(subscriptions.delete(stop)){
                stop();
            }
        };
    }

    function dispose(){
        for(const stop of subscriptions){
            try{
                stop();
            }catch(error){
                console.warn('[WorldOS E2]',error);
            }
        }

        subscriptions.clear();
    }

    function onHook(type,callback){
        const list=hooks[type];

        if(!Array.isArray(list)||typeof callback!=='function'){
            throw Error('Invalid WorldOS hook');
        }

        if(!list.includes(callback)){
            list.push(callback);
        }

        return ()=>{
            const index=list.indexOf(callback);
            if(index>=0)list.splice(index,1);
        };
    }

    function requireFunction(fn,name){
        if(typeof fn!=='function'){
            throw Error('Unavailable engine service: '+name);
        }

        return fn;
    }

    const apps=Object.freeze({
        register:(app,options)=>
            requireFunction(registerApp,'apps.register')(app,options),

        enabled:id=>
            requireFunction(isEnabled,'apps.enabled')(id)
    });

    const social=Object.freeze({
        view:(...args)=>
            requireFunction(getSocialView,'social.view')(...args)
    });

    const ui=Object.freeze({
        refresh:()=>
            requireFunction(refreshUI,'ui.refresh')()
    });

    function diagnostics(){
        return {
            stage:'E2',
            platform:platform.name,
            subscriptions:subscriptions.size,
            renderHooks:hooks.render.length,
            promptHooks:hooks.prompt.length,
            applyHooks:hooks.apply.length
        };
    }

    return Object.freeze({
        version:1,
        platform,
        state,
        identity,
        hooks,
        apps,
        social,
        ui,
        metadata,
        world,
        on,
        onHook,
        dispose,
        diagnostics
    });
}
