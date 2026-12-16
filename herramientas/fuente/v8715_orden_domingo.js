  /* ===================== v8.7.15 · Orden del domingo (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8714). Pierna B: peso muerto rumano, extensión, femoral sentado y
  // lo demás igual. Cambia HYP_PLAN 7 y, una sola vez (settings.v8715), su rutina propia del domingo.
  function v8715Orden(items){
    const top=['Peso muerto rumano','Extensión de cuádriceps','Femoral sentado'].filter(n=>items.includes(n));
    return top.concat(items.filter(n=>!top.includes(n)));
  }
  if(HYP_ON&&V88_APP==='j'){
    try{
      if(HYP_PLAN[7])HYP_PLAN[7].items=v8715Orden(HYP_PLAN[7].items);
      if(!data.settings.v8715){
        for(const r of Object.values(data.customRoutines||{}))if(Number(r?.day)===7&&Array.isArray(r.items))r.items=v8715Orden(r.items);
        data.settings.v8715=true;persist(true);
      }
      rebuildRoutines();
    }catch(e){console.error(e)}
  }

