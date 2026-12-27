<!-- WORLDOS-045-BEGIN -->
# WorldOS-ST 0.4.5 - Resumen

Version: 0.4.5 Creativity. SillyTavern 1.19.1. Usa este resumen al iniciar una conversacion nueva.

## Versiones

- 0.4.0 Foundation: modulos, motor, contexto (saving/balanced/immersive), compactacion, presupuesto.
- 0.4.1 Identity: identidades unidas (I1), fichas (I2), avatares y redibujado (I3).
- 0.4.2 Social Life: ecos de apps (S1), Tinder ampliado (S2), perfiles sociales (S3). Llamadas descartadas.
- 0.4.3 Living World: clima y estado del dia (L1), retratos del narrador (L2), acontecimientos conectados (L3).
- 0.4.4 Exploration: mapa y ubicacion (X1), minimapa y rutas (X2).
- 0.4.5 Creativity: TikTok (C1), RPG d20 y voz del jugador (R1), fichas automaticas e imagen (R2a), periodico (R2b), menu Apps y perfil del mundo (R3), introduccion (C3), cierre (C5).

## Pendiente

- 0.5.0 RPG: equipo con bonus, inventario con categorias, comercios en el mapa.
- Apps del postapocalipsis (radio, refugio). C4 avatares SVG al final.
- Lumiverse, pruebas en tests/, sacar el coordinador antiguo de index.js.

## Metodo

- Un bloque PowerShell 5.1 por etapa (instalar / verificar / revertir), validacion con Node antes de escribir.
- Revertir en orden inverso. Consola: WorldOS<Etapa>.report().
<!-- WORLDOS-045-END -->

<!-- WORLDOS-040-BEGIN -->
# WorldOS-ST 0.4.0 Foundation - Resumen

Version publicada: 0.4.0. Plataforma: SillyTavern 1.19.1.
Usa este resumen al iniciar una conversacion nueva sobre el proyecto.

## Modulos (18)

- adapters/sillytavern.js: contexto, eventos, guardado e inyeccion.
- core/engine.js: interfaz comun (engineE2).
- core/state.js: estado por mensaje y variantes.
- core/identity.js: referencias de personajes.
- core/social.js: vista social, cola y planificacion.
- core/context.js: panel Contexto y modos.
- core/compact.js: unifica reglas de dinero y tiempo.
- core/budget.js: limite total por modo.
- apps/: calendar, tinder, instagram, twitter, social-ui, whatsapp, mail.
- data/: tinder-profiles, social-posts, activities.

## Cadena del prompt del narrador

buildPrompt -> compactE42.compact -> budgetE43.apply -> contextE41.measureMain -> setPrompt.

## Modos de contexto

- saving: 5200 caracteres, 3 nombres sociales, 2 eventos de agenda.
- balanced (predeterminado): 7000, 5, 3.
- immersive: 9500, 8, 4.
- Nunca se recortan estado, misiones, economia, reloj ni mensajes privados.

## Consola

- WorldOS.report(): compactacion y presupuesto.
- WorldOSE42.report() y WorldOSE43.report() por separado.

## Compatibilidad de partidas

- MODULE = worldos_st. Conservar v30, v40, b3, net44, calendar45.
- IDs de Tinder tinder45_0 a tinder45_15. Perfiles nuevos al final.

## Metodo de trabajo

- Un bloque PowerShell 5.1 por etapa, con instalar / verificar / revertir.
- UTF-8 sin BOM, validacion con Node antes de escribir, sin copias automaticas.
- Revertir en orden inverso: E5, E4.3, E4.2, E4.1...

## Pendiente para 0.4.1 Identity

- Actualizar solo partes cambiadas de cada ventana.
- Historial de consumo de contexto por partida.
- Personajes duplicados (Noelia / Prima (Noelia)) con identidades.
- Coordinador de turnos y apps antiguas siguen en index.js.
<!-- WORLDOS-040-END -->

# WorldOS-ST

## Estado del proyecto

- Version objetivo: 0.4.0.
- Etapa documentada: E1.
- Plataforma principal: SillyTavern.
- Compatibilidad con Lumiverse pendiente.
- manifest.json conserva su version hasta E5.

