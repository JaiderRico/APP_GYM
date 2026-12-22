  /* ===================== v8.7.25 · Press inclinado: 25 kg para mejorar la técnica ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8729). Estaba en 30 kg × 6–8 al fallo desde noviembre; no tiene mancuernas
  // de 28, así que baja a 25 kg por mancuerna, 10–14 reps con RIR 1–2 (el rango es más alto porque de 25 se salta a 30).
  // Con 14 en todas las series el objetivo pasa a 30 kg × 6 y, después de la primera sesión con 30, el plan vuelve a 6–10.
  // settings.v8730 {desde, fin?}. El peso solo se propone: si pone otro, sigue con el suyo (v8724).
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const ES=n=>/^press inclinado( con mancuernas)?$/i.test(String(n||'').trim()),BAJO=25,ALTO=30;
    const c30=()=>data.settings.v8730=data.settings.v8730||{desde:today()};
    function rango(reps){
      for(const r of [...Object.values(data.customRoutines||{}),...Object.values(HYP_PLAN)])for(const n of r?.items||[])if(ES(n)&&!r.prescription?.[n]?.mano){ // mano = lo cambió él en el editor (v8731)
        r.prescription=r.prescription||{};r.prescription[n]={...(r.prescription[n]||{sets:3}),reps,rir:'1–2'}}
      rebuildRoutines();
    }
    function fase(){
      const c=c30();
      if(!c.fin&&(data.workouts||[]).some(w=>w.date>c.desde&&(w.exercises||[]).some(e=>ES(e.name)&&(e.sets||[]).some(s=>isEffectiveSet(s)&&Number(s.load)>=ALTO&&(s.unit||'kg')==='kg'))&&
        (data.workouts||[]).some(v=>v.date>=c.desde&&v.date<w.date&&(v.exercises||[]).some(e=>ES(e.name)&&(e.sets||[]).some(s=>isEffectiveSet(s)&&Number(s.load)===BAJO)))))c.fin=today();
      return !c.fin;
    }
    const poner=()=>rango(fase()?'10–14':'6–10');
    const _tt30=todayTarget;
    todayTarget=function(ex,idx){
      const t=_tt30.apply(this,arguments);
      try{
        if(!t||!ES(ex.name)||t.unit!=='kg'||!fase())return t;
        if(ex.sets.slice(0,idx).some(s=>s.completedAt&&isEffectiveSet(s)))return t;
        const g=targetForSet(ex,idx);
        if(Number(g?.load)>BAJO)return {...t,load:BAJO,reps:deloadState()?8:10,up:false,why:'bajas a 25 para mejorar la técnica: lento, completo y te guardas 1 o 2'};
        if(t.up)return {...t,load:ALTO,reps:6,why:'llegaste a 14 en todas con buena técnica: vuelves a 30'};
      }catch(e){console.error(e)}
      return t;
    };
    const _cw30=commitWorkoutV7;commitWorkoutV7=function(){const r=_cw30.apply(this,arguments);try{poner()}catch(e){console.error(e)}return r};
    try{const nuevo=!data.settings.v8730;c30();poner();if(nuevo)persist(true)}catch(e){console.error(e)}
  }
