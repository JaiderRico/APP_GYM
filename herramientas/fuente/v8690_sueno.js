  // ===== 8.6.90 · Modo sueño =====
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
      return `${top}<p>Se bloquea ahora y se libera a las <b>${slHour(s.until)}</b> (${byAlarm?'1 minuto antes de tu alarma':'8 horas'}, en ${slDur(s.until-now)}).</p>
        <p class="small"><b>No se puede desbloquear antes de esa hora.</b> Solo quedan libres las llamadas, la alarma cuando suene y la pantalla de bloqueo.</p>
        <button type="button" class="primary" data-sl="start">😴 Empezar a dormir</button>
        <button type="button" class="secondary" data-sl="clock">⏰ Poner o revisar la alarma</button>
        <button type="button" class="secondary" data-sl="test">Probar 2 minutos</button>`;
    }
    let slSeen='';
    function sleepPaint(){const b=$('#v8690Body');if(!b)return;const h=sleepBody();if(h!==slSeen){slSeen=h;b.innerHTML=h}}
    function sleepOpen(){slSeen='';$('#v8690').classList.remove('hidden');sleepPaint()}
    document.body.insertAdjacentHTML('beforeend','<div class="modal hidden" id="v8690" role="dialog" aria-modal="true" aria-label="Modo sueño"><div class="modal-panel"><div class="modal-head"><h2 style="margin:0">😴 Modo sueño</h2><button type="button" class="secondary" data-sl="close">Cerrar</button></div><div id="v8690Body"></div></div></div>');
    function sleepCard(){
      if($('#v8690Card'))return;
      const after=$('#home #hmEntry')||$('#home .hero');if(!after)return;
      after.insertAdjacentHTML('afterend','<div class="card v8690-card" id="v8690Card"><div><b>😴 Modo sueño</b><div class="small">Bloquea el teléfono hasta tu alarma u 8 horas.</div></div><button type="button" class="primary" data-sl="open">Me voy a dormir</button></div>');
    }
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-sl]');if(!b)return;e.preventDefault();
      const a=b.dataset.sl;
      if(a==='open')sleepOpen();
      else if(a==='close')$('#v8690').classList.add('hidden');
      else if(a==='start'||a==='test'){
        if(sleepCmd(a))$('#v8690').classList.add('hidden');
        else{toast('No se pudo bloquear. Revisa el permiso.');sleepPaint()}
      }else if(!sleepCmd(a))toast('No pude abrirlo. Búscalo en los ajustes del teléfono.');
    });
    // Al volver de Accesibilidad o del reloj, la ventana se actualiza sola.
    setInterval(()=>{const m=$('#v8690');if(m&&!m.classList.contains('hidden')&&!document.hidden)sleepPaint()},1500);
    {const _rh8690=renderHome;renderHome=function(){const r=_rh8690.apply(this,arguments);sleepCard();return r}}
    sleepCard();setTimeout(sleepCard,600);
    const st=document.createElement('style');st.textContent=`.v8690-card{display:flex;align-items:center;gap:10px;justify-content:space-between}.v8690-card button{margin:0;flex:none}
      #v8690Body button{width:100%;margin-top:8px}.v8690-ol{padding-left:20px;line-height:1.5}.v8690-warn{color:#f5b942}`;document.head.appendChild(st);
  }
