// WorldOS-ST - Script de pruebas automaticas (Node.js)
// Uso: node tests/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
let passed = 0;
let failed = 0;

function ok(msg) {
  passed++;
  console.log('  [OK]', msg);
}
function fail(msg) {
  failed++;
  console.error('  [FAIL]', msg);
}

function walkJs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJs(full, out);
    else if (ent.name.endsWith('.js')) out.push(full);
  }
  return out;
}

console.log('=== WorldOS-ST: Verificacion automatica ===\n');

// 1. manifest.json
try {
  const mPath = path.join(ROOT, 'manifest.json');
  const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
  if (m.display_name && m.js && m.css && m.version) {
    ok(`manifest.json valido (v${m.version})`);
  } else {
    fail('manifest.json incompleto');
  }
  for (const f of [m.js, m.css]) {
    if (fs.existsSync(path.join(ROOT, f))) ok(`Archivo principal existe: ${f}`);
    else fail(`Falta archivo principal: ${f}`);
  }
} catch (e) {
  fail('Error leyendo manifest.json: ' + e.message);
}

// 2. Sintaxis de todos los .js
const jsFiles = walkJs(ROOT);
let syntaxErrors = 0;
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (e) {
    syntaxErrors++;
    fail(`Error de sintaxis en ${path.relative(ROOT, file)}: ${e.stderr?.toString().trim() || e.message}`);
  }
}
if (syntaxErrors === 0) ok(`Sintaxis valida en ${jsFiles.length} archivos .js`);

// 3. Imports relativos en index.js
try {
  const idx = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8');
  const re = /import\s+[^'"\n]+\s+from\s+['"](\.\/[^'"]+)['"]/g;
  let m, missing = 0, total = 0;
  while ((m = re.exec(idx)) !== null) {
    total++;
    const target = path.join(ROOT, m[1]);
    if (!fs.existsSync(target)) {
      missing++;
      fail(`Import roto en index.js: ${m[1]}`);
    }
  }
  if (missing === 0) ok(`Todos los imports de index.js resuelven (${total} modulos)`);
} catch (e) {
  fail('Error revisando imports de index.js: ' + e.message);
}

// 4. Comprobaciones de modulos clave 0.4.6 - 0.5.0
const checks = [
  ['core/apps-menu.js', 'neutral:', 'Perfil Basico / Neutral por defecto'],
  ['core/silent-pocket.js', 'showDiagnostic', 'Diagnostico Silent Engine en modal'],
  ['core/map-routes.js', 's.mini===true', 'Minimapa desactivado por defecto en Historia'],
  ['core/rpg.js', 'drawShop', 'RPG con Equipo, Inventario y Comercios'],
  ['core/survival.js', 'createSurvival50', 'Modulo Supervivencia, Radio y Refugio'],
  ['core/characters.js', 'manualPhoto', 'Prioridad de foto manual en fichas'],
  ['core/memory.js', 'createMemory50', 'Modulo WorldOS Memory independiente'],
  ['core/wos-system-ui.js', 'createSystemUi50', 'Modulo WorldOS System UI independiente'],
  ['core/groups.js', 'createGroups50', 'Modulo WorldOS Groups para chats grupales'],
];
for (const [rel, needle, label] of checks) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail(`Falta ${rel}`);
    continue;
  }
  const txt = fs.readFileSync(full, 'utf8');
  if (txt.includes(needle)) ok(label);
  else fail(`No se encontro '${needle}' en ${rel}`);
}

