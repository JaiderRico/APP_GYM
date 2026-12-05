  /* ===================== v8.6.64 · Más variedad en las comidas de la semana ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8663). Necesita v8633, v8635, v8641.
  // (1) Platos nuevos en V8633_CENAS (sirven de almuerzo o cena, casi todos con arroz): costilla (2), res (2), pescado, pollo con
  //     maduro, molida con yuca. Con receta en V8635_REC.
  // (2) El «ahorro» de v8641 (v8641Ahorro) ahora llama a window.v8664Var(pick,meatsNeed): castiga repetir un plato en la semana
  //     (cada repetición +3), usar menos de 3 carnes distintas (+5 por cada una que falte) y repetir platos de la semana anterior
  //     (+2 c/u). La semana anterior se guarda en settings.v8664.hist {ws:[ids]} (las 8 últimas).
  // (3) Verduras y ensalada de la lista de compras rotan por semana (window.v8664Mix, leído por v8641MixHtml).
  if(V8661_ON){
    const V8664_NEW=[
      {id:'costillaarroz',n:'Costilla de cerdo en freidora con arroz y ensalada',foods:['costilla','arroz','ensalada'],why:'La costilla en la freidora suelta su grasa y queda dorada sin aceite.'},
      {id:'costillasudada',n:'Costilla sudada con papa y arroz',foods:['costilla','papa','arroz'],why:'Sudado de casa: con una libra de costilla salen dos comidas.'},
      {id:'sudadores',n:'Sudado de res con papa y arroz',foods:['res','papa','arroz'],why:'La res da hierro y proteína; en sudado una posta rinde y queda blanda.'},
      {id:'resverduras',n:'Res en trozos con arroz y verduras',foods:['res','arroz','verduras'],why:'Otra forma de usar la misma libra de res, distinta al sudado.'},
      {id:'pescadoarroz',n:'Pescado (tilapia o bagre) con arroz y ensalada',foods:['pescado','arroz','ensalada'],why:'Mucha proteína y poca grasa; en la freidora o a la plancha con limón.'},
      {id:'pollomaduro',n:'Pierna de pollo con arroz y maduro',foods:['pollopierna','arroz','platano'],why:'El maduro en la freidora da el dulce que cambia el plato de siempre.'},
      {id:'molidayuca',n:'Carne molida con yuca y ensalada',foods:['molida','yuca','ensalada'],why:'La yuca da los carbohidratos de otra forma; buena antes de pierna.'},
    ];
    try{for(const x of V8664_NEW)if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)}catch(e){console.error(e)}
    try{
      const g=v8635g,arr=G=>`Haz el arroz (${g((G.arroz||0)/2.8)} g crudo).`;
      V8635_REC.costillaarroz=G=>[arr(G),`Sazona ≈ ${g((G.costilla||0)*1.5)} g de costilla con hueso (sal, ajo, comino) y a la freidora 190 °C 25–30 min, volteando a la mitad. Sin aceite: ella suelta su grasa.`,`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`];
      V8635_REC.costillasudada=G=>[arr(G),`Dora ≈ ${g((G.costilla||0)*1.5)} g de costilla con hueso en la olla sin aceite, agrega cebolla, tomate, ajo, sal y color.`,`Agrega ${Math.round(G.papa||0)} g de papa en trozos y agua que apenas la cubra; tapa y cocina 30–35 min (o 20 min en olla a presión).`];
      V8635_REC.sudadores=G=>[arr(G),`Corta ≈ ${g((G.res||0)*1.4)} g de res cruda en trozos, sazona y sofríe con cebolla, tomate y ajo.`,`Agrega ${Math.round(G.papa||0)} g de papa en trozos y agua que apenas cubra; olla a presión 25 min (o 50 min en olla normal).`];
      V8635_REC.resverduras=G=>[arr(G),`Corta ≈ ${g((G.res||0)*1.4)} g de res cruda en tiras y dóralas en la sartén sin aceite 6–8 min con cebolla y ajo.`,`Agrega ${Math.round(G.verduras||0)} g de verduras picadas, un chorrito de agua, tapa 5 min.`];
      V8635_REC.pescadoarroz=G=>[arr(G),`Sazona ≈ ${g((G.pescado||0)*1.3)} g de filete crudo con sal, ajo y limón; freidora 200 °C 10–12 min o sartén 4 min por lado.`,`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`];
      V8635_REC.pollomaduro=G=>[arr(G),`Sazona ≈ ${g((G.pollopierna||0)*1.5)} g de pierna con hueso y a la freidora 200 °C 25 min, volteando a la mitad.`,`Parte ${Math.round(G.platano||0)} g de maduro en tajadas y a la freidora 180 °C 12–15 min (sin aceite).`];
      V8635_REC.molidayuca=G=>[`Cocina ${Math.round(G.yuca||0)} g de yuca pelada en agua con sal 25–30 min, hasta que abra.`,`Dora ≈ ${g((G.molida||0)*1.3)} g de carne molida sin aceite con cebolla, tomate, ajo y sal, 10 min; escurre la grasa.`,`Sirve ${Math.round(G.ensalada||0)} g de ensalada.`];
    }catch(e){console.error(e)}

    function v8664Cfg(){const c=data.settings.v8664=data.settings.v8664||{};c.hist=c.hist&&typeof c.hist==='object'?c.hist:{};return c}
    function v8664Save(){
      try{
        const W=data.settings?.v8633?.week,L=data.settings?.v8641?.lw;if(!W||!W.d)return;
        const ids=[...Object.values(W.d),...(L&&L.ws===W.ws&&L.d?Object.values(L.d):[])].filter(Boolean),h=v8664Cfg().hist;
        const k=JSON.stringify(ids);if(JSON.stringify(h[W.ws])===k)return;
        h[W.ws]=ids;for(const w of Object.keys(h).sort().slice(0,-8))delete h[w];persist(true);
      }catch(e){console.error(e)}
    }
    window.v8664Var=function(pick,need){
      let C=0;
      const cnt={};for(const id of pick)if(id)cnt[id]=(cnt[id]||0)+1;
      for(const k in cnt)if(cnt[k]>1)C+=(cnt[k]-1)*3;
      const nm=Object.keys(need||{}).filter(f=>need[f]>0).length;C+=Math.max(0,3-nm)*5;
      const prev=v8664Cfg().hist[addDaysStr(weekStartStr(today()),-7)]||[];
      for(const id of pick)if(id&&prev.includes(id))C+=2;
      return C;
    };
    // Verduras / ensalada que rotan por semana: [nombre, parte, g por unidad, unidad]
    const V8664_VER=[[['Zanahoria',.5,80,'zanahoria'],['Habichuela',.5,0]],[['Brócoli',.5,0],['Zanahoria',.5,80,'zanahoria']],
      [['Ahuyama',.6,0],['Habichuela',.4,0]],[['Calabacín',.5,200,'calabacín'],['Zanahoria',.5,80,'zanahoria']],[['Brócoli',.4,0],['Habichuela',.3,0],['Zanahoria',.3,80,'zanahoria']]];
    const V8664_ENS=[[['Tomate',.6,120,'tomate'],['Cebolla cabezona',.2,150,'cebolla'],['Repollo o lechuga',.2,0]],[['Tomate',.5,120,'tomate'],['Pepino',.4,300,'pepino'],['Cebolla cabezona',.1,150,'cebolla']],
      [['Lechuga',.4,0],['Tomate',.4,120,'tomate'],['Zanahoria rallada',.2,80,'zanahoria']],[['Repollo',.5,0],['Zanahoria rallada',.3,80,'zanahoria'],['Tomate',.2,120,'tomate']]];
    window.v8664Mix=function(id){
      const n=Math.floor(new Date(weekStartStr(today())+'T12:00:00').getTime()/(7*864e5));
      if(id==='verduras')return V8664_VER[n%V8664_VER.length];
      if(id==='ensalada')return V8664_ENS[n%V8664_ENS.length];
      return null;
    };
    const _rf8664=renderFood;
    renderFood=function(){const r=_rf8664.apply(this,arguments);v8664Save();return r};
    try{v8664Save()}catch{}
  }
