  /* ===================== v8.7.23 · Cambio de día con la app abierta ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8727).
  // La fecha del entreno, del peso, de las medidas y de Comida se ponía al abrir la app y no cambiaba si seguía abierta de un día para otro:
  // el push del lunes 21 dic quedó guardado el sábado 19. Ahora, al cambiar el día, lo que seguía en el día anterior pasa a hoy (lo que él puso
  // a mano en otra fecha no se toca, ni un entreno en curso). Arreglo de una vez de ese entreno: settings.v8728.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    let dia=today();
    function nuevoDia(){
      const t=today();if(t===dia)return;const antes=dia;dia=t;
      try{
        const w=$('#workoutDate');if(w&&w.value===antes&&flowPhase==='setup'){w.value=t;if(!draft.length)setRoutineForDate(t);updateRoutineDescription()}
        for(const q of ['#weightDate','#measureDate','#v20Date','#wkDate']){const e=$(q);if(e&&e.value===antes)e.value=t}
        if(foodDate===antes){foodDate=t;renderFood()}
        renderHome();renderToday();renderHomeExtras();pushReminders();
      }catch(e){console.error(e)}
    }
    setInterval(nuevoDia,15000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nuevoDia()});
    document.addEventListener('pointerdown',nuevoDia,true);
    const _onRes28=window.onNativeResume;window.onNativeResume=function(){nuevoDia();return _onRes28?.apply(this,arguments)};
    try{
      if(!data.settings.v8728){
        const w=(data.workouts||[]).find(x=>x.id==='mxxvlkp9crtf4');
        if(w&&w.date==='2026-12-19'){try{saveBackupVersion('Antes de corregir la fecha del push del 21')}catch{}w.date='2026-12-21';rebuildPRs()}
        if(w)data.settings.v8728=true;persist();
      }
    }catch(e){console.error(e)}
  }
