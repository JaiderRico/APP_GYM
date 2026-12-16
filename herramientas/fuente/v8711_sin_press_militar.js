  /* ===================== v8.7.11 · Push sin press militar (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8699). Una sola vez (settings.v8711) quita «Press militar»
  // de su rutina propia del lunes. El historial no se toca.
  if(HYP_ON&&V88_APP==='j'){
    try{
      if(!data.settings.v8711){
        const push=Object.values(data.customRoutines||{}).filter(r=>Number(r?.day)===1&&r.items?.includes('Press militar'));
        if(push.length){try{saveBackupVersion('Antes de quitar el press militar')}catch{}}
        for(const r of push){r.items=r.items.filter(n=>n!=='Press militar');if(r.prescription)delete r.prescription['Press militar']}
        data.settings.v8711=true;rebuildRoutines();persist(true);
      }
    }catch(e){console.error(e)}
  }

