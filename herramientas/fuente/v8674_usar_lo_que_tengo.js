  /* ===================== v8.6.74 · Primero la carne que ya tengo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8671). Necesita v8641 (v8666Api.cfg), v8664/v8667/v8670.
  // Jaider: «me dice que haga pechuga y no tengo pechuga». Los castigos de variedad (sin res, sin pescado, otro animal…) pesaban más
  // que gastar la carne de «Lo que tengo», así que el ahorro elegía comprar otra carne. Ahora window.v8664Var castiga +30 (+1 por
  // cada 40 g) cada carne que hay que COMPRAR mientras queda carne de «Lo que tengo» sin usar (> 150 g crudos): primero se gasta
  // lo que tiene y solo cuando se acaba entra carne nueva. Borra una vez settings.v8664.next (marca v8674) para rearmar la semana
  // que viene. 6 platos más que cruzan esas carnes con criolla, patacón y maduro (con REC).
  if(V8661_ON){
    const MEAT=['pollopierna','pollo','pollomolido','molida','res','cerdo','piernacerdo','espinazo','pescado','costilla','chorizo'];
    const base74=window.v8664Var;
    window.v8664Var=function(pick,need){
      let C=base74?base74(pick,need):0;
      try{
        const api=window.v8666Api,have={};
        for(const x of (api.cfg().pan.items||[]))if(x.id){const k=api.C(x.id);if(MEAT.includes(k))have[k]=(have[k]||0)+(Number(x.g)||0)}
        let unused=0;for(const k in have)unused+=Math.max(0,have[k]-((need||{})[k]||0));
        if(unused>150)for(const f in (need||{})){if(!MEAT.includes(f)||!(need[f]>0))continue;const buy=Math.max(0,need[f]-(have[f]||0));if(buy>50)C+=30+buy/40}
        // Acompañantes: cada comida gasta ~180 g crudos; si el plato pide uno que no tiene mientras le quedan otros, +8; repetir
  //     uno que tiene no cuenta como repetido (devuelve el +4 de v8670).
        const CB={papa:'papa',papaaire:'papa',papacriolla:'papacriolla',platano:'platano',pataconaire:'pataconaire',arroz:'arroz',pasta:'pasta'},cap={};
        for(const x of (api.cfg().pan.items||[]))if(x.id&&CB[x.id])cap[CB[x.id]]=(cap[CB[x.id]]||0)+Math.floor((Number(x.g)||0)/(x.id==='arroz'||x.id==='pasta'?70:180));
        const cap0={...cap},used={};let buyC=0;for(const id of pick){if(!id)continue;let fs=[];try{fs=v8633Cena(id).foods}catch{}
          const seen={};for(const f of fs){const k=CB[f];if(!k||seen[k])continue;seen[k]=1;used[k]=(used[k]||0)+1;if(cap[k]>0)cap[k]--;else buyC++}}
        if(Object.values(cap).some(n=>n>0))C+=buyC*8;
        // repetir un acompañante que ya tiene no se castiga (v8670 da +4 por vez después de 2): se devuelve hasta lo que alcanza
        for(const k in used)if(k!=='arroz'&&used[k]>2&&cap0[k]>2)C-=(Math.min(used[k],cap0[k])-2)*4;
      }catch(e){console.error(e)}
      return C;
    };
    // Más combinaciones con lo que suele tener (cerdo, costilla, res, molida × criolla, patacón, maduro) para que el ahorro tenga con qué.
    const V8674_NEW=[
      {id:'lomocriolla',n:'Lomo de cerdo con papa criolla y verduras',foods:['cerdo','papacriolla','verduras'],why:'Cerdo magro con la criolla que ya tienes.'},
      {id:'rescriolla',n:'Carne desmechada con papa criolla y ensalada',foods:['res','papacriolla','ensalada'],why:'La res para desmechar con papa criolla: otro plato con lo de la casa.'},
      {id:'costillapatacon',n:'Costilla en freidora con patacones y ensalada',foods:['costilla','pataconaire','ensalada'],why:'Costilla y patacón salen de la misma freidora, sin aceite.'},
      {id:'cerdopatacon',n:'Cerdo a la plancha con patacones y ensalada',foods:['cerdo','pataconaire','ensalada'],why:'Cañón o lomo con patacón de freidora.'},
      {id:'costillamaduro',n:'Costilla con maduro y verduras',foods:['costilla','platano','verduras'],why:'El dulce del maduro con la costilla dorada.'},
      {id:'molidapatacon',n:'Patacón con carne molida y ensalada',foods:['molida','pataconaire','ensalada'],why:'Como patacón con hogao y carne, pero sin fritar.'},
    ];
    try{for(const x of V8674_NEW)if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)}catch(e){console.error(e)}
    try{
      const g=v8635g,vrd=G=>`${Math.round(G.verduras||0)} g de verduras`,ens=G=>`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`;
      const pat=G=>`Patacones: pela ${Math.round(G.pataconaire||0)} g de plátano verde, trozos de 3 cm, freidora 180 °C 8 min, aplástalos y otros 8–10 min a 200 °C con sal. Sin aceite.`;
      const cri=G=>`Parte ${Math.round(G.papacriolla||0)} g de papa criolla y a la freidora 200 °C 18 min, sin aceite (o cocida 15 min), con limón.`;
      const cer=G=>`Sazona ≈ ${g((G.cerdo||0)*1.3)} g de lomo o cañón crudo en filetes (sal, ajo, comino) y a la plancha 4–5 min por lado.`;
      const cos=G=>`Sazona ≈ ${g((G.costilla||0)*1.5)} g de costilla con hueso y a la freidora 190 °C 25–30 min, volteando a la mitad.`;
      V8635_REC.lomocriolla=G=>[cri(G),cer(G),`Saltea ${vrd(G)} 4–5 min con sal y ajo.`];
      V8635_REC.rescriolla=G=>[`Cocina ≈ ${g((G.res||0)*1.4)} g de res para desmechar en olla a presión 35 min con sal y cebolla; desmecha y sofríe con tomate y cebolla.`,cri(G),ens(G)];
      V8635_REC.costillapatacon=G=>[cos(G),pat(G),ens(G)];
      V8635_REC.cerdopatacon=G=>[pat(G),cer(G),ens(G)];
      V8635_REC.costillamaduro=G=>[cos(G),`En los últimos 12 min mete ${Math.round(G.platano||0)} g de maduro en tajadas.`,`Saltea ${vrd(G)} 4–5 min con sal y ajo.`];
      V8635_REC.molidapatacon=G=>[pat(G),`Dora ≈ ${g((G.molida||0)*1.3)} g de carne molida sin aceite con cebolla, tomate y ajo; escurre la grasa y sírvela encima.`,ens(G)];
    }catch(e){console.error(e)}
    try{const c=data.settings.v8664=data.settings.v8664||{};if(!c.v8674){c.v8674=1;delete c.next;persist(true)}}catch(e){console.error(e)}
  }