try {
  const {default:assert}=await import('node:assert/strict');
  const {canSwipe50,promptRows50,isHome50}=await import('../core/wos-system-ui.js');
  const {activeMembers50,createGroups50}=await import('../core/groups.js');
  const home={chat:[{is_system:false}]};
  assert.equal(isHome50(home,true),true);assert.equal(isHome50(home,false),false);
  assert.equal(isHome50({...home,characterId:0},true),false);
  assert.equal(isHome50({...home,groupId:0},true),false);
  ok('Galería: bienvenida con saludo y exclusión de chats');
  assert.equal(canSwipe50({swipes:['a'],swipe_id:0}),false);
  assert.equal(canSwipe50({swipes:['a','b'],swipe_id:0}),true);
  assert.equal(canSwipe50({swipes:['a','b'],swipe_id:2}),false);
  ok('Swipe: límites y última variante');
  const rows=promptRows50([{mesId:0,rawPrompt:[{role:'system',content:'hola'}]}],[{}]);
  assert.equal(rows[0][1],'hola');assert.match(promptRows50([],[]).source,/Solo historial/);
  ok('Desglose: prompt registrado e historial sin registro');
  const c={groupId:0,groups:[{id:'0',members:['a','b','c'],disabled_members:['a']}],characters:['a','b','c'].map(avatar=>({avatar,name:avatar})),chat:[]};
  assert.deepEqual(activeMembers50(c).map(m=>m.avatar),['b','c']);
  const calls=[],listeners={},settings={groups50:{enabled:true,mode:'unified',dynamicBg:false}};
  c.generate=async(...args)=>calls.push(args);c.swipe={show(){},hide(){}};
  globalThis.document={getElementById:()=>null,querySelector:()=>({value:'hola'}),addEventListener:(k,fn)=>listeners[k]=fn};
  let slot='';createGroups50({ctx:()=>c,busy:()=>false,settings:()=>settings,background(){},setPrompt:(k,v)=>slot=v}).start();
  const event={type:'click',target:{closest:()=>true},preventDefault(){},stopImmediatePropagation(){}};
  await listeners.click(event);assert.deepEqual(calls,[['normal',{force_chid:1}]]);assert.equal(slot,'');
  settings.groups50.mode='classic';await listeners.click(event);assert.equal(calls.length,1);delete globalThis.document;
  ok('Grupos: envío único, exclusiones, limpieza y modo clásico');
  const entry=fs.readFileSync(path.join(ROOT,'index.js'),'utf8');
  assert.match(entry,/startSystem50\(c,ev\);/);assert.match(entry,/function genCardCharProfile50/);
  assert.doesNotMatch(entry.match(/const dock50=.*;/)[0],/actions/);
  ok('Integración: arranque, ficha IA y dock neutral');
} catch(error){fail(String(error.stack||error));}

