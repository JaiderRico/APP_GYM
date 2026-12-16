  /* ===================== v8.7.13 · Curl bayesiano antes que predicador en Pull (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8712). Una sola vez (settings.v8713) en su rutina del martes.
  if(HYP_ON&&V88_APP==='j'){
    try{
      if(!data.settings.v8713){
        const B='Curl bayesiano en polea',P='Curl predicador';
        for(const r of Object.values(data.customRoutines||{})){
          if(Number(r?.day)!==2||!Array.isArray(r.items))continue;
          const b=r.items.indexOf(B),p=r.items.indexOf(P);
          if(b<0||p<0||b<p)continue;
          r.items.splice(b,1);r.items.splice(p,0,B);
        }
        data.settings.v8713=true;rebuildRoutines();persist(true);
      }
    }catch(e){console.error(e)}
  }

