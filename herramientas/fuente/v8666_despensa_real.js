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
    // 8.6.68: también las comidas de esta semana anteriores a pan.at (que se habían restado con el plan): se devuelve lo que restó
    // el plan para ese almuerzo/cena/snack y se resta lo real. Y las comidas escritas a mano (sin pesar, no de restaurante) se
    // estiman con la lista de alimentos (gramos escritos, unidades o porción normal).
    function v8666Rows(m){
      if(Array.isArray(m.pesada)&&m.pesada.length)return m.pesada;
      if(m.rest||m.menu||m.restaurante)return null;
      const its=(Array.isArray(m.items)&&m.items.length?m.items:String(m.text||'').split(',')).map(x=>String(x).trim()).filter(Boolean);
      const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),foods=v8633Foods(),out=[];
      for(const it of its){const n=N(it);
        const f=foods.find(x=>{const w=N(x.n).split(/[\s(,\/]+/)[0].replace(/s$/,'');return w.length>=4&&n.includes(w)});if(!f)continue;
        const mg=n.match(/(\d+(?:[.,]\d+)?)\s*(?:g|gr|gramos|ml)\b/),mu=n.match(/^(\d+)\s/);
        out.push({id:f.id,g:mg?Number(mg[1].replace(',','.')):(mu?Number(mu[1]):1)*(f.ug||f.dg||150)})}
      return out.length?out:null;
    }
    function v8666Sync(){
      try{
        const A=window.v8666Api;if(!A)return;const P=A.cfg(),c=cfg(),items=P.pan.items,from=P.pan.at||'0000',ws=weekStartStr(today());let ch=false;
        const add=(k,g)=>{if(!(g>0))return 0;const it=items.find(x=>x.id&&A.C(x.id)===k);if(it){it.g=Math.round((Number(it.g)||0)+g);return g}items.push({t:v8633Food(k)?.n||k,id:k,g:Math.round(g)});return g};
        const sub=(k,g)=>{const it=items.find(x=>x.id&&A.C(x.id)===k);if(!it||!(g>0))return 0;const t=Math.min(g,Number(it.g)||0);it.g=Math.round((Number(it.g)||0)-t);return t};
        const meals=new Map((data.meals||[]).map(m=>[m.id,m]));
        for(const id of Object.keys(c.ded)){const m=meals.get(id);if(!m||!v8666Rows(m)){const x=c.ded[id];for(const [k,g] of Object.entries(x.k))add(k,g);for(const [k,g] of Object.entries(x.b||{}))sub(k,g);delete c.ded[id];ch=true}}
        let slots=null;
        for(const m of data.meals||[]){
          if(m.date>today())continue;
          if(!c.ded[m.id]&&m.date<from&&m.date<ws)continue; // semanas pasadas: ya cerradas
          const rows=v8666Rows(m);if(!rows)continue;
          const want={};for(const r of rows){if(!(Number(r.g)>0)||!v8633Food(r.id))continue;const k=A.C(r.id);want[k]=(want[k]||0)+Number(r.g)*A.F(r.id)}
          const prev=c.ded[m.id],sig=JSON.stringify(want);
          if(prev&&prev.sig===sig&&prev.date===m.date&&prev.type===m.type)continue;
          let back=prev?.b||{};
          if(prev){for(const [k,g] of Object.entries(prev.k))add(k,g)}
          else if(m.date<from){ // se había restado con el plan: devolverlo
            back={};slots=slots||A.Slots();const s=slots.find(x=>x.date===m.date&&x.type===m.type);
            if(s&&!Object.values(c.ded).some(x=>x.date===s.date&&x.type===s.type)){for(const r of A.Plan(s).rows){if(!(r.g>0))continue;const k=A.C(r.id);back[k]=Math.round((back[k]||0)+r.g*A.F(r.id))}
              for(const [k,g] of Object.entries(back)){const it=items.find(x=>x.id&&A.C(x.id)===k);if(it)it.g=Math.round((Number(it.g)||0)+g);else back[k]=0}}
          }
          const got={};for(const [k,g] of Object.entries(want)){const t=sub(k,g);if(t>0)got[k]=Math.round(t)}
          c.ded[m.id]={date:m.date,type:m.type,k:got,b:back,sig};ch=true;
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