## Arquitectura

- index.js: entrada principal, motor y aplicaciones.
- style.css: estilos compartidos.
- data/tinder-profiles.js: perfiles de Tinder.
- data/social-posts.js: publicaciones iniciales.
- data/activities.js: eventos iniciales.

## Catalogos detectados en E1

- Perfiles: 16.
- Plantillas sociales: 36.
- Actividades: 25.

## Exportaciones

- profiles45: perfiles adultos ficticios.
- templates45: publicaciones por ambientacion.
- activities45: actividades por ambientacion.

## Ambientaciones disponibles

modern, school, magic, fantasy, future.

## Motor existente

- ctx(): contexto de SillyTavern.
- getWorld(): mundo actual.
- currentState(): estado actual.
- stateBefore(i): estado anterior a un mensaje.
- md40(): metadatos sociales del chat.
- clock40(): reloj de la historia.
- person40(): horarios y personalidad.
- avail40(): disponibilidad de un personaje.
- view43(): estado social de la variante activa.
- plan43(): plan de interacciones del turno.
- socialPrompt43(): instrucciones sociales.
- makeTurn43(): aplicar los cambios del turno.
- combined44(): publicaciones y conversaciones.
- saveNet44(): guardar acciones sociales.
- registerApp40(): registrar aplicaciones.
- hooks40.render: funciones de interfaz.

## Compatibilidad de partidas

- Conservar MODULE = worldos_st.
- Conservar los metadatos v30 y v40.
- Conservar el estado b3 de los mensajes.
- Conservar los identificadores tinder45_0 a tinder45_15.
- No reordenar los perfiles existentes.
- Agregar perfiles nuevos al final del catalogo.
- No modificar semillas sociales sin migracion.
- Mantener las variantes de mensajes independientes.

## Preferencias de desarrollo

- Usar PowerShell 5.1.
- Escribir UTF-8 sin BOM.
- Trabajar sobre adjuntos cuando sea posible.
- Evitar lecturas completas repetidas.
- Agrupar pruebas automaticas.
- Validar sintaxis antes de escribir.
- No hacer llamadas de IA para acciones locales.

## Proximas etapas

- E2: API interna y adaptador de plataforma.
- E3: separacion progresiva de aplicaciones.
- E4: rendimiento y presupuesto de contexto.
- E5: validacion final y manifest 0.4.0.
- 0.4.1: identidad y avatares.
- 0.4.2: perfiles sociales y llamadas.
- 0.4.3: mundo vivo y periodico.
- 0.4.4: mapa y exploracion.
- 0.4.5: App Studio, TikTok e introduccion.
- 0.5.0: RPG avanzado.

## Verificacion

E1 incluye pruebas de estructura, sintaxis y vinculos.
La interfaz requiere pruebas dentro de SillyTavern.
Si E1 se revierte, los catalogos pueden quedar presentes
como archivos independientes sin ser importados.


<!-- WORLDOS-E2-BEGIN -->

## Foundation E2

Etapa actual: E2.
Objetivo de publicacion: 0.4.0.

### Modulos incorporados

- adapters/sillytavern.js: acceso a SillyTavern.
- core/state.js: estado y variantes de mensajes.
- core/identity.js: referencias de personajes.
- core/engine.js: interfaz comun de servicios.

### API interna disponible en index.js

- engineE2.version: version de la API interna.
- engineE2.state.currentState()
- engineE2.state.stateBefore(index)
- engineE2.state.initialState(world)
- engineE2.state.normalize(state,world)
- engineE2.state.storeState(message,state)
- engineE2.platform.context()
- engineE2.platform.saveMetadata()
- engineE2.platform.saveChat()
- engineE2.world()
- engineE2.metadata()
- engineE2.apps.register(app,options)
- engineE2.apps.enabled(id)
- engineE2.social.view()
- engineE2.ui.refresh()
- engineE2.on(event,callback)
- engineE2.onHook(type,callback)
- engineE2.identity.reference(source,id)
- engineE2.identity.resolveKnown(reference,links)
- engineE2.diagnostics()

