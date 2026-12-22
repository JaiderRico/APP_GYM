  /* ===================== v8.5.18 (las tres apps): botón/gesto de volver y Novedades en Ajustes ===================== */
  // Va justo antes de initV7(), después de v850/v860 (y del bloque v870 en la de Ella). La libre lo hereda de la de Jaider.

  /* ---------- 1) Volver con el gesto o el botón del teléfono ---------- */
  // La parte nativa (MainActivity.onBackPressed) hace webView.goBack() si hay historial y, si no, cierra la app.
  // Mientras haya algo abierto (chat, una ventana, otra pestaña, un entreno) dejamos una entrada en el historial:
  // al volver, el navegador dispara popstate y cerramos lo de encima en vez de salir de la app.
  const v88Vis=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
  const V88_GATES='#adminGate,.her-gate,.pub-gate';
  function v88Top(){
    try{
      if($('#v85View'))return ()=>v85CloseView();
      if(typeof v85Chat!=='undefined'&&v85Chat.open){
        if(v85Chat.sel)return ()=>v85Select(null);
        const sh=$('#v85Sheet');if(sh&&!sh.classList.contains('hidden'))return ()=>sh.classList.add('hidden');
        if(v85Chat.reply)return ()=>v85SetReply(null);
        return ()=>v85CloseChat();
      }
      const nov=$('#v88Over');if(nov)return ()=>v88NovSeen();
      const h87=$('#h87Over');if(h87)return ()=>h87.querySelector('[data-h87-ok]')?.click();
      if($('#v89Ed'))return ()=>v89Close();
      const mods=[...document.querySelectorAll('.modal:not(.hidden)')].filter(v88Vis);
      // El botón de cerrar de la ventana (no el de actualizar ↻ que algunas tienen al lado)
      if(mods.length){const m=mods[mods.length-1],hb=[...m.querySelectorAll('.modal-head button')],b=hb.find(x=>/^\s*(✕|×|Cerrar|Volver|Listo)/.test(x.textContent||''))||hb[hb.length-1];return ()=>{if(b)b.click();else m.classList.add('hidden')}}
      const fm=$('#fmOverlay');
      if(fm){const b=[...fm.querySelectorAll('[data-fm-back]')].find(v88Vis)||fm.querySelector('[data-fm-min]');return ()=>b?.click()}
      // Otras ventanas a pantalla completa (role=dialog) que tengan botón de cerrar o volver
      const dl=[...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].filter(d=>v88Vis(d)&&!d.matches(V88_GATES)&&!d.closest(V88_GATES)&&!d.classList.contains('modal'));
      for(let i=dl.length-1;i>=0;i--){const b=[...dl[i].querySelectorAll('button')].find(x=>v88Vis(x)&&/^\s*(✕|×|‹|←|Cerrar|Volver|Atrás)/.test(x.textContent||''));if(b)return ()=>b.click()}
      if(document.body.classList.contains('workout-mode')&&v88Vis($('#focusWorkout'))&&$('#exitFocus'))
        return ()=>{if(confirm('¿Salir del entrenamiento? Queda guardado y lo puedes continuar desde Entrenar.'))$('#exitFocus').click()};
      const cur=$('.screen.active')?.id;
      if(cur&&cur!=='home'&&!$(V88_GATES))return ()=>go('home');
    }catch(e){console.error(e)}
    return null;
  }
  const v88Back={armed:false,skip:false};
  function v88Sync(){
    const need=!!v88Top();
    try{
      if(need&&!v88Back.armed){history.pushState({mpBack:Date.now()},'');v88Back.armed=true}
      else if(!need&&v88Back.armed&&!v88Back.skip){v88Back.skip=true;v88Back.armed=false;history.back()}
    }catch{}
  }
  window.addEventListener('popstate',()=>{
    if(v88Back.skip){v88Back.skip=false;return}
    v88Back.armed=false;
    const f=v88Top();if(f)try{f()}catch(e){console.error(e)}
    setTimeout(v88Sync,60);
  });
  setInterval(v88Sync,300);

  /* ---------- 2) Novedades: qué trajo cada actualización (siempre en Ajustes) ---------- */
  // a: j = Mi Progreso (Jaider), e = Ella, l = Libre. Al publicar una versión, agrega arriba su entrada.
  const V88_APP=(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)?'l':(MP_APK_IS_ELLA?'e':'j');
  const V88_NOV=[
    {v:'8.7.25',f:'2026-12-21',i:[
      ['j','💪 Press inclinado: baja a 25 kg por mancuerna, de 10 a 14 repeticiones y guardándote 1 o 2, para mejorar la técnica. Cuando hagas 14 en todas las series, te propone volver a 30.'],
      ['j','🔒 Modo sueño: WhatsApp y Spotify solo se pueden usar en pantalla completa y entrando desde la pantalla de bloqueo. En miniatura, en media pantalla o con la barra lateral abierta, se vuelve a bloquear.'],
    ]},
    {v:'8.7.24',f:'2026-12-21',i:[
      ['j','😴 Modo sueño: ya bloqueado, solo quedan Llamar, WhatsApp, Spotify y la salida con los 20 códigos. Se quitaron suspender y posponer de esa pantalla.'],
      ['j','🔒 Si desde WhatsApp o Spotify abres la barra lateral, otra app en ventana flotante o la pantalla dividida, el teléfono vuelve a la pantalla de bloqueo.'],
      ['j','✨ La pantalla de bloqueo tiene diseño nuevo: la hora grande, una barra con lo que falta y las apps con su ícono.'],
      ['j','🔥 Calentamiento: máximo dos series por ejercicio, una suave y otra más cerca de tu peso.'],
    ]},
    {v:'8.7.23',f:'2026-12-21',i:[
      ['j','🚶 Caminatas: te dice qué días caminar (3 o 4 por semana, tú eliges) según tu rutina, sin gastar los días de pierna. Empiezas con 30 minutos y sube 5 por semana hasta 45. En Resumen sale el aviso el día que toca.'],
      ['j','📅 Arreglo: si dejabas la app abierta de un día para otro, el entreno se guardaba con la fecha vieja. Tu push del lunes 21 había quedado el sábado 19 y ya está en su día.'],
    ]},
    {v:'8.7.22',f:'2026-12-21',i:[
      ['je','💧 Agua: te dice cuánta tomar según tu peso y si entrenas, la anotas con un toque y te recuerda durante el día. Si ya vas al día, no te avisa.'],
      ['j','🏆 Logros en tres pestañas: Ejercicios, Semana y Año.'],
      ['j','📆 Comida → Semana: calorías y proteína de cada día frente a tu meta. El aviso del menú vencido se puede apagar.'],
      ['j','🔎 Letra más grande en gráficas, calendarios y la barra de abajo.'],
    ]},
    {v:'8.7.21',f:'2026-12-21',i:[
      ['j','🍽 Cena: si con tus porciones de siempre no llegas a las calorías del día, te dice qué comer además y lo sumas con un toque. También sale en Comida → Hoy si ya registraste todo y quedaste corto.'],
      ['j','🍟 Antojitos cambió: escribes lo que quieres hacer (por ejemplo «torticas de papa con atún y mozzarella») y te dice si te sirve de almuerzo o cena, cuánto usar de cada cosa y qué proteína sumar.'],
      ['j','🏃 Caminadora (Cuerpo → Caminar): ahora es temporizador. Tocas Empezar, le vas cambiando la velocidad igual que en la máquina y calcula tiempo, kilómetros y calorías. Te pone una meta del día que sube poco a poco.'],
      ['j','📊 Ajustes → Datos → «Qué uso de la app»: mide en qué partes pasas más tiempo y cuáles no abres, para decidir qué quitar.'],
      ['j','🏠 Resumen más corto: arriba lo de hoy, el entreno que toca (o «Continuar» si quedó a medias) y la semana. Lo demás está en «Ver más».'],
      ['j','🚶 Un solo formulario de caminadora; el de abajo es para caminar afuera y sale plegado.'],
      ['j','🎯 En cada serie, el peso y las repeticiones que ofrece son los del objetivo (una menos, igual o una más). En semana de descarga el objetivo es el mismo peso con menos repeticiones.'],
      ['j','😴 Modo sueño: el bloqueo pasa de 8 a 7 horas antes de la alarma.'],
      ['j','🧹 Quité los muñequitos de «Cómo se hace» de los ejercicios.'],
    ]},
    {v:'8.6.80',f:'2026-12-08',i:[
      ['j','🍚 Volvió el arroz: los almuerzos y cenas del plan ahora llevan arroz junto a la papa, la criolla, el maduro o el patacón (menos caldo, pasta y arepa). Las porciones se reparten para seguir en tu meta, y la receta te dice cuánto arroz crudo medir.'],
      ['j','🥬 Arreglado: «repollo» en «Lo que tengo» ya no se cuenta como pollo.'],
    ]},
    {v:'8.5.24',f:'2026-11-17',i:[
      ['j','🔒 Si un día no registras desayuno, almuerzo o cena, al día siguiente la app se bloquea hasta que anotes lo que faltó (o marques "No la hice" si de verdad no la comiste).'],
      ['j','💊 Si a las 7 pm no has marcado la creatina, te llegan avisos cada 30 minutos hasta las 11:30 pm. Paran cuando la marcas como tomada o cuando dices por qué no te la vas a tomar.'],
    ]},
    {v:'8.5.23',f:'2026-11-15',i:[
      ['j','🗂 Comida: tus alimentos ahora se ven por categorías (🥩 proteínas, 🍚 harinas, 🍎 frutas, 🥤 bebidas…). ⭐ Frecuentes muestra lo que más comes en esa comida.'],
      ['j','🔎 Al escribir un alimento te sugiere los que ya tienes (aunque escribas sin tilde, en plural o con otra mayúscula). Si escribes uno casi igual a otro, te pregunta si es el mismo para no repetirlo.'],
      ['j','✏️ Cada comida guardada tiene botón de editar: se carga en el formulario, la corriges (alimentos, tipo, fecha, proteína y calorías) y se reemplaza sin borrarla.'],
      ['j','🗂 ✏️ Mis alimentos: cambia la categoría de cada alimento, corrige su nombre, une los repetidos (también en tus comidas guardadas) o quítalo de las sugerencias.'],
      ['e','🔎 Al escribir lo que comiste te sugiere lo que ya has registrado, y si escribes algo casi igual a otro te pregunta si es lo mismo.'],
      ['e','🗂 Debajo del campo está «Tus alimentos por categoría»: tócalos para agregarlos sin escribir. En ✏️ Mis alimentos cambias categorías, corriges nombres o unes repetidos.'],
      ['e','✏️ Cada comida guardada tiene botón de editar: la corriges y se reemplaza, sin tener que borrarla.'],
      ['l','🗂 Comida: tus alimentos por categorías, sugerencias mientras escribes (sin repetir alimentos) y botón ✏️ para editar cualquier comida guardada.']]},
    {v:'8.5.22',f:'2026-11-12',i:[
      ['j','👥 Al crear una persona eliges su app (👩 rosa o 🧔 libre), qué puede usar (ver tus entrenos, chat, mensajes y rutinas, IA y copia en la nube) y si el código vence. Todo se cambia después tocando cada permiso.'],
      ['j','✦ Los códigos nuevos se crean solo en 👥 Personas; los códigos Pro que ya tenías siguen funcionando.'],
      ['e','🔄 Tu app muestra solo lo que tienes activado. Si Jaider te cambia algo, te avisa al abrirla.'],
      ['l','🔗 Si te dieron un código, ahora también puede activar chat, mensajes y rutinas, o ver los entrenos de quien te lo dio (según lo que te hayan dado). Se escribe en el mismo lugar que el código Pro.']]},
    {v:'8.5.21',f:'2026-11-11',i:[
      ['j','👥 Personas: en Ajustes → 👥 Personas creas un código para cada persona que quieras que use la app de Ella. Cada una tiene sus datos aparte, en su propia carpeta.'],
      ['j','👤 En el seguimiento (tarjeta de Inicio) eliges a quién ver con los botones de arriba. Chat, mensajes, rutinas, snacks y pedidos son los de esa persona.'],
      ['j','🔔 Te llegan los avisos de cada persona (respuestas, pedidos, chat y entrenos) y al tocarlos se abre la persona correcta.'],
      ['e','🔒 Tus datos siguen siendo solo tuyos: si alguien más usa esta app, tiene su propio espacio aparte y no ve nada tuyo.']]},
    {v:'8.5.20',f:'2026-11-08',i:[
      ['j','👩 Pantalla de seguimiento de Ella (tarjeta de Inicio): resumen, accesos a chat, snacks, pedidos y mensajes, y todo su historial.'],
      ['j','🏋️ Sus entrenos completos, con filtro por fechas (o un solo día) y por ejercicio: ves cada serie y, por ejercicio, su mejor serie y cómo va.'],
      ['j','🍽 Sus comidas por día (qué, a qué hora lo anotó, calorías, proteína y snacks) y su peso y medidas. Botón 💬 Comentarle para escribirle sobre eso.'],
      ['e','👀 Seguimiento: Jaider puede ver tus entrenos, comidas y peso de tu copia en la nube para darte consejos. Te escribe por el chat.']]},
    {v:'8.5.19',f:'2026-11-08',i:[
      ['e','🥤 Tu lista de snacks se puede editar: en Comida → “✏️ Mi lista” quita los que no uses y agrega los tuyos.'],
      ['e','💡 Jaider te puede sugerir snacks: te llega una notificación y salen primero, marcados “Nuevo de Jaider”.'],
      ['j','🥤 En “Progreso de Ella” → Snacks de Ella ves su lista y le puedes sugerir snacks (le llega notificación) o corregirlos.'],
      ['j','◀ Volver: en las ventanas que tienen ↻ ahora se cierra la ventana (antes podía actualizarla).']]},
    {v:'8.5.18',f:'2026-11-08',i:[
      ['je','💬 Chat renovado, estilo WhatsApp: tu mensaje sale al instante (🕓 → ✓ enviado → ✓✓ recibido → ✓✓ azul leído), ves “en línea” y “escribiendo…”, y los mensajes llegan más rápido.'],
      ['je','↩ Responder un mensaje: deslízalo a la derecha, o mantenlo presionado → Responder / Copiar. Toca la cita para ir al mensaje original.'],
      ['je','⌄ Botón para bajar al último mensaje (con cuántos llegaron) y separador de “Mensajes sin leer”.'],
      ['jel','◀ Gesto o botón de volver del teléfono: cierra lo que esté abierto (chat, ventanas, otra pestaña) y vuelve al inicio antes de salir de la app. En pleno entreno pregunta antes de salir.'],
      ['jel','🆕 Esta sección: en Ajustes siempre puedes ver qué trajo cada actualización.']]},
    {v:'8.5.17',f:'2026-11-08',i:[
      ['je','🔒 La IA usa las claves del servidor: ya no se guardan en el teléfono.'],
      ['l','🔒 Pro: la IA pasa por el servidor; las claves ya no se guardan en el teléfono.'],
      ['e','🍽 Registrar tus comidas es parte del plan: la pestaña Comida siempre está.'],
      ['e','🥤 3 snacks al día altos en calorías que no llenan, con ideas, recordatorios y un botón para registrarlos.']]},
    {v:'8.5.16',f:'2026-11-06',i:[
      ['jel','⚖️ Si el peso de una serie no cuadra con tu historial (un cero de más, kg/lb, “por lado”), la app pregunta antes de guardarla.'],
      ['jel','🏆 Los pesos raros sin confirmar no cuentan como récord. En Logros puedes marcar “Era correcto”.'],
      ['jel','El récord de “más repeticiones” solo cuenta con el mismo peso.']]},
    {v:'8.5.15',f:'2026-11-04',i:[
      ['jel','⧉ Ventana flotante rediseñada: serie, ejercicio, peso grande, reps y RIR; en el descanso, el tiempo y qué sigue. En Ajustes eliges forma y tamaño de letra.'],
      ['jel','🔥 El primer ejercicio de cada músculo vuelve a recibir su calentamiento.']]},
    {v:'8.5.13',f:'',i:[
      ['je','📷 Fotos y videos en el chat (botón 📎), también para ver una sola vez.']]},
    {v:'8.5.12',f:'',i:[
      ['j','✦ Cada código Pro sirve en un solo teléfono; lo puedes liberar cuando la persona cambie de teléfono.'],
      ['l','🔑 Tu código Pro queda en este teléfono. Si cambias de teléfono, pide que lo liberen y recupera tu copia de la nube.']]},
    {v:'8.5.10',f:'',i:[
      ['je','💬 Chat entre las dos apps, con aviso aunque la app esté cerrada.'],
      ['jel','⧉ Ventana flotante: deja el descanso encima de otras apps.'],
      ['je','📲 Compartir la app libre con quien quieras.']]}
  ];
  function v88Items(n){return (n.i||[]).filter(x=>x[0].includes(V88_APP)).map(x=>x[1])}
  const v88List=()=>V88_NOV.map(n=>({...n,items:v88Items(n)})).filter(n=>n.items.length);
  const v88Cur=()=>{try{return APP_VERSION}catch{return ''}};
  const v88Fecha=f=>f?new Date(f+'T12:00:00').toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'}):'';
  function v88Block(n){return `<div style="margin:0 0 12px"><b>Versión ${esc(n.v)}</b>${n.f?` <span class="small">· ${esc(v88Fecha(n.f))}</span>`:''}<ul style="margin:6px 0 0;padding-left:18px">${n.items.map(x=>`<li class="small" style="margin:0 0 6px;color:var(--text)">${esc(x)}</li>`).join('')}</ul></div>`}
  function v88Html(){
    const L=v88List(),cur=v88Cur(),now=L.find(n=>n.v===cur)||L[0];if(!now)return '';
    const rest=L.filter(n=>n!==now);
    return `<details class="settings-group" id="v88NovSet"><summary>🆕 Novedades · versión ${esc(cur||now.v)}</summary><div class="settings-section">${v88Block(now)}${rest.length?`<details><summary class="small" style="cursor:pointer;margin-bottom:8px">Versiones anteriores</summary>${rest.map(v88Block).join('')}</details>`:''}</div></details>`;
  }
  const _rs880=renderSettings;
  renderSettings=function(){
    const r=_rs880.apply(this,arguments);
    try{const box=$('#settingsContent');if(box&&!$('#v88NovSet'))box.insertAdjacentHTML('afterbegin',v88Html())}catch(e){console.error(e)}
    return r;
  };
  // Una sola vez después de actualizar: ventana con lo nuevo de esta versión.
  const V88_SEEN='mp_nov_seen_v1';
  function v88NovSeen(){try{localStorage.setItem(V88_SEEN,v88Cur())}catch{}$('#v88Over')?.remove()}
  function v88NovShow(){
    try{
      const cur=v88Cur();if(!cur||localStorage.getItem(V88_SEEN)===cur||$('#v88Over')||$(V88_GATES)||$('#h87Over')||$('#v85Chat'))return;
      if(document.body.classList.contains('workout-mode'))return;
      const n=v88List().find(x=>x.v===cur);if(!n){localStorage.setItem(V88_SEEN,cur);return}
      document.body.insertAdjacentHTML('beforeend',`<div id="v88Over" style="position:fixed;inset:0;z-index:9300;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px"><div style="width:min(460px,100%);max-height:80vh;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:20px 18px"><div style="font-size:34px">🆕</div><h2 style="margin:4px 0 10px;font-size:20px">Novedades de la versión ${esc(cur)}</h2>${v88Block(n).replace(/^<div[^>]*><b>[^<]*<\/b>(?: <span[^>]*>[^<]*<\/span>)?/,'<div>')}<p class="small" style="margin:4px 0 12px">Siempre las puedes volver a ver en Ajustes ⚙ → 🆕 Novedades.</p><button class="primary" data-v88-ok style="width:100%;margin:0">Entendido</button></div></div>`);
    }catch(e){console.error(e)}
  }
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-v88-ok]')){v88NovSeen();return}if(e.target.id==='v88Over')v88NovSeen()});
  setTimeout(v88NovShow,4500);
  setInterval(v88NovShow,20000);
