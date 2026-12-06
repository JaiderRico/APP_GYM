  /* ===================== v8.6.70 · Variedad de acompañantes y verduras ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8669). Necesita v8641, v8664, v8665 y v8667.
  // Jaider pidió platos variados (que no sea siempre papa/criolla, zanahoria, cebolla y tomate) que sigan cumpliendo los macros
  // (los gramos los sigue repartiendo v8641Plan según la meta).
  // (1) Patacón en freidora sin aceite (`pataconaire` en V8633_DB; `patacon` ya existía y es el frito
  //     del restaurante. En v8641 se agregó a V8641_KW «patacón / plátano verde» → pataconaire y al grupo de verduras). 10 platos nuevos con papa negra, maduro, patacón y cosas al horno/freidora
  //     + verduras (con receta en V8635_REC).
  // (2) window.v8664Var envuelto: castiga repetir el mismo acompañante (papa, criolla, maduro, patacón, pasta, fríjol) más de 2 veces,
  //     arroz en más de la mitad de las comidas, que falte papa/criolla/maduro/patacón en la semana y tener menos de 2 platos con
  //     verduras cocidas, que falte patacón, cerdo en más de 3 comidas y cualquier yuca (+50: no le gusta).
  // (3) window.v8664Mix reemplazado: listas más largas (brócoli, coliflor, espinaca, pimentón, ahuyama…; repollo, lechuga,
  //     pepino, remolacha…), 3 por semana que cambian de una semana a otra, y lo que ya está en «Lo que tengo» (p. ej. repollo)
  //     entra primero; el pepino va siempre en la ensalada. Ensalada y verduras pasan a 150 g por comida (dg). Las recetas dicen cuáles verduras/ensalada usar esa semana (envuelve cada V8635_REC).
  // (4) Borra una vez el plan guardado de la semana que viene (settings.v8664.v8670) para que se rearme con esto.
  if(V8661_ON){
    const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    /* ---------- (1) patacón y platos nuevos ---------- */
    // Plátano verde en freidora sin aceite (por 100 g ya hecho; pierde agua, por eso más denso que cocido)
    try{if(!V8633_DB.some(x=>x.id==='pataconaire'))V8633_DB.push({id:'pataconaire',n:'Plátano verde (patacón en freidora, sin aceite)',k:140,p:1.2,c:37,f:.3,r:'C',u:'',ug:0,dg:0,mx:400})}catch(e){console.error(e)}
    try{if(!V8635_PREP.pataconaire)V8635_PREP.pataconaire=[1,g=>`Pela ${Math.round(g)} g de plátano verde, córtalo en trozos de 3 cm, freidora 180 °C 8 min, aplástalos y otros 8–10 min a 200 °C con sal. Sin aceite.`]}catch(e){console.error(e)}
    try{if(!V8633_RAW.pataconaire)V8633_RAW.pataconaire=[1,'g de plátano verde']}catch(e){console.error(e)}
    const V8670_NEW=[
      {id:'pollopapaverd',n:'Pollo guisado con papa y verduras',foods:['pollopierna','papa','verduras'],why:'Papa de la normal y verduras en la misma olla: otro sabor al de siempre.'},
      {id:'pechugamaduro',n:'Pechuga con maduro y verduras salteadas',foods:['pollo','platano','verduras'],why:'Mucha proteína y el maduro cambia el plato.'},
      {id:'cerdomaduro',n:'Lomo de cerdo con maduro y ensalada',foods:['cerdo','platano','ensalada'],why:'El dulce del maduro va muy bien con el cerdo.'},
      {id:'pescadopapa',n:'Pescado con papa cocida y verduras',foods:['pescado','papa','verduras'],why:'Pescado liviano con papa normal y verduras al vapor.'},
      {id:'molidapapaverd',n:'Carne molida guisada con papa y verduras',foods:['molida','papa','verduras'],why:'La libra de molida rinde y la papa negra cambia el plato.'},
      {id:'pollopatacon',n:'Pierna de pollo con patacones y ensalada',foods:['pollopierna','pataconaire','ensalada'],why:'Patacones en la freidora, sin aceite: crujientes y con menos calorías que fritos.'},
      {id:'respatacon',n:'Carne asada con patacones y ensalada',foods:['res','pataconaire','ensalada'],why:'Res con patacón de freidora: un plato de fin de semana sin fritar.'},
      {id:'pescadopatacon',n:'Pescado con patacones y ensalada',foods:['pescado','pataconaire','ensalada'],why:'Como en la costa, pero todo sale de la freidora.'},
      {id:'pechugahorno',n:'Pechuga al horno con papa en freidora y verduras asadas',foods:['pollo','papaaire','verduras'],why:'Todo al horno o la freidora, sin aceite: poca grasa y mucha proteína.'},
      {id:'cerdopapaverd',n:'Pierna de cerdo guisada con papa y verduras',foods:['piernacerdo','papa','verduras'],why:'Un guiso de cerdo con papa normal y verduras.'},
    ];
    // Sin yuca (no le gusta): los dos platos que la tenían cambian de acompañante (mismo id, para no romper planes guardados).
    try{const sw={molidayuca:{n:'Carne molida con maduro y ensalada',foods:['molida','platano','ensalada'],why:'La libra de molida con el dulce del maduro de la freidora.'},
        pescadoyuca:{n:'Pescado con papa criolla y ensalada',foods:['pescado','papacriolla','ensalada'],why:'Pescado liviano y la papa criolla con limón.'}};
      for(const x of V8633_CENAS)if(sw[x.id])Object.assign(x,sw[x.id]);
      const g=v8635g;
      V8635_REC.molidayuca=G=>[`Parte ${Math.round(G.platano||0)} g de maduro en tajadas y a la freidora 180 °C 12–15 min.`,`Dora ≈ ${g((G.molida||0)*1.3)} g de carne molida sin aceite con cebolla, tomate, ajo y sal, 10 min; escurre la grasa.`,`Sirve ${Math.round(G.ensalada||0)} g de ensalada.`];
      V8635_REC.pescadoyuca=G=>[`Parte ${Math.round(G.papacriolla||0)} g de papa criolla y a la freidora 200 °C 18 min, sin aceite.`,`Sazona ≈ ${g((G.pescado||0)*1.3)} g de filete con sal, ajo y limón; freidora 200 °C 10–12 min.`,`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`];
    }catch(e){console.error(e)}
    try{for(const x of V8670_NEW)if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)}catch(e){console.error(e)}
    try{
      const g=v8635g,vrd=G=>`${Math.round(G.verduras||0)} g de verduras`,ens=G=>`Sirve ${Math.round(G.ensalada||0)} g de ensalada con sal y limón.`;
      V8635_REC.pollopapaverd=G=>[`Sofríe cebolla, tomate y ajo; agrega ≈ ${g((G.pollopierna||0)*1.5)} g de pierna con hueso, sal y comino.`,`Agrega ${Math.round(G.papa||0)} g de papa pelada en trozos y agua que apenas cubra; tapa 25 min.`,`En los últimos 8 min agrega ${vrd(G)} picadas.`];
      V8635_REC.pechugamaduro=G=>[`Parte ${Math.round(G.platano||0)} g de maduro en tajadas y a la freidora 180 °C 12–15 min.`,`Abre ≈ ${g((G.pollo||0)*1.3)} g de pechuga cruda en filetes, sazona y a la plancha 5 min por lado.`,`Saltea ${vrd(G)} en la misma sartén 4–5 min con sal y ajo.`];
      V8635_REC.cerdomaduro=G=>[`Parte ${Math.round(G.platano||0)} g de maduro en tajadas y a la freidora 180 °C 12–15 min.`,`Sazona ≈ ${g((G.cerdo||0)*1.3)} g de lomo crudo en filetes y a la plancha 4–5 min por lado.`,ens(G)];
      V8635_REC.pescadopapa=G=>[`Cocina ${Math.round(G.papa||0)} g de papa en agua con sal 20 min; en los últimos 6 min pon encima ${vrd(G)} para que se hagan al vapor.`,`Sazona ≈ ${g((G.pescado||0)*1.3)} g de filete con sal, ajo y limón; freidora 200 °C 10–12 min o sartén 4 min por lado.`];
      V8635_REC.molidapapaverd=G=>[`Dora ≈ ${g((G.molida||0)*1.3)} g de carne molida sin aceite con cebolla, tomate y ajo; escurre la grasa.`,`Agrega ${Math.round(G.papa||0)} g de papa en cubos pequeños, ${vrd(G)} picadas y un poco de agua; tapa 15–18 min.`];
      const pat=G=>`Patacones: pela ${Math.round(G.pataconaire||0)} g de plátano verde, córtalo en trozos de 3 cm, freidora 180 °C 8 min, aplástalos y otros 8–10 min a 200 °C con sal. Sin aceite (si quieres, rocía apenas una gota).`;
      V8635_REC.pollopatacon=G=>[`Sazona ≈ ${g((G.pollopierna||0)*1.5)} g de pierna con hueso y a la freidora 200 °C 25 min, volteando a la mitad.`,pat(G),ens(G)];
      V8635_REC.respatacon=G=>[pat(G),`Sazona ≈ ${g((G.res||0)*1.3)} g de res en bistec (sal, ajo, comino) y a sartén muy caliente 3–4 min por lado.`,ens(G)];
      V8635_REC.pescadopatacon=G=>[pat(G),`Sazona ≈ ${g((G.pescado||0)*1.3)} g de filete con sal, ajo y limón; freidora 200 °C 10–12 min.`,ens(G)];
      V8635_REC.pechugahorno=G=>[`Parte ${Math.round(G.papaaire||0)} g de papa en cascos y a la freidora 200 °C 20 min, sin aceite.`,`Sazona ≈ ${g((G.pollo||0)*1.3)} g de pechuga (sal, ajo, paprika) y al horno 200 °C 20–25 min sobre una lata con ${vrd(G)} en trozos.`];
      V8635_REC.cerdopapaverd=G=>[`Corta ≈ ${g((G.piernacerdo||0)*1.4)} g de pierna de cerdo en cubos, sazona y dóralos con cebolla y ajo 8 min.`,`Agrega ${Math.round(G.papa||0)} g de papa en trozos, tomate y agua que apenas cubra; tapa 25 min.`,`En los últimos 8 min agrega ${vrd(G)} picadas.`];
    }catch(e){console.error(e)}

    /* ---------- (2) variedad de acompañantes ---------- */
    const CARB={papa:'papa',papaaire:'papa',papacriolla:'papacriolla',platano:'platano',patacon:'patacon',pataconaire:'patacon',yuca:'yuca',pasta:'pasta',frijolant:'frijol',frijol:'frijol',lentejas:'lentejas',arroz:'arroz'};
    const baseVar=window.v8664Var;
    window.v8664Var=function(pick,need){
      let C=baseVar?baseVar(pick,need):0;
      try{
        const ids=pick.filter(Boolean),cc={};let ver=0,cerdo=0;
        for(const id of ids){const fs=v8633Cena(id).foods;const seen={};
          for(const f of fs){const k=CARB[f];if(k&&!seen[k]){seen[k]=1;cc[k]=(cc[k]||0)+1}}
          if(fs.includes('verduras'))ver++;if(fs.some(f=>['cerdo','piernacerdo','espinazo','costilla','chorizo'].includes(f)))cerdo++}
        if(cerdo>3)C+=(cerdo-3)*4; // viene de semanas con mucho cerdo
        C+=(cc.yuca||0)*50; // no le gusta la yuca
        for(const k in cc)if(k!=='arroz'&&cc[k]>2)C+=(cc[k]-2)*4;
        if((cc.arroz||0)>Math.ceil(ids.length/2))C+=(cc.arroz-Math.ceil(ids.length/2))*2;
        if(ids.length>=6){for(const k of ['papa','papacriolla','platano','patacon'])if(!cc[k])C+=3;if(ver<2)C+=(2-ver)*3}
      }catch(e){console.error(e)}
      return C;
    };

    /* ---------- (3) verduras y ensalada que cambian ---------- */
    // [nombre, g por unidad (0 = por peso), unidad, palabra para reconocerlo en «Lo que tengo»]
    const VER=[['Brócoli',0,'','brocoli'],['Habichuela',0,'','habichuela'],['Zanahoria',80,'zanahoria','zanahoria'],['Ahuyama',0,'','ahuyama'],
      ['Coliflor',0,'','coliflor'],['Calabacín',200,'calabacín','calabac'],['Espinaca',0,'','espinaca'],['Pimentón',150,'pimentón','pimenton']];
    const ENS=[['Repollo',0,'','repollo'],['Tomate',120,'tomate','tomate'],['Pepino',300,'pepino','pepino'],['Lechuga',0,'','lechuga'],
      ['Zanahoria rallada',80,'zanahoria','zanahoria'],['Cebolla morada',150,'cebolla','cebolla'],['Remolacha',150,'remolacha','remolacha'],['Rábano',30,'rábano','rabano']];
    const SH=[.4,.3,.3];
    // Pepino siempre en la ensalada (mucha agua, casi sin calorías: llena)
    function pick3(list,n){
      const have=new Set();if(list===ENS)have.add(ENS.find(x=>x[0]==='Pepino'));
      try{for(const x of (data.settings.v8641?.pan?.items||[]))if(x&&x.g>0){const t=N(x.t);for(const it of list)if(t.includes(it[3]))have.add(it)}}catch{}
      const out=[...have].slice(0,3);
      for(let i=0;out.length<3&&i<list.length;i++){const it=list[(n*3+i)%list.length];if(!out.includes(it))out.push(it)}
      return out.map((it,i)=>[it[0],SH[i],it[1],it[2]]);
    }
    const wk=()=>Math.floor(new Date(weekStartStr(today())+'T12:00:00').getTime()/(7*864e5));
    window.v8664Mix=function(id){if(id==='verduras')return pick3(VER,wk());if(id==='ensalada')return pick3(ENS,wk());return null};
    const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
    const names=id=>lista((window.v8664Mix(id)||[]).map(x=>x[0].toLowerCase()));
    try{
      for(const k of Object.keys(V8635_REC)){const f=V8635_REC[k];if(typeof f!=='function'||f.v8670)continue;
        const w=function(){const r=f.apply(this,arguments);if(!Array.isArray(r))return r;let dv=false,de=false;
          return r.map(s=>typeof s!=='string'?s:s.replace(/\b(verduras|ensalada)\b(?! \()/g,(m,b)=>{if(b==='verduras'){if(dv)return m;dv=true}else{if(de)return m;de=true}return `${b} (${names(b)})`}))};
        w.v8670=1;V8635_REC[k]=w}
    }catch(e){console.error(e)}

    // Porción más grande de ensalada y verduras (llenan con pocas calorías): 150 g por comida (antes 100).
    try{for(const id of ['ensalada','verduras']){const a=V8633_DB.find(x=>Array.isArray(x)?x[0]===id:x.id===id);if(Array.isArray(a))a[9]=150;else if(a)a.dg=150;const f=v8633Food(id);if(f)f.dg=150}}catch(e){console.error(e)}

    /* ---------- (4) rearmar la semana que viene ---------- */
    try{const c=data.settings.v8664=data.settings.v8664||{};if(!c.v8670){c.v8670=1;delete c.next;persist(true)}}catch(e){console.error(e)}
  }
