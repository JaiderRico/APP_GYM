# Cómo modificar Mi Progreso (guía para Claude u otra persona)

## ⚠️ Qué apps se actualizan (desde 2026-12-21)
- **Mi Progreso** (Jaider): siempre. **Mi Progreso Ella**: volvió a actualizarse en **8.7.21** porque Jaider lo pidió; solo cuando él diga que un
  cambio es también para ella. **Mi Progreso Libre** sigue obsoleta en 8.6.29.
- `mp.py extraer/publicar` exigen que la versión base tenga la APK de todas las de `mp.APPS`: para publicar solo la de Jaider, reduce `mp.APPS` a
  `{'jaider': ...}`. La de Ella se arma desde **su** última APK (`subir_version('ella', vieja, nueva)` + `armar('ella', apk_vieja, destino)`).
  La app de Ella busca entre los últimos 20 Releases el más nuevo que traiga su APK, así que se puede publicar solo la de Jaider.
- 2026-12-21: después de 8.7.22 Jaider pidió **no hacer nada más en la de Ella** hasta que él lo diga.

## 📱 Versión para iPhone (web app, desde 2026-12-08)
Jaider pidió una versión para **otra persona con iPhone**. No hay .ipa (exigiría cuenta de Apple Developer): es una **web app**
en GitHub Pages, **https://jaiderrico.github.io/APP_GYM/**, que se instala desde Safari (Compartir → Agregar a inicio).
- **Base**: la app libre (`publica/v8.6.29/…apk` → `assets/index.html`). No trae nada de la app de Jaider (8.6.30+).
- **Armar**: `python3 herramientas/web_iphone.py` → deja el sitio en `web/` (index.html, sw.js, manifest, íconos, version.json).
  Hace: el script principal pasa de `(() => {…})();` a `window.__mpStart=() => {…};`, pega `herramientas/web_iphone/boot.js`
  en `<head>`, pega `fuente/web_iphone.js` justo antes del último `initV7();` (después de publica.js), cambia el título y el
  texto de compartir (enlace Android + iPhone). Si falla diciendo que no encontró un texto, cambió la base: ajusta `armar()`.
- **Publicar**: commit de `web/` + push a main → workflow **Publicar web iPhone** copia `web/` a la rama `gh-pages` y activa
  Pages (si el token no puede, Jaider lo hace una vez: Settings → Pages → Deploy from a branch → gh-pages / root).
  La app se actualiza sola: `sw.js` pide la página a internet primero (caché `mp-web-<base>-<huella>`), sin internet usa la caché.
- **Código de ingreso** (`boot.js`): solo entra con un código de persona `PE-XXXX-XXXX` (Jaider lo crea en su app → Ajustes →
  👥 Personas; mejor con app «libre»). Se valida con `verify_code` (app:'ella'); se rechazan Ella/prueba y el código de
  administrador (sin `name`). Se guarda en `localStorage mp_web_gate_v1 {code,name,user,app,perms,expiresAt,verifiedAt}`;
  revisa al abrir, al volver (si pasaron 6 h) y cada 6 h; desactivado o vencido → pantalla de código otra vez (los datos NO se
  borran). Sin internet entra si la última revisión tiene < 7 días. También llena `mp_pro_v1` (persona) para que la libre quede
  "conectada con Jaider" con los permisos de ese código (chat, IA, copia en la nube… lo que Jaider active en Personas).
  Ajustes → Info → «Cerrar sesión en este teléfono» borra solo el código.
- **Fotos**: Safari deja ~5 MB en localStorage, así que `boot.js` define `window.NativeStore` solo con
  `savePhoto/loadPhoto/deletePhoto` (memoria + IndexedDB `mp_web`/`fotos`, se cargan antes de arrancar). Ids `__…` y `kv_…`
  devuelven false (son de Android). Sin `saveData`, así que `IN_APK` sigue en false y los datos van en localStorage como en la web.
- **Cuestionario** (`fuente/web_iphone.js`, envuelve `pubShowOnboarding/pubRender/pubNext/pubBuildPlan/pubApplyPlan/pubFinish`):
  `PUB_STEPS` = hi, name, perfil (sexo, edad, estatura, peso), goal, level, rutina (propia/app), mirutina (días + ejercicios,
  una línea cada uno, «4x8-10» o «4 series de 8»; nombre igual al catálogo o se crea con `createCustomExercise`), days/place/prio/
  tiempo (solo si la arma la app; tiempo = tope de ejercicios 4/5/6/8), evitar (rodilla → sin `cuad2`, espalda baja → sin
  `bisagra`, hombro → sin `hombro`; texto de ejercicios que no quiere), secciones, creatina, done. Guarda en
  `data.settings.publica`: `mwSexo, mwEdad, mwTalla, mwPeso, mwRutina, mwMr {1..7:{on,title,text}}, mwTiempo, mwAvoid, mwNoEx,
  mwSec {food, body, photos, prs, warmup, tips, screen}, mwGoalsAuto`. Al terminar: peso de hoy en `bodyWeights` y, si no
  tenía metas, `nutritionGoals` (Mifflin-St Jeor × 1,35/1,45/1,55 según días; músculo +7 %/2 g·kg, fuerza +5 %/1,8, grasa −15 %/2,2).
- **Secciones** (`mwApply`, al arrancar y al guardar): clases `mw-no-<sección>` en `<body>` (Comida fuera de la barra y `go('food')`
  → Resumen; Peso/medidas y Fotos escondidos; `celebrate` apagado sin récords; consejo del día; calentamiento →
  `WARMUP_PREF_KEY`; pantalla → `data.settings.screen`; recordatorio de fotos y medidas = body||photos).
- **Rutina desde fotos** (2026-12-08): en el paso «Tu rutina» botón «📷 Leer mi rutina de una foto» (`#mwFotoIn`, hasta 6 fotos):
  `readImage` + `aiVision` (va por el servidor con el código; **necesita el permiso «IA»** del código en 👥 Personas, si no se
  muestra un aviso) → JSON `{dias:[{dia|null,titulo,ejercicios:[{nombre,series,reps}]}]}` → llena `mr` (día de la foto o el
  siguiente libre: lun/mié/vie si son ≤ 3) para revisar. `mwAiSync()` al arrancar pone/quita la marca `gsk_servidor` según
  `perms.ia` (boot.js guarda el código sin pasar por `pubProKeys`). Ajustes → Mi plan → «✍️ Cambiar mi rutina» abre el
  cuestionario en ese paso. `boot.js`: `verify_code` con tope de 25 s.
- **Pegar rutina** (`mwTxtOpen/mwTxtParse/mwTxtApply`): texto o archivo .txt; cada día empieza con su nombre («Lunes · Pecho»,
  acepta **, #, -, «:») y debajo un ejercicio por línea (`mwParse`, «3x10»). Desde «Mis rutinas» crea `customRoutines.mw<día>`
  (NO `pub`, así «Borrar la rutina de la app» no las toca), reemplaza las de esos días (menos las de Jaider) con copia previa.
  Desde el cuestionario solo llena `pubOn.a.mr` para revisar.
- **Descansos libres**: `web_iphone.py` reemplaza `restRule` de la base (que subía todo a 3 min / 4 en prensa) por una que
  respeta el descanso pedido (Ajustes fijos por ejercicio, rutina; `restCustom` sigue mandando). Va en el armado y no solo en el
  bloque porque `rebuildRoutines → normalizeRoutineRests` corre al iniciar y guarda el resultado en las rutinas.
- **Descanso de las rutinas propias** (pegadas, escritas o por foto): `mwOwnPlan` pone el descanso fijo del ejercicio
  (`restCustom`/`profiles[].rest`) o el elegido en «Pegar rutina» (`#mwTxtRest`, guardado en `publica.mwDesc`), por defecto
  120 s (antes tomaba el del catálogo: 180). Arreglo de una vez (`settings.mwRest120`): rutinas `mw*` (y `pub` si la rutina es
  propia) con 180 s pasan a 120 s.
- **Mis datos y metas** (Ajustes → Mi plan → «🧍 Mis datos y metas», `mwDatosOpen`; y paso `actividad` del cuestionario):
  nombre, sexo, edad, estatura, peso (si cambia se anota como peso de hoy), trabajo `mwTrabajo` (sentado 1,2 · de pie 1,35 ·
  físico 1,5), caminatas `mwCamMin` × `mwCamDias`, objetivo y `mwGoalsAuto`. `mwCalc`: Mifflin × base + gimnasio (días con
  rutina × `mwTiempo` o 60 min × 4 kcal/kg/h ÷ 7) + caminatas (0,042 kcal/kg/min ÷ 7) × objetivo; `mwWhy` muestra la cuenta.
  Con `mwGoalsAuto`, `renderFood` recalcula `nutritionGoals` con el último peso; guardar «Metas diarias» a mano la apaga.
- El simulador no sale en Entrenar (`#v8611SimCard` oculto; sigue en Ajustes → Entreno). Sin ventana de Novedades la primera vez.
- **Sin restaurante**: la base sembraba el menú del restaurante de Jaider (`jaiderFood2`); el bloque borra `restaurantMenu`,
  deja `settings.menuMeals=[]`, `menuDay` → null, `openMenuEditor` → aviso y esconde los botones/avisos del menú.
  La creatina en Comida se esconde si dijo que no la toma (`mw-no-crea`).
- **Borrar la rutina de la app** (`mwPubDel`): borra todas las `customRoutines` con `pub:true` (pub1..pub7, también los
  «Descanso»), guarda copia con `saveBackupVersion` y deja `mwRutina='ninguna'` si no era propia. Botón en «Mis rutinas»
  (`#mwPubCard`, envuelve `renderRoutineModal`) y en Ajustes → Mi plan.
- **Tutorial** `mwTuto(i)` (11 pantallas, según secciones): sale al terminar el cuestionario (`localStorage mw_tuto_v1`) y en
  Ajustes → 🎯 Mi plan → «📘 Cómo se usa la app» (ahí también «🧩 Qué secciones uso»).
- **Quitado en iPhone**: buscar actualizaciones (`checkUpdate` vacío), grupos Actualizaciones, Widgets, Música, Recordatorios y
  la pestaña Avisos, botones de alarma nativa. Respaldo: `navigator.share` con el archivo .json (Guardar en Archivos).
- **Límites de iPhone** (decírselos si pregunta): el sonido del descanso solo con la app abierta (pantalla encendida), sin
  avisos con la app cerrada, sin ventana flotante ni widgets. Los datos de la app instalada son aparte de los de Safari.
- Prueba: servir `web/` con `python3 -m http.server` y abrir con Chrome sin cabeza en 390×844 (user agent de iPhone),
  interceptando `script.google.com` para simular `verify_code`.

## Qué hay aquí
**Son TRES apps** y cada cambio va en las tres, salvo que se pida otra cosa: **Mi Progreso** (Jaider), **Mi Progreso Ella** y
**Mi Progreso Libre** (pública). En cada versión: `mp.py publicar` (Jaider + Ella) **y** `mp.py libre` con el mismo número.
- Dos apps Android tipo WebView: **Mi Progreso** (Jaider, `com.jaider.gimnasio`) y **Mi Progreso Ella** (`com.jaider.gimnasio.ella`).
- La tercera, pública: **Mi Progreso Libre** (`com.jaider.gimnasio.libre`, desde 8.5.10). Es la app de Jaider sin nada que
  se conecte con nosotros (sin código, sin Apps Script, sin IA, sin chat, sin sus datos): todo queda en el teléfono.
  Tiene cuestionario inicial (objetivo, experiencia, días, lugar, prioridades, creatina) que arma la rutina y consejos
  genéricos. Lo de IA y nube es "Pro": se activa con un código temporal (ver Códigos Pro abajo). Se genera sola con `mp.py libre` (ver Pasos) desde
  `trabajo/jaider` + `fuente/publica.js`. Va en `publica/vX.Y.Z/` y el workflow **Publicar app libre** la sube al Release
  fijo `publica` (pre-release, nunca Latest) como `MiProgreso_Libre.apk`. Enlace que comparten las apps:
  https://github.com/JaiderRico/APP_GYM/releases/download/publica/MiProgreso_Libre.apk
  **Nunca pongas la APK libre dentro de `releases/vX.Y.Z/`**: las apps 8.4.x de Jaider toman la primera APK sin "ella"
  del último Release y podrían bajar la libre.
- Toda la interfaz y la lógica están en `assets/index.html` dentro de cada APK.
- No hay proyecto de Android Studio: se edita la APK publicada más reciente y se vuelve a firmar.
- `fuente/MiProgreso_Backend.gs` (v25; v25 = `walk_km` con el servicio Maps, ver v8643): el backend (Google Apps Script). Las claves NO están en el código: viven en las Propiedades del script (CODIGO_ELLA, CODIGO_ADMIN, GROQ_API_KEY).
  v27: acciones `finanzas_sync` y `finanzas_restaurar` para la app Finanzas (repo JaiderRico/Finanzas); no las quites.
  Al hacer push de un cambio a este archivo, el workflow **Actualizar Apps Script** lo sube con clasp, actualiza la misma implementación (la URL no cambia) y comprueba `?action=health`.
- `fuente/MsgPoll.java`: código nativo que hace las notificaciones con la app cerrada (ya está dentro de las APK como classes6.dex, y `Reminders.onReceive` lo llama).
- `fuente/Pip.java` (8.5.10, en classes7.dex): ventana flotante. La página usa `NativeStore.savePhoto('__pip__', 'supported'|'enter:9:16'|'auto:1'|'auto:0'|'active')`
  (Ext2 lo enruta). El manifiesto de MainActivity tiene `supportsPictureInPicture`, `resizeableActivity` y `configChanges`
  (para que la página no se recargue al entrar/salir de la ventana). La página detecta la ventana angosta (<330 px) y
  muestra una vista mínima (descanso, ejercicio, siguiente). Desde 8.5.15 también pregunta `'active'` (la ventana se puede
  agrandar), la vista se arma con los datos del entreno (`v85MiniHtml`), y en Ajustes se elige forma (`data.settings.pip.shape`:
  9:16, 3:4, 1:1, 16:9) y letra (`text`: sm/md/lg). El auto-entrar se manda como `auto:w:h:1|0` (Pip.java lo entiende; las
  versiones viejas solo miraban el último carácter). Ojo: la página ya usa la clase global `.hero`; el bloque usa `.mp*`.
  Para recompilar classes7: `javac --release 8` de Ext2.java + Pip.java (con un stub de QuickWidget), `dalvik-exchange --dex`,
  `baksmali d`, copiar los .smali a `smali_classes7/` del `apktool d` y `apktool b`; luego copiar classes7.dex.
- `fuente/Chooser.java` (8.5.13, en classes7.dex): el selector de archivos acepta videos. `Extra.configureChooser`
  (classes4.dex, smali) lo llama al inicio; si la página pide `video/*` arma el Intent ahí, si no sigue igual que antes.
- Fotos y videos en el chat (backend v18): van dentro de `chat_send` (`media.dataUrl`, fotos comprimidas a 1600 px en el
  teléfono, videos de máx. 20 MB) y se bajan con `chat_media`. Los archivos están en "Mi Progreso - Chat (privado)" en la
  raíz de Mi unidad (`CHAT_FOLDER_ID`). "Ver una vez": solo quien lo recibe, una vez; al abrirlo el archivo va a la
  papelera. Para archivos grandes la app usa `fetch` directo al Apps Script (y `nxHttp` si falla).
- `fuente/v850_comun.js`: el bloque 8.5.10 que va en las dos apps (antes de `initV7();`): chat, varias claves de IA,
  compartir la app libre, ventana flotante y (Jaider) aviso de pedidos de Ella. Si lo cambias, vuelve a pegarlo en los
  dos `index.html` reemplazando el bloque anterior.
- `fuente/v880_comun.js` (8.5.18, **las tres apps**): (1) botón/gesto de volver: la parte nativa hace `webView.goBack()`
  si hay historial y si no cierra la app, así que mientras haya algo abierto (visor, chat, selección/respuesta del chat,
  ventanas `.modal`, el modo libre de Ella, otra pestaña o un entreno) la página deja una entrada con `history.pushState`
  y en `popstate` cierra lo de encima (`v88Top`); en Inicio sin nada abierto no hay entrada y volver sale de la app.
  En pleno entreno pregunta antes de salir (usa `#exitFocus`, que guarda la sesión). (2) **Novedades**: lista `V88_NOV`
  (versión, fecha y textos marcados `j`/`e`/`l` para cada app), se ve siempre en Ajustes → 🆕 Novedades y una vez al
  actualizar (`mp_nov_seen_v1`). **En cada versión nueva agrega arriba su entrada en `V88_NOV`** y pega el bloque en los
  dos `index.html` justo antes de `initV7();` (en la de Ella después de v870). La libre lo hereda de la de Jaider.
- `fuente/v900_seguimiento.js` (8.5.20, **solo app de Jaider**; la libre lo trae apagado): pantalla de seguimiento de Ella
  (`#v90`). La tarjeta de Inicio "Progreso de Ella" (`#hmEntry`) la abre; desde ahí: chat, snacks, pedidos y "Mensajes y
  rutinas" (la ventana vieja `openHerModal`). Pestañas: Resumen, Entrenos (filtro por fechas/un día y por ejercicio, con
  mejor serie y tendencia), Comidas por día (marca los días sin registro) y Peso/medidas. Lee `get_her_data` (su copia
  completa en la nube; reutiliza `hmState.raw`). "💬 Comentarle" abre el chat con el texto empezado. Va antes de `initV7();`
  en el `index.html` de Jaider (después de v890). En la de Ella, Novedades le avisa que Jaider ve sus entrenos y comidas.
