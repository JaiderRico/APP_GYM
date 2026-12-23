  /* ===================== v8.7.29 · La semana de Jaider también es la de respaldo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8735).
  // Un día sin rutina propia toma BUILTIN_ROUTINES, que sale de HYP_PLAN o, si volvió a «mis rutinas anteriores» (hypOff), de HYP_ORIG.
  // HYP_ORIG seguía con Pierna A el miércoles y Hombros + Brazos el sábado: salía pierna miércoles y jueves. Ahora HYP_ORIG = HYP_PLAN.
  // Una sola vez (settings.v8736): si quedó una rutina propia de pierna en miércoles pasa al jueves (o queda sin día si el jueves ya tiene
  // la suya) y la de Hombros + Brazos del sábado queda sin día. No se borra ninguna; después de eso se respeta lo que él cambie.
  if(HYP_ON&&V88_APP==='j'&&today()>=V8698_DESDE){
    try{
      for(const k of Object.keys(HYP_ORIG))HYP_ORIG[k]=structuredClone(HYP_PLAN[k]);
      const st=data.settings;
      if(!st.v8736){
        const L=Object.values(data.customRoutines||{}).filter(r=>r&&Array.isArray(r.items)),en=d=>L.filter(r=>Number(r.day)===d);
        const mie=en(3).filter(r=>r.items.includes('Prensa')),sab=en(6).filter(r=>/hombros\s*\+\s*brazos/i.test(r.title||''));
        if(mie.length||sab.length){try{saveBackupVersion('Antes de dejar miércoles y sábado de descanso')}catch{}}
        for(const r of mie){
          const libre=!en(4).some(x=>x.items.length);
          r.day=libre?4:'';r.title=String(r.title||'').replace(/^Miércoles( · )?/,libre?'Jueves$1':'')||'Pierna A';
        }
        for(const r of sab){r.day='';r.title=String(r.title).replace(/^Sábado · /,'')}
        st.v8736=true;persist(true);
      }
      rebuildRoutines();setRoutineForDate($('#workoutDate')?.value||today());
    }catch(e){console.error(e)}
  }
