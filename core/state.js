// WorldOS-ST E2 - State service

export function createStateService({ctx,getWorld,MODULE,clone}){

// E2 ORIGINAL STATE BEGIN
function initialState(world) {
    const st = {
        time: world.time?.start || '',
        money: Number(world.currency?.start) || 0,
        ledger: [],
        world: {},
        chars: {},
        actions: Array.isArray(world.actions) ? world.actions.slice(0, 4) : [],
        turn: 0,
    };
    for (const d of world.worldStats || []) st.world[d.key] = d.start ?? (d.type === 'label' ? '—' : 0);
    for (const ch of world.charStats?.characters || []) {
        st.chars[ch.name] = {};
        for (const k of world.charStats.keys || []) st.chars[ch.name][k.key] = ch.stats?.[k.key] ?? k.start ?? 0;
    }
    return st;
}

function normalize(state, world) {
    const base = initialState(world);
    const st = { ...base, ...state };
    st.world = { ...base.world, ...(state.world || {}) };
    st.chars = { ...base.chars, ...(state.chars || {}) };
    if (!Array.isArray(st.ledger)) st.ledger = [];
    if (!Array.isArray(st.actions)) st.actions = [];
    return st;
}

/** Estado justo antes del mensaje idx (sin incluirlo). */
function stateBefore(idx) {
    const c = ctx();
    const world = getWorld();
    const chat = c.chat || [];
    for (let i = Math.min(idx, chat.length) - 1; i >= 0; i--) {
        const s = chat[i]?.extra?.[MODULE]?.state;
        if (s) return normalize(clone(s), world);
    }
    return initialState(world);
}

function currentState() { return stateBefore((ctx().chat || []).length); }
// E2 ORIGINAL STATE END

// E2 ORIGINAL STORAGE BEGIN
function storeState(msg, state) {
    msg.extra = msg.extra || {};
    msg.extra[MODULE] = { state };
    const sid = msg.swipe_id ?? 0;
    if (Array.isArray(msg.swipe_info) && msg.swipe_info[sid]) {
        msg.swipe_info[sid].extra = msg.swipe_info[sid].extra || {};
        msg.swipe_info[sid].extra[MODULE] = { state: clone(state) };
    }
}
// E2 ORIGINAL STORAGE END

return Object.freeze({
    initialState,
    normalize,
    stateBefore,
    currentState,
    storeState
});
}