### Reglas de desarrollo

Los nuevos modulos recibiran engineE2 como dependencia.
Evitar gestionar directamente eventos duplicados de ST.
Obtener siempre el contexto vigente de la plataforma.
No guardar referencias obsoletas entre partidas.
No fusionar personajes automaticamente por nombre.
Conservar MODULE, v30, v40, b3 y los IDs de Tinder.

### Estado de la migracion

E1: catalogos independientes.
E2: motor y adaptador inicial.
E3 pendiente: aplicaciones independientes.
E4 pendiente: rendimiento y contexto.
E5 pendiente: validacion general y manifest.

Las llamadas especificas de modelos y la interfaz antigua
todavia requieren migracion progresiva.

<!-- WORLDOS-E2-END -->


<!-- WORLDOS-E31-BEGIN -->

## Foundation E3.1

Etapa actual: E3.1.

### Aplicaciones independientes

- apps/calendar.js: agenda, fechas y actividades.
- apps/tinder.js: perfiles, tandas, matches y DM.

### Integracion

- createCalendarApp(engine,host)
- createTinderApp(engine,host)
- El motor se proporciona mediante engineE2.
- host contiene las dependencias de la interfaz antigua.
- La pagina activa se consulta mediante host.page().
- El escritorio se consulta mediante host.desktop().
- Los catalogos permanecen en data/.
- El coordinador de turnos permanece en index.js.

### Compatibilidad

- Se mantienen los identificadores de Tinder.
- Se conserva calendar45 dentro del estado.
- Se conservan net44, v40 y b3.
- No se migran conversaciones ni partidas.

### Pendiente

- E3.2: Instagram y Twitter.
- E3.3: WhatsApp y Correo.
- E4: rendimiento y contexto.
- E5: publicacion 0.4.0.

<!-- WORLDOS-E31-END -->


<!-- WORLDOS-E32-BEGIN -->

## Foundation E3.2

Etapa actual: E3.2.

### Nuevos modulos

- apps/instagram.js: presentacion de posts.
- apps/twitter.js: presentacion de publicaciones.
- apps/social-ui.js: interfaz social compartida.

### API de las aplicaciones

- createSocialUIE32(engine,host)
- renderInstagramPostE32(options)
- renderTwitterPostE32(options)
- socialUIE32.renderNet44(app,state,view)
- socialUIE32.action44(app,action,id)
- socialUIE32.profile44(app,name,net,view,page)
- socialUIE32.dm44(app,net,view,page,state)

### Compatibilidad

- net44 sigue almacenado en los metadatos del chat.
- Se mantiene el formato de las publicaciones.
- Se conservan comentarios, likes y mensajes privados.
- combined44 se resuelve dinamicamente.
- La generacion de publicaciones iniciales sigue en D45.
- El motor narrativo y su presupuesto permanecen intactos.
- Se reutilizan los estilos existentes.

### Pendiente

- E3.3: WhatsApp, correo y servicios sociales.
- E4: rendimiento y presupuesto de contexto.
- E5: revision general y manifest 0.4.0.

<!-- WORLDOS-E32-END -->


<!-- WORLDOS-E33-BEGIN -->

## Foundation E3.3

Etapa actual: E3.3.

### Modulos incorporados

- core/social.js: historial y planificacion social.
- apps/whatsapp.js: conversaciones y estados.
- apps/mail.js: bandeja y redaccion.

### Servicios

- createSocialServiceE33(engine,host)
- createWhatsAppE33(engine,host)
- createMailE33(engine,host)
- communicationsE33.view43(state,end)
- communicationsE33.plan43(state,end,target)
- communicationsE33.outgoing43(app,name,text,subject,view)
- communicationsE33.socialPrompt43(plan)
- whatsappE33.waScreen43(state,view)
- mailE33.mailScreen43(state,view)

### Compatibilidad

- Se mantiene la estructura de v40, sent43 y flags43.
- Se mantiene b3 en los mensajes de la historia.
- La vista social conserva las ampliaciones C y D.
- Las aplicaciones consultan la pagina del chat actual.
- Se conserva la cola de mensajes diferidos.
- Se conservan los limites sociales de B3.
- El coordinador de turnos sigue en index.js.

