  /* ===================== v8.6.60 · Superserie: descanso = el mayor ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8659).
  // Antes, al cerrar la vuelta de una superserie el descanso era el del último ejercicio (Prensa + Pantorrilla → 2 min de
  // pantorrilla). Ahora, si el ejercicio está en una superserie (draft[].superset), restSeconds devuelve el MAYOR descanso
  // de los ejercicios de esa superserie (sin los saltados): Prensa + Pantorrilla → 4 min. Calentamientos siguen en 90 s.
  const _restSeconds8660=restSeconds;
  restSeconds=function(name){
    const base=_restSeconds8660(name);
    try{
      const ex=draft.find(e=>e.name===name&&e.superset);if(!ex)return base;
      const ms=draft.filter(x=>x.superset===ex.superset&&!x.skipped);if(ms.length<2)return base;
      return Math.max(base,...ms.map(x=>Number(_restSeconds8660(x.name))||0));
    }catch{return base}
  };