- `fuente/v910_personas.js` (8.5.21, **solo app de Jaider**; la libre lo trae apagado): **varias personas en la app de Ella**.
  En Ajustes → 👥 Personas Jaider crea personas (nombre → código `PE-XXXX-XXXX`, backend v23: `usr_create`, `usr_list`,
  `usr_update {name?, revoke?, share?, newCode?}`, `usr_delete`). Se guardan en la propiedad del script `USUARIOS_APP`
  (no en Drive). Con ese código la app de Ella funciona igual que con Ella, pero todo lo de esa persona (progreso, historial,
  fotos, mensajes, rutinas, pedidos, chat y snacks) va en su carpeta `Mi Progreso - Personas/<nombre> (<id>)` en la raíz
  de Mi unidad (`USR_FOLDER_ID`), fuera de la carpeta compartida. `share:false` = no ve los entrenos de Jaider (`get_my_data`).
  "Persona actual" (`localStorage mp_persona_v1`, vacío = Ella): `gas()` le agrega `user:<id>` (el backend también acepta
  `thread:<id>` en el chat), y `v85ThreadKey`, la caché de snacks (v890), el resumen/respuestas de la tarjeta de Inicio
  (`HM_*` + `mpPersonaSfx()`) y los pedidos nuevos (v850) van por persona. En el seguimiento (v900) hay botones para
  cambiar de persona (`v91ChipsHtml`). La vista "Ella" del historial (8.1) siempre pide `user:'ella'`.
  Avisos con la app cerrada: `go:chat:<id>` y `go:persona:<id>`. Sin `user`, todo sigue siendo de Ella (apps viejas).
  Va antes de `initV7();`, después de v900, en el `index.html` de Jaider. Las funciones `mpPersona*` son declaradas
  (no `const`) para que v850/v890 las usen con `typeof mpPersona==='function'`.
- **8.5.22 / backend v24 — app y permisos por persona.** Al crear una persona (👥 Personas) se elige `app`: `'ella'`
  (la rosa) o `'libre'` (la pública), `perms {ver, chat, msgs, ia}` (ver = entrenos de Jaider; msgs = mensajes y rutinas;
  ia = IA + copia en la nube, sin ella Jaider no ve su progreso) y `expiresAt` (opcional, `days` al crear/alargar,
  `noExpire`). `verify_code` devuelve `perms`, `app` y `expiresAt`; el servidor hace cumplir los permisos (listas vacías
  con `off:true` en `get_messages`, `get_routines`, `chat_list`; error claro en el resto). Personas de v23 sin `perms`:
  todo activo salvo `ver` si tenían `share:false`. Los códigos nuevos solo se crean en Personas; la sección de Pro quedó
  como "Códigos Pro antiguos" (siguen funcionando).
  - App libre (`publica.js`): un código `PE-` se escribe donde el código Pro. Se guarda en `mp_pro_v1` con `persona:true`
    y habla como la app de Ella (`code` + `app:'ella'`): `pro_verify/pro_sync/pro_get` se convierten en
    `verify_code/sync_her_data/get_her_data`. `publica.js` define `herGas/herCode/herUrl/kvGet/pubConectada` (declaradas,
    sin usar sus const) y v850 pone `V85_ELLA=true` si la libre está conectada: así el chat funciona igual que en la de Ella
    (al conectarse la app se recarga una vez). Mensajes (tarjeta en Inicio con reacciones), rutinas (se importan como
    `jr_<id>` y `ack_routine`) y "🧔 Entrenos de Jaider" (`get_my_data`) según permisos. Avisos con la app cerrada:
    `pubPollBody()`, que usa la lista de recordatorios del index de Jaider (y por eso de la libre).
  - App rosa: `fuente/v920_permisos_ella.js` (**solo Ella**, después de v890): guarda `app_perms`, esconde el chat, no
    pregunta por la nube ni por ver a Jaider si no los tiene y avisa si Jaider cambió algo.
  - Seguimiento (v900): sin snacks ni pedidos para personas de la app libre; chat solo si lo tiene.
- `fuente/v930_comidas.js` (8.5.23, **las tres apps**): comidas por categorías, sugerencias y editar. Va al final, justo antes
  de `initV7();` (después de todos los demás) en los dos `index.html`; la libre lo hereda. Categoría por palabras clave
  (`V93_KW`, gana la palabra que aparece primero) o la que elija la persona (`data.foodCats[clave]`); la clave es el nombre
  sin tildes/mayúsculas. La lista de alimentos sale de `data.meals` (items o el texto separado por comas) + `data.foodItems`;
  `data.foodHidden` = quitados de sugerencias. Al escribir sugiere (`v93Suggest`) y al agregar uno igual (sin plural/tildes)
  usa el existente; si es casi igual (1–2 letras) pregunta con `confirm`. "✏️ Mis alimentos" (`v93OpenManager`): categoría,
  renombrar/unir (también corrige `items`/`text` de las comidas guardadas) y quitar. ✏️ en cada comida: en la de chips carga
  `fSel` con `editId`; en la de Ella llena `#mealText` (estado en `v93Edit`); «Guardar cambios» reemplaza la misma comida
  (puede cambiar tipo y fecha). Las comidas fijas conservan su prefijo "Nombre: ".
- `fuente/v940_bloqueos.js` (8.5.24, **solo app de Jaider**; la libre lo hereda apagado por `MP_PUBLICA`, `V94_ON`): (1) si ayer
  falta desayuno, almuerzo o cena (y ayer ≥ `data.settings.v94.since`, que se fija el primer día), una capa `#v94Lock` tapa la
  app y `go` solo deja ir a Comida (con barra `#v94Bar`) hasta registrarlas o marcar "No la hice" (`data.mealSkips[fecha]`).
  No bloquea con un entreno en curso. (2) Creatina: 10 recordatorios nativos `v94_crea_HHMM` (19:00–23:30, `repeat` diario)
  con acción `go:creatina` (ventana `#v94Cr`: tomada o motivo en `data.creatineSkip[fecha]`); resuelta hoy → pasan a mañana.
  Va al final, justo antes de `initV7();` (después de v930) en el `index.html` de Jaider.
- `fuente/v8610_hipertrofia.js` (8.6.10, **app de Jaider**; la libre lo hereda con el plan apagado porque `HYP_ON` solo es
  verdadero si `V88_APP==='j'`): (1) animaciones SVG `HYA` de los ejercicios (botón «▶ Cómo se hace»; también en la libre);
  (2) plan de hipertrofia `HYP_PLAN` (Lun Pierna A · Mar Push · Mié Pull · Jue descanso · Vie Pierna B · Sáb Torso · Dom
  Hombros+brazos), se aplica con botón y guarda copia en `data.settings.hypPlan` para deshacer; `HYP_ORIG` + `hypSyncBuiltins`
  sincronizan `BUILTIN_ROUTINES`; guía RIR por serie y avisos (`hypAfterSet`), evidencia `HYP_EV`/`HYP_S`; (3) temas de
  color `HYP_THEMES` (`data.settings.hypTheme`, Esmeralda = original). Va al final, justo antes de `initV7();` (después de
  v940). Fuera del bloque: `drawChart` y la gráfica de progreso usan `var(--hyp-chart)` para seguir el tema.
  Desde 8.6.11 los temas son completos (`HYP_THEMES` con bg/panel/panel2/line/muted/text/green/green2/ink, oscuros y
  claros, y `{id:'custom',hue,base:'dark'|'black'|'light'}`): además de las variables, `hypRemap` traduce en el CSSOM
  los colores fijos de las reglas (grises → escala del tema por luminosidad, verdes → acento, otros tonos se oscurecen en
  temas claros; sombras/velos negros con alfa < .75 quedan igual) y guarda los originales para volver a «Original».
  Cada estudio de `HYP_S` tiene certeza en `HYP_CERT` (alta/media/baja), que se ve como un punto de color en la cita.
- `fuente/v8611_ajustes_simulador.js` (8.6.11; va justo antes de `initV7();`, después de v8610): (1) descansos propios
  `data.settings.restCustom[nombre]=seg` (envuelve `restRule`; lo elegido manda sobre el mínimo), con un selector en el plan
  (`hypRestSel`); (2) «Progreso de Ella» escondido en la app de Jaider (`body.mp-noher`; `data.settings.showHer=true` lo
  muestra, en Ajustes → Personas); (3) Ajustes en pestañas (`#stgTabs`; cada bloque se clasifica por su título con
  `V8611_TABS`; si algo abre un bloque de otra pestaña, cambia sola); (4) Simulador: `localStorage` en memoria,
  `nativeSave`/`saveBackupVersion` sin efecto, sin Apps Script, descansos de 10 s opcionales; salir = `location.reload()`.
- `fuente/v8615_cuerpo_rutina.js` (8.6.15, **solo app de Jaider**; va justo antes de `initV7();`, después de v8611): (1) la
  semana de Jaider reemplaza `HYP_PLAN` (Lun Push · Mar Pull · Mié Pierna A + rueda abdominal · Jue descanso · Vie Torso +
  crunch con disco · Sáb Hombros+Brazos · Dom Pierna B) y se aplica sola una vez (`hypPlan.v=2`, sin borrar `routineOrder`);
  ya no hay tarjeta «Aplicar»; deshacer queda en Ajustes → 📈 Mi semana (`settings.hypOff`). «Rueda abdominal» se agrega al catálogo.
  (2) Pestaña **Cuerpo** (`#cuerpo`, 6.º botón): Peso y medidas (`#achBody` movido), Fotos (`#achPhotos`) y Caminatas;
  «Estadísticas» vuelve a Logros (`#achStats`). `go:weight`/`go:photos` abren Cuerpo (`v8615Pane`). (3) Caminatas en
  `data.walks` `{id,at,date,min,kmh?,incl?,km?,place:'cinta'|'afuera',note?}`; solo caminar (aviso sobre 6,5 km/h); kcal con la
  ecuación de caminar del ACSM y el último peso. (4) `body.mp-noher` también esconde 💬 (`#v85ChatBtn`) salvo mensajes sin leer.
  Las 8.6.13–8.6.15 se publicaron solo para Jaider (la de Ella y la libre siguen en 8.6.12): `mp.py publicar` exige la APK
  de Ella de la versión base, así que para estas se llamó `publicar` con `mp.APPS` reducido a `jaider`.
- `fuente/v8616_ocultar_comidas_pesa.js` (8.6.16, **solo app de Jaider**; justo antes de `initV7();`, después de v8615):
  (1) Ajustes → «🏋️ Qué ver en Entrenar»: `data.settings.trainHide {sim, why, plates, fatigue}` (desde 8.6.17 sim, why y plates escondidos por defecto: `V8616_DEF`) → clases `th-*` en `<body>`
  que esconden `#v8611SimCard`, `.hyp-line`, la calculadora (`details.v8616-plates`) y `#fatigueSetup`. (2) Comida: reemplaza
  `v93ChipsHtml` para mostrar solo lo marcado (tocar = quitar) sin pestañas ni lista completa; lo demás sale en las
  sugerencias al escribir (`v93RenderSug`). (3) Pesa del inicio en SVG (`.v8616-bb`), sin `.hero:before/:after`.
- `fuente/v8618_flotante_reps.js` + `fuente/Pip.java` (8.6.18, **solo app de Jaider**; justo antes de `initV7();`, después de
  v8616): la ventana flotante no deja tocar su contenido, así que los botones son `RemoteAction` (salen al tocar la ventana).
  La página manda `NativeStore.savePhoto('__pip__','act:id~grande~pequeño|…')` (máx. 3; `'acts'` = ¿lo entiende?) y Pip.java
  (receptor dinámico `com.jaider.gimnasio.PIP_ACT`, NOT_EXPORTED) llama `v8618PipTap(id)` en el WebView. En cada serie:
  reps de la vez pasada (`targetForSet().solo`) −1/igual/+1 → RIR 0/1/2 → `finishCurrentSet()`. Calentamiento y «al fallo»
  terminan con las reps; drop/rest-pause no tienen botones. Pip.java ahora guarda forma, auto-entrar y botones (`sW/sH/sAuto/sActs`)
  y los reenvía juntos. En la app: botones de reps debajo de Repeticiones. Ajustes → Ventana flotante: «Tamaño del contenido»
  (`data.settings.pip.scale`, 60–170 %). classes7.dex se rearmó cambiando solo los `Pip*.smali` (baksmali → smali a).
- `fuente/v8619_voz_descanso.js` + `fuente/Speak.java` (8.6.19, **solo app de Jaider**; justo antes de `initV7();`, después de
  v8618): al terminar el descanso el teléfono lee la siguiente serie (TextToSpeech es-CO, audio de guía con foco transitorio
  que atenúa la música). La página guarda la frase con `NativeStore.savePhoto('__speak__','set:<frase>')` (también `on:1|0`,
  `test:<frase>`, `ok`; Ext2 lo enruta a Speak). Ganchos en smali de **classes3** (RestAlarm): `onReceive` llama
  `Speak.hold(this)` (goAsync, mantiene despierto ~9 s) antes de `deliver` y `Speak.release()` después; `deliver` llama
  `Speak.due(ctx)` justo antes de `channel()` (solo cuando el descanso terminó; también vale para `finishRest` con la app
  abierta). La frase se borra al decirla (una vez por descanso). Ajustes → «🔊 Voz al terminar el descanso»
  (`data.settings.restVoice {on, load, rir}`). Para compilar Ext2/Speak/Pip: stub de `QuickWidget.requestPin`.
  Desde 8.6.20 cuando habla **no suena la alarma**: en `deliver` el `const-string v7, "rest_finished_loud_v711"` del
  `Notification.Builder` se cambió por `Speak.channelId(ctx)`, que devuelve el canal sin sonido `rest_voice_v8620` (solo
  vibra) si `due` arrancó la voz. Si el motor de voz falla o no hay español, `fallbackAlarm` reproduce `raw/rest_alarm`.