### Pendiente

- E4: rendimiento y presupuesto de contexto.
- E5: cierre de la version 0.4.0.
- 0.4.1: personajes e identidades compartidas.

<!-- WORLDOS-E33-END -->


<!-- WORLDOS-E41-BEGIN -->

## Foundation E4.1

Etapa actual: E4.1.

- core/context.js: control del contexto adicional.
- Configuracion por chat: contextModeE41.
- Modos: saving, balanced, immersive.
- Modo inicial: balanced.
- Estimacion local: 3.5 caracteres por token.
- No requiere llamadas adicionales al modelo.
- El presupuesto secundario excluye inventario y misiones.
- Las interacciones pendientes conservan su contenido.
- Los cambios visuales afectan a las seis apps principales.

### Servicios

- contextE41.currentMode()
- contextE41.policy()
- contextE41.snapshot()
- contextE41.tune(plan)
- contextE41.memoryPlan(plan)
- contextE41.recent(records)
- contextE41.measureMain(text)
- contextE41.measureProfile(messages)
- contextE41.visible(app)
- contextE41.open()

### Pendiente

- E4.2: compactar las instrucciones del narrador.
- E4.2: presupuesto general de informacion adicional.
- E5: comprobacion y cierre de version.

<!-- WORLDOS-E41-END -->


<!-- WORLDOS-E42-BEGIN -->

## Foundation E4.2

- core/compact.js: unifica instrucciones heredadas.
- Quita money del ejemplo cuando existe la regla de economy.
- Usa clock en el ejemplo cuando existe la regla de clock.
- Elimina lineas repetidas de 40 caracteres o mas.
- Se aplica al narrador y al perfil secundario.
- El panel Contexto mide el texto ya compactado.
- Consola: WorldOSE42.report() muestra antes y despues.
- Pendiente: limite global del contexto con el texto real.

<!-- WORLDOS-E42-END -->


<!-- WORLDOS-E43-BEGIN -->

## Foundation E4.3

- core/budget.js: limite total del contexto adicional.
- Limites: saving 5200, balanced 7000, immersive 9500 caracteres.
- Nombres en redes por modo: 3, 5, 8. Agenda por modo: 2, 3, 4.
- Excluye el nombre del mundo de la lista de personas.
- Retira la regla duplicada de apps.events.
- Orden de retirada: redes, logros, diario, noticias.
- Nunca retira estado, misiones, economia, reloj ni privados.
- Consola: WorldOSE43.report().
- Pendiente 0.4.1: personajes duplicados (Noelia / Prima (Noelia)).

<!-- WORLDOS-E43-END -->


<!-- WORLDOS-I1-BEGIN -->

## 0.4.1 I1 Identidades

- core/identity-links.js: uniones de personajes confirmadas.
- Metadatos por chat: identityI1.links {alias: canonico} y identityI1.rejected.
- Deteccion: patron Rol (Nombre) frente a Nombre, sin acentos.
- stateSummary y makeTurn43 reciben el estado unido.
- Los cambios del narrador a un alias van al canonico (chars y cast).
- Al unir: nombre largo y valor mas alto de cada estadistica.
- Estado nuevo guarda aliasesI1 para poder deshacer.
- Mensajes anteriores sin modificar.
- Consola: WorldOSI1.report() y WorldOSI1.open().
- Pendiente: I2 Personajes 2.0, I3 rendimiento.

<!-- WORLDOS-I1-END -->


<!-- WORLDOS-I2-BEGIN -->

## 0.4.1 I2 Personajes 2.0

- core/characters.js: fichas de personaje por partida.
- Metadatos por chat: charactersI2.sheets {nombre canonico: ficha}.
- Campos: avatar (emoji), color, occupation, appearance, personality, bio, send.
- Limites: 80 / 300 / 200 / 500 caracteres. Maximo 60 fichas.
- Prompt: una linea tras stateSummary, personajes en escena primero.
- Limite de la linea por modo: saving 400, balanced 900, immersive 1600.
- Los alias unidos por I1 guardan en el nombre canonico.
- El perfil secundario no recibe las fichas.
- Consola: WorldOSI2.report() y WorldOSI2.open().
- Pendiente I3: avatares en WhatsApp y Personajes, redibujado selectivo, historial de consumo.