try{
  const {default:assert}=await import('node:assert/strict');
  const {localLore51,createLore51}=await import('../core/lore.js');
  const {createGroups50}=await import('../core/groups.js');
  const entry={world:'Ciudad',uid:0,key:['Policía'],content:'Contenido privado',constant:false};
  assert.deepEqual(localLore51([entry],'¡Llegaron los puercos judiciales!').related,[entry]);
  assert.equal(localLore51([entry],'Los puercos de la granja').related.length,0);
  assert.equal(localLore51([entry],'POLICIA').exact.length,1);
  ok('Lore: alias con contexto, acentos y falso positivo');
  const settings={silent46:true,lore51:{enabled:true,profile:'p'},groups50:{enabled:true,dynamicBg:true,minutes:2}};
  let requests=0,sent='',wall='',delay,callback;
  const c={getCurrentChatId:()=>1,chat:[{is_user:true,mes:'los puercos judiciales'}],ConnectionManagerRequestService:{getSupportedProfiles:()=>[{id:'p'}],sendRequest:async(p,m)=>{requests++;sent=JSON.stringify(m);return '[0]';}}};
  const host={ctx:()=>c,settings:()=>settings,background:(k,url)=>wall=url,getMemberPhoto:()=>''};
  globalThis.document={getElementById:()=>null};
  const lore=createLore51(host);
  async function run(dry=false){const data={globalLore:[entry,{...entry,disable:true}]};lore.begin('normal',{},dry);await lore.scan(data);assert.equal(data.globalLore[1].constant,false);return data.globalLore[0].constant;}
  assert.equal(await run(),true);assert.equal(entry.constant,false);
  c.chat[0].mes='Llegaron los de uniforme';assert.equal(await run(),false);assert.equal(requests,0);
  settings.silent46=false;assert.equal(await run(true),false);assert.equal(requests,0);
  assert.equal(await run(),true);assert.equal(await run(),true);assert.equal(requests,1);assert.ok(!sent.includes(entry.content));
  c.chat.push({is_user:true,mes:'Otra escena'});assert.equal(await run(),false);assert.equal(requests,1);
  ok('Lore: Silent, simulación, caché, privacidad del índice y pausa');
  Object.assign(c,{groupId:'g',groups:[{id:'g',members:['a','b']}],characters:[{avatar:'a'},{avatar:'b'}]});
  const original=globalThis.setInterval,clear=globalThis.clearInterval;
  try{
    globalThis.setInterval=(fn,ms)=>{callback=fn;delay=ms;return 42;};globalThis.clearInterval=()=>callback=null;
    const group=createGroups50(host);await group.rotateBg();assert.equal(delay,120000);assert.equal(wall,'/characters/a');
    callback();assert.equal(wall,'/characters/b');settings.groups50.minutes=0;await group.rotateBg();assert.equal(callback,null);
    c.groupId=null;await group.rotateBg();assert.equal(wall,'');
  }finally{globalThis.setInterval=original;globalThis.clearInterval=clear;}
  ok('Grupos: intervalo, rotación y limpieza al salir');
  assert.match(fs.readFileSync(path.join(ROOT,'index.js'),'utf8'),/lore51.start\(\)/);
  assert.match(fs.readFileSync(path.join(ROOT,'style.css'),'utf8'),/wos-glass51 body #wos-desktop/);
  ok('WorldOS System: montaje de Lore y estilos inmersivos');
}catch(err){fail(String(err.stack||err));}finally{delete globalThis.document;}
try{
 const {default:a}=await import('node:assert/strict');
 const {mode52,setMode52}=await import('../core/mini.js');
 const {createSilentPocket46}=await import('../core/silent-pocket.js');
 const modules={memory50:{enabled:true},lore51:{enabled:true},systemUi50:{enabled:true},groups50:{enabled:true},windows:{clock:{left:'10px'}}};
 const cfg=structuredClone(modules),p=createSilentPocket46({settings:()=>cfg,clearPrompt:()=>{}});
 a.equal(mode52(cfg),'full');setMode52(cfg,'mini');a.equal(mode52(cfg),'mini');
 cfg.silentRules46={allowNarrator:true,allowAutoState:true,allowSeed:true,allowStudio:true};
 a.equal(p.allowNarrator(),false);for(const kind of ['turn','process','studio','seed'])a.equal(p.block(kind),true);
 cfg.silent46=false;a.equal(p.allowNarrator(),true);a.equal(p.block('turn'),false);
 cfg.silentRules46.allowNarrator=false;a.equal(p.allowNarrator(),false);a.equal(p.block('turn'),false);
 ok('Silent: permisos independientes y bloqueo prioritario');
 cfg.silentRules46.allowNarrator=true;setMode52(cfg,'off');a.equal(mode52(cfg),'off');a.equal(p.allowNarrator(),false);
 for(const kind of ['turn','process','studio','seed'])a.equal(p.block(kind),true);
 setMode52(cfg,'full');a.equal(mode52(cfg),'full');a.equal(p.allowNarrator(),true);
 for(const [k,v] of Object.entries(modules))a.deepEqual(cfg[k],v);
 ok('Mini, apagado y completo conservan módulos y ventanas');
}catch(err){fail(String(err.stack||err));}
console.log(`\nResultado: ${passed} OK, ${failed} fallos.`);
process.exit(failed ? 1 : 0);