- `fuente/v8626_sin_comida.js` (8.6.26, **solo app de Jaider**; justo antes de `initV7();`, al final): Jaider pidió quitar Comida.
  Esconde la pestaña, `go('food')` → Resumen, «Hoy» muestra solo la creatina, apaga recordatorios de comidas y el bloqueo
  de v940 (`v94LockDay=()=>null`). Los datos de comidas no se borran. **v8622 (pesar comida) se sacó del index** en 8.6.26
  (el archivo queda como referencia). Para volver a Comida: `data.settings.foodOff=false` y volver a pegar los bloques.
- `fuente/v8627_lugares.js` (8.6.27, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8626): lugares de
  entreno editables. `data.settings.places=[{id,name,icon,days:[1..7 como dayOf],off?}]` (se crea desde `placeNames`; los ids
  `''` y `'U'` se conservan porque el historial guarda `st.station`/`ex.station`; los nuevos son `'p'+uid()`). Reemplaza
  `placeLabel` y `renderPlaceSeg` y pone su propio clic (captura) en `#placeSeg`; ✎ abre la ventana `#v8627` (también
  Ajustes → Entreno → «📍 Lugares de entreno»): crear, nombre, ícono, días en que se elige solo (un día = un lugar),
  ordenar ↑↓ y borrar. Borrar con registros: `v8627Move(de,a)` pasa las series (y `profiles[].station`) a otro lugar, o
  `off:true` lo esconde dejando el historial con su nombre. `groupLabel` (Logros) ahora usa `placeLabel`.
- **8.6.29 (las tres apps)**: al terminar la última serie de un ejercicio (y al quitar una serie pendiente) el siguiente es
  `nextPendingRef()` = el **primer pendiente de la lista**, no el siguiente por posición (antes, «Hacer ahora» con uno de
  abajo hacía saltar los de arriba). Posponer, Saltar y «Máquina ocupada» no cambian (siguen mandando el ejercicio al final).
  La de Ella y la libre se armaron **desde su propia 8.6.12** (no se regeneró la libre desde la de Jaider, porque traería los
  bloques 8.6.13–8.6.28 que son solo de Jaider): se editó `trabajo/libre/assets/index.html` y se usaron `subir_version` +
  `armar` de mp.py con la base de cada una. Solo Jaider: `Speak.java` pide el foco con `AudioFocusRequest` (API 26+, por
  reflexión, atributos de guía/habla) ~450 ms antes de hablar y lo suelta con `abandonAudioFocusRequest`, para que Spotify y
  similares sí bajen la música; classes7.dex se rearmó cambiando solo los `Speak*.smali`.
- `fuente/v8630_editar_rutina.js` (8.6.30, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8627):
  editar la rutina cargada antes o en pleno entreno. La lista de Orden (`#orderModal`, ahora «☰ Ejercicios») agrega en
  cada ejercicio «⇄ Cambiar» y «🗑 Quitar» (`.v8630-acts`) y abajo «＋ Agregar ejercicio»; las tarjetas de antes de empezar
  tienen «⇄ Cambiar». Cambiar usa el catálogo en modo `catalogAddMode='replace'` (`v8630RepId`; sugerencias de
  `SUBSTITUTIONS` o del mismo grupo arriba). El catálogo ofrece «＋ Crear "…"» si lo buscado no existe (`createCustomExercise`
  → `data.customExercises`). `v8630Remove`: sin series hechas lo saca; con algunas hechas deja las hechas
  (`plannedSets` = efectivas hechas) y quita las pendientes; terminado → pregunta si borrarlo. `v8630Replace`: sin series
  hechas lo reemplaza en su lugar (mismo id); con series hechas el nuevo entra justo después con las efectivas que faltaban.
  `v8630FixActive` mueve la serie en curso / el «Sigue» del descanso al primer pendiente solo si apuntaban a lo tocado.
  Reemplaza (envolviendo) `openCatalogModal`, `renderCatalogList`, `addCatalogExercise`, `renderOrderModal`, `renderDraft`
  y `renderFocus`. No hay claves de datos nuevas.
  8.6.31: en esa lista el estado «x/y series» cuenta solo series efectivas y aparte «· N de calentamiento» (antes sumaba
  los calentamientos: 3 + 2 salía como 5).
  8.6.32: progreso protegido. En pleno entreno `v8630Remove` nunca borra series hechas: terminado → no se quita (la lista
  muestra «✓ Hecho · guardado»), a medias → «Quitar lo que falta» (solo pendientes). `removeExerciseDuringWorkout`
  («Quitar próximo ejercicio» de las opciones) ahora pasa por `v8630Remove`. Antes de empezar (setup) se quita normal.
- `fuente/v8633_comidas.js` (8.6.33, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8630): **Comida
  vuelve**. v8626 tiene una migración de una vez (`data.settings.v8633food`) que pone `foodOff=false`; el bloqueo de v940 sigue
  apagado (`v94LockDay=()=>null` aquí) y los recordatorios de comidas siguen como estaban. Reemplaza a v8622 (mismo algoritmo
  de reparto, ahora `v8633PlanRows(rows,B)`, que además deja `why` en cada fila: «¿Por qué N g?»; arriba «¿por qué N kcal?»
  con `v8633BudgetWhy`). Config en `data.settings.v8633 {mode:'recomp'|'limpio'|'manual', mine, last, lunchRest, week, weekSeen,
  ow, prevGoals, init}` (al iniciar copia `mine`/`last` de `settings.v8622`). Metas (`v8633Calc`): último `bodyWeights` (70 kg si
  no hay), Mifflin-St Jeor con 1,70 m / 20 años × 1,55; recomp = −10 % y 2,2 g/kg, limpio = +5 % y 1,8 g/kg; en esos modos
  `nutritionGoals` se recalcula solo (`v8633ApplyGoals`); si la meta era 2400/140 o vacía arranca en recomp, si no en manual;
  guardar «🎯 Metas diarias» pasa a manual. Tarjeta «🧮 Por qué N kcal» con la cuenta y la tendencia del peso (avisa si sube
  > 0,5 %/sem en limpio o baja > 0,75 %/sem). **Almuerzo del restaurante** (`lunchRest`, por defecto sí; «⚖️ Hoy lo peso» para
  pesarlo): chips del menú del día (`menuDay`, se reconocen con `V8633_REST.kw`) o la lista típica `V8633_REST` (porción de
  restaurante en g), «Poquito/Normal/Bien servido» (0,8/1/1,25), consejos (`v8633RestTips`) y lo que le queda a la cena; se
  guarda como comida con `rest:{keys,scale}` (claves `g:<id>` o `m:<texto del menú>`). **Cenas de la semana**: `V8633_CENAS`
  (económicas), plan `week {ws, d:{1..7:id}}` con semilla de la semana (jueves = caldo), ventana `#v8633w` (se abre sola una
  vez por semana: `weekSeen`, salvo entrenando o con otra ventana abierta), 🔄 cambia un día, ⚖️ abre Pesar con esa cena y
  esa fecha, 🛒 lista de compras de las cenas que faltan (crudo ≈ cocido × `V8633_RAW`). ⚖️/🍽 junto al 🗑 reabre comidas
  pesadas (también las de v8622) o del restaurante.
  8.6.34: Comida arranca el **lunes 2026-11-30** (`V8634_FOOD_DESDE` en v8626): antes de esa fecha `foodOff=true` (escondida, sin
  ventana de cenas); desde ese día pone `foodOff=false` una sola vez (`settings.v8634food`). La ventana de cenas no sale con `foodOff`.
  8.6.39: Jaider la adelantó: `V8634_FOOD_DESDE='2026-11-29'` (Comida activa desde el domingo 29; el plan de cenas de la
  semana del lunes 30 se arma solo al abrir la app ese día).
- `fuente/v8634_sin_aviso_respaldo.js` (8.6.34, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8633):
  quita el aviso «Hace N días que no exportas un respaldo» (`renderBackupNag` vacío; esconde `#backupTop` y `#backupNag`)
  porque el progreso ya se guarda en la nube. Exportar a mano sigue en Ajustes → Datos.
- `fuente/v8635_recetas.js` (8.6.35, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8634; necesita
  v8633): recetas. `V8635_PREP[id]=[orden, g=>texto]` (cuánto medir crudo/comprar, tiempos; orden 1 = lo que más demora) arma
  «👨‍🍳 Cómo hacerlo» en Pesar; si Pesar se abrió desde una cena de la semana (`v8633St.cena`, que pasa `v8633Open(...,{cena})`)
  y están sus alimentos, muestra la receta completa `V8635_REC[idCena](G)` (G = gramos por alimento). En la ventana de cenas,
  cada día trae «👨‍🍳 Receta». Envuelve `v8633Html` y `v8633WeekHtml`. Si agregas una cena a `V8633_CENAS`, agrégale receta.
- `fuente/v8636_ia_comida.js` (8.6.36, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8635; necesita
  v8633): chat de dudas de comida con la IA (`aiAsk`, una pregunta por llamada con el historial reciente pegado). Tarjeta
  «✦ Pregúntale a la IA» en Comida y botón «✦ Preguntarle a la IA…» en Pesar (manda también lo que está pesando o eligiendo).
  Ventana `#v8636`; contexto en `v8636Ctx()` (metas y su cálculo, comidas de hoy, menú del día, cenas de la semana, horario,
  presupuesto); instrucciones `V8636_SYS`. Historial en `data.settings.v8636.chat [{q,a,at}]` (máx. 30; manda 6).
- `fuente/v8637_tiempos_gasto.js` (8.6.37, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8636;
  necesita v8615 y v8633): (1) **Tiempos**: «▶ Empiezo la serie» (opcional, antes de «Terminé esta serie») guarda
  `st.startedAt` y `st.startMark` (mismo número; `draftWorkout` envuelto para copiar `startMark`). Con marca, ejecución =
  completedAt − startedAt y descanso = `actualRestSeconds`; sin marca, ejecución ≈ 5 s + 3,2 s × reps y descanso =
  actualRestSeconds − eso. El descanso de la 1.ª serie de cada ejercicio va aparte (`transS`, cambio de máquina).
  `w.timing {v:1,sets,execS,restS,restN,transS,measured,avgExecS,avgRestS,perEx,kcal}` se recalcula en cada `persist`.
  Se ve en Historial (`.v8637-hl`), Revisar (`.v8637-rev`) y Logros → Estadísticas (`#v8637Stats`, por ejercicio).
  (2) **Gasto del día** (solo en recomp/limpio; manual igual que antes): `v8633Calc(d)` = Mifflin × base
  (`settings.v8637.base` 1,2/1,3/1,45, sin gimnasio ni caminatas) + caminatas fijas + `data.walks` del día (ACSM neto, sin
  el 3,5 de reposo) + gimnasio (MET 6 en ejecución y 2,5 el resto, neto = MET−1; hoy sin entreno y día de entreno en el plan →
  promedio de los últimos 6). `goals(d)` da la meta de ese día (renderFood/v8633Budget pasan su fecha por `v8637Ctx`);
  `nutritionGoals` guarda la de hoy. `v8633GoalWhyHtml` reemplazado con el desglose y los botones de base.
  (3) **Caminatas fijas** en Cuerpo → Caminar (`#v8637Fixed`): `settings.v8637.routes [{id,name,min,km?,days,since,samples}]`
  (sin km = 5 km/h), `skips {fecha:[ids]}` («Hoy ✓/no», se guardan 60 días), `meas {id,at}` (cronómetro Salgo/Llegué; min =
  promedio de las últimas 6 medidas). `noStart:true` en `settings.v8637` esconde el botón ▶ (sin interfaz por ahora).
- `fuente/v8638_desayuno_fijo.js` (8.6.38, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8637;
  necesita v8633): desayuno fijo en `settings.v8638.fixed {rows:[{id,g}]}` (por defecto pan 54 g, huevofrito 150 g, leche 250 ml).
  En «Por registrar» la fila Desayuno muestra «✓ Desayuno fijo» (`data-v8638-use`, quita el «✓ Confirmar» de ese tipo) y lo
  guarda como comida pesada (`pesada`, kcal, proteína, `fijo:true`) en `foodDate`. Pesar de desayuno sin comida/alimentos arranca
  con esas cantidades (`manual:true`) y trae «📌 Guardar como desayuno fijo» (`data-v8638-pin`).
- `fuente/v8639_comida_pestanas.js` (8.6.40, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8638;
  necesita v8633 y v8637): Comida en pestañas `#v8639Tabs` (📝 Hoy · 🗓️ Semana · 🎯 Metas). Envuelve `renderFood`: cada hijo
  de `#foodBody` lleva `data-v8639` según `v8639TabOf` (goals-card, v8633-goal, v8636-card → metas; v8633-wk, nag-card del
  menú, «Resumen de la semana» → semana; el resto → hoy) y se esconde con `.v8639-off`. En Hoy reordena: día, meta, gasto,
  por registrar, pesar, registrar. Tarjeta `#v8639Gasto` (solo recomp/limpio): cuerpo+día, 🏋️ gimnasio, 🚶 caminatas = gasto,
  y el modo → meta (usa `v8633Calc(foodDate).D` de v8637). `go` envuelto: al entrar a Comida desde otra pantalla vuelve a Hoy.
  Si agregas una tarjeta nueva a Comida, clasifícala en `v8639TabOf`. Sin claves de datos nuevas.