<!-- WORLDOS-I2-END -->


<!-- WORLDOS-I3-BEGIN -->

## 0.4.1 I3 Rendimiento y avatares

- core/presence.js: avatares, redibujado selectivo e historial.
- WhatsApp y Correo reciben avatarWaI3 / avatarMailI3 en lugar de av40.
- setHtmlI3 omite reescribir WhatsApp y Correo si el HTML no cambio.
- Ventana Personajes: decoracion tras renderizar, sin cambiar su codigo.
- Metadatos por chat: historyI3 (ultimas 50 respuestas).
- Consola: WorldOSI3.report().
- manifest.json: 0.4.1.

<!-- WORLDOS-I3-END -->


<!-- WORLDOS-S1-BEGIN -->

## 0.4.2 S1 Ecos de las apps

- core/echoes.js: un eco opcional por turno hacia el narrador.
- Fuentes: WhatsApp, estados, Tinder (DM), Instagram, Twitter, Correo (no spam) en 6 h; agenda en 3 h.
- Frecuencia: saving cada 3 turnos, balanced cada 2, immersive cada turno.
- Prioridad: agenda > privados > redes > correo. Maximo 2 turnos por eco.
- Agenda leida de state.calendar45 (calendar45 vive dentro de D45).
- Metadatos por chat: echoS1.enabled.
- Consola: WorldOSS1.report(), WorldOSS1.on(), WorldOSS1.off().

<!-- WORLDOS-S1-END -->


<!-- WORLDOS-S2-BEGIN -->

## 0.4.2 S2 Tinder ampliado

- data/tinder-details.js: ocupacion, aspecto y fotos por id (tinder45_N).
- apps/tinder-plus.js: decoracion de la tarjeta, boton Pedir su numero y prompt.
- Pedir numero: minimo 2 mensajes de cada uno.
- Paso a WhatsApp: hilo en v40.threads[nombre] con id tinwa_<perfil>.
- Crea ficha en charactersI2 si no existia.
- Metadatos por chat: tinderS2.contacts {perfil: nombre}.
- Prompt: maximo 2 matches con charla en 6 h o ya contactos, sin ficha propia.
- Limite por modo: saving 250, balanced 450, immersive 700.
- Consola: WorldOSS2.report().

<!-- WORLDOS-S2-END -->


<!-- WORLDOS-S3-BEGIN -->

## 0.4.2 S3 Perfiles sociales y contactos

- apps/social-profiles.js: fichas en perfiles de Instagram/Twitter y cabecera de WhatsApp.
- Decoracion tras renderizar (.wos-igprof40, article.wos-ig40/.wos-x40, .wos-wachat40 .wos-head40).
- Prompt: ultima publicacion propia en 6 h, como publica, maximo 2 turnos.
- Llamadas descartadas del plan por decision del usuario.
- Consola: WorldOSS3.report().
- manifest.json: 0.4.2. Cierra 0.4.2 Social Life.

<!-- WORLDOS-S3-END -->


<!-- WORLDOS-L1-BEGIN -->

## 0.4.3 L1 Mundo vivo

- core/living.js: clima diario, estado del dia y periodico.
- Clima determinista por chat y dia; estaciones del hemisferio norte.
- Estado del dia solo para fichas con send=true.
- Prompt: una linea; personajes por modo: saving 1, balanced 3, immersive 6.
- Periodico: feeds.news, feeds.events con publicity=true y calendar45 a 7 dias.
- Metadatos por chat: livingL1.enabled.
- Correccion S2: tinderRefL1 expone tinderAppE31 desde D45 (antes inaccesible).
- Consola: WorldOSL1.report(), .on(), .off(), .paper().
- Pendiente L2: acontecimientos conectados y manifest 0.4.3.

<!-- WORLDOS-L1-END -->


<!-- WORLDOS-L2-BEGIN -->

## 0.4.3 L2 Retratos vivos

