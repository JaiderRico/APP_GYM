  /* ===================== v8.7.16 · Calentamientos seguidos (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8715). Entre dos series de calentamiento del mismo ejercicio no hay
  // descanso; se descansa (90 s) solo al acabar la última. Prensa, peso muerto, sentadilla y hack siguen como antes.
  const V8716_PESADOS=/prensa|peso muerto|sentadilla|hack/i;
  if(HYP_ON&&V88_APP==='j'){
    const _beginRest8716=beginRest;
    beginRest=function(){
      try{
        const L=lastCompletedRef,N=pendingNext;
        if(L&&N&&L.exerciseId===N.exerciseId){
          const ex=draft.find(x=>x.id===L.exerciseId),a=ex?.sets.find(s=>s.id===L.setId),b=ex?.sets.find(s=>s.id===N.setId);
          if(a&&b&&a!==b&&setType(a)==='warmup'&&setType(b)==='warmup'&&!V8716_PESADOS.test(ex.name)&&setActiveById(N.exerciseId,N.setId)){
            pendingNext=null;flowPhase='set';if(!b.presentedAt)b.presentedAt=Date.now();renderFocus();saveActive();toast('Sigue el calentamiento, sin descanso.');return;
          }
        }
      }catch(e){console.error(e)}
      return _beginRest8716.apply(this,arguments);
    };
  }

