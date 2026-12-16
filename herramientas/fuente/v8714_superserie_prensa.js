  /* ===================== v8.7.14 · Prensa + Pantorrilla siempre en superserie (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8713). (1) Pantorrilla queda justo después de la Prensa en el plan y,
  // una sola vez (settings.v8714), en sus rutinas propias; el martes vuelve a ir el predicador antes que el bayesiano.
  // (2) Al cargar una rutina con ambos, quedan en superserie. Si toca «Separar», se respeta en esa sesión (ssAuto).
  function v8714Juntar(items){
    if(!items.includes('Prensa')||!items.includes('Pantorrilla'))return items;
    const out=items.filter(n=>n!=='Pantorrilla');out.splice(out.indexOf('Prensa')+1,0,'Pantorrilla');return out;
  }
  if(HYP_ON&&V88_APP==='j'){
    try{
      for(const r of Object.values(HYP_PLAN))r.items=v8714Juntar(r.items);
      if(!data.settings.v8714){
        for(const r of Object.values(data.customRoutines||{})){
          if(!Array.isArray(r.items))continue;
          r.items=v8714Juntar(r.items);
          const b=r.items.indexOf('Curl bayesiano en polea'),p=r.items.indexOf('Curl predicador');
          if(Number(r.day)===2&&b>=0&&p>b){r.items.splice(p,1);r.items.splice(b,0,'Curl predicador')}
        }
        data.settings.v8714=true;persist(true);
      }
      rebuildRoutines();
    }catch(e){console.error(e)}
    const _renderDraft8714=renderDraft;
    renderDraft=function(){
      try{
        const a=draft.find(e=>e.name==='Prensa'),b=draft.find(e=>e.name==='Pantorrilla');
        if(a&&b&&!a.ssAuto){if(!a.superset&&!b.superset)a.superset=b.superset=uid();a.ssAuto=true}
      }catch(e){console.error(e)}
      return _renderDraft8714.apply(this,arguments);
    };
  }