- core/portraits.js: retratos creados por el narrador.
- Campo opcional del bloque wos: looks {Nombre:{emoji,desc,mood}}.
- makeTurn43 recibe el bloque sin looks; los retratos van a metadatos.
- Metadatos por chat: portraitsL2.people y portraitsL2.enabled. No dependen del swipe.
- Regla en formatSpec: si faltan retratos o cada 4/2/1 turnos segun modo.
- Retratos de personajes en escena hacia el narrador: 300/600/1000 caracteres.
- Ventana Personajes: emoji, frase de estado y tarjeta al hacer clic.
- La ficha manual (I2) tiene prioridad en el avatar.
- Consola: WorldOSL2.report(), .open(nombre), .on(), .off().
- Pendiente L3: acontecimientos conectados y manifest 0.4.3.

<!-- WORLDOS-L2-END -->


<!-- WORLDOS-L3-BEGIN -->

## 0.4.3 L3 Acontecimientos conectados

- core/links.js: consecuencias entre apps.
- Clima (livingL1.weather) + evento al aire libre en 48 h: tormenta/nieve = posible cancelacion; lluvia = se desluce.
- Noticias importance>=3 y eventos publicos importance>=4 -> comentario opcional en Twitter.
- Evento iniciado en las ultimas 3 h -> comentario opcional por WhatsApp.
- Un acontecimiento por turno: saving cada 4, balanced cada 2, immersive cada turno.
- Metadatos por chat: linksL3.offers (maximo 2 turnos por acontecimiento) y linksL3.enabled.
- Calendario: prevision junto a eventos de los proximos 7 dias.
- Consola: WorldOSL3.report(), .on(), .off().
- manifest.json: 0.4.3. Cierra 0.4.3 Living World.

<!-- WORLDOS-L3-END -->


<!-- WORLDOS-X1-BEGIN -->

## 0.4.4 X1 Mapa

- core/map.js: lugares, ubicacion del jugador y minutos a pie (rejilla 12x8, posicion fija por chat y nombre).
- Campos opcionales del bloque wos: here y places. Se retiran antes de makeTurn43.
- Metadatos por chat: mapX1.places, mapX1.here, mapX1.enabled. Maximo 60 lugares.
- Regla: si falta ubicacion o cada 4/2/1 turnos. Cercanos al narrador: 2/4/6.
- Correccion: calendarRefX1 + calStateX1 dan a S1, L1, L3 y X1 la agenda generada por D45.
- Consola: WorldOSX1.report(), .open(), .on(), .off().
- Pendiente X2: minimapa en Historia, rutas y manifest 0.4.4.

<!-- WORLDOS-X1-END -->


<!-- WORLDOS-X2-BEGIN -->

## 0.4.4 X2 Minimapa y rutas

- core/map-routes.js: minimapa en la ventana Historia y rutas con paradas.
- Minimapa: overlay en .wos-win de Historia; se redibuja solo si cambian lugares o ubicacion.
- Metadatos por chat: mapX2.mini (mostrar u ocultar).
- Ruta: hasta 5 paradas; escribe la accion en Historia sin enviarla.
- Consola: WorldOSX2.report(), .route(), .mini(true|false).
- manifest.json: 0.4.4. Cierra 0.4.4 Exploration.

<!-- WORLDOS-X2-END -->


<!-- WORLDOS-C1-BEGIN -->

## 0.4.5 C1 TikTok

- apps/tiktok.js: videos cortos como dialogo (boton en la barra superior).
- Campo opcional del bloque wos: clips [{author,emoji,text,likes}], max. 2 por turno. Se retira antes de makeTurn43.
- Metadatos por chat: tiktokC1.clips (ultimos 60), tiktokC1.offers, tiktokC1.enabled.
- Regla cada 4/2/1 turnos. Video propio del jugador hacia el narrador 6 h, max. 2 turnos.
- Consola: WorldOSC1.report(), .open(), .on(), .off().
- Pendiente 0.4.5: App Studio 2.0, introduccion mejorada, avatares vectoriales.

<!-- WORLDOS-C1-END -->


<!-- WORLDOS-R1-BEGIN -->