- `fuente/v8641_despensa.js` (8.6.41, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8639;
  necesita v8633, v8635 y v8639): **Lo que tengo** + almuerzos en casa + compras por grupos. `settings.v8641 {home:{1..7:{a,c}},
  pan:{at,items:[{id,g}]}, lw:{ws,d}}`. `home`: comidas en casa (por defecto cena todos los días y almuerzo mié/sáb/dom; lo
  demás es restaurante). `pan`: lo comprado en g crudos (unidades × `ug` para huevo/arepa/queso); `v8641Settle()` al editar
  descuenta lo que se comieron las comidas del plan desde `at` hasta ayer (solo dentro de la semana actual) y pone `at`=hoy.
  `lw`: almuerzos en casa (platos de `V8633_CENAS`, presupuesto 35 %; `v8641Plan`). Crudo = cocido × `V8641_RAW`/`V8633_RAW`.
  **Reemplaza** `v8633WeekHtml` (filas ☀️ almuerzo / 🌙 cena por día, ✅/🟡/🛒 según `v8641Alloc`, receta de V8635_REC; 🔄/⚖️ del
  almuerzo: `data-v8641-aswap|apesar`, Pesar abre con `restOff`) y `v8633ShopHtml` (grupos `V8641_GRP`: carnes, granos,
  verduras, otros; descuenta lo que tiene; «✓ Ya lo compré» `data-v8641-bought` lo suma a `pan`). Tarjeta `.v8641-pan` en la
  pestaña Semana (lista, agregar, qué cubre, «🧺 Armar la semana con lo que tengo» = `v8641Fit` (cambia platos de hoy en
  adelante si usan más de lo que tiene; no toca el caldo), «🏠 Qué comidas hago en casa»). Agrega a `V8633_DB` espinazo,
  piernacerdo, papacriolla y a `V8633_CENAS` espinazo, cerdocriolla, cerdoarroz (con PREP/REC). El título de la ventana pasa
  a «Comidas de esta semana» y la tarjeta en Comida a «🗓️ Comidas de la semana».
  8.6.42: «Lo que tengo» se escribe libre (`#v8641T`, `v8641Parse`: cantidad en g/kg/lb/unidades/cubeta/lata + nombre,
  reconocido con `V8641_KW`); items `{t,id|null,g}` (sin id = no lo reconoce, no cuenta). Todo en crudo. Ids equivalentes
  (`V8641_CANON`: papaaire→papa, huevofrito→huevo, frijolant→frijol, atunac→atun) se suman como uno.
  8.6.47: **snacks** (`V8641_SNACKS`, ids `s_*`, 10 % del día; plan `settings.v8641.sw {ws,d}`, `home[d].s` por defecto sí en
  todos los días, migración `snk47`); `v8641Dish(id)` busca en snacks y cenas, `v8641Pool(tipo)`; 🔄/⚖️ de almuerzo y snack
  usan `data-v8641-aswap|apesar="día:tipo"`. Grupo 🍎 Frutas. `v8641Match` además busca por nombre en todos los alimentos
  (`v8633Foods`) y reintenta una vez lo no reconocido (`tried47`). Gelatina por sobres (1 sobre = 3 porciones de 120 g).
  8.6.48: `v8641Buy(id,g)`: carnes (grupo `carnes`) se compran mínimo por 500 g (múltiplos de 500); la lista muestra lo que se
  usa y lo que sobra, y «✓ Ya lo compré» suma lo comprado (no lo usado).
  8.6.49: snacks sin yogur (fruta, gelatina+banano, maní, avena, huevos). Más platos con carne en `V8633_CENAS` (pechuga, bistec,
  piernaarroz, molidapasta, molidacriolla, con REC). `v8641Ahorro` (al final de `v8641Fit`): almuerzos/cenas de hoy en adelante
  (menos caldo y snacks) con platos de carne por búsqueda local que minimiza paquetes de 500 g, desperdicio, carne que ya tiene
  sin usar y repeticiones (>2 o seguidas). `v8641Fit` corre solo una vez por semana (`settings.v8641.opt = ws`) al abrir Comida.
  8.6.50: «Por registrar» (`.pend-card`): almuerzo en casa, snack (se agrega su fila) y cena muestran el plato del plan de ese día
  con gramos (`v8641PendRows`), «✓ Lo comí» (`data-v8641-ate`, guarda comida pesada con `plan:id`), «⚖️ Pesar» (`data-v8641-pz`)
  y «Otra cosa» (el `data-meal-tab` de siempre).
  8.6.51: snacks con porción fija `fixed {alimento:g}` (máx. ~100 g de fruta, gelatina 120 g…), `v8641Fixed(id)`; no se escalan.
  En días futuros la cena recibe lo que el snack no usa de su 10 % (`v8641Plan`). Pesar de snack abre con esas cantidades (manual).
  8.6.52: compras en medidas de tienda (`v8641U`/`v8641Buy`/`v8641BuyTxt`: libra 500 g para carne/granos/tubérculos, 250 g
  verduras/uvas/queso, unidades, gelatina 360 g = sobre). `v8641Ajuste()` fija gramos en `settings.v8641.adj {ws,m:{fecha+tipo:{id:g}}}`
  (filas `manual` en `v8641Plan`) para gastar completo lo comprado y lo perecedero que ya tiene (si sobra ≤ 40 %); corre tras Fit,
  «Ya lo compré» y `v8641Refresh`. Al abrir Comida, si `pan.at` < hoy, se asienta solo (descuenta lo comido según el plan).
  8.6.53: `v8641SettleOldWeek()` (envuelve `v8633WeekPlan`: antes de armar la semana nueva) descuenta lo de la semana pasada
  desde `pan.at` con su plan (`week`, `lw`, `sw`, `adj`, o la comida pesada registrada) y pasa lo que queda a la nueva.
  `v8641Ajuste` también ajusta verduras/ensalada; corre al abrir la lista. Ahorro: más peso al desperdicio y a cada carne distinta.
  8.6.54: en la lista, `verduras` y `ensalada` se desglosan con `V8641_MIX` (zanahoria/habichuela; tomate/cebolla/repollo).
  8.6.55: `v8641Orden` (en `v8641Fit`, después de `v8641Ahorro`): reparte los platos escogidos en los días para gastar primero lo
  que tiene, por lo que se daña más rápido (`v8641Per`: molida/pescado > carnes > verdura/fruta > huevo/queso > tubérculos > granos);
  el caldo no se mueve; snacks aparte. La lista muestra hasta cuándo alcanza y desde cuándo comprar (`.v8641-when`).
  8.6.56: en «Por registrar», «⚖️ Pesar» primero y «✓ Lo comí así»; debajo `.v8641-hx`: `v8641Status` (✅ ya tiene todo / 🛒 qué
  comprar) y «👨‍🍳 Cómo prepararlo» (`v8641Rec`). `.food-log` escondido (`.v8641-hide`) con botón «✏️ Comí algo que no está en el plan»
  (`v8641LogOpen`; también se abre con «Otra cosa»). Ácido: `limon`/`ajo` en `V8633_DB` (condimentos, no van en platos);
  `v8641Rec` agrega limón a la papa criolla y a la carne solo si hay limón en «Lo que tengo»; si no, grupo 🧂 en la lista
  (`v8641CondNeed`), ½ limón por comida ácida se descuenta. Carbohidrato < 40 g se quita del plato (y del nombre/receta).
  8.6.57: snacks del plan solo de `settings.v8641.snkFav` (por defecto uvas, gelatina cero, gelatina+uvas; migración `snk57`).
  En Hoy: botones `data-v8641-pick="snack:id"` y `<select data-v8641-sel=tipo>` para cambiar el plato de ese día
  (`v8641SetToday`: cambia el plan de la semana, borra el `adj` de ese día, re-ajusta).
  8.6.58: lista de compras por cosa. Cada fila (y verduras/ensalada, limón, ajo) trae «✓» `data-v8641-got=id` (suma
  `v8641Buy(id,falta)` a `pan`, como «Ya compré todo» pero solo eso) y «⇄» `data-v8641-sw=id`, que abre `.v8641-swf` con un
  texto libre (`v8641Parse`): si es el mismo alimento solo suma esa cantidad; si es otro, lo suma y guarda la sustitución en
  `settings.v8641.sub {ws, m:{original:nuevo}}` (solo esa semana; cadenas se resuelven al guardar). `v8641Dish` (antes
  `v8641Dish0`) aplica `m` a `foods`/`fixed` y marca `sub` + nombre «(nuevo en vez de original)»; la receta de esos platos sale
  de `V8635_PREP` por alimento (`v8641Rec`) y el ⚖️ de la cena en la ventana abre Pesar con los alimentos cambiados.
  «⇄ Cambios de esta semana» al final de la lista con «Deshacer» (`data-v8641-unsub`). `v8641Need`: si ya tiene algo de ese
  alimento y falta ≤ 60 g o ≤ 10 %, no pide otro paquete.
- `fuente/v8642_peso_chequeo.js` (8.6.42, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8641):
  mini lista de chequeo del peso (`#v8642`, debajo de `.weight-entry`): «🌅 En ayunas» y «🚽 Ya fui al baño». Escucha en captura
  el clic de `#saveWeight`: si falta alguna, avisa y pide «Guardar igual» (`data-v8642-force`). Guarda `cond {ayunas,bano}` en
  el registro de `data.bodyWeights`; envuelve `renderHome` para marcar con ⚠️ los que no cumplieron y volver a montar la lista.
- `fuente/v8643_caminatas_maps.js` (8.6.43, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8642;
  necesita v8637): caminatas fijas con `from`/`to` (texto) en `settings.v8637.routes`. Envuelve `v8637FixedHtml`: campos
  Desde/Hasta en el editor, «🗺️ Ver distancia en Maps» (`hypOpenUrl` a google.com/maps/dir a pie, agrega «, Medellín»), botón
  🗺️ en cada ruta, y «＋ Crear mis caminatas (metro y gym)» (`V8643_MIAS`, crea las que no existan por nombre; reemplaza el
  botón de casa↔trabajo). Con km y sin minutos: `min` = km a 5 km/h y `minEst:true` hasta que la mida con ⏱ o escriba minutos.
  8.6.44: `times` (veces al día, 1–6; campo `#v8643Times`): envuelve `v8637Day` y multiplica kcal/min de esa ruta (y `fk`/`tdee`). La línea de
  cada ruta muestra km (o aprox. por 5 km/h) · min · kcal (× veces) · días y «N km a la semana» (km × veces × días).
  8.6.45: «📏 Calcular km con Maps» en el editor (`data-v8643-km`) y «📏 Calcular los km de N caminatas» (`data-v8643-all`):
  `gas('walk_km',{from,to})` (backend v25, solo admin, servicio Maps de Apps Script sin API key, caché 6 h). Agrega «, Medellín»
  si el texto no trae ciudad. Si Maps pide permisos: correr `probarMaps` en el editor del Apps Script.
  8.6.46: 📍 Mis lugares `settings.v8643.places [{id,name,addr}]` (por defecto Casa, Metro, Trabajo, Gym sin dirección), en un
  `<details>` dentro de `#v8637Fixed`; Desde/Hasta con `<datalist id=v8643PL>`. `v8643Addr(texto)` = dirección del lugar con ese
  nombre o el texto tal cual. «Guardar lugares» recalcula con `v8643CalcAll` los km de las caminatas que usan un lugar cambiado;
  renombrar un lugar renombra el from/to de sus caminatas.
- `fuente/v8659_orden_rutina.js` (8.6.59, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8643):
  al cargar una rutina manda **siempre el orden de la rutina** (`ROUTINES[día].items`, o sea Mis rutinas / Mi semana).
  Reemplaza `orderByRoutine` (devuelve los items tal cual) y `saveRoutineOrder` (no hace nada): antes `routineOrder[día]` se
  reescribía al empezar y al terminar cada entreno con el orden en que hizo los ejercicios y la semana siguiente cargaba ese.
  Subir/Bajar en el setup o «Hacer ahora» solo afectan esa sesión; para cambiar el orden fijo, editar la rutina.
  `data.settings.routineOrder` se deja en los datos (no se usa ni se borra).
- `fuente/v8660_descanso_superserie.js` (8.6.60, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8659):
  envuelve `restSeconds(name)`: si ese ejercicio del `draft` tiene `superset`, devuelve el **mayor** descanso de los miembros
  no saltados de esa superserie (antes era el del último en terminar la vuelta, p. ej. 2 min de pantorrilla en vez de 4 de
  prensa). Calentamientos siguen en 90 s. Sin claves de datos nuevas.
- `fuente/v8661_ajustes_comida_entreno.js` (8.6.61, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8660;
  necesita v8633, v8637 y v8641; todo dentro de `if(V8661_ON)`): (1) **Snack pequeño**: envuelve `v8633Budget` y reemplaza
  `v8633BudgetWhy`: mientras no hay snack registrado solo aparta `V8661_SNK.k`=80 kcal / 2 g (antes el 10 % del día) y el resto se
  reparte entre las comidas grandes (25/35/30); el snack sugerido ≤ 120 kcal / 5 g. «Tope» → «meta» en los textos (v8633, v8637).
  (2) **Días sin trabajo**: `settings.v8661.free {fecha:true|false}` (solo lo que cambió Jaider frente al festivo); festivos de
  Colombia calculados (`v8661Fest`: fijos, ley Emiliani al lunes y Semana Santa; probado con 2026). `v8661Sync()` (al inicio de
  `renderFood`) pone `settings.v8641.home[día].a=true` en los días libres de la semana y guarda el valor de siempre en
  `settings.v8641.homeBase` (se restaura solo). Tarjeta `.v8661-free` («No trabajo hoy» / «Sí trabajo») bajo la de Pesar; `v8633Open`
  envuelto: almuerzo en día libre abre con `restOff`. OJO: las funciones de v8641 están dentro de un `if` (bloque), por eso no se
  envuelven desde fuera: se actúa sobre sus datos. (3) **Peso**: `carryLoadForward` envuelto: al terminar una serie normal, las
  siguientes sin hacer ni tocar toman su carga/unidad (antes solo las vacías o `autoLoad`; las del último entreno quedaban fijas).
  (4) **Tiempos sin botón**: `settings.v8637.noStart=true` (oculta «▶ Empiezo la serie»; marca `v8661ns`). `draftWorkout` guarda
  `presentedAt`/`restStartedAt` en cada serie; `v8637SetTimes` (con el nombre del ejercicio vía WeakMap en `v8637Timing`): ejecución =
  `completedAt − min(presentedAt, restStartedAt+descanso+pausas) − margen` (7 s; 30 s en prensa, peso muerto, press inclinado,
  sentadilla, hack: `V8661_HEAVY`/`V8661_DELAY`); si da algo absurdo frente a la estimación por reps, usa la estimación; descanso =
  descanso programado + margen. Series con marca «▶» o sin esos datos (entrenos viejos) siguen como antes.
- `fuente/v8662_adapta_compras_caminatas.js` (8.6.62, **solo app de Jaider**; justo antes de `initV7();`, después de v8661; usa
  `v8661Api.isFree` (var expuesta al final del bloque v8661)): (1) snack guardado sin kcal: dentro de `v8633Budget` se estima
  (`v8662Est`: alimento por la primera palabra del nombre, cantidad «N g» / «N unidades» / porción normal; si no reconoce, 80 kcal)
  y se restaura al salir (no se guarda). (2) «📅 Compras de la semana que viene»: `v8662NextHtml` corre `v8633WeekPlan` →
  `v8641Fit` → la lista ORIGINAL (`_sh8662`, ¡no el envoltorio: se llamaba a sí mismo!) sobre copias de `settings.v8633/v8641`, con
  `window.Date` falso (lunes siguiente) y `persist` apagado; todo se restaura en `finally`; quita botones (solo mirar).
  (3) `v8637RoutesOn`: día libre → solo Casa→Gym/Gym→Casa si hay entreno (plan o guardado), si no ninguna; día de trabajo sin
  entreno (ya pasó sin entreno guardado, o no está en el plan) → quita las rutas con Gym y agrega `auto_metro_casa` (copia de
  Casa→Metro). (4) Meta fija una vez (`settings.v8633.v8662fix`): modo manual, 2200 kcal / 150 g. (5) `papaaire` = 93 kcal,
  2,5 g prot por 100 g (sin aceite).
- `fuente/v8663_calorias.js` (8.6.63, **solo app de Jaider**; justo antes de `initV7();`, después de v8662): corrige `V8633_DB` (arepa 150, platano 135, yuca 150 kcal/100 g) tras revisar con USDA y etiquetas colombianas. Si cambias un valor, hazlo aquí (o en un bloque nuevo) y avisa en Novedades.
- `fuente/v8664_variedad.js` (8.6.64, **solo app de Jaider**; justo antes de `initV7();`, después de v8663): 7 platos nuevos en
  `V8633_CENAS` con receta en `V8635_REC`; `window.v8664Var(pick,need)` (lo llama `v8641Ahorro` dentro de su `cost`: repetir plato
  +3, menos de 3 carnes +5 c/u, platos de la semana anterior +2; historial en `settings.v8664.hist`); `window.v8664Mix(id)` (lo
  lee `v8641MixHtml`: verduras/ensalada que rotan por semana). Esas dos llamadas se agregaron EN v8641 (fuente e index).
- `fuente/v8665_semana_siguiente.js` (8.6.65, **solo app de Jaider**; justo antes de `initV7();`, después de v8664): 10 platos más;
  quita «🔀 Otra semana» de `v8633WeekHtml`; plan de la semana que viene en `settings.v8664.next {ws,d,l}` (lo guarda la vista
  previa de v8662, que se editó para usar `window.v8664NextGet/NextSet/Start/Dishes`); botón `data-v8665-reroll`;
  `v8633WeekPlan` envuelto: al llegar esa semana adopta `next` (week, lw y `v8641.opt=ws` para que el ahorro no lo cambie).
- `fuente/v8666_despensa_real.js` (8.6.66, **solo app de Jaider**; justo antes de `initV7();`, después de v8665): `v8666Sync()` (al
  inicio de `renderFood`) descuenta de `settings.v8641.pan.items` los gramos reales de cada comida con `pesada` (fecha ≥ `pan.at`),
  con `settings.v8666.ded {mealId:{date,type,k,sig}}` para ajustar ediciones y devolver lo borrado. `window.v8666Done(slot)`;
  en v8641 (fuente e index) se editó: `window.v8666Api`, y `v8641AllocUntil`, `v8641SettleOldWeek` y `v8641Alloc` saltan
  (o dan por cubiertos) los slots ya descontados.
