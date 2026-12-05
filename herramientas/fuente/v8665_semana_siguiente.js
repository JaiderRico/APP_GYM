  /* ===================== v8.6.65 · Más platos y la semana que viene se elige aparte ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8664). Necesita v8662 (vista previa) y v8664.
  // (1) 10 platos más en V8633_CENAS con receta en V8635_REC.
  // (2) «🔀 Otra semana» ya no aparece en la semana actual (cambiaba platos que ya estaban comprados). La semana actual solo se
  //     toca con 🔄 por día.
  // (3) La semana que viene: la vista previa (v8662NextHtml) guarda su plan en settings.v8664.next {ws,d,l} (cenas y almuerzos)
  //     y muestra los platos. «🔀 Cambiar platos de esa semana» lo rearma desde un orden al azar (evitando los platos de antes) y
  //     lo vuelve a guardar. El lunes, v8633WeekPlan adopta ese plan (week y lw, y v8641.opt=ws para que el ahorro no lo cambie).
  if(V8661_ON){
    const V8665_NEW=[
      {id:'arrozpollo',n:'Arroz con pollo y verduras',foods:['pollopierna','arroz','verduras'],why:'Clásico de casa: todo en una olla y rinde para dos comidas.'},
      {id:'desmechada',n:'Carne desmechada con arroz y maduro',foods:['res','arroz','platano'],why:'La posta desmechada rinde mucho y con maduro cambia el plato.'},
      {id:'lomocerdo',n:'Lomo de cerdo a la plancha con arroz y ensalada',foods:['cerdo','arroz','ensalada'],why:'El lomo es magro y se hace en 10 minutos.'},
      {id:'albondigas',n:'Albóndigas de res con arroz y ensalada',foods:['molida','arroz','ensalada'],why:'Con la misma libra de molida, otra comida distinta.'},
      {id:'pechugacriolla',n:'Pechuga con papa criolla y ensalada',foods:['pollo','papacriolla','ensalada'],why:'Mucha proteína y la papa criolla con limón que te gusta.'},
      {id:'pescadoyuca',n:'Pescado con yuca y ensalada',foods:['pescado','yuca','ensalada'],why:'Pescado y yuca, como en la costa, sin fritar.'},
      {id:'costillacriolla',n:'Costilla en freidora con papa criolla',foods:['costilla','papacriolla','ensalada'],why:'Todo sale de la misma freidora.'},
      {id:'arrozatun',n:'Arroz con atún y verduras',foods:['arroz','atun','verduras'],why:'Rápido, barato y alto en proteína.'},
      {id:'sudadopollo',n:'Sudado de pollo con papa y arroz',foods:['pollopierna','papa','arroz'],why:'El sudado de siempre, con pollo.'},
      {id:'bandeja',n:'Bandeja sencilla: carne, arroz y fríjoles',foods:['res','arroz','frijolant'],why:'Carne y fríjol: proteína de sobra para un día de pierna.'},
    ];
    try{for(const x of V8665_NEW)if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)}catch(e){console.error(e)}
    try{
      const g=v8635g,arr=G=>`Haz el arroz (${g((G.arroz||0)/2.8)} g crudo).`,ens=G=>`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`;
      V8635_REC.arrozpollo=G=>[`Dora ≈ ${g((G.pollopierna||0)*1.5)} g de pierna con hueso en la olla sin aceite con cebolla, ajo, sal y color.`,`Agrega ${g((G.arroz||0)/2.8)} g de arroz crudo, ${Math.round(G.verduras||0)} g de verduras picadas y el doble de agua que de arroz; tapa a fuego bajo 20 min.`,`Desmecha el pollo y revuelve.`];
      V8635_REC.desmechada=G=>[arr(G),`Cocina ≈ ${g((G.res||0)*1.4)} g de posta en olla a presión 35 min con sal y cebolla; desmecha y sofríe con tomate y cebolla.`,`Maduro: ${Math.round(G.platano||0)} g en tajadas a la freidora 180 °C 12–15 min.`];
      V8635_REC.lomocerdo=G=>[arr(G),`Sazona ≈ ${g((G.cerdo||0)*1.3)} g de lomo crudo en filetes (sal, ajo, pimienta) y a la plancha 4–5 min por lado.`,ens(G)];
      V8635_REC.albondigas=G=>[arr(G),`Mezcla ≈ ${g((G.molida||0)*1.3)} g de carne molida cruda con sal, ajo y cebolla picada; arma bolitas.`,`Dóralas sin aceite y termina 10 min en salsa de tomate y cebolla.`,ens(G)];
      V8635_REC.pechugacriolla=G=>[`Parte ${Math.round(G.papacriolla||0)} g de papa criolla y a la freidora 200 °C 18 min (o cocida 15 min, con limón).`,`Abre ≈ ${g((G.pollo||0)*1.3)} g de pechuga cruda en filetes, sazona y a la plancha 5 min por lado.`,ens(G)];
      V8635_REC.pescadoyuca=G=>[`Cocina ${Math.round(G.yuca||0)} g de yuca pelada en agua con sal 25–30 min.`,`Sazona ≈ ${g((G.pescado||0)*1.3)} g de filete con sal, ajo y limón; freidora 200 °C 10–12 min.`,ens(G)];
      V8635_REC.costillacriolla=G=>[`Sazona ≈ ${g((G.costilla||0)*1.5)} g de costilla con hueso y a la freidora 190 °C 25–30 min.`,`En los últimos 18 min mete ${Math.round(G.papacriolla||0)} g de papa criolla partida.`,ens(G)];
      V8635_REC.arrozatun=G=>[`Haz el arroz (${g((G.arroz||0)/2.8)} g crudo) con ${Math.round(G.verduras||0)} g de verduras picadas.`,`Al final revuelve ${Math.round(G.atun||0)} g de atún escurrido con cebolla y tomate sofritos.`];
      V8635_REC.sudadopollo=G=>[arr(G),`Sofríe cebolla, tomate y ajo; agrega ≈ ${g((G.pollopierna||0)*1.5)} g de pierna con hueso y ${Math.round(G.papa||0)} g de papa en trozos.`,`Agua que apenas cubra, tapa y cocina 30 min.`];
      V8635_REC.bandeja=G=>[arr(G),`Fríjoles: ${g((G.frijolant||0)/2.3)} g crudos remojados la noche anterior, olla a presión 40 min con sal y hogao.`,`Sazona ≈ ${g((G.res||0)*1.4)} g de res en bistec y a la plancha 3–4 min por lado.`];
    }catch(e){console.error(e)}

    /* ---------- (2) sin «Otra semana» en la semana actual ---------- */
    const _wh8665=v8633WeekHtml;
    v8633WeekHtml=function(){return _wh8665.apply(this,arguments).replace(/<button[^>]*data-v8633-wnew[^>]*>[^<]*<\/button>/,'')};

    /* ---------- (3) plan de la semana que viene ---------- */
    const vc=()=>{const c=data.settings.v8664=data.settings.v8664||{};return c};
    window.v8664NextGet=ws=>{const n=vc().next;return n&&n.ws===ws&&n.d?n:null};
    window.v8664NextSet=(ws,d,l)=>{vc().next={ws,d:{...d},l:{...l}}};
    let reroll=null;
    window.v8664Start=function(ws){
      if(!reroll)return;
      const pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>Math.random()-.5),d={},l={};let i=0;
      for(const day of [1,2,3,4,5,6,7]){d[day]=day===4?'caldo':pool[i++%pool.length];l[day]=pool[i++%pool.length]}
      data.settings.v8633.week={ws,d};data.settings.v8641.lw={ws,d:l};
      window.v8664Avoid=reroll;reroll=null;
    };
    const _var=window.v8664Var;
    window.v8664Var=function(pick,need){let C=_var(pick,need);const av=window.v8664Avoid;if(av)for(const id of pick)if(id&&av.includes(id))C+=3;return C};
    window.v8664Dishes=function(ws){
      try{
        const W=data.settings.v8633.week,L=data.settings.v8641.lw||{d:{}},home=data.settings.v8641.home||{};
        const rows=[1,2,3,4,5,6,7].map(day=>{const h=home[day]||{},p=[];
          if(h.a&&L.d[day])p.push(`☀️ ${esc(v8633Cena(L.d[day]).n)}`);if(h.c!==false&&W.d[day])p.push(`🌙 ${esc(v8633Cena(W.d[day]).n)}`);
          return p.length?`<div class="v8633-rr"><span><b>${DAY_SHORT[day]} ${addDaysStr(ws,day-1).slice(8)}</b></span><span style="text-align:right">${p.join('<br>')}</span></div>`:''}).join('');
        return `<div class="v8664-nd"><p><b>🍽 Platos de esa semana</b></p>${rows}<button class="secondary" data-v8665-reroll style="width:100%;margin:8px 0 14px">🔀 Cambiar platos de esa semana</button></div>`;
      }catch(e){console.error(e);return ''}
    };
    document.addEventListener('click',e=>{
      if(!e.target.closest('[data-v8665-reroll]'))return;
      e.preventDefault();e.stopPropagation();
      const ws=addDaysStr(weekStartStr(today()),7),n=window.v8664NextGet(ws);
      reroll=n?[...Object.values(n.d),...Object.values(n.l)]:[];delete vc().next;persist(true);
      try{v8633RenderWeek()}catch(err){console.error(err)}
      toast('Platos nuevos para la semana que viene.');
    },true);
    // El lunes la semana arranca con lo elegido en la vista previa
    const _wp8665=v8633WeekPlan;
    v8633WeekPlan=function(ws){
      try{
        const c=v8633Cfg(),w=ws||weekStartStr(today()),sv=window.v8664NextGet(w);
        if(sv&&c.week?.ws!==w){c.week={ws:w,d:{...sv.d}};const c41=data.settings.v8641;if(c41){c41.lw={ws:w,d:{...sv.l}};c41.opt=w}try{persist(true)}catch{}}
      }catch(e){console.error(e)}
      return _wp8665.apply(this,arguments);
    };
  }