## R1 RPG y voz del jugador

- core/rpg.js: atributos FUE/AGI/MEN/CAR (base 3), nivel por XP (50*L*(L+1)), salud 100+10/nivel, energia 0-100.
- Estado por mensaje: state.rpgR1 {xp,hp,en,skills,cond,log}. Sigue swipes y regeneraciones.
- Puntos de atributo: metadatos rpgR1.allocs (1+nivel puntos). rpgR1.enabled, rpgR1.voice.
- d20 determinista por chat y turno; el narrador lo usa y la extension verifica la cuenta en el registro.
- Campo opcional del bloque wos: rpg {xp,hp,en,skills,cond,cure,check}. Limites: xp 0-60, hp +-50, en +-40.
- Regla de voz del jugador en stateSummary (llega al narrador tambien en modo perfil).
- Consola: WorldOSR1.report(), .open(), .on(), .off(), .voice(true|false).
- Pendiente R2: apps por tipo de mundo, menu Apps, emoji de respaldo en retratos.

<!-- WORLDOS-R1-END -->


<!-- WORLDOS-R2-BEGIN -->

## R2a Fichas automaticas

- core/autofill.js: el narrador rellena charactersI2.sheets via looks (occupation, appearance, personality, bio, emoji).
- autoR2.filled registra lo escrito por el narrador; si el usuario cambia un campo, queda fijado.
- autoR2.images: imagen por personaje (256 px, max. 40). Tarjeta con imagen grande al pulsar en Personajes.
- Consola: WorldOSR2.report(), .open(nombre), .on(), .off().
- Pendiente R2b: periodico con estilo de diario.

<!-- WORLDOS-R2-END -->


<!-- WORLDOS-R2B-BEGIN -->

## R2b Periodico

- core/paper.js: periodico con estilo de diario. Sustituye el onclick del boton de L1.
- Datos: livingL1.paper (noticias, eventos publicos, agenda, clima). Nombre segun tipo de mundo o world.paper.
- Consola: WorldOSR2b.paper(), .model().

<!-- WORLDOS-R2B-END -->


<!-- WORLDOS-R3-BEGIN -->

## R3 Menu de apps y perfil del mundo

- core/apps-menu.js: agrupa los botones de WorldOS en el menu Apps de la barra superior.
- Tipo de mundo detectado o elegido (metadatos appsR3.kind). Aplicar perfil apaga TikTok en postapocaliptico y medieval.
- Apps antiguas (Tinder, Instagram, Twitter, WhatsApp, Correo): recomendacion y acceso a la Tienda (store20).
- Consola: WorldOSR3.report(), .apply(), .kind(tipo).

<!-- WORLDOS-R3-END -->


<!-- WORLDOS-C3-BEGIN -->

## 0.4.5 C3 Introduccion

- core/intro.js: asistente al empezar partida (chat de 2 mensajes o menos, una vez por sesion).
- Metadatos por chat: introC3 {name,desc,goal,tone,done}. Personaje y tono van a stateSummary.
- Usa contextE41.setMode y appsR3.setKind. Boton en el menu Apps.
- Consola: WorldOSC3.report(), .open().

<!-- WORLDOS-C3-END -->

<!-- WORLDOS-SP46-FIX1-BEGIN -->
## 0.4.6 en desarrollo - Silent Pocket FIX1

- core/silent-pocket.js.
- Silent global mediante settings().silent46.
- Por defecto activo.
- Limpieza de la inyeccion de WorldOS.
- Bloqueo de start43, processMessage y seed20 en Silent.
- Esperar y sugerencias de App Studio pausadas en Silent.
- No interpreta automaticamente la narracion.
- No modifica el preset guardado.
- Boton + y menu movil inferior.
- Ajustes de viewport, teclado, dialogos y navegacion.
- Escritorio de PC conserva sus ventanas.
- Diagnostico: WorldOS46.report().
- Pendiente comprobar en navegador y auditar otros generadores.
- Pendientes tabletas anchas y avatares SVG.
- Manifest permanece en 0.4.5 hasta el cierre.
<!-- WORLDOS-SP46-FIX1-END -->