- `fuente/v8667_variedad_fuerte.js` (8.6.67, **solo app de Jaider**; justo antes de `initV7();`, después de v8666): envuelve `window.v8664Var` con castigos fuertes (plato repetido +15, carne >2 veces +6, animal >4 +5, sin res +8, sin pescado/atún/sardina +4) y borra una vez `settings.v8664.next` (marca `v8667`).
- 8.6.68 (editado dentro de `fuente/v8666_despensa_real.js`): `v8666Sync` también toma las comidas de la semana actual anteriores a `pan.at` (devuelve lo que restó el plan para ese slot, guardado en `ded[id].b`, y resta lo real) y las escritas a mano en casa (`v8666Rows`: estima con la lista de alimentos; salta `rest`/`menu`). `v8666Api` ahora trae `Slots` y `Plan` (editado en v8641).
- `fuente/v8669_armar_con_lo_que_tengo.js` (8.6.69, **solo app de Jaider**; justo antes de `initV7();`, después de v8668): el botón `[data-v8641-fit]` (escucha en `window`, captura, antes que v8641) corre `v8669Armar()`: almuerzos/cenas desde hoy sin registrar, solo platos cuyos alimentos P/C están en la despensa (≥ 60 %), primero carne; luego `v8641Ajuste`. `v8666Api` trae también `Refresh` y `Ajuste`.
- `fuente/v8670_variedad_verduras.js` (8.6.70, **solo app de Jaider**; justo antes de `initV7();`, después de v8669): variedad de
  acompañantes y verduras. (1) `pataconaire` en `V8633_DB` (plátano verde en freidora sin aceite, 140 kcal/100 g; `patacon` es el frito
  del restaurante y no se toca), con PREP/RAW; **en v8641 (fuente e index)** se editó `V8641_KW` («patacón / plátano verde» →
  pataconaire) y `V8641_GRP` (verduras). 10 platos nuevos (papa negra, maduro, patacón, al horno) con REC. **Sin yuca** (no le gusta):
  `molidayuca` y `pescadoyuca` conservan el id pero ahora llevan maduro / papa criolla. (2) Envuelve `window.v8664Var`: acompañante
  repetido > 2 (+4 c/u), arroz en más de la mitad, falta papa/criolla/maduro/patacón (+3 c/u), < 2 platos con verduras, cerdo > 3
  (+4 c/u), yuca +50. (3) Reemplaza `window.v8664Mix`: 3 verduras / 3 de ensalada por semana desde listas de 8 (cambian cada semana),
  lo que está en «Lo que tengo» (texto de `pan.items`) entra primero y el pepino va siempre en la ensalada; cada `V8635_REC` se
  envuelve para nombrar esas verduras. `dg` de ensalada y verduras = 150 g. (4) Borra una vez `settings.v8664.next` (marca `v8670`).
- `fuente/v8671_factura.js` (8.6.71, **solo app de Jaider**; justo antes de `initV7();`, después de v8670): «🧾 Leer la factura
  (foto)» dentro de `.v8641-pan` (se monta tras `renderFood`). Usa `readImage` + `aiVision` (el mismo lector del menú) y pide JSON
  `{items:[{nombre,cantidad,unidad:kg|g|lb|und,factura}]}` solo con comida. Revisión en memoria (marcar, nombre, gramos; «und» sin
  peso conocido pide pesarlo) y modo «Sumar» o «Poner esta cantidad». Guarda en `settings.v8641.pan.items` como el ＋ (en
  verduras/ensalada junta los nombres en `t`, que v8670 usa para elegir las verduras). **En v8641 (fuente e index)**: `v8666Api`
  trae `Parse, Name, Settle, Norm`, y `V8641_KW` reconoce pimentón, coliflor, espinaca (verduras), remolacha y rábano (ensalada).
  8.6.72 (editado dentro de `fuente/v8671_factura.js`): `settings.v8671.alias {clave de la descripción de la factura: nombre}` (aprende
  cuando Jaider corrige el nombre; máx. 200; no aprende mezclas). `v8671Split` / «mitad verde mitad maduro» o «N maduros y N verdes»
  → plátano maduro + plátano verde (al guardar la factura, en el ＋ con escucha en `window` antes que v8641, y una vez sobre lo que
  ya estaba en `pan.items` al abrir Comida). El prompt conoce el formato `# CÓD DESCRIPCIÓN U.M CANT TOTAL` (WS = kilos).
  8.6.73: `V8641_KW` (v8641, fuente e index) con más cortes: entrada `res` nueva ANTES de `cerdo` (lomo fino/de res, punta de anca,
  falda, desmechar, morrillo…; sin `\bres\b` para que «carne molida de res» siga siendo molida), `cerdo` + cañón/solomito/bondiola/
  tocino/panceta, `pollopierna` + alas, `pescado` + salmón/trucha/basa/corvina/etc. En v8671 (`renderFood`): los `pan.items` sin id
  se reintentan una vez (`kw73`).
- `fuente/v8674_usar_lo_que_tengo.js` (8.6.74, **solo app de Jaider**; justo antes de `initV7();`, después de v8671): envuelve otra vez
  `window.v8664Var`: comprar una carne mientras queda > 150 g de carne de la despensa sin usar = +30 (+1 c/40 g); acompañantes
  (`cap` = g/180, arroz/pasta g/70) pedir uno que no tiene mientras sobran otros +8, y repetir uno que tiene no paga el +4 de v8670.
  6 platos nuevos (lomocriolla, rescriolla, costillapatacon, cerdopatacon, costillamaduro, molidapatacon) con REC. Borra una vez
  `settings.v8664.next` (marca `v8674`).
- 8.6.75 (editado en `fuente/v8641_despensa.js` y `fuente/v8669_armar_con_lo_que_tengo.js`, fuente e index): `v8641Per` usa
  `V8641_PER` (platano 4,5 · molida/pollomolido/pescado 4 · pataconaire 3,5 · aguacate 3 · otras carnes 3 · verduras 2,5 · ensalada/
  frutas 2 · huevo/queso/arepa 1,5 · papacriolla 1,3 · papa y demás tubérculos 1,2 · granos 0,4); `v8666Api.Per`. v8669Armar puntúa cada
  plato con gramos × `Per` (antes carne × 3 + carbohidrato).
- `fuente/v8676_cambiar_con_lo_que_tengo.js` (8.6.76, **solo app de Jaider**; justo antes de `initV7();`, después de v8674): el 🔄
  (`[data-v8633-wswap]` cenas, `[data-v8641-aswap]` almuerzos; snacks no) rota solo entre platos con P y C en «Lo que tengo» (≥ 60 %,
  descontando las comidas anteriores desde hoy), ordenados por gramos × `v8666Api.Per`. Sin opciones: toast y queda el 🔄 viejo.
  `window.v8676Opciones(slot)`. Escucha en `window` (captura).
- `fuente/v8677_claude.js` (8.6.77, **solo app de Jaider**; justo antes de `initV7();`, después de v8676) + **backend v26**: puente con
  Claude. Claude (herramienta de Drive: solo puede CREAR archivos) deja órdenes .json en la carpeta `Claude_Bandeja`
  (id `1gWjaHEKgmOO5euPpWsZ5PuYoT5rnX_bk`, dentro de la carpeta de la app). `gas('claude_bandeja',{done})` las lee y manda a la
  papelera las aplicadas; la app revisa al abrir, al volver y cada 90 s. Órdenes (`id` único obligatorio):
  `creatina {fecha, accion:marcar|desmarcar}`, `comida {fecha, comida, items:[{id|nombre, g (cocido, como en Pesar), k?, p?}], nota?}`,
  `borrar_comida {mealId}`, `despensa {items:[{texto:"500 g de …"}], modo:sumar|poner}`. Aplicadas: `settings.v8677.done` (300) y
  `settings.v8677.log` (30). `gas('claude_estado',{payload})` guarda `claude_estado_jaider.json` (comidas 14 días con ids, creatina 30
  días, metas, despensa, plan desde hoy, catálogo de alimentos con id/kcal/macros por 100 g, claudeLog) ≥ 8 s después de cada
  `persist` y como mucho 1 vez por minuto. Las comidas de Claude llevan `claude:true`.
- `fuente/v8679_salsas_suplementos_nube.js` (8.6.79, **solo app de Jaider**; justo antes de `initV7();`, después de v8678):
  (1) «🧂 Salsas y especias» en `settings.v8679.salsas [{k,n,kc}]` (kc = kcal por cucharadita, catálogo `V79_SAL`), tarjeta
  `.v79-card` debajo de `.v8641-pan` (misma pestaña v8639, se sincroniza con un listener en captura). `window.v8666Api.Parse`
  envuelto: salsas/especias y «Suplemento: …» se guardan aquí (devuelve `err` con «guardada en …», así la orden de despensa de
  Claude lo registra); al resto le quita paréntesis, «:» y «tajadas» antes del Parse original. (2) Cada `V8635_REC[id]` y
  `V8635_PREP[id][1]` (proteínas, papa/plátano en freidora) envuelto con `v79Tips(ids)`: paso «🧂 Salsas: …» solo con las salsas
  que tiene, en cdtas y con kcal. (3) «💊 Suplementos» en `settings.v8679.sup [{id,tipo,n,total,porc,abierto,usos}]`: creatina
  descuenta 1 porción por día marcado en `creatineDays()` desde `abierto`; otros con «＋ Porción hoy». Aviso con ≤ 10 porciones.
  (4) `gas()` envuelto: a `claude_estado` le suma `v79Extra()` → `planDetalle` (cada comida desde hoy con gramos, kcal,
  proteína y receta vía `v8641Rec`), `salsas`, `suplementos`, `entrenos` (21 días), `pesos`, `chequeo`; y corrige el nombre de
  los snacks en `plan`.
- `fuente/v8680_arroz.js` (8.6.80, **solo app de Jaider**; justo antes de `initV7();`, después de v8679): Jaider ama el arroz y lo
  quiere siempre. (1) A cada plato de `V8633_CENAS` con carbohidrato y sin arroz (menos caldo, arepa, atun, molidapasta y los de
  pasta) se le agrega `'arroz'` a `foods` justo después del primer carbohidrato (marca `arroz80:true`); v8633PlanRows reparte las
  kcal de carbohidrato entre los dos. Nombre «…, arroz y …» (o «… y arroz»; v8641NameOf lo quita si ese día queda < 40 g) y cada
  `V8635_REC[id]` envuelto con «Haz el arroz (N g crudo); sirve N g.» al inicio si la receta no lo nombra. (2) `window.v8664Var`
  envuelto: devuelve el castigo de v8670 por arroz en más de la mitad y suma +3 por plato sin arroz (menos caldo). (3) Una vez
  (`settings.v8680.ok`): borra `settings.v8641.adj`, `settings.v8641.opt` y `settings.v8664.next` para reajustar con arroz, y en
  `pan.items` pasa a `ensalada` lo leído como pollo por decir «repollo». **En v8641 (fuente e index)**: `V8641_KW` pollo =
  `/pechuga|(?<!re)pollo/`. Si agregas un plato nuevo a `V8633_CENAS` después de este bloque, ponle arroz tú mismo.
- `fuente/v8681_acomodo_pesar.js` (8.6.81, **solo app de Jaider**; justo antes de `initV7();`, después de v8680; necesita v8633):
  Pesar en modo **«yo acomodo»** (`v8633St.fix`). Mientras no toque nada, el reparto de siempre (`v8633PlanRows`). Al mover gramos
  (−/＋, escribir), poner la bolsa o elegir 🎯, pasa a fix: `v8633Plan` envuelto deja cada fila como está y solo el **🎯 receptor**
  (`v8633St.recv`, solo P/C) recibe lo que sobre o falte para cerrar en `B.k`; sin 🎯 la diferencia queda en la **bolsa**
  (`B.k − total`), tarjeta `.v81-card` encima de `.v8633-list` con botones `data-v81-put=id` (mete/saca toda la bolsa en ese
  alimento) y `data-v81-recv=id|''`. Mover a mano el 🎯 lo quita (solo en esa sesión). `v8633Redist` envuelto (solo en fix):
  agregar/quitar ya no reinicia; lo nuevo entra con la bolsa (P/C, sin 🎯) o su porción normal. Aviso `.v81-msg` con lo que
  cambió y sus kcal; los chips para agregar muestran kcal/100 g o por unidad. Datos: `settings.v8681 {recv:{tipo:id} (🎯 preferido,
  se aplica al abrir si el alimento está), drafts:{'fecha|tipo':{rows:[{id,g,lock}],recv,at}}}`: el borrador se guarda en cada
  render en fix, se restaura al abrir esa comida (o al cambiar de pestaña de tipo) y se borra al guardar o con «↺ Volver a lo
  que sugiere la app»; los de más de 4 días se limpian. Editar una comida ya pesada abre en fix sin 🎯. Ojo: el id de estilo es
  `v8681css` (`v81css` ya lo usa el bloque 8.1).
  8.6.82 (editado dentro del mismo bloque): la pantalla no salta al redibujar Pesar. `v8633Render` envuelto toma anclas visibles
  (`v81AnSel`: filas, bolsa, aviso, botones, buscador, detalles) ordenadas por cercanía al último toque (`pointerdown` → `v81Y`) y
  después corrige `.v8633p.scrollTop` con la primera que siga existiendo (`v81Keep`). Lo decorativo pasó a `v81Decor(o,S)`.
- `fuente/v8678_ideas_opengym.js` (8.6.78, **solo app de Jaider**; justo antes de `initV7();`, después de v8677): ideas de
  openGym (AGPL) escritas desde cero, sin copiar su código. (1) `muscleHtml` envuelto: silueta SVG frente/espalda (`V78_SHAPES`)
  antes de `.mlist`, coloreada con `muscleSetsDone`/`MUSCLE_RANGE` o, en modo «Descanso» (`v78MapMode`), por días desde el último
  entreno de cada músculo (`v78LastTrained`). (2) Historial → «✍️ Escribir un entreno pasado» (`#v78TxtBtn`, ventana foodModal):
  `v78ParseLine` (peso x reps, «100 5x5», «pc», «lb», «por lado», «r2», coma decimal), `v78Match` (catálogo + propios +
  historial, bono por uso; dudoso → pide elegir), sin kg/lb usa la unidad/modo de la última vez; guarda `w.written=true`.
  (3) Editor (`openEditWorkout` envuelto): «＋ Serie», ⧉, ✕, «Quitar ejercicio», «＋ Agregar ejercicio», ↩ Deshacer y deslizar la
  etiqueta S1/S2…; antes de cada cambio aplica lo escrito con el `saveEditedWorkout` original con `persist/closeEdit/toast/rebuildPRs`
  apagados (`v78ApplyEdit`). Copia al abrir (`v78EB`): un MutationObserver de `#editModal` la restaura si se cierra sin «Guardar».
  (4) `seriesGuidance` envuelto: «💡 Por qué este peso» (targets de la vez pasada + `plannedReps`). (5) Logros: `#v78Ach` después de
  `#achWeekly` con «📅 Tu año» (mapa de calor) y (8) «💪 Fuerza relativa» (Epley ≤12 reps, 90 días, ÷ peso del día interpolado
  `v78BodyKg`, total levantado). (6) `renderAnalytics` envuelto + escucha de `#statsPeriod`: `#v78Cmp` compara con el periodo
  anterior a la misma altura. (7) `openPhotoView` envuelto: «Deslizar» antes/después (`#v78BA`). (9) `renderTrainExtras` envuelto:
  «¿Cómo llegas hoy?» en `data.settings.v78.check[fecha] {s,e,d,at}` o `{skip}` (máx. 120 días); `fatigueAssessment` envuelto
  sube a media y aconseja RIR 2–3 si s=mal, e=baja o d=mucho; el Historial lo muestra en cada entreno.
