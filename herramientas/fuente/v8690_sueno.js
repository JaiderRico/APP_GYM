  // ===== 8.6.90 · Modo sueño (8.6.92: automático y solo en casa; 8.6.95: posponer y aviso antes) =====
  // Solo app de Jaider. Va justo antes de `initV7();`, después de v8689. Necesita Sleep.java y SleepService.java (classes8.dex).
  if(typeof V88_APP!=='undefined'&&V88_APP==='j'){
    const sleepInfo=()=>{try{const t=window.NativeStore?.loadPhoto?.('__sleep__');return t?JSON.parse(t):null}catch{return null}};
    const sleepCmd=c=>{try{return !!window.NativeStore?.savePhoto?.('__sleep__',c)}catch{return false}};
    const slHour=ms=>new Date(ms).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
    const slDur=ms=>{const m=Math.max(0,Math.round(ms/60000));return (m>=60?Math.floor(m/60)+' h ':'')+(m%60)+' min'};
    function sleepBody(){
      const s=sleepInfo();
      if(!s)return '<p class="small">El modo sueño solo funciona en la APK de Android (versión 8.6.90 o nueva).</p>';
      if(!s.ready){
        if(s.enabled)return `<p>El permiso está activado pero Android lo dejó dormido. Apágalo y vuelve a encenderlo.</p>
          <button type="button" class="primary" data-sl="settings">Abrir Accesibilidad</button>`;
        return `<p>Para tapar el teléfono, Android pide un permiso <b>una sola vez</b>:</p>
          <ol class="v8690-ol"><li>Toca «Abrir Accesibilidad».</li><li>Entra a <b>Mi Progreso · Modo sueño</b> (puede estar en «Apps instaladas») y actívalo.</li>
          <li>Si sale <b>Ajuste restringido</b>: toca «Info de la app», luego ⋮ arriba → <b>Permitir ajustes restringidos</b>, y repite el paso 1.</li></ol>
          <button type="button" class="primary" data-sl="settings">Abrir Accesibilidad</button>
          <button type="button" class="secondary" data-sl="appinfo">Info de la app</button>`;
      }
      const now=Date.now(),byAlarm=s.alarm>now&&s.alarm-60000<=s.until;
      const top=s.alarm>now
        ?`<p>⏰ Tu próxima alarma: <b>${slHour(s.alarm)}</b></p>`
        :'<p class="v8690-warn">⚠️ <b>No tienes ninguna alarma puesta.</b> Ponla antes de dormir: esta app no te despierta.</p>';
      return `${top}${autoBody(s)}
        <p class="small">Quedan libres WhatsApp, Spotify, las llamadas y la alarma cuando suene. Si desde ahí abres otra app o la barra lateral, vuelve a bloquearse. <b>Salir antes es aburrido a propósito:</b> copiar 20 grupos de 8 números (en la prueba, 2).</p>${s&&s.ready&&s.sees===false?'<p class="small" style="color:var(--orange,#f59e0b)">Para bloquear también la barra lateral y las miniaturas, apaga y vuelve a prender el permiso de accesibilidad. <button type="button" class="secondary mini" data-sl="settings">Abrir permiso</button></p>':''}
        <button type="button" class="secondary" data-sl="clock">⏰ Poner o revisar la alarma</button>
        <button type="button" class="secondary" data-sl="test">Probar 2 minutos</button>
        <button type="button" class="secondary" data-sl="start">😴 Bloquear ya (hasta las ${slHour(s.until)}${byAlarm?'':`, ${slH(s)} horas`})</button>`;
    }
    const slWake=a=>{const h=new Date(a).getHours();return a>0&&h>=3&&h<10};
    function autoBody(s){
      if(s.auto){
        const start=s.start||s.alarm-slH(s)*36e5;
        const bed=slWake(s.alarm)?(s.paused?pauseBody(s):`<p>Se bloquea solo a las <b>${slHour(start)}</b> si estás en la casa.</p>${postBody(s)}${pauseBody(s)}`)
          :`<p class="small">Cuando tengas una alarma entre las 3 y las 10 a. m., se bloquea solo ${slH(s)} horas antes.</p>`;
        const last={fuera:'La última vez estabas fuera de la casa: no bloqueó.',sinubicacion:'⚠️ La última vez no pude saber dónde estabas: no bloqueó. Revisa que la ubicación esté encendida.'}[s.last]||'';
        return `<p>✅ <b>Bloqueo automático activado</b></p>${bed}${last?`<p class="small">${last}</p>`:''}
          ${hoursBody(s)}${leadBody(s)}
          <button type="button" class="secondary" data-sl="auto:0">Desactivar el automático</button>
          <button type="button" class="secondary" data-sl="home">📍 Cambiar mi casa (estando en ella)</button>`;
      }
      const msg={buscando:'Buscando tu ubicación…',ok:'✅ Casa guardada.',mal:'No pude ubicarte bien. Acércate a una ventana y vuelve a tocar.'}[s.homeMsg]||'';
      let step;
      if(!s.perm)step=`<p>Paso 1 de 3: permite la ubicación.</p><button type="button" class="primary" data-sl="perm">Permitir ubicación</button>`;
      else if(!s.bg)step=`<p>Paso 2 de 3: toca «Info de la app» → Permisos → Ubicación → <b>Permitir todo el tiempo</b>.</p><button type="button" class="primary" data-sl="appinfo">Info de la app</button>`;
      else if(!s.home)step=`<p>Paso 3 de 3: estando <b>en tu casa</b>, guárdala.</p><button type="button" class="primary" data-sl="home">📍 Esta es mi casa</button>`;
      else{
        const already=slWake(s.alarm)&&Date.now()>=s.alarm-slH(s)*36e5&&s.alarm-Date.now()>=36e5;
        step=`${already?`<p class="v8690-warn">Ojo: ya estás dentro de las ${slH(s)} horas. Si la activas en casa, <b>se bloquea de una</b> hasta las ${slHour(s.alarm-60000)}</p>`:''}
          <button type="button" class="primary" data-sl="auto:1">Activar bloqueo automático</button>
          <button type="button" class="secondary" data-sl="home">📍 Cambiar mi casa</button>`;
      }
      return `<p>Bloqueo automático: ${slH(s)} horas antes de tu alarma, solo si estás en la casa.</p>${hoursBody(s)}${step}${msg?`<p class="small">${msg}</p>`:''}`;
    }
    // 8.6.95: posponer hasta 10 min por noche y aviso N min antes (lo cuenta Sleep.java).
    function postBody(s){
      if(s.postUsed==null)return '';
      const used=Math.round(s.postUsed/60000),left=10-used;
      const info=used?`<p class="small">⏱ Pospuesto ${used} de 10 min esta noche.</p>`:'';
      if(!s.canPost)return info;
      return `${info}<div class="v8690-row"><button type="button" class="secondary" data-sl="post:5">⏱ Posponer 5 min</button>${left>=10?'<button type="button" class="secondary" data-sl="post:10">⏱ Posponer 10 min</button>':''}</div>`;
    }
    // 8.7.17: suspender hasta que me vaya a dormir (sin los 20 grupos de números) y volver con «Ya me voy a dormir».
    function pauseBody(s){
      if(s.paused==null)return '';
      if(s.paused)return `<p class="v8690-warn">⏸ <b>Bloqueo suspendido</b> hasta que digas que te vas a dormir (o hasta tu alarma de las ${slHour(s.pauseUntil)}). También puedes tocar «Ya me voy a dormir» en la notificación.</p>
        <button type="button" class="primary" data-sl="pause:0">😴 Ya me voy a dormir</button>`;
      return `<button type="button" class="secondary" data-sl="pause:1">⏸ Suspender hasta que me vaya a dormir</button>
        <p class="small" style="margin-top:4px">Solo antes de que se bloquee: no lo hace hasta que toques «Ya me voy a dormir». Ya bloqueado, la única salida son los códigos. Si llegas a casa con el bloqueo ya en curso, tienes 10 min libres con un aviso para suspenderlo.</p>`;
    }
    // 8.6.96: cuántas horas bloquea (6 a 10; recomendado 8).
    const slH=s=>s.hours||8;
    // 8.7.21 (pedido de Jaider): pasa a 7 horas una sola vez; después manda lo que él elija.
    setTimeout(()=>{try{const s=sleepInfo();if(!s||s.hours==null||data.settings.v8721sueno)return;if(s.hours===7||sleepCmd('hours:7')){data.settings.v8721sueno=true;persist(true);sleepPaint()}}catch(e){console.error(e)}},2500);
    function hoursBody(s){
      if(s.hours==null)return '';
      const b=n=>`<button type="button" class="${s.hours===n?'primary':'secondary'}" data-sl="hours:${n}">${n} h</button>`;
      return `<p class="small" style="margin-bottom:0">Horas de bloqueo (recomendado 8: dormir toma un rato):</p><div class="v8690-row">${[6,7,8,9,10].map(b).join('')}</div>`;
    }
    function leadBody(s){
      if(s.lead==null)return '';
      const b=(n,l)=>`<button type="button" class="${s.lead===n?'primary':'secondary'}" data-sl="lead:${n}">${l}</button>`;
      return `<p class="small" style="margin-bottom:0">Avisarme antes de bloquear (con botones para posponer):</p><div class="v8690-row">${b(10,'10 min')}${b(5,'5 min')}${b(0,'No')}</div>`;
    }
    let slSeen='';
    function sleepPaint(){const b=$('#v8690Body');if(!b)return;const h=sleepBody();if(h!==slSeen){slSeen=h;b.innerHTML=h}}
    function sleepOpen(){slSeen='';$('#v8690').classList.remove('hidden');sleepPaint()}
    document.body.insertAdjacentHTML('beforeend','<div class="modal hidden" id="v8690" role="dialog" aria-modal="true" aria-label="Modo sueño"><div class="modal-panel"><div class="modal-head"><h2 style="margin:0">😴 Modo sueño</h2><button type="button" class="secondary" data-sl="close">Cerrar</button></div><div id="v8690Body"></div></div></div>');
    function sleepCard(){
      if($('#v8690Card'))return;
      const after=$('#home #hmEntry')||$('#home .hero');if(!after)return;
      after.insertAdjacentHTML('afterend','<div class="card v8690-card" id="v8690Card"><div><b>😴 Modo sueño</b><div class="small">Bloquea el teléfono antes de tu alarma (6 a 10 horas), si estás en casa.</div></div><button type="button" class="primary" data-sl="open">Abrir</button></div>');
    }
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-sl]');if(!b)return;e.preventDefault();
      const a=b.dataset.sl;
      if(a==='open')sleepOpen();
      else if(a==='close')$('#v8690').classList.add('hidden');
      else if(a==='start'||a==='test'){
        if(a==='start'&&!confirm('Para salir antes tendrás que copiar 160 números. ¿Bloquear ya?'))return;
        if(sleepCmd(a))$('#v8690').classList.add('hidden');
        else{toast('No se pudo bloquear. Revisa el permiso.');sleepPaint()}
      }else if(a.startsWith('post:')){
        if(sleepCmd(a))toast('Listo: pospuesto '+a.slice(5)+' min.');else toast('Ya no puedes posponer más esta noche (máximo 10 min).');sleepPaint()
      }else if(a.startsWith('hours:')){
        const s=sleepInfo(),h=+a.slice(6);
        if(s&&s.auto&&slWake(s.alarm)&&h>slH(s)&&Date.now()>=s.alarm-h*36e5&&!confirm(`Con ${h} horas ya estarías dentro del bloqueo: si estás en la casa se bloquea de una. ¿Cambiar?`))return;
        sleepCmd(a);sleepPaint()
      }else if(a==='pause:1'||a==='pause:0'){
        const ok=sleepCmd(a);
        if(a==='pause:1')toast(ok?'Suspendido: no se bloquea hasta que toques «Ya me voy a dormir».':'No se pudo suspender: revisa que tengas una alarma puesta.');
        else{toast(ok?'Listo, a dormir 😴':'No se pudo bloquear. Revisa el permiso.');if(ok)$('#v8690').classList.add('hidden')}
        sleepPaint()
      }else if(a.startsWith('lead:')){sleepCmd(a);sleepPaint()}
      else if(a.startsWith('auto:')||a==='home'){if(!sleepCmd(a))toast('No se pudo. Revisa los permisos.');sleepPaint()}
      else if(!sleepCmd(a))toast('No pude abrirlo. Búscalo en los ajustes del teléfono.');
    });
    // Al volver de Accesibilidad o del reloj, la ventana se actualiza sola.
    setInterval(()=>{const m=$('#v8690');if(m&&!m.classList.contains('hidden')&&!document.hidden)sleepPaint()},1500);
    {const _rh8690=renderHome;renderHome=function(){const r=_rh8690.apply(this,arguments);sleepCard();return r}}
    sleepCard();setTimeout(sleepCard,600);
    const st=document.createElement('style');st.textContent=`.v8690-card{display:flex;align-items:center;gap:10px;justify-content:space-between}.v8690-card button{margin:0;flex:none}
      #v8690Body button{width:100%;margin-top:8px}.v8690-row{display:flex;gap:8px}.v8690-row button{flex:1}.v8690-ol{padding-left:20px;line-height:1.5}.v8690-warn{color:#f5b942}`;document.head.appendChild(st);
  }
