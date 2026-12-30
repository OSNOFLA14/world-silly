// WorldOS-ST 0.5.0 - WorldOS Memory (modulo independiente estilo Lumiverse)
// Puede funcionar con WorldOS apagado o encendido.
export function createMemory50(host) {
    const MEM_SLOT = 'worldos-memory50';
    const DEFAULT_SYS =
        'Eres un archivista narrativo. Resume los eventos recientes manteniendo continuidad.\n' +
        'Usa este formato breve y estructurado:\n' +
        '**Hechos clave**\n- ...\n' +
        '**Objetivos activos**\n- ...\n' +
        '**Diálogos memorables**\n- ...\n' +
        '**Relaciones**\n- ...\n' +
        'Devuelve SOLO el resumen, sin comentarios extra.';

    let busy = false;
    let lastAutoCount = 0;

    function cfg() {
        const s = host.settings();
        if (!s.memory50 || typeof s.memory50 !== 'object') {
            s.memory50 = {
                enabled: false,
                mode: 'manual',       // 'disabled' | 'auto' | 'manual'
                interval: 10,
                context: 10,
                lag: 2,
                apiSource: 'active',  // 'active' | 'profile'
                profileId: '',
                systemPrompt: DEFAULT_SYS
            };
        }
        return s.memory50;
    }

    function chatMem() {
        const m = host.metadata();
        if (!m.memory50 || typeof m.memory50 !== 'object') {
            m.memory50 = { summary: '', updatedAt: 0, msgCount: 0 };
        }
        return m.memory50;
    }

    function inject() {
        const c = cfg();
        const cm = chatMem();
        if (!c.enabled || c.mode === 'disabled' || !cm.summary?.trim()) {
            host.setPrompt(MEM_SLOT, '');
            return;
        }
        host.setPrompt(MEM_SLOT, '[Memoria de la historia]:\n' + cm.summary.trim());
    }

    function buildSlice(isAuto) {
        const c = cfg();
        const chat = (host.chat() || []).filter(m => m && !m.is_system);
        const lag = isAuto ? Math.max(0, Number(c.lag) || 0) : 0;
        const count = Math.max(1, Math.min(40, Number(c.context) || 10));
        const end = Math.max(0, chat.length - lag);
        const start = Math.max(0, end - count);
        return chat.slice(start, end).map(m => (m.name || (m.is_user ? 'Usuario' : 'Personaje')) + ': ' + String(m.mes || '').slice(0, 600)).join('\n\n');
    }

    async function summarize(isAuto = false) {
        const c = cfg();
        if (!c.enabled || busy) return false;
        const conv = buildSlice(isAuto);
        if (!conv) {
            if (!isAuto) host.notice('No hay suficientes mensajes para resumir.');
            return false;
        }
        busy = true;
        syncPanel();
        try {
            const cm = chatMem();
            const sys = String(c.systemPrompt || DEFAULT_SYS).trim() || DEFAULT_SYS;
            const prev = cm.summary?.trim() ? ('Resumen anterior:\n' + cm.summary.trim() + '\n\n') : '';
            const prompt = prev + 'Eventos recientes:\n' + conv;
            const res = await host.generate(sys, prompt, c.apiSource === 'profile' ? c.profileId : '');
            const text = String(typeof res === 'string' ? res : (res?.content || '')).trim();
            if (!text) throw Error('Respuesta vacia');
            cm.summary = text;
            cm.updatedAt = Date.now();
            cm.msgCount = (host.chat() || []).length;
            await host.saveMetadata();
            inject();
            if (!isAuto) host.notice('Memoria actualizada.');
            return true;
        } catch (e) {
            console.warn('[WorldOS Memory]', e);
            if (!isAuto) host.notice('No se pudo generar la memoria.');
            return false;
        } finally {
            busy = false;
            syncPanel();
        }
    }

    function onMessage() {
        const c = cfg();
        inject();
        if (!c.enabled || c.mode !== 'auto' || busy) return;
        const len = (host.chat() || []).filter(m => m && !m.is_system).length;
        const interval = Math.max(2, Number(c.interval) || 10);
        const lag = Math.max(0, Number(c.lag) || 0);
        if (len < interval + lag) return;
        if (len - lastAutoCount >= interval) {
            lastAutoCount = len;
            void summarize(true);
        }
    }

    function syncPanel() {
        const box = document.getElementById('wos-memory50-panel');
        if (!box) return;
        const c = cfg();
        const cm = chatMem();
        const onEl = box.querySelector('#wos-mem-on50');
        if (onEl) onEl.checked = !!c.enabled;
        const ta = box.querySelector('#wos-mem-text50');
        if (ta && document.activeElement !== ta) ta.value = cm.summary || '';
        const modeEl = box.querySelector('#wos-mem-mode50');
        if (modeEl) modeEl.value = c.mode || 'manual';
        const intEl = box.querySelector('#wos-mem-int50');
        if (intEl) intEl.value = String(c.interval ?? 10);
        const ctxEl = box.querySelector('#wos-mem-ctx50');
        if (ctxEl) ctxEl.value = String(c.context ?? 10);
        const lagEl = box.querySelector('#wos-mem-lag50');
        if (lagEl) lagEl.value = String(c.lag ?? 2);
        const srcEl = box.querySelector('#wos-mem-src50');
        if (srcEl) srcEl.value = c.apiSource || 'active';
        const profEl = box.querySelector('#wos-mem-prof50');
        if (profEl) {
            profEl.style.display = c.apiSource === 'profile' ? '' : 'none';
            profEl.value = c.profileId || '';
        }
        const sysEl = box.querySelector('#wos-mem-sys50');
        if (sysEl && document.activeElement !== sysEl) sysEl.value = c.systemPrompt || DEFAULT_SYS;
        const runBtn = box.querySelector('#wos-mem-run50');
        if (runBtn) {
            runBtn.disabled = busy || !c.enabled;
            runBtn.textContent = busy ? '⏳ Resumiendo...' : '▶ Resumir ahora';
        }
    }

    function mountSettings() {
        if (document.getElementById('wos-memory50-panel')) { syncPanel(); return; }
        const anchor = document.getElementById('wos-silent-settings46') || document.getElementById('wos-enabled')?.closest('label');
        if (!anchor) return;

        const box = document.createElement('div');
        box.id = 'wos-memory50-panel';
        box.style.cssText = 'padding:12px;margin:12px 0;border:1px solid #38bdf866;border-radius:12px;display:grid;gap:8px';
        box.innerHTML =
            '<label class="checkbox_label"><input type="checkbox" id="wos-mem-on50"> <b>🧠 WorldOS Memory (independiente)</b></label>' +
            '<small>Funciona incluso si apagas WorldOS arriba, para usar solo memoria sin gastar tokens en segundo plano.</small>' +
            '<textarea id="wos-mem-text50" rows="5" placeholder="El resumen de tu historia aparecerá aquí (también puedes editarlo a mano)..." style="width:100%;resize:vertical"></textarea>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="menu_button" id="wos-mem-run50">▶ Resumir ahora</button>' +
            '<button type="button" class="menu_button" id="wos-mem-save50">💾 Guardar</button>' +
            '<button type="button" class="menu_button" id="wos-mem-clear50">🗑️ Limpiar</button>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:12px">' +
            '<label>Modo<select id="wos-mem-mode50" class="text_pole"><option value="manual">Manual</option><option value="auto">Automático</option><option value="disabled">Desactivado</option></select></label>' +
            '<label>Fuente API<select id="wos-mem-src50" class="text_pole"><option value="active">Conexión activa</option><option value="profile">Perfil dedicado</option></select></label>' +
            '<label>Cada N mensajes<input id="wos-mem-int50" type="number" min="2" max="100" class="text_pole"></label>' +
            '<label>Mensajes a incluir<input id="wos-mem-ctx50" type="number" min="1" max="40" class="text_pole"></label>' +
            '<label>Margen reciente (lag)<input id="wos-mem-lag50" type="number" min="0" max="20" class="text_pole"></label>' +
            '<label>ID Perfil (si dedicado)<input id="wos-mem-prof50" type="text" class="text_pole" placeholder="ID de perfil"></label>' +
            '</div>' +
            '<details style="font-size:12px"><summary>Prompt de resumen (opcional)</summary>' +
            '<textarea id="wos-mem-sys50" rows="4" style="width:100%;margin-top:6px;resize:vertical"></textarea>' +
            '<button type="button" class="menu_button" id="wos-mem-reset50" style="margin-top:4px">Restaurar prompt</button>' +
            '</details>';

        anchor.after(box);

        const saveCfg = () => { host.save(); inject(); syncPanel(); };
        box.querySelector('#wos-mem-on50').onchange = e => { cfg().enabled = !!e.target.checked; saveCfg(); };
        box.querySelector('#wos-mem-mode50').onchange = e => { cfg().mode = e.target.value; saveCfg(); };
        box.querySelector('#wos-mem-src50').onchange = e => { cfg().apiSource = e.target.value; saveCfg(); };
        box.querySelector('#wos-mem-int50').onchange = e => { cfg().interval = Math.max(2, Number(e.target.value) || 10); saveCfg(); };
        box.querySelector('#wos-mem-ctx50').onchange = e => { cfg().context = Math.max(1, Number(e.target.value) || 10); saveCfg(); };
        box.querySelector('#wos-mem-lag50').onchange = e => { cfg().lag = Math.max(0, Number(e.target.value) || 0); saveCfg(); };
        box.querySelector('#wos-mem-prof50').onchange = e => { cfg().profileId = String(e.target.value || '').trim(); saveCfg(); };
        box.querySelector('#wos-mem-sys50').onchange = e => { cfg().systemPrompt = String(e.target.value || '').trim() || DEFAULT_SYS; saveCfg(); };
        box.querySelector('#wos-mem-reset50').onclick = () => { cfg().systemPrompt = DEFAULT_SYS; saveCfg(); };
        box.querySelector('#wos-mem-run50').onclick = () => { void summarize(false); };
        box.querySelector('#wos-mem-save50').onclick = async () => {
            chatMem().summary = String(box.querySelector('#wos-mem-text50').value || '').trim();
            await host.saveMetadata();
            inject();
            host.notice('Memoria guardada.');
        };
        box.querySelector('#wos-mem-clear50').onclick = async () => {
            chatMem().summary = '';
            await host.saveMetadata();
            inject();
            syncPanel();
            host.notice('Memoria limpiada.');
        };
        syncPanel();
    }

    function openModal() {
        const root = host.desktop ? host.desktop() : document.body;
        if (!root) return;
        const old = root.querySelector('dialog[data-mem-modal50]');
        if (old) old.remove();
        const d = document.createElement('dialog');
        d.dataset.memModal50 = '1';
        d.className = 'wos-store';
        d.style.cssText = 'width:min(520px,94vw);max-height:86dvh;padding:14px';
        const c = cfg();
        const cm = chatMem();
        d.innerHTML =
            '<header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
            '<strong>🧠 WorldOS Memory</strong>' +
            '<button type="button" class="wos-btn" data-close>Cerrar</button></header>' +
            '<div style="display:grid;gap:8px">' +
            '<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" data-on> Activar memoria en esta historia</label>' +
            '<label style="font-size:12px">Modo <select data-mode class="wos-btn" style="margin-left:6px"><option value="manual">Manual</option><option value="auto">Automático</option><option value="disabled">Desactivado</option></select></label>' +
            '<textarea data-text rows="8" placeholder="Resumen de la historia (puedes generarlo o editarlo aquí)..." style="width:100%;resize:vertical"></textarea>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="wos-btn wos-btn-primary" data-run>▶ Resumir ahora</button>' +
            '<button type="button" class="wos-btn" data-save>💾 Guardar</button>' +
            '<button type="button" class="wos-btn" data-clear>🗑️ Limpiar</button>' +
            '</div></div>';
        const q = s => d.querySelector(s);
        q('[data-on]').checked = !!c.enabled;
        q('[data-mode]').value = c.mode || 'manual';
        q('[data-text]').value = cm.summary || '';
        q('[data-close]').onclick = () => d.close();
        d.onclose = () => d.remove();
        q('[data-on]').onchange = e => { c.enabled = !!e.target.checked; host.save(); inject(); syncPanel(); };
        q('[data-mode]').onchange = e => { c.mode = e.target.value; host.save(); inject(); syncPanel(); };
        q('[data-run]').onclick = async () => {
            if (!c.enabled) { c.enabled = true; q('[data-on]').checked = true; host.save(); }
            q('[data-run]').disabled = true;
            q('[data-run]').textContent = '⏳ Resumiendo...';
            await summarize(false);
            q('[data-text]').value = chatMem().summary || '';
            q('[data-run]').disabled = false;
            q('[data-run]').textContent = '▶ Resumir ahora';
        };
        q('[data-save]').onclick = async () => {
            chatMem().summary = String(q('[data-text]').value || '').trim();
            await host.saveMetadata();
            inject();
            syncPanel();
            host.notice('Memoria guardada.');
        };
        q('[data-clear]').onclick = async () => {
            chatMem().summary = '';
            q('[data-text]').value = '';
            await host.saveMetadata();
            inject();
            syncPanel();
            host.notice('Memoria limpiada.');
        };
        root.append(d);
        d.showModal();
    }

    function mountDesktopBtn() {
        const root = host.desktop ? host.desktop() : null;
        if (!root) return;
        const top = root.querySelector('.wos-top-right');
        if (!top || top.querySelector('[data-mem-btn50]')) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wos-btn';
        b.dataset.memBtn50 = '1';
        b.textContent = '🧠 Memoria';
        b.title = 'Abrir WorldOS Memory sin salir del escritorio';
        b.onclick = openModal;
        top.prepend(b);
    }

    return Object.freeze({ mountSettings, mountDesktopBtn, openModal, syncPanel, onMessage, inject, summarize });
}