- **8.6.87 (solo app de Jaider)**: «Registrar comida» (`renderFood`, index base) abre por defecto en **Snack** (`initSel(foodPreType||'snack')`)
  en vez de `autoMealType` (que mandaba lo extra al primer desayuno/almuerzo/cena sin registrar). El botón «Por registrar»
  (`[data-today-food="pend"]`) ahora pasa `foodPreType=autoMealType(foodDate)` para seguir abriendo la comida que toca. Pesar comida
  (`v8633Open`) conserva `autoMealType`. Por el chat: lo que no sea del plan se registra como `snack`, salvo que Jaider diga la comida.
- `fuente/v8686_descarga_obligatoria.js` (8.6.86, **solo app de Jaider**; justo antes de `initV7();`, al final, después de v8685):
  la semana de descarga ya no se propone: `deloadHtml` envuelto → si no hay descarga activa llama `v8686Check()` y, si
  `deloadAdvice()` (criterios de v8610: fatiga alta + ≥2 estancados o ≥4 semanas seguidas) devuelve algo, llama `startDeload()` solo
  (guarda `data.settings.deload={start,end,auto:true,why}`). Solo con `flowPhase==='setup'` (nunca en pleno entreno) y con ≥14 días desde
  el fin de la última descarga (`settings.deloads`); ignora el viejo `deloadDismissed`. Sin descarga activa la tarjeta no sale
  (no hay «Empezar»/«Ahora no»); con descarga activa se quita «Terminar» y un clic capturado en `[data-deload-stop]` no hace nada.
  Se revisa al dibujar Inicio/Entrenar/Logros, a los 2,5 s de abrir y al volver a primer plano.
- `fuente/v8622_pesar_comida.js` (8.6.22, ya no va en el index desde 8.6.26; reemplazado por v8633, **solo app de Jaider**; la libre lo trae apagado por `MP_PUBLICA`/`V88_APP`; justo
  antes de `initV7();`, después de v8619): Comida → «⚖️ Pesar comida» (ventana `#v8622`, role=dialog para que v88 la cierre con
  volver). La primera vez fija `data.settings.nutritionGoals` en 2400 kcal / 140 g (copia anterior en `settings.v8622.prev`).
  Presupuesto = lo que queda del día × `V8622_SPLIT` (des 25 · alm 35 · snack 10 · cena 30) entre esta comida y las que faltan;
  una comida guardada sin kcal (almuerzo de la U) cuenta como su parte normal. Reparto (`v8622Plan`): verdura/grasa/fijo con su
  porción, proteínas hasta la meta de proteína (máx. 60 % de las kcal, en unidades si tienen: huevo, lata), carbohidratos con lo
  que sobra (5 g), 3 pasadas para restar la proteína de los carbohidratos. Gramos cambiados a mano = `manual` (no se recalculan).
  Base `V8622_DB` (por 100 g como se come) + propios en `settings.v8622.mine`; última selección por tipo en `settings.v8622.last`.
  Guarda una comida normal con `pesada:[{id,n,g,k,p}]`; ⚖️ junto al 🗑 la reabre para cambiar gramos.
- `fuente/v890_snacks.js` (8.5.19, apps de **Jaider y Ella**; la libre lo trae apagado por `MP_PUBLICA`): editor de la
  lista de snacks de Ella, guardada en el servidor (`snacks_ella.json`, acciones `snacks_get` / `snacks_edit` con
  `op: add|upd|del|reset`, backend v21; usuario `ella` o `prueba` como el resto). Ella lo abre desde Comida → “✏️ Mi lista”;
  Jaider desde “Progreso de Ella” → Snacks de Ella (con 🧪 Prueba). Cada snack: `{id,t,k,p,w,by,at}`; `by:'jaider'` = sugerencia
  (a ella le llega notificación por `pending_notifications` y sale primero 3 días como “Nuevo de Jaider”). La lista
  base está en el backend (`SNACKS_BASE`) y en v870 (`H87_IDEAS`, para usar sin conexión): si cambias una, cambia la otra.
  Va antes de `initV7();`, después de v880, en los dos `index.html`.
- `fuente/v870_ella_comidas.js` (8.5.17, **solo app de Ella**): registrar comidas es obligatorio (la pestaña Comida
  siempre está, el cuestionario ya no lo pregunta) y 3 snacks al día altos en calorías y poco saciantes (le cuesta comer):
  tarjeta arriba en Comida con ideas y botón "+ Lo comí" (se guarda como comida tipo `snack` con kcal/proteína), aviso en
  Resumen si va atrasada, notificaciones `h87_snack1..3` (horas en `reminders.snack1..3`, apagado con `reminders.snacks`),
  aviso de una sola vez (`settings.h87.seen`) y contexto para la IA de comidas/coach. Va en `trabajo/ella/assets/index.html`
  justo antes de `initV7();` (después de v860). Si lo cambias, pégalo de nuevo ahí.
- `fuente/v860_registros.js` (8.5.16): pesos raros. Va en los dos `index.html` justo después del bloque v8.5.0 (antes de
  `initV7();`); la libre lo hereda de la de Jaider. Al terminar una serie, si el peso no cuadra con las últimas sesiones del mismo
  ejercicio (kg totales; lb→kg, "por lado"×2; placas aparte) pregunta con `confirm`; confirmado queda `st.loadOk=true` (también
  en `draftWorkout`). Los raros sin confirmar se quitan de `getPRsAgainst`, `recordEvents`, `exGroups`, `evaluateSetPR`,
  `recordPoints` y `bestBeforeVariant`, y Logros los lista con "Era correcto". Si lo cambias, pégalo de nuevo en los dos.
- `fuente/QuickWidget.java`, `fuente/Qw*.java`, `fuente/Ext2.java` (8.4.18, dentro de las APK como classes7.dex):
  un widget por acceso rápido (Entrenar, Comida, Creatina, Peso, Fotos, Historial y, en la de Ella, Mi ciclo), redimensionables,
  y los controles de música. La página llega a ellos con `NativeStore.savePhoto('__media__', 'toggle|next|prev|active')`
  y `NativeStore.savePhoto('__widget_pin__', 'q:<tipo>')`. Ganchos en smali: al inicio de `Extra.savePhoto` (llama a
  `Ext2.handles/hook`) y de `GymWidget.updateAll` (llama a `QuickWidget.updateAll`). Recursos nuevos: `res/layout/widget_quick.xml`
  y `res/xml/widget_quick_info.xml`. Los widgets viejos (Panel Diario y Entreno Rápido) ya no aparecen en la lista de widgets;
  `GymWidget` sigue como receptor de las acciones de creatina y descanso.
- Si algún día hay que tocar el manifiesto o los recursos: `apt-get install apktool android-sdk-platform-23 dalvik-exchange`,
  `apktool d` de la APK, editar, `apktool b`, y copiar a `trabajo/<app>/` solo `AndroidManifest.xml`, `resources.arsc`, `res/`
  y los `classesN.dex` que cambiaron (los IDs de recursos se conservan). Java nuevo: `javac --release 8` contra el android.jar
  y `dalvik-exchange --dex` → un `classesN.dex` nuevo en `trabajo/<app>/`.
- `fuente/v8683_pasos.js` (8.6.83, **solo app de Jaider**; justo antes de `initV7();`, después de v8681): tarjeta «👟 Pasos del
  día» (`#v8683`) debajo del peso (pestaña Cuerpo). Anotación a mano por fecha, promedio de los últimos 7 días anotados y meta
  editable. Datos: `settings.v8683 {goal:8000, days:{fecha:pasos}}`. No cambia las calorías. No viaja en `progreso_jaider.json`
  (esa copia solo lleva entrenos y rutinas).
- `fuente/v8684_porciones_restaurante.js` (8.6.84, **solo app de Jaider**; justo antes de `initV7();`, después de v8683; necesita v8633 y v8661):
  el almuerzo del restaurante del trabajo viene en porciones pequeñas. Cambia en `V8633_REST` las porciones típicas (g cocidos):
  arroz 80, fríjoles 120, lentejas 120, molida 65, res/cerdo 70, pollo 90, pescado 100, pasta 110, papa/yuca 80, patacón 60, maduro 40,
  arepa 50, ensalada 50, aguacate 30, sopa 200; agrega `chorizo` (25 g, Proteína) antes de `res`. «Poquito/Normal/Bien servido»
  (0,8/1/1,25) se aplica sobre esto. `window.v8684Rest()` y `claude_estado.porcionesRestaurante` (`gas` envuelto) las exponen para
  que Claude registre los almuerzos del restaurante (órdenes `comida` del puente) con las mismas porciones. Sin claves de datos nuevas;
  las comidas ya guardadas conservan sus kcal.
- `fuente/v8685_crudo_verduras.js` (8.6.85, **solo app de Jaider**; justo antes de `initV7();`, después de v8684; necesita v8641 y v8670):
  `window.v8685Row(id,g,nombre,clave,nombrePrimero)` devuelve cómo mostrar un alimento del plan: **carnes en peso crudo** (res/cerdo ×1,3,
  pierna de cerdo ×1,4, pollo ×1,35, molida/pollo molido ×1,3, pescado ×1,2, espinazo ×2,5 y pierna de pollo ×1,6 «con hueso»;
  redondeado a 5 g, con «(crudo)»), **verduras por nombre** (`verduras`: 2 de las 3 de `v8664Mix('verduras')` rotando por día/tipo, con
  gramos según su parte; `ensalada`: «150 g ensalada (pepino 60 g, …)») y `null` para lo demás (arroz y el resto siguen cocidos).
  **En v8641 (fuente e index)** se editaron: la fila de «Por registrar» (`v8641PendRows`) y la fila de la semana (`v8633WeekHtml`) llaman
  a `v8685Row` (con respaldo al texto de antes si devuelve null), y la receta de «Por registrar» ya no va abierta: «👨‍🍳 ¿No sabes cómo
  hacerlo? Ver preparación». Los gramos guardados, las kcal y Pesar NO cambian (siguen en cocido); es solo cómo se muestran.

- `fuente/v8690_sueno.js` + `fuente/Sleep.java`, `SleepService.java`, `SleepLogic.java` (8.6.90, **solo app de Jaider**; justo
  antes de `initV7();`, después de v8689): **Modo sueño**. Tarjeta en Inicio → ventana `#v8690`. La página usa
  `NativeStore.savePhoto('__sleep__','start'|'test'|'settings'|'appinfo'|'clock')` y `loadPhoto('__sleep__')` (JSON). Los ganchos
  están al inicio de `Extra.savePhoto/loadPhoto` (smali de classes4). `SleepService` es un servicio de accesibilidad
  (manifiesto, `res/xml/sleep_service.xml`, string `sleep_desc`, `<queries>`) que pone una capa hasta 1 min antes de la próxima
  alarma del reloj o 8 h (prefs `mp_sleep`). **Reglas que no se rompen:** nunca tapa la pantalla de bloqueo, llamadas, reloj ni
  teléfono; el final solo se adelanta, nunca se atrasa; ante cualquier error queda libre. Desde 8.6.91 (pedido de Jaider) no hay
  salida de emergencia ni botón del reloj en la capa: solo «Llamar».
  Las clases van en `classes8.dex`: `javac --release 8 -cp android.jar` + `dalvik-exchange --dex --min-sdk-version=26`.
  La prueba de `SleepLogic` es en Java puro (sin Android).
  8.6.92: **automático** (prefs `mp_sleep_cfg {auto,lat,lon}`): 8 h antes de una alarma de 3–10 a. m. (con ≥ 1 h de margen, para
  que posponer no rebloquee) se bloquea solo si el teléfono está en la casa (≤ 150 m); si sale (> 400 m) se libera; sin
  ubicación no bloquea. Se revisa con la pantalla encendida (no usa alarmas). Permisos de ubicación (incluida en segundo plano).
  8.6.93: salida tediosa (`ExitCode.java`, pedido de Jaider): 20 grupos de 8 dígitos (2 en prueba) con teclado propio revuelto
  (un EditText no sirve: la capa de accesibilidad tapa el teclado del sistema); apagar la pantalla reinicia. Al salir,
  `mp_sleep_cfg.skip` evita que el automático rebloquee esa noche.
  8.6.94: Spotify libre (`Sleep.SPOTIFY`, botón en la capa; `<package>` en `<queries>`).
  Comandos nuevos: `perm`, `home`, `auto:1|0`. Ojo: `savePhoto` llega en el hilo de la página; lo que toque vistas va con
  `handler.post` (error de 8.6.90–8.6.91).
  8.6.95 (pedido de Jaider): **posponer y aviso antes**. Comandos `post:5|post:10` y `lead:0|5|10`. Prefs `mp_sleep_cfg`:
  `postFor` (la alarma a la que aplica; si cambia la alarma se reinicia), `postUntil` (libre hasta esa hora), `postUsed` (ms, tope
  `SleepLogic.POST_MAX` = 10 min por noche), `lead` (min de aviso, por defecto 10), `warned` (hora de inicio ya avisada).
  Inicio del automático = `SleepLogic.autoStart(alarma, postUntil)` = máx(alarma − 8 h, postUntil). `Sleep.canPost`: solo el
  automático, antes de empezar o en sus primeros 15 min ya bloqueado (`POST_AFTER_START`); bloqueado → `clear` (no `release`,
  así vuelve a bloquear). Aviso: `SleepService.warnSoon` (en `watch`, pantalla encendida, solo si está en la casa) →
  `Sleep.warn` (canal `mp_sleep_v8695`, id 8695, acciones «Posponer 5/10 min» → broadcast `com.jaider.gimnasio.SLEEP_POST`
  al receptor dinámico NOT_EXPORTED del servicio). En la capa: botones `post5/post10` visibles según `canPost`.
  `load` agrega `start, postUsed, postMax, canPost, locked, lead`. En la página (v8690, fuente e index): `postBody`/`leadBody`.
  classes8.dex: `javac --release 8 -cp android-23/android.jar` de Sleep, SleepService, SleepLogic y ExitCode, luego
  `jar cf s.jar com` y `dalvik-exchange --dex --min-sdk-version=26 --output=classes8.dex s.jar` (con la carpeta da error de ruta).
  8.6.96 (pedido de Jaider): **horas elegibles** 6–10 (por defecto 8), comando `hours:N`, pref `mp_sleep_cfg.hours`,
  `Sleep.hours/span`. `SleepLogic.DEF` = 8 h; `MAX` pasó a 10 h (tope de seguridad de `active`). `until/autoStart/autoWindow/
  postpone` tienen versión con `span` (las de antes usan `DEF`). Se usa en el manual («Bloquear ya»), el automático, el aviso y
  el texto de la capa. `load` agrega `hours`. Página: `slH(s)` y `hoursBody` (si subir las horas lo mete ya en el bloqueo, pregunta).

### 8.6.98 · Descanso el miércoles y prensa primero
- `fuente/v8698_miercoles_descanso.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8697): prensa antes que
  extensión en sus rutinas (una vez, `settings.v8698o`). Desde el lunes **2026-12-18** (`V8698_DESDE`): `HYP_PLAN` 3 = descanso,
  4 = Pierna A, y las rutinas propias de los días 3 y 4 se intercambian (una vez, `settings.v8698`). Antes de esa fecha no cambia.

### 8.6.99 · Semana de 5 días
- `fuente/v8699_cinco_dias.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8698): desde el 2026-12-18, viernes =
  Torso y brazos (`V8699_VIE`, 2 series c/u desde 8.7.10; laterales 3 desde 8.7.11), sábado = descanso; la rutina propia del sábado queda sin día. Flag `settings.v8699`.

