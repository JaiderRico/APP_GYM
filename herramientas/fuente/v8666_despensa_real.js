  /* ===================== v8.6.66 · «Lo que tengo» se descuenta con lo que de verdad comes ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8665). Necesita v8641 (window.v8666Api).
  // Antes la despensa se descontaba al día siguiente y con los gramos del PLAN. Ahora cada comida pesada (m.pesada, de Pesar o
  // «✓ Lo comí») con fecha >= pan.at se descuenta al momento con sus gramos reales (× factor crudo/cocido de v8641F).
  // settings.v8666.ded {mealId:{date,type,k:{canon:g}}} guarda lo descontado: si la comida se edita se ajusta la diferencia, si
  // se borra se devuelve. window.v8666Done(slot) = ese almuerzo/cena/snack ya se descontó → v8641AllocUntil, v8641SettleOldWeek
  // y v8641Alloc (editados en v8641) no lo vuelven a descontar con el plan.
  if(V8661_ON){
    const cfg=()=>{const c=data.settings.v8666=data.settings.v8666||{};c.ded=c.ded&&typeof c.ded==='object'?c.ded:{};return c};
    window.v8666Done=s=>{const d=cfg().ded;for(const id in d){const x=d[id];if(x.date===s.date&&x.type===s.type)return true}return false};
    function v8666Sync(){
      try{
        const A=window.v8666Api;if(!A)return;const P=A.cfg(),c=cfg(),items=P.pan.items,from=P.pan.at||'0000';let ch=false;
        const add=(k,g)=>{if(!(g>0))return 0;const it=items.find(x=>x.id&&A.C(x.id)===k);if(it){it.g=Math.round((Number(it.g)||0)+g);return g}items.push({t:v8633Food(k)?.n||k,id:k,g:Math.round(g)});return g};
        const sub=(k,g)=>{const it=items.find(x=>x.id&&A.C(x.id)===k);if(!it||!(g>0))return 0;const t=Math.min(g,Number(it.g)||0);it.g=Math.round((Number(it.g)||0)-t);return t};
        const meals=new Map((data.meals||[]).map(m=>[m.id,m]));
        for(const id of Object.keys(c.ded)){const m=meals.get(id);if(!m||!m.pesada){for(const [k,g] of Object.entries(c.ded[id].k))add(k,g);delete c.ded[id];ch=true}}
        for(const m of data.meals||[]){
          if(!m.pesada||!Array.isArray(m.pesada)||m.date>today())continue;
          if(!c.ded[m.id]&&m.date<from)continue; // ya descontado con el plan (versiones viejas)
          const want={};for(const r of m.pesada){if(!(Number(r.g)>0)||!v8633Food(r.id))continue;const k=A.C(r.id);want[k]=(want[k]||0)+Number(r.g)*A.F(r.id)}
          const prev=c.ded[m.id]?.k||{},sig=JSON.stringify(want);
          if(c.ded[m.id]&&c.ded[m.id].sig===sig&&c.ded[m.id].date===m.date&&c.ded[m.id].type===m.type)continue;
          for(const [k,g] of Object.entries(prev))add(k,g);
          const got={};for(const [k,g] of Object.entries(want)){const t=sub(k,g);if(t>0)got[k]=Math.round(t)}
          c.ded[m.id]={date:m.date,type:m.type,k:got,sig};ch=true;
        }
        P.pan.items=items.filter(x=>!x.id||(Number(x.g)||0)>4);
        const lim=addDaysStr(today(),-21);for(const id of Object.keys(c.ded))if(c.ded[id].date<lim){delete c.ded[id];ch=true}
        if(ch)persist(true);
      }catch(e){console.error(e)}
    }
    window.v8666Sync=v8666Sync;
    const _rf8666=renderFood;
    renderFood=function(){v8666Sync();return _rf8666.apply(this,arguments)};
    try{v8666Sync()}catch{}
  }
