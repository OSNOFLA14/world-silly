// One chat, one desktop tree. Mini never persists a full-window layout.
export function mode52(s){return s.enabled===false?'off':s.mini52?'mini':'full';}
export function setMode52(s,mode){
    if(!['off','mini','full'].includes(mode))return;
    s.enabled=mode!=='off';s.mini52=mode==='mini';
}
export function createMini52(host){
    let bar,select,active='',observer;
    function position(){
        if(!active||!bar?.isConnected)return;
        const box=bar.getBoundingClientRect(),root=host.root();
        root.style.setProperty('--mini-bottom',Math.max(0,innerHeight-box.top+6)+'px');
        root.style.setProperty('--mini-right',Math.max(6,innerWidth-box.right)+'px');
    }
    function close(){
        active='';const root=host.root();
        if(!root?.classList.contains('wos-mini52'))return;
        root.classList.add('wos-hidden');root.classList.remove('wos-mini52');
        root.querySelectorAll('.mini-current52').forEach(w=>{w.classList.remove('mini-current52');w.classList.toggle('wos-min',!!host.settings().hidden[w.dataset.app]);});
        if(select)select.value='';
    }
    function open(id,show=true){
        if(host.mode()!=='mini'||!show||!id){close();return;}
        close();const root=host.root();active=id;
        root.classList.add('wos-mini52');root.classList.remove('wos-hidden');
        document.body.classList.remove('wos-open');position();
        const mark=()=>{
            const w=[...root.querySelectorAll('.wos-win')].find(w=>w.dataset.app===id&&!w.hidden);
            if(w){w.classList.add('mini-current52');w.classList.remove('wos-min');}
            return w;
        };
        mark();host.render();if(!mark()){close();return;}
        select.value=id;host.refresh();host.seed();
    }
    function sync(){
        if(host.mode()!=='mini'){close();bar?.remove();observer?.disconnect();return;}
        const anchor=document.getElementById('form_sheld');if(!anchor)return;
        if(!bar){
            bar=document.createElement('nav');bar.id='wos-mini-bar52';bar.setAttribute('aria-label','WorldOS Mini');
            bar.innerHTML='<button type="button" title="Mostrar u ocultar estadísticas">◆ Mini</button><select aria-label="Herramientas de WorldOS Mini"></select><button type="button">Apps</button><button type="button" aria-label="Cerrar panel">×</button>';
            select=bar.querySelector('select');select.onchange=()=>open(select.value);
            const [toggle,apps,hide]=bar.querySelectorAll('button');
            toggle.onclick=()=>active?close():open(select.options[1]?.value);hide.onclick=close;
            apps.onclick=()=>{if(!active)open(select.options[1]?.value);host.store();};
            window.addEventListener('resize',position);
            observer=new ResizeObserver(position);
            document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'&&!document.querySelector('dialog[open]')&&!e.defaultPrevented)close();});
        }
        if(!bar.isConnected){anchor.before(bar);observer.observe(anchor);observer.observe(bar);}
        const apps=host.apps().filter(a=>!['story','actions'].includes(a.id));
        if(active&&!apps.some(a=>a.id===active))close();
        select.replaceChildren(new Option('Herramientas…',''),...apps.map(a=>new Option(`${a.icon||''} ${a.title||a.id}`,a.id)));
        select.value=active;position();
    }
    return {sync,open,close,current:()=>active};
}