### 8.7.11 · Push sin press militar
- `fuente/v8711_sin_press_militar.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8699): quita «Press militar»
  de su rutina propia del lunes (una vez, `settings.v8711`).

### 8.7.12 · Elevaciones frontales en polea
- `fuente/v8712_frontales_polea.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8711): crea el ejercicio y lo
  pone en su push (2 series, una vez, `settings.v8712`).

### 8.7.13 · Orden de curls en Pull
- `fuente/v8713_bayesiano_primero.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8712): curl bayesiano antes
  que predicador el martes (una vez, `settings.v8713`).

### 8.7.14 · Superserie Prensa + Pantorrilla
- `fuente/v8714_superserie_prensa.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8713): Pantorrilla después
  de Prensa, superserie automática al cargar (`draft[].ssAuto`), predicador antes que bayesiano (`settings.v8714`, deshace 8.7.13).
  El viernes (`V8699_VIE`) ahora es aperturas, jalón, press inclinado, remo.

### 8.7.15 · Orden del domingo
- `fuente/v8715_orden_domingo.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8714): peso muerto rumano,
  extensión, femoral sentado (`settings.v8715`).

### 8.7.16 · Calentamientos seguidos
- `fuente/v8716_calentamiento_seguido.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8715): envuelve
  `beginRest`; sin descanso entre calentamientos del mismo ejercicio salvo `V8716_PESADOS`. Sin claves de datos.

## Pasos
1. `python3 herramientas/mp.py extraer` → deja la última versión en `trabajo/ella` y `trabajo/jaider`.
2. Edita `trabajo/<app>/assets/index.html`. Comprueba la sintaxis de los `<script>` con `node --check`.
3. `python3 herramientas/mp.py publicar X.Y.Z --notas "- cambio"` (sin `--clave`: las APK quedan sin firmar).
   La versión debe ser mayor y con la misma cantidad de caracteres (8.4.18, 8.4.19 … 8.4.99 → 8.5.10).
4. Siempre (son tres apps) publica también la libre con el mismo número: `python3 herramientas/mp.py libre X.Y.Z --notas "- cambio"`
   (después del paso 3; deja `publica/vX.Y.Z/MiProgreso_Libre_vX.Y.Z.apk` sin firmar). Si falla diciendo que no encontró
   un texto, es que cambió en la app de Jaider: ajusta `libre_html()` en mp.py.
5. `git add releases/vX.Y.Z publica/vX.Y.Z && git commit && git push origin HEAD:main`. El workflow las **firma con el secreto FIRMA_PEM**,
   verifica el certificado, publica el Release y lo marca Latest. Revisa que el run de "Publicar versión" termine en verde.
   Siempre se publican **las dos** APK con el mismo número (las apps buscan su archivo en el último Release).

## Reglas del proyecto
- Firma: siempre la misma clave (certificado SHA-256 `f7d6a22c…0d7d`), guardada como secreto `FIRMA_PEM` del repo. Con otra clave el teléfono no deja actualizar. **Nunca subir la clave al repo ni pedirla.**
- App de Ella: es para una amiga. Nada romántico: sin corazones ni frases que se puedan malinterpretar; tono de entrenador.
- No decir "Drive" ni "carpeta compartida" en la app de Ella: decir "la nube".
- Datos por usuario: la app de Ella manda `app:'ella'` en cada llamada al backend. Con el código de Ella usa los archivos de ella; con el código de administrador (Jaider probando) usa `progreso_prueba.json`; con el código de otra persona (v23) usa la carpeta de esa persona.
- Sin API keys ni códigos dentro de las APK (el repo es público).
- Pedidos de Ella (backend v14): ella escribe en Ajustes → "Pedir cambios para la app"; quedan en `pedidos_app_ella.json`
  y Jaider los ve y los marca desde "Progreso de Ella". Si eres Claude y te piden "lo que pidió ella", están ahí.
- Chat tipo WhatsApp (backend v20, apps 8.5.18): el envío va a una cola en el teléfono (`mp_chat_out_v1`) y se ve al
  instante con 🕓; `chat_send` con `since` devuelve de una vez lo nuevo. Mientras el chat está abierto, cada 2,5 s se llama
  `chat_list` con `rev`: si nada cambió el servidor responde desde CacheService sin abrir Drive (`unchanged:true`).
  `markRead:true` marca leído en la misma llamada. Presencia sin tocar Drive: `otherSeen` ("en línea" si < 20 s),
  `otherTyping` (`chat_typing`, dura 6 s) y `otherGot` (✓✓ gris: le llegó); ✓✓ azul = `readByOther`. Responder: deslizar
  el mensaje a la derecha o mantenerlo presionado → Responder/Copiar; se guarda `reply:{id,from,text}` en el mensaje.
- Chat (backend v15): `chat_send` / `chat_list` / `chat_read`, guardado en `chat_mi_progreso.json`. La app de Ella con su
  código usa el chat "ella"; con el código admin (prueba) usa "prueba". En la app de Jaider el botón 🧪 Prueba muestra ese.
  `pending_notifications` avisa los mensajes sin leer (y los pedidos de Ella) aunque la app esté cerrada (~15 min).
- **Permiso de internet del Apps Script (v22):** la IA usa `UrlFetchApp`, que necesita un permiso que solo da el dueño:
  en script.google.com, elegir la función `autorizarIA` → ▶ Ejecutar → aceptar (una vez). clasp no puede darlo.
  `?action=health` devuelve `iaPermiso` y "Actualizar Apps Script" deja un aviso si es `false`. **Si agregas otro servicio
  de Google al backend (Gmail, Calendar…), Jaider tendrá que volver a autorizar de la misma forma.**
- **IA por el servidor (backend v19, apps 8.5.17+)**: las claves de Groq ya NO salen del Apps Script. Las apps mandan
  la consulta con la acción `ai` (`{code, app?, req}` o, en la libre con Pro, `{pro, device, req}`) y el script llama a Groq
  rotando las claves (la que da 429/401/403 descansa en CacheService). Límite: 150 llamadas por persona por hora.
  `verify_code` y `pro_verify` ya no devuelven `groqKeys` (solo `aiProxy:true` y `aiKeys`). En el teléfono, `aiCfg().key`
  queda con la marca `gsk_servidor` (no es una clave) y el `window.fetch` de v850 desvía a `ai` las llamadas a api.groq.com.
  Las claves propias que alguien pegue en el teléfono siguen funcionando (y son el respaldo si el servidor falla).
  Al actualizar, las apps borran las claves del servidor que tenían guardadas. Solo si hiciera falta volver al modo viejo:
  propiedad `CLAVES_IA_EN_APP = 1`. Recomendado: cambiar las claves de Groq una vez todos estén en 8.5.17 (las viejas
  sí llegaron a los teléfonos). La app libre pone `window.__mpAiVia` (publica.js) para usar su código Pro.
- Claves de IA (backend v15): `GROQ_API_KEY`, `GROQ_API_KEY_2`, `GROQ_API_KEY_3`… (hasta _9) o `GROQ_API_KEYS` (separadas
  por comas) en Propiedades del script. (hasta v18) `verify_code` devolvía `groqKeys`; las apps las traían cada 12 h (o con
  Ajustes → 🔑 Claves de IA → Traer del servidor) y si una responde 429/401/403 reintentan con la siguiente.
- Códigos Pro (backend v16, app libre 8.5.11+): Jaider los crea en su app → Ajustes → ✦ Códigos Pro (nombre + días);
  se guardan en la propiedad del script `PRO_CODIGOS` (no en Drive, para que nadie más los vea) y vencen solos.
  Con un código vigente la app libre llama a `pro_verify` (recibe las claves de IA), `pro_sync` (sube su copia cada vez que
  cambia, máx. cada 3 min) y `pro_get` (recuperar). Cada persona tiene su carpeta `<nombre> (<id>)` dentro de
  "Mi Progreso - Usuarios Pro" en la raíz de Mi unidad (`PRO_FOLDER_ID`), fuera de la carpeta compartida con Ella.
  Al vencer o desactivarse, la app libre borra las claves y vuelve a gratis sin tocar sus datos.
  Desde v17 cada código sirve en UN teléfono: la app libre manda un `device` aleatorio y el primero que hace `pro_verify`
  queda amarrado; otro teléfono recibe "ya está en uso en otro teléfono". Jaider lo libera con "Liberar teléfono"
  (`pro_update {release:true}`) cuando la persona cambia de teléfono.
- Backend: edítalo en `herramientas/fuente/MiProgreso_Backend.gs`, pruébalo (node --check y, si puedes, con un simulador de DriveApp) y haz push; revisa que "Actualizar Apps Script" termine en verde. Nunca escribas claves reales en el archivo. Mantén compatibles las acciones que ya usan las apps instaladas.

### iPhone: RIR y análisis con IA (2026-12-08)
- `fuente/web_iphone.js`: al abrirse `#focusWorkout` por primera vez sale la explicación del RIR (`#mwRir`, clave `mw_rir_v1`) y se agrega el botón `#mwRirHelp` "❓ ¿Qué es el RIR?" para verla de nuevo.
- `aiAsk` se envuelve: en "Analizar mis entrenos con IA" se reemplazan las REGLAS FIJAS por reglas para este usuario: estricto y directo con el volumen alto (más de ~20–25 series por sesión), exige RIR 0–2, nunca sugiere más volumen y respeta los descansos elegidos (no fuerza 3 min).

### 8.6.89 · Lista amplia + buscar con la IA
- `fuente/v8689_alimentos.js` (**solo Jaider**; justo antes de `initV7();`, después de v8688): ~90 alimentos más en `V8633_DB`
  y botón «✦ Buscar «X» con la IA» al escribir en Pesar (`aiAsk` en JSON → `settings.v8633.mine` con `ia:true`). En v8641
  (fuente e index) `V8641_CANON` descuenta esas verduras de «verduras»/«ensalada» de la despensa.

### 8.6.88 · Comer libre (sin plan de almuerzos y cenas)
- `fuente/v8688_comer_libre.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8686): Jaider ya no quiere menú
  armado. «Por registrar» → «🍽 ¿Qué voy a comer?» abre Pesar en blanco; base 250 g de cada cosa (carne en crudo, `RAW`), el
  carbohidrato en gramos se ajusta (150–300 g; 80–250 si hay varios) para cerrar las kcal; campo «Pésala cruda» (`data-v88-raw`,
  deja la fila fija). Chips por grupos, primero lo de «Lo que tengo», y resumen «Sírvete: …». Esconde por CSS la tarjeta de la
  semana, lista de compras y «Armar la semana»; `v8633OpenWeek` queda vacío. Sin claves de datos nuevas.
- En `v8641_despensa.js` (fuente e index) `v8641Slots` y `v8641SettleOldWeek` ya solo incluyen el **snack**: la despensa baja
  con lo que de verdad come (v8666), no con un plan.

### 8.6.97 · Porciones fijas y sin «Lo que tengo»
- `fuente/v8697_porciones_fijas.js` (**solo app de Jaider**; justo antes de `initV7();`, después de v8690; necesita v8633, v8681 y v8688):
  (1) CSS esconde la tarjeta `.v8641-pan` («🧺 Lo que tengo», con la factura y las compras) y `.v8641-st` (✅/🛒 de «Por registrar»);
  los datos (`settings.v8641.pan`) y las órdenes `despensa` del puente con Claude siguen funcionando, solo no se ven.
  (2) Envuelve `v8633Plan` (después de v8688): en almuerzo/cena en casa (sin `S.fix`) la porción es **fija**, ya no cierra kcal:
  carne 250 g CRUDOS (gramos cocidos = 250/`RAW`; si hay varias, cada una 1/N), arroz 250 g cocido o papa/tubérculo 300 g
  (varios acompañantes: la porción partida entre ellos → arroz+papa = 125+150), verdura/ensalada 150 g. Atún y sardina: 1 lata
  (`LATA`: atún 156 g escurridos = 3 porciones de 52 g, sardina 200 g; con varias proteínas, 1/N); Carve (`carve` en `V8633_DB`,
  321 kcal/50 g prot por 100 g **SECO**): 100 g seco = 50 g de proteína (1/N), el «por qué» dice cuánto pesa hidratado (~3×, es agua);
  huevos completan hasta `T_P`=52 g de proteína (1 a 3; solos = 3). `atun/atunac.ug` pasó de 120 a 156 g (la lata de Jaider).
  Lo que el usuario escribe a mano (`manual`/🔒) no se toca. (3) Botones `data-v97-carb="arroz|papa|ambos"` (papa = `papaaire`) y
  `data-v97-ens` (ensalada) sobre los chips; los chips son solo lo que usa (carnes, atún, sardina, Carve, huevo, otros acompañantes,
  verduras) y la búsqueda sigue completa. Resumen «🍽 Sírvete: …» con total y aviso de cuántos huevos sumar si hay lata sin huevo.
  Sin claves de datos nuevas; las comidas guardadas llevan `pesada` como siempre.

### 8.7.17 · Modo sueño: suspender hasta dormir y llegada tarde
- **Solo app de Jaider.** Cambios en `fuente/Sleep.java`, `SleepLogic.java`, `SleepService.java` (classes8.dex, se recompila como dice 8.6.95:
  `javac --release 8 -cp android-23/android.jar`, `jar cf`, `dalvik-exchange --dex --min-sdk-version=26`; en Ubuntu: `apt install dalvik-exchange
  android-sdk-platform-23`) y en `fuente/v8690_sueno.js` (también en el index). Sin permisos ni claves de datos nuevas del lado de la página.
- **Suspender** (pedido de Jaider, sin los 20 grupos de 8 números): comando `pause:1` → `Sleep.pause` guarda `mp_sleep_cfg.pauseUntil` = la alarma
  del momento (vale hasta esa alarma; `pauseTidy` la borra sola); suelta un bloqueo **automático** en curso (uno manual o la prueba siguen con la salida
  tediosa) y deja una notificación fija (canal `mp_sleep_v8717p`, id 8696) con «😴 Ya me voy a dormir». `pause:0` → `Sleep.resume`: quita la pausa y el
  `skip`, y si ya está dentro de la ventana automática (`SleepLogic.autoWindow`) bloquea de una (`start(c,false,true)`) hasta la alarma/las horas elegidas.
  `inWindow`, `warnSoon` y `watch` no hacen nada mientras está pausado. «Bloquear ya» (manual) también quita la pausa. `load` agrega `paused`, `pauseUntil`.
- **Llegada tarde**: la primera vez que el automático ve a Jaider en la casa para una hora de inicio (`config.arrFor`) y esa hora pasó hace más de 5 min,
  no bloquea: avisa (id 8697, «Suspender hasta dormir») y espera 10 min (`SleepLogic.ARRIVE_GRACE`, `arrAt`); luego bloquea. Si sale (> 400 m) `leftHome`
  borra `arrFor/arrAt` y la próxima llegada vuelve a tener sus 10 min. El aviso de antes del inicio (`warn`) trae también «Suspender hasta dormir».
- Receptor dinámico NOT_EXPORTED del servicio: acciones `SLEEP_POST` (de antes), `SLEEP_PAUSE` y `SLEEP_NOW`. Pruebas hechas: lógica pura (`SleepLogic`)
  en Java, y la ventana de la página en Chrome sin cabeza con un `NativeStore` simulado.

### 8.7.18 · Suspender también desde la capa de bloqueo
- `SleepService.java`: botón `pauseBtn` «⏸ Suspender hasta dormir» en la capa (solo si el bloqueo es automático y no es prueba; llama `Sleep.pause`).
  Antes (8.7.17) solo estaba en la página y en las notificaciones, y no servía con el teléfono ya bloqueado. Sin códigos, a propósito (pedido de Jaider).

### 8.7.19 · Antojitos
- `fuente/v8719_antojitos.js` (**solo app de Jaider**; justo antes de `initV7();`, al final, después de v8716; necesita v8639 y v8677): Comida → 4.ª pestaña
  «🍟 Antojitos» (`data-v8719-tab`, se agrega al final de `#v8639Tabs` tras cada `renderFood`; con ella abierta `#foodBody.v8719-on` esconde lo demás y
  muestra `#v8719Card`). Lista de lo que se le antoja (ej. «papa con limón»): campo + Agregar, ✓ = ya lo comí (queda abajo tachado, ↩ lo regresa), ✕ lo quita.
  Datos: `settings.v8719.items [{id,n,nota?,at,done?,doneAt?,by?:'claude'}]` (sin duplicados por nombre sin tildes/mayúsculas).
