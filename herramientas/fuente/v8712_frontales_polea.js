  /* ===================== v8.7.12 · Elevaciones frontales en polea en el push (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8711). Entran 2 series donde estaba el press militar
  // (tras el press inclinado), una sola vez (settings.v8712).
  if(HYP_ON&&V88_APP==='j'){
    try{
      const N='Elevaciones frontales en polea';
      if(!CATALOG_BY_NAME.has(N)){const e={id:'ex_frontal_polea',name:N,group:'Hombro',equipment:'Polea',unit:'kg',execution:'bilateral',loadMode:'total',rest:180,increment:2.5,warmup:false,inverseLoad:false};EXERCISE_CATALOG.push(e);CATALOG_BY_NAME.set(N,e)}
      if(!data.settings.v8712){
        const push=Object.values(data.customRoutines||{}).filter(r=>Number(r?.day)===1&&Array.isArray(r.items)&&!r.items.includes(N));
        if(push.length){try{saveBackupVersion('Antes de las elevaciones frontales')}catch{}}
        for(const r of push){
          const i=r.items.indexOf('Press inclinado con mancuernas');r.items.splice(i<0?r.items.length:i+1,0,N);
          r.prescription={...(r.prescription||{}),[N]:HYP_P(2,'10–15',HYP_ISO,180)};
        }
        data.settings.v8712=true;persist(true);
      }
      rebuildRoutines();
    }catch(e){console.error(e)}
  }