- **Órdenes de Claude** (Claude_Bandeja, como las comidas): `{"id":"…","tipo":"antojo","accion":"agregar|quitar|comido","nombre":"papa","nota":"…"}`
  o con varios: `"items":[{"nombre":"…","nota":"…"}]`. Para eso `v8677_claude.js` ahora hace `window.v8677Run=RUN` y este bloque le agrega `RUN.antojo`.
  `claude_estado` suma `antojitos [{id,n,nota?,hecho?,desde}]` (gas envuelto) para que Claude vea la lista antes de agregar.
- Prueba: Chrome sin cabeza 390×844 con `localStorage mp_admin_code` puesto y el Apps Script interceptado (hay que esconder `#v88Over` de Novedades).

### 8.7.20 · Caminadora
- `fuente/v8720_caminadora.js` (**solo app de Jaider**; justo antes de `initV7();`, al final, después de v8719; necesita v8615): tarjeta `#v8720`
  «🏃 Caminadora» arriba de Cuerpo → Caminar (hermana de `#cpWalkForm`, no la toca). Al terminar anota lo que marca la pantalla: tiempo
  (`30` o `mm:ss`, mínimo 1 min), velocidad (máx. 10 km/h, el tope de esa caminadora), distancia y calorías de la pantalla. Guarda en
  `data.walks` como las de v8615 (`place:'cinta'`) con campos nuevos opcionales `cal` (solo de referencia, no entra en el gasto) y `src:'cam'`;
  por eso cuentan en «Esta semana» y en el gasto del día. Muestra la semana (sesiones, minutos, km, kcal de pantalla) y las últimas 5 con 🗑.
  Se monta con un `setInterval` de 0,8 s (la pestaña Cuerpo se reconstruye) y se redibuja solo si cambió la lista y no está escribiendo.
  Al guardar/borrar hace clic en `#cpTabs [data-cp="caminar"]` para que v8615 redibuje su lista (sus funciones no son globales).
- Dato de la caminadora de Jaider (Bluetooth `Treadmill-UM-0108FF`): conecta, pero no manda datos estándar (probado con SPAX y Ble FTMS el 2026-12-18),
  por eso se anota a mano. Si algún día se quiere automático, probar con una app de datos crudos antes de tocar la página.

### 8.7.21 · Completar la cena, Antojitos de verdad, caminadora en vivo, sueño a 7 h y sin muñequitos
**Solo app de Jaider.** Orden al final del index: v8719 → v8720 → v8721 → v8722 → v8723 → v8724 → `initV7();`.
- `fuente/v8721_completar_cena.js`: las porciones de la cena son fijas (v8697); si no llega a lo que le queda del día (≥ 90 kcal), Pesar → Cena
  muestra qué comer ADEMÁS y lo suma (`data-v8721-add`; deja `S.fix=true`, sin 🎯). En Comida → Hoy, `#v8721Day` hace lo mismo cuando ya están las tres
  comidas (se guarda como snack). `window.v8721Extra(rows,k,p,noCarb)` → `[{id,g}]`. Sin claves de datos.
- `fuente/v8719_antojitos.js` (reescrito; la lista de 8.7.19 NO era lo que quería): describe la comida que quiere hacer y dice si es viable para
  almuerzo o cena, los gramos de cada cosa y qué sumar. Reconoce ingredientes en el teléfono (`local`); platos o palabras que no conoce → IA (`conIA`, solo
  identifica; los gramos los calcula `calc` con `v8633Budget`). Respeta cantidades escritas (`r.u`). Guarda con `v8677Run.comida`.
  `settings.v8719.items` = textos usados. La orden `antojo` de Claude y `claude_estado.antojitos` siguen igual.
- `fuente/v8720_caminadora.js` (reescrito): temporizador en vivo (él cambia la velocidad en la app igual que en la máquina; km y kcal por tramos),
  `localStorage mp_cam_live_v1`, y meta progresiva `settings.v8720 {min,kmh,ok,hard}` (reglas en el encabezado). `data.walks` suma `meta` y `feel`.
- Modo sueño: `v8690_sueno.js` manda `hours:7` una sola vez (`settings.v8721sueno`); el valor por defecto nativo sigue en 8.
- Se quitaron del index las animaciones 3D de ejercicios (`HYA`, `hyaBtn`, `#hyaModal`, «▶ Cómo se hace»). `fuente/v8610_hipertrofia.js` todavía las
  trae como referencia: si vuelves a pegar ese bloque, no las regreses.
- `fuente/v8722_uso.js`: mide el uso (Ajustes → Datos → «📊 Qué uso de la app»): segundos, visitas y toques por lugar y por tarjeta en
  `localStorage mp_uso_v1` (no va en el respaldo). `claude_estado.uso` lo lleva para que Claude lo lea y proponga qué quitar. Si creas una
  pantalla o pestaña nueva, agrégala a `TODOS`.
- `fuente/v8723_ordenar.js`: Resumen corto (encabezado con el entreno de hoy o «Continuar»; lo que va después de `#homeExtras` queda en
  `#v8723Mas`), y esconde `.v8641-hs`. En v8615 (fuente e index) «Registrar caminata» quedó solo para afuera y plegado. En el index base,
  el calentamiento dice «sin descanso» cuando v8716 no lo da.
- `fuente/v8724_objetivo.js`: un solo objetivo por serie. Envuelve `todayTarget` (descarga = mismo peso y reps para RIR 3; sigue el peso de hoy),
  `v8618Base` (botones = objetivo ±1), `seriesGuidance` y `renderFocus` (sin botones de la vez pasada; peso inicial = objetivo, `ex.tgt21`).
- **App de Ella 8.7.21**: `fuente/v8630_editar_rutina.js` (igual que en la de Jaider) y después `fuente/v8725_ella.js`, justo antes de `initV7();`.
  v8725 trae el cuestionario completo, la meta de comida, «¿Qué quieres comer?», caminatas y las mejoras del entreno (detalle en su encabezado);
  datos en `settings.e87`. En v870 los snacks dependen de `window.e87NoSnacks`, y `applyPrefs` muestra Cuerpo con `herPrefs().walk`.
  No lleva modo sueño, voz ni botones en la ventana flotante (faltan esas clases nativas en su APK) y, a propósito, no mide su uso.

### 8.7.22 · Agua, Logros en pestañas y semana de Comida
- `fuente/v8726_agua.js` (**Jaider y Ella**, el mismo bloque; al final, antes de `initV7();`): tarjeta `#aguaCard` en Inicio, meta por peso y entreno, y
  avisos `agua_<hora>` que se saltan si va al día. Datos `settings.agua`. En la de Ella depende de `settings.e87.agua`. Nunca debe pedir tomar mucha agua de golpe.
- `fuente/v8727_logros_semana.js` (**solo Jaider**, después de v8726): pestañas de Logros, `#v8727Sem` en Comida → Semana, apagar el aviso del menú
  (`settings.v8727.menuOff`) y letra mínima de ~12 px.
- Las dos APK salen con el mismo número: `mp.py publicar` normal (con las dos en `mp.APPS`) vuelve a servir desde 8.7.21.

### 8.7.23 · Plan de caminatas (solo Jaider)
- `fuente/v8720_caminadora.js`: días de caminata según la rutina (`plan()`), 3 o 4 por semana, +5 min por semana hasta 45, y `#v20Hoy` en Resumen.
  La copia que va en `v8725_ella.js` conserva la regla anterior.
- `fuente/v8728_cambio_de_dia.js`: al cambiar el día con la app abierta, las fechas de entreno, peso, medidas y comida pasan a hoy. La app de Ella
  tiene el mismo problema de base y no se tocó.

### 8.7.24 · Modo sueño más cerrado, WhatsApp y diseño nuevo (solo Jaider)
- `SleepService.java`: la capa solo trae Llamar, WhatsApp, Spotify, «Apagar la pantalla» y la salida con códigos (fuera suspender y posponer; `Sleep.pause` y
  `canPost` devuelven false con el bloqueo activo; antes de bloquearse siguen igual). Diseño: hora grande, barra de avance e íconos (`app()`).
- **Otra app a la vista** (`foreign()` + `SleepLogic.foreign`): cada segundo y en cada TYPE_WINDOWS_CHANGED revisa `getWindows()`. Ventana de otra app, o una de
  sistema grande que no estaba al salir de la capa (`remember()`), como la barra lateral de su Motorola edge 60 fusion → HOME y otra vez la capa. Las llamadas nunca.
- Necesitó `canRetrieveWindowContent="true"` en `res/xml/sleep_service.xml` y `<package>` de WhatsApp en `<queries>` (parche del AXML con Python, sin apktool).
  Solo se lee el nombre del paquete de cada ventana.
- Compilar: `apt-get update && apt-get install dalvik-exchange android-sdk-platform-23` y lo de 8.6.95.
- `fuente/v8729_dos_calentamientos.js` (después de v8728): `warmupScheme` devuelve como máximo dos series.

### 8.7.25 · Press inclinado a 25 kg
- `fuente/v8730_press_tecnica.js` (solo Jaider, después de v8729): reglas en su encabezado; datos `settings.v8730`.
- **Modo sueño** (Jaider encontró dos huecos en 8.7.24: segunda vez con la barra lateral, y Spotify en miniatura): `session` = app elegida en la capa y solo esa
  vale (abrirla desde la barra no desbloquea); `intruders` nunca pasa a «de siempre»; `fills()` exige pantalla completa; `kick()` = atrás + inicio + capa.
  `load` trae `sees`: si es false, la página pide apagar y prender el permiso.

### 8.7.26 · Rutinas nuevas, música, reloj de arena, gráficas del cuerpo, agua 400 ml y Antojitos con receta (solo Jaider)
Orden al final del index: … v8730 → v8731 → v8732 → v8733 → v8734 → `initV7();`. El detalle de cada uno está en su encabezado.
- `fuente/v8731_rutinas.js`: editor de rutinas completo. Datos: `customRoutines[id].ss {ejercicio: grupo}` (súper series), `prescription[n].mano`, borrador en
  `localStorage mp_rdraft_v1`; el descanso elegido va a `settings.restCustom`. v8730 respeta `mano`.
- `fuente/v8732_musica.js` + `fuente/Ext2.java` (classes7.dex: se cambió solo `Ext2.smali`: `javac --release 8` con stub de QuickWidget → `dalvik-exchange` →
  `baksmali` → `smali a`): volumen, `find:` (MEDIA_PLAY_FROM_SEARCH) y `open:`. Datos `settings.v8732`.
- `fuente/v8733_reloj_arena.js`: dibujo del descanso (`settings.v8733.anillo` = volver al anillo). `fuente/v8734_graficas_cuerpo.js`: `bodyChartHtml`. La silueta está en v8678.
- `fuente/v8726_agua.js`: botellas de 400 ml. **La de Ella sigue con la versión de antes** (Jaider pidió no tocarla).
- `fuente/v8719_antojitos.js`: «Más comida / Más proteína» (`settings.v8719.modo`), receta (`items[].rec`) y kcal por 100 g; alimento nuevo `molidamagra`.
  Valores revisados con USDA el 2026-12-22: molida 80/20 = 272 y 90/10 = 230 kcal/100 g cocida (la app usa 250), arroz sin aceite 130 (la app usa 145, con aceite), cebolla 40.
- Prueba: Chrome sin cabeza con `window.__T=s=>eval(s)` puesto antes de `initV7();` (en una copia) para sembrar datos y manejar la app.

### 8.7.27 · Menú del restaurante separado (solo Jaider)
- `fuente/v8735_menu.js` (después de v8734, antes de `initV7();`): `v8735Sep(days)` deja una opción por botón al leer, guardar y con el menú ya guardado; porciones por
  opción suelta en Pesar; siembra una vez el menú del 21 al 27 de diciembre (`settings.v8735`). En la base del index se cambiaron los dos textos que piden el menú a la IA
  (foto: «Pasa este menú semanal a texto…», y «Ordenar con IA»). v8732: los controles flotantes se encogen a los 8 s.

### 8.7.28 · Agua según el ritmo y arena detallada (solo Jaider)
- `fuente/v8726_agua.js`: avisos por ritmo (`plan()`, `ritmo()`, `piso()`; reglas en el encabezado) y «Próximo aviso» en la tarjeta. Dato nuevo `settings.agua.hs {d,t}`.
  Los ids `agua_AaBB…` comparten el hashCode de Java a propósito, para que en el teléfono un aviso reemplace al anterior (no se tocó código nativo).
  **La de Ella sigue con la versión de antes.**
- `fuente/v8733_reloj_arena.js`: la arena se dibuja en un `<canvas>` (granos, capas, embudo, rebotes); con «reducir movimiento» queda quieta.

### 8.7.29 · Semana de respaldo = la de Jaider (solo Jaider)
- `fuente/v8736_semana_fija.js` (después de v8735, antes de `initV7();`): `HYP_ORIG` copia a `HYP_PLAN`, así un día sin rutina propia ya no vuelve a la semana
  vieja (pierna miércoles y jueves) cuando `settings.hypOff` está puesto. Limpieza de una vez: `settings.v8736`.

### 8.7.30 · Claude corrige, borra y deshace (solo Jaider)
- `fuente/v8737_claude_corrige.js` (después de v8736, antes de `initV7();`): más órdenes en `window.v8677Run` (lista completa en su encabezado) y `deshacer {orden}`.
  Datos: `settings.v8737.hist` (últimas 25, solo lo que cambió). Si una orden falla a medias, todo vuelve a como estaba.
- `claude_estado.registros` (`window.v8737Registros()`): entrenos de 21 días con id y series numeradas, pesos, medidas, caminatas y agua.
- Una orden nueva debe agregarse a `v8677Run` **antes** de este bloque para que se pueda deshacer.

### 8.7.31 · Arroz en peso crudo (solo Jaider)
- Pedido de Jaider: el arroz cocido pesa distinto según el agua. `RAW.arroz = 1/2.8` (100 g crudo ≈ 280 g cocido) en v8685, v8688, v8697, v8719 y
  v8721 (fuente e index). Porción fija: 90 g crudos. En Pesar sale «🍚 Pésalo crudo» en cualquier comida en casa; el restaurante sigue servido.
- Los datos guardados y las órdenes de Claude (`g`) **siguen en cocido**: si él dice gramos crudos de arroz, la orden lleva crudo × 2,8.

### 8.7.32 · Carne: 200 g crudos por comida (solo Jaider)
- Pedido de Jaider: la porción fija de carne en casa baja de 250 a 200 g crudos en v8688 (`V88L_CARNE`), v8697 y v8719 (fuente e index).
  Arroz, papa, ensalada, latas y Carve siguen igual; `T_P` sigue en 52 (solo decide los huevos que acompañan). Sin claves de datos nuevas.

### 8.7.33 · Hoy no hubo desayuno (solo Jaider)
- `fuente/v8738_sin_desayuno.js` (después de v8737, antes de `initV7();`): botón en la fila Desayuno de Comida. Usa `data.mealSkips[fecha]` (`'desayuno'`).
  Ese día `v8633Budget` reparte sin desayuno. `v8721_completar_cena.js` también muestra la tarjeta de «qué sumar» al pesar el almuerzo (`window.v8738Sin`).
