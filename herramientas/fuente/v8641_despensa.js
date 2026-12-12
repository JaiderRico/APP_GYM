  /* ===================== v8.6.41 · Lo que tengo (despensa), almuerzos en casa y compras por grupos ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8639). Necesita v8633, v8635 y v8639.
  // settings.v8641 = {home:{1..7:{a,c}}, pan:{at:'AAAA-MM-DD', items:[{id,g}]}, lw:{ws,d:{día:idPlato}}}
  //  - home: qué comidas hace en casa (por defecto cena todos los días y almuerzo mié/sáb/dom; el resto es el restaurante).
  //  - pan: lo que tiene comprado, en gramos crudos/como se compra (huevos, arepas, queso: unidades × ug). Se «asienta» al
  //    editarlo: lo que se comieron las comidas del plan desde `at` hasta ayer se descuenta y `at` pasa a hoy.
  //  - lw: plan de almuerzos en casa (mismos platos de V8633_CENAS; presupuesto del 35 % del día).
  // Reemplaza v8633WeekHtml (almuerzo + cena por día, ✅/◐/🛒 según lo que tiene, receta) y v8633ShopHtml (por grupos, sin lo que
  // ya tiene, con «✓ Ya lo compré»). Agrega espinazo, pierna de cerdo y papa criolla a V8633_DB y 3 platos con ellos.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    // Alimentos nuevos (cocidos, por 100 g) y cuánto se compra crudo
    [['espinazo','Espinazo de cerdo (la carne) cocido',250,24,0,17,'P',null,null,0,250],
     ['piernacerdo','Pierna de cerdo cocida',210,27,0,11,'P',null,null,0,250],
     ['papacriolla','Papa criolla cocida',90,2,20,.1,'C','papita',30,0,450],
     ['limon','Limón',29,1,9,.3,'F','limón',40,0,80],['ajo','Ajo (cabeza)',149,6,33,.5,'F','cabeza',40,0,40]]
      .forEach(a=>{if(!V8633_DB.some(x=>x.id===a[0]))V8633_DB.push({id:a[0],n:a[1],k:a[2],p:a[3],c:a[4],f:a[5],r:a[6],u:a[7]||'',ug:a[8]||0,dg:a[9]||0,mx:a[10]||400})});
    const V8641_RAW={espinazo:[2.5,'g de espinazo con hueso'],piernacerdo:[1.4,'g de pierna de cerdo cruda'],papacriolla:[1,'g de papa criolla'],cerdo:[1.3,'g de cerdo crudo'],res:[1.3,'g de carne cruda'],pescado:[1.2,'g de filete crudo'],pollo:[1.35,'g de pechuga cruda']};
    const v8641Raw=id=>V8641_RAW[id]||V8633_RAW[id]||null;
    const v8641F=id=>{const r=v8641Raw(id);return r?r[0]:1};
    // 8.6.42: lo que tiene se escribe libre («1 kg de espinazo», «6 huevos»); todo es crudo. Se reconoce con V8641_KW y se
    // guarda {t:texto, id|null, g}. Lo que no reconoce se guarda igual pero no cuenta en el plan. Ids equivalentes: V8641_CANON.
    const V8641_CANON={papaaire:'papa',huevofrito:'huevo',frijolant:'frijol',atunac:'atun',brocoli:'verduras',coliflor:'verduras',zanahoria:'verduras',habichuela:'verduras',espinaca:'verduras',pimenton:'verduras',ahuyama:'verduras',calabacin:'verduras',lechuga:'ensalada',tomate:'ensalada',pepino:'ensalada',cebolla:'ensalada',repollo:'ensalada',remolacha:'ensalada'};
    const v8641C=id=>V8641_CANON[id]||id;
    const V8641_KW=[['espinazo',/espinazo/],['costilla',/costilla/],['piernacerdo',/(pierna|pernil|brazo).*(cerdo|marrano)|(cerdo|marrano).*(pierna|pernil)/],['res',/lomo (fino|ancho|de res|de vaca)|punta de anca|falda|desmech|morrillo|bola de (res|pierna)|muchacho|cadera|colita de cuadril|pecho de res|carne de res/],['cerdo',/cerdo|marrano|lomo|chuleta|canon|solomito|bondiola|tocino|panceta/],
      ['pollomolido',/pollo molido|molido de pollo/],['pollopierna',/pierna|pernil|contramuslo|muslo|\balas?\b|alitas/],['pollo',/pechuga|(?<!re)pollo/],['molida',/molida/],['res',/\bres\b|carne|bistec|posta|sobrebarriga|murillo|churrasco/],
      ['pescado',/pescado|tilapia|bagre|mojarra|merluza|salmon|trucha|basa|robalo|corvina|cachama|pargo|sierra|bocachico/],['atun',/atun/],['sardina',/sardina/],['huevo',/huevo/],['queso',/queso/],['arepa',/arepa/],['arroz',/arroz/],['lentejas',/lenteja/],
      ['frijol',/frijol/],['pasta',/pasta|espagueti|spaguetti|macarron|fideo/],['papacriolla',/criolla/],['papa',/papa/],['yuca',/yuca/],['pataconaire',/patacon|platanos? verdes?/],['platano',/platano/],
      ['limon',/limon/],['ajo',/\bajos?\b/],['verduras',/zanahoria|habichuela|brocoli|verdura|ahuyama|calabac|pimenton|coliflor|espinaca/],['ensalada',/tomate|lechuga|repollo|pepino|ensalada|cebolla|remolacha|rabano/],['avena',/avena/],['pan',/\bpan\b/],['leche',/leche/],
      ['uvas',/\buvas?\b/],['banano',/banano|guineo/],['manzana',/manzana/],['mandarina',/mandarina/],['papaya',/papaya|pina\b/],['yogur',/yogur/],['aguacate',/aguacate/],
      ['clara',/clara/],['mozzarella',/mozzarella|mozarela/],['chorizo',/chorizo/],['whey',/whey|proteina en polvo/],['mani',/mani\b|mantequilla de mani/],['croissant',/croissant|croasan/],['gelatina',/gelatina/],['chocolate',/chocolate/]];
    const v8641Norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    // 8.6.47: si no está en V8641_KW, busca en todos los alimentos de la app (y en «✏️ Mis alimentos») por su nombre.
    const v8641Stem=w=>w.replace(/(es|s)$/,'');
    const v8641Match=t=>{const n=v8641Norm(t);const k=V8641_KW.find(([id,rx])=>rx.test(n)&&v8633Food(id));if(k)return k[0];
      const ws=n.split(/[^a-z0-9ñ]+/).filter(w=>w.length>2&&!['de','del','con','sin','los','las','para'].includes(w)).map(v8641Stem);if(!ws.length)return null;
      let best=null,bs=0;for(const f of v8633Foods()){const fw=v8641Norm(f.n.replace(/\s*\(.*?\)/g,'')).split(/[^a-z0-9ñ]+/).filter(w=>w.length>2).map(v8641Stem);
        const hit=ws.filter(w=>fw.includes(w)).length;if(!hit)continue;const sc=hit/ws.length+(fw[0]===ws[0]?.5:0);if(sc>bs){bs=sc;best=f.id}}
      return bs>=.5?best:null};
    function v8641Parse(txt){
      const s=v8641Norm(txt).replace(/\bmedi[oa]\b/,'0.5').replace(/\b1\/2\b/,'0.5').replace(/\b1\/4\b/,'0.25').replace(/\b3\/4\b/,'0.75').replace(/\bun[oa]?\b/,'1');txt=s;const m=s.match(/(\d+(?:[.,]\d+)?)\s*(kilos?|kg|k\b|gramos?|gr|g\b|libras?|lbs?|unidades?|und|u\b|cubetas?|latas?|sobres?|paquetes?|cajas?)?/);
      if(!m)return {err:'Escribe también cuánto, por ejemplo: 500 g de pierna de cerdo, 1 kg de espinazo o 6 huevos.'};
      const n=Number(m[1].replace(',','.')),u=m[2]||'';
      let name=(String(txt).slice(0,m.index)+' '+String(txt).slice(m.index+m[0].length)).replace(/\s+/g,' ').trim().replace(/^(de|del)\s+/i,'').trim();
      if(!name)return {err:'¿Qué es? Escribe el nombre, por ejemplo: 500 g de pierna de cerdo.'};
      const id=v8641Match(name),f=id?v8633Food(id):null;let g;
      if(/^k/.test(u))g=n*1000;else if(/^g/.test(u))g=n;else if(/^l(i|b)/.test(u))g=n*500;
      else if(/^(sobre|paquete|caja)/.test(u)&&id==='gelatina')g=n*3*(f?.ug||120);else if(/^cubeta/.test(u))g=n*30*(f?.ug||50);else if(/^lata/.test(u))g=n*(id==='sardina'?425:f?.ug||120);
      else if(f&&f.ug&&n<=60)g=n*f.ug;else if(/tomate|cebolla|pepino/.test(v8641Norm(name))&&n<=30)g=n*120;else if(/zanahoria/.test(v8641Norm(name))&&n<=30)g=n*80;else if(/^u/.test(u)||n<=20)return {err:`¿Cuántos gramos de ${name.toLowerCase()}? Escríbelo así: 500 g, 1 kg o 1 lb.`};else g=n;
      return {t:name.charAt(0).toUpperCase()+name.slice(1),id,g:Math.round(g)};
    }
    // Platos nuevos (sirven de almuerzo o de cena)
    [{id:'espinazo',n:'Sudado de espinazo con papa criolla y arroz',foods:['espinazo','papacriolla','arroz'],why:'El espinazo da mucho sabor y es barato; el sudado con papa criolla queda como almuerzo de casa.'},
     {id:'cerdocriolla',n:'Pierna de cerdo con papa criolla y ensalada',foods:['piernacerdo','papacriolla','ensalada'],why:'La pierna es de los cortes de cerdo más magros; la papa criolla se hace en la misma freidora.'},
     {id:'cerdoarroz',n:'Cerdo en trozos con arroz y verduras',foods:['piernacerdo','arroz','verduras'],why:'Rinde mucho: 500 g de pierna alcanzan para unas 2 comidas.'},
     {id:'pechuga',n:'Pechuga a la plancha con arroz y ensalada',foods:['pollo','arroz','ensalada'],why:'La carne con más proteína por caloría.'},
     {id:'bistec',n:'Bistec de res con papa y ensalada',foods:['res','papa','ensalada'],why:'Res magra: hierro y proteína.'},
     {id:'piernaarroz',n:'Pierna de pollo guisada con arroz y verduras',foods:['pollopierna','arroz','verduras'],why:'Con la misma bandeja de pierna haces otra comida distinta.'},
     {id:'molidapasta',n:'Pasta con carne molida y ensalada',foods:['molida','pasta','ensalada'],why:'La libra de molida rinde para varias comidas.'},
     {id:'molidacriolla',n:'Carne molida con papa criolla y ensalada',foods:['molida','papacriolla','ensalada'],why:'Otra forma de usar la misma libra de molida.'}]
      .forEach(x=>{if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)});
    try{
      V8635_PREP.espinazo=[1,g=>`≈ ${v8635g(g*2.5)} g de espinazo con hueso (dan ${Math.round(g)} g de carne). Sazona con sal, ajo, comino y color; sofríe con cebolla y tomate, cubre con agua y cocina 35–40 min (olla a presión: 20 min) hasta que la carne se suelte del hueso.`];
      V8635_PREP.piernacerdo=[2,g=>`≈ ${v8635g(g*1.4)} g de pierna de cerdo cruda en trozos o filetes. Sazona (sal, ajo, comino) y freidora a 200 °C 18–20 min, o sartén caliente 6 min por lado.`];
      V8635_PREP.papacriolla=[2,g=>`${Math.round(g)} g de papa criolla lavada, con cáscara: 15 min en agua con sal, o partida a la mitad en la freidora a 200 °C 15–18 min.`];
      V8635_REC.espinazo=G=>[`Sazona ≈ ${v8635g((G.espinazo||0)*2.5)} g de espinazo (sal, ajo, comino, color) y sofríelo 5 min con cebolla y tomate picados.`,`Cubre con agua y cocina 35–40 min (o 20 min en olla a presión). Los últimos 15 min agrega ${Math.round(G.papacriolla||0)} g de papa criolla entera.`,`Mientras, haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Sirve ${Math.round(G.arroz||0)} g de arroz, las papas y pesa ${Math.round(G.espinazo||0)} g de carne ya sin hueso. El caldo del sudado no suma casi nada.`,`Truco: cocina todo el espinazo de una vez; lo que sobre dura 3 días en la nevera.`];
      V8635_REC.cerdocriolla=G=>[`Sazona ≈ ${v8635g((G.piernacerdo||0)*1.4)} g de pierna de cerdo en filetes (sal, ajo, comino).`,`Parte ${Math.round(G.papacriolla||0)} g de papa criolla a la mitad con una cucharadita de aceite y sal.`,`Freidora a 200 °C: la papa 18 min y el cerdo 18–20 min (juntos si caben; vuelta a la mitad).`,`Sirve con la ensalada.`];
      V8635_REC.pechuga=G=>[`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Abre ≈ ${v8635g((G.pollo||0)*1.35)} g de pechuga en filetes delgados, sazona (sal, ajo, limón) y a la sartén bien caliente 5–6 min por lado.`,`Sirve con la ensalada.`];
      V8635_REC.bistec=G=>[`Cocina ${Math.round(G.papa||0)} g de papa en agua con sal 20 min.`,`Sazona ≈ ${v8635g((G.res||0)*1.3)} g de carne en bistec delgado (sal, ajo, pimienta) y a sartén muy caliente 3–4 min por lado.`,`Sirve con la ensalada.`];
      V8635_REC.piernaarroz=G=>[`Sofríe cebolla, tomate y ajo; agrega ≈ ${v8635g((G.pollopierna||0)*1.6)} g de pierna-pernil con hueso, sal y comino, tapa con un poco de agua y cocina 30 min.`,`Agrega ${Math.round(G.verduras||0)} g de verduras los últimos 10 min.`,`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Pesa ${Math.round(G.pollopierna||0)} g de carne sin hueso.`];
      V8635_REC.molidapasta=G=>[`Cocina ${v8635g((G.pasta||0)/2.3)} g de pasta 9–11 min.`,`Dora ≈ ${v8635g((G.molida||0)*1.3)} g de carne molida sin aceite, con cebolla, tomate, ajo y sal, 10 min.`,`Mezcla con la pasta. Ensalada aparte.`];
      V8635_REC.molidacriolla=G=>[`Parte ${Math.round(G.papacriolla||0)} g de papa criolla y a la freidora 200 °C 18 min (o cocida 15 min).`,`Dora ≈ ${v8635g((G.molida||0)*1.3)} g de carne molida con cebolla, tomate y ajo, 10 min.`,`Sirve con la ensalada.`];
      V8635_REC.cerdoarroz=G=>[`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Corta ≈ ${v8635g((G.piernacerdo||0)*1.4)} g de pierna de cerdo en cubos, sazona y dóralos en la sartén 8–10 min con cebolla y ajo.`,`Agrega ${Math.round(G.verduras||0)} g de verduras picadas (zanahoria, habichuela) y cocina 6 min más.`,`Sirve ${Math.round(G.arroz||0)} g de arroz con el cerdo y las verduras.`];
    }catch(e){console.error(e)}

    // 8.6.47: snacks (10 % del día). Platos aparte de las cenas; v8641Dish busca en los dos.
    // 8.6.51: snacks pequeños con porción fija (máx. ~100 g de fruta, 1 gelatina…), no se escalan a un % del día; lo que el
    // snack no usa del 10 % pasa a la cena en el plan. fixed = {id: gramos}.
    const V8641_SNACKS=[
      {id:'s_uvas',n:'Uvas (un puñado)',foods:['uvas'],fixed:{uvas:100},why:'Algo dulce y pequeño.'},
      {id:'s_gelatina',n:'Gelatina cero',foods:['gelatina'],fixed:{gelatina:120},why:'Casi no suma calorías.'},
      {id:'s_gelauvas',n:'Gelatina cero con unas uvas',foods:['gelatina','uvas'],fixed:{gelatina:120,uvas:50},why:'Dulce y liviano.'},
      {id:'s_banano',n:'Medio banano',foods:['banano'],fixed:{banano:60},why:'Energía rápida antes del gym.'},
      {id:'s_manzana',n:'Manzana pequeña',foods:['manzana'],fixed:{manzana:100},why:'Crocante y llena.'},
      {id:'s_mandarina',n:'Una mandarina',foods:['mandarina'],fixed:{mandarina:90},why:'Fruta de temporada, barata.'},
      {id:'s_huevos',n:'Un huevo cocido',foods:['huevo'],fixed:{huevo:50},why:'Un poquito de proteína y te llena.'}];
    const v8641Dish0=id=>V8641_SNACKS.find(x=>x.id===id)||(String(id).startsWith('s_')?V8641_SNACKS[0]:v8633Cena(id));
    // 8.6.58: «compré otra cosa en vez de…»: settings.v8641.sub {ws, m:{alimentoOriginal: alimentoNuevo}} (solo esa semana).
    // Los platos que usan el original lo cambian por el nuevo (nombre «(… en vez de …)», receta por alimento con V8635_PREP).
    const v8641SubMap=()=>{const s=data.settings?.v8641?.sub;return s&&s.m&&s.ws===weekStartStr(today())?s.m:null};
    const v8641Dish=id=>{const C=v8641Dish0(id),M=v8641SubMap();if(!C||!M)return C;const hit=C.foods.filter(f=>M[v8641C(f)]&&M[v8641C(f)]!==v8641C(f));if(!hit.length)return C;
      const to=f=>M[v8641C(f)]&&M[v8641C(f)]!==v8641C(f)?M[v8641C(f)]:f,foods=[...new Set(C.foods.map(to))];let fixed=C.fixed;
      if(fixed){fixed={};for(const [f,g] of Object.entries(C.fixed)){const t=to(f);fixed[t]=(fixed[t]||0)+g}}
      return {...C,foods,fixed,sub:hit,n:`${C.n} (${hit.map(f=>`${v8641Name(to(f)).toLowerCase()} en vez de ${v8641Name(f).toLowerCase()}`).join('; ')})`}};
    function v8641Fixed(id){const C=v8641Dish(id);let k=0,p=0;const rows=Object.entries(C.fixed||{}).filter(([f])=>v8633Food(f)).map(([f,g])=>{const o=v8633Of(v8633Food(f),g);k+=o.k;p+=o.p;return {id:f,g,manual:true}});return {rows,k:Math.round(k),p:Math.round(p)}}
    // 8.6.57: sus snacks de siempre son uvas o gelatina cero (settings.v8641.snkFav); el plan solo usa esos.
    const V8641_SNK_FAV=['s_uvas','s_gelatina','s_gelauvas'];
    const v8641Pool=type=>type==='snack'?((data.settings?.v8641?.snkFav)||V8641_SNK_FAV).filter(id=>V8641_SNACKS.some(x=>x.id===id)):V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo');
    const V8641_TL={almuerzo:['☀️','Almuerzo','a'],snack:['🍎','Snack','s'],cena:['🌙','Cena','c']};
    const V8641_GRP=[
      ['carnes','🥩 Carnes',['pollopierna','pollo','pollomolido','molida','res','cerdo','piernacerdo','espinazo','pescado','costilla','chorizo']],
      ['granos','🌾 Granos y harinas',['arroz','lentejas','frijol','frijolant','pasta','arepa','avena','pan','panint','fideos']],
      ['verduras','🥬 Verduras y tubérculos',['ensalada','verduras','papa','papaaire','papacriolla','yuca','platano','patacon','pataconaire','aguacate','caldo']],
      ['frutas','🍎 Frutas',['uvas','banano','manzana','mandarina','papaya']],
    ];
    const v8641Grp=id=>(V8641_GRP.find(g=>g[2].includes(id))||['otros'])[0];
    const V8641_DAYS=[1,2,3,4,5,6,7];
    function v8641Cfg(){
      data.settings=data.settings||{};const c=data.settings.v8641=data.settings.v8641||{};
      if(!c.home){c.home={};V8641_DAYS.forEach(d=>c.home[d]={a:[3,6,7].includes(d),c:true,s:true})}
      if(!c.snk47){c.snk47=1;V8641_DAYS.forEach(d=>{if(c.home[d]&&c.home[d].s===undefined)c.home[d].s=true})}
      if(!c.snk57){c.snk57=1;if(c.sw?.d){const fav=V8641_SNK_FAV;let i=0;for(const d in c.sw.d)if(!fav.includes(c.sw.d[d]))c.sw.d[d]=fav[i++%2]}}
      c.pan=c.pan||{at:today(),items:[]};c.pan.items=c.pan.items||[];
      // 8.6.47: lo que antes no reconocía se vuelve a intentar
      for(const x of c.pan.items)if(!x.id&&x.t&&!x.tried47){x.tried47=1;try{const id=v8641Match(x.t);if(id){const k=v8641C(id),o=c.pan.items.find(y=>y!==x&&y.id===k);if(o){o.g+=x.g;x.g=0}else x.id=k}}catch{}}
      c.pan.items=c.pan.items.filter(x=>x.id||x.g>0||!x.tried47);
      return c;
    }
    const v8641Name=id=>{const f=v8633Food(id);return f?f.n.replace(/\s*\(.*\)/,'').replace(/\s+cocid[oa]s?$/i,''):id};
    // Plan de almuerzos en casa de la semana
    function v8641Lunch(ws){
      const c=v8641Cfg(),W=v8633WeekPlan();ws=ws||W.ws;
      if(c.lw?.ws===ws&&c.lw.d)return c.lw;
      let seed=(Number(ws.replace(/-/g,''))*7+3)%2147483647;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
      const pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>rnd()-.5),d={};let i=0;
      for(const day of V8641_DAYS){let n=pool[i++%pool.length];if(n===W.d[day])n=pool[i++%pool.length];d[day]=n}
      c.lw={ws,d};try{persist(true)}catch{}
      return c.lw;
    }
    function v8641Snack(ws){
      const c=v8641Cfg();ws=ws||v8633WeekPlan().ws;
      if(c.sw?.ws===ws&&c.sw.d)return c.sw;
      let seed=(Number(ws.replace(/-/g,''))*11+5)%2147483647;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
      const pool=v8641Pool('snack').sort(()=>rnd()-.5),d={};V8641_DAYS.forEach((day,i)=>d[day]=pool[i%pool.length]);
      c.sw={ws,d};try{persist(true)}catch{}return c.sw;
    }
    // Comidas en casa de esta semana: [{day,date,type,id}]
    function v8641Slots(){
      const c=v8641Cfg(),W=v8633WeekPlan(),L=v8641Lunch(W.ws),out=[];
      for(const day of V8641_DAYS){const date=addDaysStr(W.ws,day-1),h=c.home[day]||{};
                if(h.s)out.push({day,date,type:'snack',id:v8641Snack(W.ws).d[day]});
              }
      return out;
    }
    // 8.6.52: settings.v8641.adj {ws, m:{'fecha+tipo':{alimento:g cocidos}}}: gramos fijados por v8641Ajuste para gastar
    // completo lo que se compra (paquetes) o lo perecedero que ya tiene; lo demás del plato se acomoda a las calorías.
    function v8641Plan(s){
      if(s.type==='snack')return v8641Fixed(s.id);
      const c=v8641Cfg(),adj=c.adj&&c.adj.ws===v8633WeekPlan().ws?(c.adj.m[s.date+s.type]||{}):{};
      const C=v8641Dish(s.id),G=goals(),K=G.kcal||v8633Calc().kcal,P=G.protein||v8633Calc().protein;
      let B;
      if(s.date<=today())B=v8633Budget(s.type,s.date);
      else if(s.type==='cena'){const sn=c.home[s.day]?.s?v8641Slots().find(x=>x.date===s.date&&x.type==='snack'):null,F=sn?v8641Fixed(sn.id):{k:0,p:0};
        // en días que vienen, la cena se queda con lo que el snack pequeño no usa de su 10 %
        B=sn?{k:Math.round(K*.3+Math.max(0,K*.1-F.k)),p:Math.round(P*.3+Math.max(0,P*.1-F.p))}:{k:Math.round(K*.3),p:Math.round(P*.3)}}
      else B={k:Math.round(K*.35),p:Math.round(P*.35)};
      const out=v8633PlanRows(C.foods.map(id=>adj[id]>0?{id,g:adj[id],manual:true}:{id,g:0}),B);
      // un carbohidrato que queda en casi nada (p. ej. 5 g de arroz) se quita del plato
      for(const r of out.rows){const f=v8633Food(r.id);if(f&&f.r==='C'&&!r.manual&&r.g>0&&r.g<40){const o=v8633Of(f,r.g);out.k=Math.round(out.k-o.k);out.p=Math.round(out.p-o.p);r.g=0}}
      return out;
    }
    // Reparte lo que tiene entre las comidas, en orden (desde pan.at). Devuelve cada comida con lo que le falta y lo que sobra.
    function v8641Alloc(){
      const c=v8641Cfg(),ws=v8633WeekPlan().ws,from=c.pan.at>ws?c.pan.at:ws,left={};
      c.pan.items.forEach(x=>{if(x.id){const k=v8641C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}});
      const meals=v8641Slots().filter(s=>s.date>=from).map(s=>{
        const R=v8641Plan(s),cov=[],dn=!!(window.v8666Done&&window.v8666Done(s));
        for(const r of R.rows){const f=v8633Food(r.id);if(!f||!(r.g>0))continue;
          const k=v8641C(r.id),need=r.g*v8641F(r.id),take=dn?need:Math.min(need,left[k]||0);if(!dn)left[k]=(left[k]||0)-take;
          cov.push({id:r.id,role:f.r,g:r.g,need,take});}
        const main=cov.filter(x=>x.role==='P'||x.role==='C'||(s.type==='snack'&&x.role==='F'));
        const st=main.every(x=>x.take>=x.need*.9)?'ok':main.some(x=>x.take>0)?'half':'buy';
        return {...s,R,cov,st};
      });
      return {meals,left};
    }
    // 8.6.53: al cambiar de semana, descuenta lo que el plan de la semana pasada se comió desde pan.at (antes de que se arme la
    // semana nueva), para que lo guardado pase completo y bien contado a la semana siguiente.
    function v8641SettleOldWeek(){
      const c=v8641Cfg(),wsNow=weekStartStr(today()),W0=v8633Cfg().week;
      if(!c.pan.items.length||!(c.pan.at<wsNow)||!W0?.ws||W0.ws>=wsNow||!W0.d)return;
      const L0=c.lw?.ws===W0.ws?c.lw.d:{},S0=c.sw?.ws===W0.ws?c.sw.d:{},from=c.pan.at>W0.ws?c.pan.at:W0.ws,left={};
      c.pan.items.forEach(x=>{if(x.id){const k=v8641C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}});
      const adj=c.adj;
      for(const day of V8641_DAYS){const date=addDaysStr(W0.ws,day-1);if(date<from||date>=wsNow)continue;const h=c.home[day]||{};
        const sl=[];if(h.s&&S0[day])sl.push({day,date,type:'snack',id:S0[day]});
        for(const sx of sl){if(window.v8666Done&&window.v8666Done(sx))continue;let rows;if(sx.type==='snack')rows=v8641Fixed(sx.id).rows;else{const A=adj&&adj.ws===W0.ws?(adj.m[sx.date+sx.type]||{}):{},M=(data.meals||[]).find(m=>m.date===sx.date&&m.type===sx.type&&m.pesada);
            rows=M?M.pesada:v8641Dish(sx.id).foods.map(id=>({id,g:A[id]||((v8633Food(id)?.dg)||150)}))}
          for(const r of rows){if(!(r.g>0))continue;const k=v8641C(r.id);if(left[k]!=null)left[k]=Math.max(0,left[k]-r.g*v8641F(r.id))}}}
      const seen={};c.pan.items=c.pan.items.map(x=>{if(!x.id)return x;const k=v8641C(x.id);if(seen[k])return null;seen[k]=1;return {...x,id:k,g:Math.round(left[k]||0)}}).filter(x=>x&&(!x.id||x.g>4));
      c.pan.at=wsNow;
    }
    // v8633WeekPlan arma la semana nueva y borra la vieja: antes de eso se descuenta lo de la semana pasada.
    {const _wp8641=v8633WeekPlan;let busy=false;
      v8633WeekPlan=function(ws){try{const c=v8633Cfg(),w=ws||weekStartStr(today());if(!busy&&c.week?.ws&&c.week.ws<w&&w===weekStartStr(today())){busy=true;try{v8641SettleOldWeek()}finally{busy=false}}}catch(e){console.error(e)}return _wp8641.apply(this,arguments)}}
    window.v8666Api={C:id=>v8641C(id),F:id=>v8641F(id),cfg:()=>v8641Cfg(),Slots:()=>v8641Slots(),Plan:s=>v8641Plan(s),Refresh:()=>v8641Refresh(),Ajuste:()=>v8641Ajuste(),Parse:t=>v8641Parse(t),Name:id=>v8641Name(id),Settle:()=>v8641Settle(),Norm:t=>v8641Norm(t),Per:id=>v8641Per(id)};
    function v8641Settle(){
      const c=v8641Cfg(),t=today();if(c.pan.at>=t)return;
      const {left}=v8641AllocUntil(t);
      const seen={};c.pan.items=c.pan.items.map(x=>{if(!x.id)return x;const k=v8641C(x.id);if(seen[k])return null;seen[k]=1;return {...x,id:k,g:Math.round(left[k]||0)}}).filter(x=>x&&(!x.id||x.g>4));c.pan.at=t;
    }
    function v8641AllocUntil(t){
      const c=v8641Cfg(),ws=v8633WeekPlan().ws,from=c.pan.at>ws?c.pan.at:ws,left={};
      c.pan.items.forEach(x=>{if(x.id){const k=v8641C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}});
      for(const s of v8641Slots().filter(s=>s.date>=from&&s.date<t&&!(window.v8666Done&&window.v8666Done(s)))){for(const r of v8641Plan(s).rows){if(!(r.g>0))continue;const k=v8641C(r.id);left[k]=Math.max(0,(left[k]||0)-r.g*v8641F(r.id))}
        if(s.type!=='snack'&&left.limon>0&&v8641Dish(s.id).foods.some(f=>f==='papacriolla'||v8641Grp(f)==='carnes'))left.limon=Math.max(0,left.limon-20)} // ½ limón por comida ácida
      return {left};
    }
    // 8.6.48: la carne se compra mínimo por 500 g (paquetes de 500 g); lo que sobra queda en «Lo que tengo» para otra comida.
    // 8.6.52: se compra en medidas de tienda: carne, granos y tubérculos por libra (500 g), verduras, uvas y queso por media
    // libra (250 g), lo que viene por unidad (huevo, arepa, banano, lata…) por unidad, la gelatina por sobre (3 porciones).
    const V8641_UNIT={ensalada:250,verduras:250,uvas:250,queso:250,mozzarella:250,papaya:500,gelatina:360,sardina:425,atun:120};
    function v8641U(id){if(V8641_UNIT[id])return V8641_UNIT[id];const g=v8641Grp(id),f=v8633Food(id)||{};if(g==='carnes'||g==='granos'||g==='verduras')return f.ug&&!v8641Raw(id)?f.ug:500;return f.ug||250}
    const v8641Buy=(id,g)=>{if(id==='caldo'||!(g>1))return 0;const U=v8641U(id);return Math.max(U,Math.ceil((g-U*.04)/U)*U)};
    const v8641Perish=id=>['carnes','verduras','frutas'].includes(v8641Grp(id))||['huevo','queso','mozzarella','arepa','yogur','leche'].includes(id);
    function v8641BuyTxt(id,g){
      const U=v8641U(id),f=v8633Food(id)||{},b=v8641Buy(id,g);
      if(id==='gelatina')return `${Math.round(b/360)} sobre${b/360===1?'':'s'}`;
      if(id==='sardina')return `${Math.round(b/425)} lata${b/425===1?'':'s'} grande${b/425===1?'':'s'}`;
      if(id==='atun')return `${Math.round(b/120)} lata${b/120===1?'':'s'}`;
      if(U<250||(f.ug&&U===f.ug)){const n=Math.round(b/U);return `${n} ${f.u||'unidad'}${n===1?'':(/[aeiou]$/.test(f.u||'a')?'s':'es')}`}
      const lb=b/500,t=lb===.5?'½ lb':Number.isInteger(lb)?`${lb} lb`:`${Math.floor(lb)}½ lb`;
      return `${t} (${b>=1000&&b%1000===0?b/1000+' kg':b+' g'})${['espinazo','pollopierna'].includes(id)?' con hueso':''}`;
    }
    // Ajusta las porciones para gastar completo lo que se compra (redondeado a medidas de tienda) y lo perecedero que ya
    // tiene. Solo si lo que sobra es ≤ 40 % de lo que pide el plan de ese alimento (si no, queda en «Lo que tengo»).
    function v8641Ajuste(){
      const c=v8641Cfg(),ws=v8633WeekPlan().ws,t=today();c.adj={ws,m:{}};
      for(let it=0;it<3;it++){
        const A=v8641Alloc(),per={};
        for(const m of A.meals){if(m.date<t)continue;for(const x of m.cov){const k=v8641C(x.id),P=per[k]=per[k]||{need:0,take:0,sc:0,rows:[]};P.need+=x.need;P.take+=x.take;
          if(m.type!=='snack'&&x.role!=='F'){P.sc+=x.need;P.rows.push({key:m.date+m.type,id:x.id,g:x.g})}}}
        let ch=false;
        for(const k in per){const P=per[k];if(!P.rows.length||k==='caldo')continue;const miss=P.need-P.take;let extra=0;
          if(miss>1)extra=v8641Buy(k,miss)-miss;else if(v8641Perish(k))extra=Math.max(0,A.left[k]||0);
          if(extra<5||extra/P.sc>.4)continue;const r=1+extra/P.sc;
          for(const x of P.rows){const o=c.adj.m[x.key]=c.adj.m[x.key]||{};o[x.id]=Math.round(x.g*r);ch=true}}
        if(!ch)break;
      }
    }
    function v8641Amt(id,g){
      const f=v8633Food(id)||{},raw=v8641Raw(id);
      if(id==='caldo')return 'cebolla larga, ajo y cilantro';
      if(id==='gelatina'){const n=Math.max(1,Math.round(g/120));return `${n} porci${n===1?'ón':'ones'} (${Math.ceil(n/3)} sobre${Math.ceil(n/3)===1?'':'s'})`}
      if(id==='sardina')return `${Math.max(1,Math.ceil(g/425))} lata${g>425?'s':''} grande${g>425?'s':''} (425 g)`;
      if(f.ug&&!raw){const n=Math.max(1,Math.ceil(g/f.ug-.15));return `${n} ${n===1?f.u:f.u.endsWith('ón')?f.u.slice(0,-2)+'ones':/[aeiou]$/.test(f.u)?f.u+'s':f.u+'es'}`}
      const lb=['carnes','granos'].includes(v8641Grp(id))&&g>=350?` (≈ ${String(Math.round(g/500*2)/2).replace('.',',')} lb)`:'';
      return `≈ ${v8633R5(g)} g${['espinazo','pollopierna'].includes(id)?' con hueso':''}${lb}`;
    }
    const v8641Tip=(s,full)=>{
      if(!v8641Cfg().pan.items.length||s.date<today())return '';
      if(s.st==='ok')return `<small class="v8641-st ok">✅ Lo tienes todo</small>`;
      const miss=s.cov.filter(x=>(x.role==='P'||x.role==='C'||(s.type==='snack'&&x.role==='F'))&&x.take<x.need*.9).map(x=>`${esc(v8641Name(x.id).toLowerCase())}${full?` ${esc(v8641Amt(x.id,x.need-x.take).replace(/^≈ /,''))}`:''}`);
      return `<small class="v8641-st ${s.st}">${s.st==='half'?'🟡 Te falta':'🛒 Comprar'}: ${miss.join(', ')}</small>`;
    };
    // ---------- Semana: almuerzo + cena ----------
    v8633WeekHtml=function(full){
      const t=today(),A=v8641Alloc(),byKey={};A.meals.forEach(m=>byKey[m.date+m.type]=m);
      const rows=v8641Slots().map((s,i,arr)=>{
        const m=byKey[s.date+s.type]||{...s,R:v8641Plan(s),cov:[],st:''},C=v8641Dish(s.id),R=m.R,first=!i||arr[i-1].day!==s.day,al=s.type!=='cena',TL=V8641_TL[s.type];
        const gr=R.rows.map(r=>{const f=v8633Food(r.id);return (window.v8685Row&&window.v8685Row(r.id,Math.round(r.g),f.n.replace(/\s*\(.*\)$/,''),s.date+s.type,1))||`${esc(f.n.replace(/\s*\(.*\)$/,''))} ${Math.round(r.g)} g${esc(v8633Units(f,r.g))}`}).join(' · ');
        const G={};R.rows.forEach(r=>G[r.id]=r.g||0);
        const rec=full&&(V8635_REC[s.id]||C.sub)?`<div class="v8635-wr"><details class="v8633-why v8635"><summary>👨‍🍳 Receta</summary><div><ol>${v8641Rec(s.id,G).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div></details></div>`:'';
        return `<div class="v8633-wd${s.date===t?' hoy':''}${s.date<t?' past':''}${first?'':' v8641-cont'}"><div class="dn">${first?`${DAY_SHORT[s.day]}<small>${s.date.slice(8)}</small>`:''}</div><div class="ds"><span class="v8641-tp ${TL[2]}">${TL[0]} ${TL[1]}</span><b>${esc(C.n)}</b><small>~${R.k} kcal · ${R.p} g prot</small>${v8641Tip(m,full)}${full?`<small class="gr">${gr}</small><small class="wy">${esc(C.why)}</small>`:''}</div>
          <div class="bt"><button class="secondary" ${al?`data-v8641-aswap="${s.day}:${s.type}"`:`data-v8633-wswap="${s.day}"`} aria-label="Cambiar">🔄</button><button class="secondary" ${al?`data-v8641-apesar="${s.day}:${s.type}"`:`data-v8633-wpesar="${s.day}"`} aria-label="Pesar">⚖️</button></div>${rec}</div>`}).join('');
      return `${rows||'<p class="small">No marcaste comidas en casa esta semana.</p>'}${v8633Det('__wy','¿Por qué estas comidas?',`<p>Son platos baratos con lo que normalmente hay en casa. Cada uno trae una proteína, un carbohidrato y casi siempre verdura; los gramos salen del 35 % de tu meta del día en el almuerzo y del 30 % en la cena; el snack es una porción pequeña fija y lo que no usa pasa a la cena. Los días ya pasados o el de hoy se ajustan con lo que de verdad comiste.</p><p>Solo salen las comidas que haces en casa (las demás son del restaurante); se cambian en «🧺 Lo que tengo» → «🏠 Qué comidas hago en casa».</p>`)}
        <div class="row v8633-act"><button class="secondary" data-v8633-wnew>🔀 Otra semana</button><button class="primary" data-v8633-wshop>🛒 Lista de compras</button></div>`;
    };
    // ---------- Lista de compras por grupos ----------
    function v8641Need(){
      const A=v8641Alloc(),t=today(),tot={};
      const all={};for(const m of A.meals){if(m.date<t)continue;for(const x of m.cov){const g=x.need-x.take,k=v8641C(x.id);all[k]=(all[k]||0)+x.need;if(g>1)tot[k]=(tot[k]||0)+g}}
      // 8.6.58: si ya tiene casi todo (falta ≤ 10 % o ≤ 60 g), no se compra otro paquete: las porciones quedan un poquito menores
      const has={};v8641Cfg().pan.items.forEach(x=>{if(x.id)has[v8641C(x.id)]=1});
      for(const k in tot)if(has[k]&&k!=='caldo'&&(tot[k]<=60||tot[k]<=all[k]*.1))delete tot[k];
      return tot;
    }
    // 8.6.54: «Verduras» y «Ensalada» se desglosan en qué comprar: [nombre, parte, g por unidad (0 = por peso), unidad]
    const V8641_MIX={verduras:[['Zanahoria',.5,80,'zanahoria'],['Habichuela',.5,0]],ensalada:[['Tomate',.6,120,'tomate'],['Cebolla cabezona',.2,150,'cebolla'],['Repollo o lechuga',.2,0]]};
    function v8641MixHtml(id,g){
      return ((window.v8664Mix&&window.v8664Mix(id))||V8641_MIX[id]).map(([n,sh,uw,u])=>{const x=g*sh;const a=uw?`${Math.max(1,Math.round(x/uw))} ${u}${Math.max(1,Math.round(x/uw))===1?'':(/[aeiou]$/.test(u)?'s':'es')}`:x<=150?'un pedazo pequeño':`≈ ${Math.round(x/50)*50} g`;
        return `<div class="v8633-rr v8641-mix"><span>${esc(n)}</span><span>${esc(a)}</span></div>`}).join('');
    }
    // 8.6.58: en cada cosa de la lista «✓» (ya lo compré, solo eso) y «⇄» (compré otra cosa u otra cantidad)
    const v8641IB=id=>`<span class="v8641-ib"><button type="button" class="secondary" data-v8641-got="${esc(id)}" aria-label="Ya lo compré">✓</button><button type="button" class="secondary" data-v8641-sw="${esc(id)}" aria-label="Compré otra cosa">⇄</button></span>`;
    const v8641SwF=id=>`<div class="v8641-swf" data-v8641-swf="${esc(id)}" hidden><small>¿Qué compraste en vez de ${esc(v8641Name(id).toLowerCase())}? (o escribe la cantidad que compraste)</small><div class="v8641-add"><input type="text" autocomplete="off" data-v8641-swt="${esc(id)}" placeholder="Ej.: 1 lb de pechuga"><button class="primary" data-v8641-swok="${esc(id)}">✓</button></div></div>`;
    function v8641SubsHtml(){const M=v8641SubMap();if(!M)return '';const L=Object.entries(M).filter(([a,b])=>a!==b);if(!L.length)return '';
      return `<h4 class="v8641-gh">⇄ Cambios de esta semana</h4><div class="v8633-rl">${L.map(([a,b])=>`<div class="v8633-rr"><span>${esc(v8641Name(b))} <small>en vez de ${esc(v8641Name(a).toLowerCase())}</small></span><span><button type="button" class="secondary mini" data-v8641-unsub="${esc(a)}">Deshacer</button></span></div>`).join('')}</div>`}
    v8633ShopHtml=function(){
      try{v8641Ajuste()}catch(e){console.error(e)}
      const tot=v8641Need(),has=v8641Cfg().pan.items.length;
      const cond=v8641CondNeed();
      const grp=[...V8641_GRP.map(g=>[g[0],g[1]]),['otros','🥚 Huevos, lácteos y otros']].map(([k,n])=>{
        const L=Object.entries(tot).filter(([id])=>v8641Grp(id)===k).sort((a,b)=>b[1]-a[1]).map(([id,g])=>{if(id==='caldo')return `<div class="v8633-rr"><span>Cebolla larga, ajo y cilantro</span><span>para el caldo</span></div>`;
          if(V8641_MIX[id])return `<div class="v8633-rr"><span><b>${id==='ensalada'?'Para la ensalada':'Verduras para cocinar'}</b> <small class="v8641-sob">(≈ ${v8641Buy(id,g)} g)</small></span><span>${v8641IB(id)}</span></div>${v8641SwF(id)}${v8641MixHtml(id,v8641Buy(id,g))}`;const extra=v8641Buy(id,g)-g,big=extra>=80,meat=v8641Grp(id)==='carnes';return `<div class="v8633-rr"><span>${esc(v8641Name(id))}${big?`<small class="v8641-nr v8641-sob">Esta semana usas ~${v8633R5(g)} g; ~${v8633R5(extra)} g quedan en «Lo que tengo» y se usan primero la otra semana${meat?' (congélalos)':''}</small>`:''}</span><span>${esc(v8641BuyTxt(id,g))}${v8641IB(id)}</span></div>${v8641SwF(id)}`});
        return L.length?`<h4 class="v8641-gh">${n}</h4><div class="v8633-rl">${L.join('')}</div>`:'';}).join('')
        +(Object.keys(cond).length?`<h4 class="v8641-gh">🧂 Para darle sabor</h4><div class="v8633-rl">${cond.limon?`<div class="v8633-rr"><span>Limón<small class="v8641-nr v8641-sob">Para la papa criolla y adobar la carne: ácido como te gusta 🍋</small></span><span>${cond.limon} limones${v8641IB('limon')}</span></div>${v8641SwF('limon')}`:''}${cond.ajo?`<div class="v8633-rr"><span>Ajo</span><span>1 cabeza${v8641IB('ajo')}</span></div>${v8641SwF('ajo')}`:''}</div>`:'')+v8641SubsHtml();
      const fut=v8641Slots().filter(s=>s.date>=today()),nA=fut.filter(s=>s.type==='almuerzo').length,nC=fut.filter(s=>s.type==='cena').length,nS=fut.filter(s=>s.type==='snack').length;
      let cuando='';try{const A=v8641Alloc(),f=A.meals.filter(m=>m.date>=today()&&m.type!=='snack'),i=f.findIndex(m=>m.st!=='ok');
        if(f.length&&v8641Cfg().pan.items.length)cuando=i<0?'':i===0?`<p class="v8641-when">🛒 Necesitas comprar desde hoy (${esc(V8641_TL[f[0].type][1].toLowerCase())}).</p>`:`<p class="v8641-when">✅ Con lo que tienes cubres hasta ${esc(DAY_NAMES[dayOf(f[i-1].date)].toLowerCase())} (${esc(V8641_TL[f[i-1].type][1].toLowerCase())}). 🛒 Compra antes del ${esc(DAY_NAMES[dayOf(f[i].date)].toLowerCase())} ${esc(V8641_TL[f[i].type][1].toLowerCase())}.</p>`}catch(e){console.error(e)}
      return `${cuando}<p class="small">Lo que falta para ${[nA&&`${nA} almuerzo${nA===1?'':'s'}`,nS&&`${nS} snack${nS===1?'':'s'}`,nC&&`${nC} cena${nC===1?'':'s'}`].filter(Boolean).join(', ')} en casa que quedan esta semana${has?', descontando lo que ya tienes':''}. Desayuno fijo aparte.</p>${grp||'<p class="small">✅ Con lo que tienes te alcanza para todo lo que queda.</p>'}
        ${grp?'<p class="small" style="margin-top:8px">✓ = ya compré eso (pasa a «Lo que tengo») · ⇄ = compré otra cosa u otra cantidad.</p><button class="secondary" data-v8641-bought style="width:100%;margin-top:6px">✓ Ya compré todo (pasarlo a «Lo que tengo»)</button>':''}
        <p class="small">📦 Todo va en medidas de tienda (libra, media libra o unidades) y las porciones de la semana ya están ajustadas para gastarlo completo; al tocar «✓ Ya lo compré» queda exacto en «Lo que tengo».</p><p class="small">Para gastar menos: el huevo por cubeta, el arroz y las lentejas por libra/kilo, la carne en bandeja familiar y la sardina en lata grande.</p>`;
    };
    // ---------- Tarjeta «🧺 Lo que tengo» (pestaña Semana) ----------
    function v8641PanHtml(){
      const c=v8641Cfg(),t=today();
      const items=c.pan.items.map((x,i)=>`<div class="v8633-rr"><span>${esc(x.t||v8641Name(x.id))}${x.id?'':'<small class="v8641-nr">No lo reconozco: no cuenta en el plan</small>'}</span><span>${esc(!x.id||v8641Unit(x.id)==='g'?`${Math.round(x.g)} g`:v8641Amt(x.id,x.g))} <button class="secondary mini" data-v8641-del="${i}" aria-label="Quitar">✕</button></span></div>`).join('');
      let cov='';
      if(c.pan.items.length){
        const A=v8641Alloc(),fut=A.meals.filter(m=>m.date>=t),ok=fut.filter(m=>m.st==='ok');
        cov=`<div class="v8641-cov"><b>Con esto cubres ${ok.length} de ${fut.length} comidas:</b>${fut.map(m=>`<div class="v8641-ci ${m.st}"><span>${m.st==='ok'?'✅':m.st==='half'?'🟡':'🛒'} ${DAY_SHORT[m.day]} ${V8641_TL[m.type][1].toLowerCase()}</span><small>${esc(v8641Dish(m.id).n)}</small></div>`).join('')}</div>
`;
      }
      cov+=`<button class="secondary" data-v8641-fit style="width:100%;margin-top:8px">🧺 Armar la semana (con lo que tengo y ahorrando)</button><p class="small" style="margin:4px 0 0">Los primeros días gastan lo que ya tienes, empezando por lo que se daña más rápido (carne, verdura, fruta); lo que compres va después, fresco. Cada libra rinde varias comidas.</p>`;
      const home=V8641_DAYS.map(d=>{const h=c.home[d]||{};return `<div class="v8641-hd"><span>${DAY_SHORT[d]}</span><button type="button" class="${h.a?'on':''}" data-v8641-home="${d}:a">☀️ Almuerzo</button><button type="button" class="${h.s?'on':''}" data-v8641-home="${d}:s">🍎 Snack</button><button type="button" class="${h.c!==false?'on':''}" data-v8641-home="${d}:c">🌙 Cena</button></div>`}).join('');
      return `<div class="card v8641-pan"><strong>🧺 Lo que tengo</strong><p class="small">Escribe lo que tienes, como lo compraste (todo en crudo), y se va descontando con lo que comes.</p>
        ${items?`<div class="v8633-rl">${items}</div>`:'<p class="small">Aún no anotas nada.</p>'}
        <div class="v8641-add"><input id="v8641T" type="text" autocomplete="off" placeholder="Ej.: 1 kg de espinazo"><button class="primary" data-v8641-add>＋</button></div>
        <small class="small">Gramos, kilos o libras («500 g de pierna de cerdo», «1 lb de arroz»); huevos o arepas por unidad («6 huevos»).</small>
        ${cov}
        <details class="v8633-why"><summary>🏠 Qué comidas hago en casa</summary><div><p class="small">Lo que no marques es del restaurante y no entra en el plan ni en la lista de compras.</p>${home}</div></details>
        <button class="primary" data-v8633-wshop style="width:100%;margin-top:10px">🛒 Lista de compras</button></div>`;
    }
    const v8641Unit=id=>{const f=v8633Food(id);return f&&f.ug&&!v8641Raw(id)?f.u+'s':'g'};
    function v8641Refresh(){try{v8641Ajuste();persist(true)}catch(e){console.error(e)}try{if($('#v8633w'))v8633RenderWeek()}catch{}try{renderFood()}catch{}}
    document.addEventListener('keydown',e=>{if(e.target.id==='v8641T'&&e.key==='Enter'){e.preventDefault();$('[data-v8641-add]')?.click()}
      const sw=e.target.dataset?.v8641Swt;if(sw&&e.key==='Enter'){e.preventDefault();document.querySelector(`[data-v8641-swok="${CSS.escape(sw)}"]`)?.click()}});
    document.addEventListener('click',e=>{
      const t=e.target;let b;
      if((b=t.closest('[data-v8641-aswap]'))){e.preventDefault();e.stopPropagation();
        const [dd,tp]=b.dataset.v8641Aswap.split(':'),day=Number(dd),sn=tp==='snack',L=sn?v8641Snack():v8641Lunch(),W=v8633WeekPlan(),opts=v8641Pool(sn?'snack':'almuerzo'),cur=L.d[day];
        let i=opts.indexOf(cur),n=opts[(i+1)%opts.length];for(let k=1;k<opts.length&&(n===W.d[day]||Object.values(L.d).includes(n));k++)n=opts[(i+1+k)%opts.length];
        L.d[day]=n;persist(true);v8641Refresh();return}
      if((b=t.closest('[data-v8641-apesar]'))){e.preventDefault();e.stopPropagation();
        const [dd,tp]=b.dataset.v8641Apesar.split(':'),day=Number(dd),sn=tp==='snack',L=sn?v8641Snack():v8641Lunch(),dt=addDaysStr(L.ws,day-1);$('#v8633w')?.remove();v8633Week=null;
        v8633Open(sn?'snack':'almuerzo',null,{date:dt,foods:v8641Dish(L.d[day]).foods,cena:sn?null:L.d[day]});
        if(sn&&v8633St){v8633St.rows=v8641Fixed(L.d[day]).rows;v8633Render();return}
        if(v8633St){v8633St.restOff=true;v8633Recalc()}return}
      if((b=t.closest('[data-v8641-home]'))){e.preventDefault();e.stopPropagation();const [d,k]=b.dataset.v8641Home.split(':'),c=v8641Cfg();v8641Settle();
        const h=c.home[d]=c.home[d]||{a:false,c:true};h[k]=k==='c'?h.c===false:!h[k];persist(true);v8641Refresh();
        setTimeout(()=>{const x=$('.v8641-pan details');if(x)x.open=true},0);return}
      if((b=t.closest('[data-v8641-add]'))){e.preventDefault();e.stopPropagation();
        const P=v8641Parse($('#v8641T')?.value);if(P.err){toast(P.err);return}
        const c=v8641Cfg();v8641Settle();const id=P.id?v8641C(P.id):null;
        const it=id?c.pan.items.find(x=>x.id===id):c.pan.items.find(x=>!x.id&&v8641Norm(x.t)===v8641Norm(P.t));if(it)it.g=Math.round(it.g+P.g);else c.pan.items.push({t:P.t,id,g:P.g});
        persist(true);v8641Refresh();toast(id?`${P.t}: ${P.g} g anotado ✓`:`${P.t} anotado, pero no lo reconozco: no cuenta en el plan`);setTimeout(()=>$('#v8641T')?.focus(),50);return}
      if((b=t.closest('[data-v8641-del]'))){e.preventDefault();e.stopPropagation();const c=v8641Cfg();v8641Settle();c.pan.items.splice(Number(b.dataset.v8641Del),1);persist(true);v8641Refresh();return}
      if((b=t.closest('[data-v8641-got]'))){e.preventDefault();e.stopPropagation();const id=b.dataset.v8641Got,c=v8641Cfg(),cd=v8641CondNeed();v8641Settle();
        let gg=id==='limon'&&cd.limon?cd.limon*40:id==='ajo'&&cd.ajo?40:v8641Buy(id,v8641Need()[id]||0);
        if(gg>0){const it=c.pan.items.find(x=>x.id===id);if(it)it.g=Math.round(it.g+gg);else c.pan.items.push({t:v8641Name(id),id,g:Math.round(gg)})}
        try{v8641Ajuste()}catch(err){console.error(err)}persist(true);v8641Refresh();toast(`${v8641Name(id)}: comprado ✓ (quedó en «Lo que tengo»)`);return}
      if((b=t.closest('[data-v8641-sw]'))){e.preventDefault();e.stopPropagation();const f=document.querySelector(`[data-v8641-swf="${CSS.escape(b.dataset.v8641Sw)}"]`);
        if(f){f.hidden=!f.hidden;if(!f.hidden)setTimeout(()=>f.querySelector('input')?.focus(),30)}return}
      if((b=t.closest('[data-v8641-swok]'))){e.preventDefault();e.stopPropagation();const orig=b.dataset.v8641Swok,inp=document.querySelector(`[data-v8641-swt="${CSS.escape(orig)}"]`);
        const P=v8641Parse(inp?.value);if(P.err){toast(P.err);return}
        const c=v8641Cfg();v8641Settle();const id=P.id?v8641C(P.id):null;
        const it=id?c.pan.items.find(x=>x.id===id):c.pan.items.find(x=>!x.id&&v8641Norm(x.t)===v8641Norm(P.t));if(it)it.g=Math.round(it.g+P.g);else c.pan.items.push({t:P.t,id,g:P.g});
        if(!id){persist(true);v8641Refresh();toast(`${P.t} anotado, pero no lo reconozco: el plan sigue con ${v8641Name(orig).toLowerCase()}`);return}
        if(id!==orig){const ws=weekStartStr(today());if(!c.sub||c.sub.ws!==ws)c.sub={ws,m:{}};const M=c.sub.m;
          for(const k in M)if(M[k]===orig)M[k]=id;M[orig]=id;delete M[id];for(const k in M)if(M[k]===k)delete M[k]}
        try{v8641Ajuste()}catch(err){console.error(err)}persist(true);v8641Refresh();
        toast(id===orig?`${v8641Name(id)}: ${P.g} g anotados ✓`:`Listo: ${v8641Name(id).toLowerCase()} en vez de ${v8641Name(orig).toLowerCase()} ✓`);return}
      if((b=t.closest('[data-v8641-unsub]'))){e.preventDefault();e.stopPropagation();const c=v8641Cfg();if(c.sub?.m)delete c.sub.m[b.dataset.v8641Unsub];
        try{v8641Ajuste()}catch(err){console.error(err)}persist(true);v8641Refresh();toast('Cambio deshecho');return}
      if((b=t.closest('[data-v8633-wpesar]'))){const day=Number(b.dataset.v8633Wpesar),W=v8633WeekPlan(),C=v8641Dish(W.d[day]);
        if(C&&C.sub){e.preventDefault();e.stopPropagation();const dt=addDaysStr(W.ws,day-1);$('#v8633w')?.remove();v8633Week=null;v8633Open('cena',null,{date:dt,foods:C.foods,cena:W.d[day]});return}}
      if((b=t.closest('[data-v8641-bought]'))){e.preventDefault();e.stopPropagation();const tot=v8641Need(),c=v8641Cfg();v8641Settle();
        for(const [id0,g] of Object.entries(tot)){if(id0==='caldo')continue;const id=v8641C(id0);const gg=v8641Buy(id,g);if(!(gg>0))continue;
          const it=c.pan.items.find(x=>x.id===id);if(it)it.g=Math.round(it.g+gg);else c.pan.items.push({t:v8641Name(id),id,g:Math.round(gg)})}
        const cd=v8641CondNeed();if(cd.limon)c.pan.items.push({t:'Limón',id:'limon',g:cd.limon*40});if(cd.ajo)c.pan.items.push({t:'Ajo',id:'ajo',g:40});
        try{v8641Ajuste()}catch(err){console.error(err)}persist(true);v8641Refresh();toast('Listo: quedó en «Lo que tengo» ✓');return}
      if((b=t.closest('[data-v8641-fit]'))){e.preventDefault();e.stopPropagation();const n=v8641Fit();persist(true);v8641Refresh();
        toast(n?`Cambié ${n} comida${n===1?'':'s'}: usa lo que tienes y compras lo justo ✓`:'El plan ya está así');return}
    },true);
    // Arma las comidas que faltan prefiriendo platos que usen lo que tiene (proteína pesa doble)
    function v8641Fit(){
      v8641Settle();
      const c=v8641Cfg(),W=v8633WeekPlan(),L=v8641Lunch(W.ws),S=v8641Snack(W.ws),t=today(),left={};let n=0;
      c.pan.items.forEach(x=>{if(x.id){const k=v8641C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}});
      const score=(s,id)=>{const R=v8641Plan({...s,id});let w=0,h=0;for(const r of R.rows){const f=v8633Food(r.id);if(!f||!(r.g>0)||!('PC'.includes(f.r)||(s.type==='snack'&&f.r==='F')))continue;const k=f.r==='P'?2:1,need=r.g*v8641F(r.id);w+=k;h+=k*Math.min(1,(left[v8641C(r.id)]||0)/need)}return {sc:w?h/w:0,R}};
      for(const s of v8641Slots().filter(s=>s.date>=t)){
        if(s.id==='caldo')continue;const pool=v8641Pool(s.type);
        const cur=score(s,s.id);let best={id:s.id,...cur};
        for(const id of pool){const x=score(s,id);if(x.sc>=.6&&x.sc>best.sc+.25&&(best.id===s.id||x.sc>best.sc))best={id,...x}}
        if(best.id!==s.id){(s.type==='cena'?W.d:s.type==='snack'?S.d:L.d)[s.day]=best.id;n++}
        for(const r of best.R.rows)if(r.g>0){const k=v8641C(r.id);left[k]=Math.max(0,(left[k]||0)-r.g*v8641F(r.id))}
      }
      v8633Cfg().week=W;c.lw=L;c.sw=S;
      n+=v8641Ahorro(W,L,c);
      try{n+=v8641Orden(W,L,v8641Snack(W.ws),c)}catch(e){console.error(e)}
      try{v8641Ajuste()}catch(e){console.error(e)}
      return n;
    }
    // 8.6.55: orden de gasto. Con los platos ya escogidos, los reparte en los días para que primero (los días más cercanos)
    // vayan los que usan lo que ya tiene, empezando por lo que se daña más rápido (carne > verdura/fruta > papa > granos);
    // lo que hay que comprar queda para después, así llega fresco. El caldo del jueves no se mueve.
    // 8.6.75: plátano maduro y verde se ponen negros en pocos días (van primero, antes que la carne, que se puede congelar);
    // brócoli/habichuela antes que el tomate; la criolla dura un poco menos que la papa.
    const V8641_PER={platano:4.5,molida:4,pollomolido:4,pescado:4,pataconaire:3.5,aguacate:3,verduras:2.5,ensalada:2,papacriolla:1.3};
    const v8641Per=id=>{if(V8641_PER[id]!=null)return V8641_PER[id];const g=v8641Grp(id);return g==='carnes'?3:g==='frutas'?2:['huevo','queso','arepa'].includes(id)?1.5:g==='verduras'?1.2:.4};
    function v8641Orden(W,L,S,c){
      const t=today(),left={};let n=0;
      const {left:l0}=v8641AllocUntil(t);Object.assign(left,l0);
      const all=v8641Slots().filter(s=>s.date>=t);
      for(const grp of [all.filter(s=>s.type!=='snack'&&s.id!=='caldo'),all.filter(s=>s.type==='snack')]){
        const ids=grp.map(s=>s.id),used=new Array(ids.length).fill(false);
        for(const s of grp){
          let bi=-1,bs=-1;
          ids.forEach((id,j)=>{if(used[j])return;let sc=0;for(const r of v8641Plan({...s,id}).rows){if(!(r.g>0))continue;const k=v8641C(r.id),need=r.g*v8641F(r.id);sc+=v8641Per(k)*Math.min(1,(left[k]||0)/need)}
            if(sc>bs+1e-6){bs=sc;bi=j}});
          used[bi]=true;const id=ids[bi];
          if(id!==s.id){(s.type==='cena'?W.d:s.type==='snack'?S.d:L.d)[s.day]=id;s.id=id;n++}
          for(const r of v8641Plan({...s,id}).rows){if(!(r.g>0))continue;const k=v8641C(r.id);if(left[k]!=null)left[k]=Math.max(0,left[k]-r.g*v8641F(r.id))}
        }
      }
      v8633Cfg().week=W;c.lw=L;c.sw=S;return n;
    }
    // 8.6.49: ahorro. Almuerzos y cenas de hoy en adelante con platos de carne, escogidos para comprar el mínimo de paquetes de
    // 500 g y que cada paquete se use completo (y lo que ya tienes se gaste). Costo = paquetes + desperdicio + repetir mucho.
    const v8641IsMeat=id=>v8641Dish(id).foods.some(f=>v8641Grp(f)==='carnes');
    function v8641Ahorro(W,L,c){
      const t=today(),slots=v8641Slots().filter(s=>s.date>=t&&s.type!=='snack'&&s.id!=='caldo');if(!slots.length)return 0;
      const pool=V8633_CENAS.map(x=>x.id).filter(id=>id!=='caldo'&&v8641IsMeat(id)),have={};
      const {left}=v8641AllocUntil(t);Object.assign(have,left);
      // lo que ya se van a comer snacks (y los platos que no se tocan) sale primero de lo que tiene
      for(const s of v8641Slots().filter(s=>s.date>=t&&(s.type==='snack'||s.id==='caldo')))for(const r of v8641Plan(s).rows){if(r.g>0){const k=v8641C(r.id);have[k]=Math.max(0,(have[k]||0)-r.g*v8641F(r.id))}}
      const memo={},needOf=(s,id)=>{const k=s.date+s.type+id;if(memo[k])return memo[k];const o={};for(const r of v8641Plan({...s,id}).rows){if(!(r.g>0))continue;const f=v8641C(r.id);if(v8641Grp(f)==='carnes')o[f]=(o[f]||0)+r.g*v8641F(r.id)}return memo[k]=o};
      const pick=slots.map(s=>pool.includes(s.id)?s.id:null);
      const cost=()=>{const need={};slots.forEach((s,i)=>{if(!pick[i])return;const o=needOf(s,pick[i]);for(const f in o)need[f]=(need[f]||0)+o[f]});
        let C=0;const meats=new Set([...Object.keys(need),...Object.keys(have).filter(f=>v8641Grp(f)==='carnes'&&have[f]>0)]);
        for(const f of meats){const n=need[f]||0,h=have[f]||0,buy=Math.max(0,n-h),packs=buy>10?Math.ceil((buy-10)/500):0,waste=packs*500-buy,unused=Math.max(0,h-n);C+=packs*3+(packs?2:0)+waste/50+unused/60}
        const cnt={};pick.forEach((id,i)=>{if(!id){C+=20;return}cnt[id]=(cnt[id]||0)+1;if(i&&pick[i-1]===id)C+=1.5});for(const k in cnt)if(cnt[k]>2)C+=(cnt[k]-2)*4;
        if(window.v8664Var)C+=window.v8664Var(pick,need);
        return C};
      let best=cost();
      for(let pass=0;pass<4;pass++){let imp=false;
        for(let i=0;i<slots.length;i++){const cur=pick[i];let bi=cur;
          for(const id of pool){if(id===cur)continue;pick[i]=id;const x=cost();if(x<best-.01){best=x;bi=id;imp=true}}
          pick[i]=bi}
        if(!imp)break}
      let n=0;slots.forEach((s,i)=>{if(pick[i]&&pick[i]!==s.id){(s.type==='cena'?W.d:L.d)[s.day]=pick[i];n++}});
      v8633Cfg().week=W;c.lw=L;return n;
    }
    // Comida: la tarjeta de la semana se llama «Comidas de la semana» y «🧺 Lo que tengo» va después
    const _rf8641=renderFood;
    renderFood=function(){
      // 8.6.49: una vez por semana arma la semana sola (lo que tiene + ahorro)
      try{v8641SettleOldWeek()}catch(e){console.error(e)} // antes de que v8633WeekPlan arme la semana nueva
      try{const c9=v8641Cfg(),ws9=v8633WeekPlan().ws;
        if(c9.pan.at<today()&&c9.pan.items.length){v8641Settle();try{v8641Ajuste()}catch{}persist(true)} // descuenta cada día lo que el plan ya se comió
        if(c9.opt!==ws9){c9.opt=ws9;v8641Fit();persist(true)}}catch(e){console.error(e)}
      const r=_rf8641.apply(this,arguments);
      try{v8641PendRows()}catch(e){console.error(e)}
      try{
        const host=$('#foodBody'),wk=host?.querySelector('details.v8633-wk');
        if(wk){const s=wk.querySelector('summary strong');if(s)s.textContent='🗓️ Comidas de la semana';
          const d=typeof foodDate!=='undefined'?foodDate:today(),hoy=v8641Slots().filter(x=>x.date===d);
          const sm=wk.querySelector('summary .small');if(sm)sm.textContent=hoy.length?hoy.map(x=>`${V8641_TL[x.type][0]} ${v8641Dish(x.id).n}`).join(' · '):'Hoy no comes en casa';
          if(!host.querySelector('.v8641-pan')){wk.insertAdjacentHTML('afterend',v8641PanHtml());const pc=host.querySelector('.v8641-pan'),on=$('#v8639Tabs .on')?.dataset.v8639Tab;if(pc){pc.dataset.v8639='semana';if(on)pc.classList.toggle('v8639-off',on!=='semana')}}}
      }catch(e){console.error(e)}
      return r;
    };
    const _rw8641=v8633RenderWeek;
    v8633RenderWeek=function(){const r=_rw8641.apply(this,arguments);try{const h=$('#v8633w h2');if(h&&/Cenas de esta semana/.test(h.textContent))h.textContent='🗓️ Comidas de esta semana'}catch{}return r};
    // 8.6.50: en «Por registrar» (Hoy) el almuerzo en casa, el snack y la cena muestran lo del plan de ese día con sus gramos:
    // «✓ Lo comí» lo guarda como comida pesada (kcal y proteína) y «⚖️ Pesar» abre Pesar con ese plato. «Otra cosa» = registrar normal.
    function v8641SlotOn(d,type){return v8641Slots().find(s=>s.date===d&&s.type===type)}
    function v8641Pes(R){return R.rows.filter(r=>r.g>0&&v8633Food(r.id)).map(r=>{const f=v8633Food(r.id),o=v8633Of(f,r.g);return {id:r.id,n:f.n.replace(/\s*\(.*\)$/,''),g:Math.round(r.g),k:Math.round(o.k),p:Math.round(o.p*10)/10}})}
    function v8641Ate(type){
      const d=typeof foodDate!=='undefined'?foodDate:today(),s=v8641SlotOn(d,type);if(!s)return;
      const pes=v8641Pes(v8641Plan(s));if(!pes.length)return;
      const items=pes.map(x=>`${x.n} ${x.g} g`),k=pes.reduce((n,x)=>n+x.k,0),pr=Math.round(pes.reduce((n,x)=>n+x.p,0));
      data.meals.push({id:uid(),date:d,type,items,text:items.join(', '),menu:false,protein:pr,kcal:k,pesada:pes,plan:s.id,createdAt:Date.now()});
      v8633Cfg().last[type]=pes.map(x=>x.id);persist(true);try{renderFood()}catch{}try{renderToday()}catch{}
      toast(`${MEAL_TYPES[type]} ✓ · ${k} kcal · ${pr} g de proteína`);
    }
    // 8.6.56: a Jaider le gusta lo ácido. Papa criolla cocida en agua con limón y carnes adobadas con ajo y limón, pero solo si
    // tiene limón en «Lo que tengo» (si no, la receta va sin limón y el limón sale en la lista de compras, grupo 🧂).
    const v8641Has=id=>v8641Cfg().pan.items.some(x=>x.id===id&&x.g>0);
    const v8641UsesLimon=id=>{const C=v8641Dish(id);return !String(id).startsWith('s_')&&C.foods.some(f=>f==='papacriolla'||v8641Grp(f)==='carnes')};
    function v8641Rec(id,G){
      const C0=v8641Dish(id);let base;
      if(C0.sub){const L=C0.foods.filter(f=>(G[f]||0)>0).map(f=>({f,P:V8635_PREP[f]})).sort((a,b)=>(a.P?.[0]||9)-(b.P?.[0]||9));
        base=L.map(x=>`${v8641Name(x.f)}: ${x.P?x.P[1](G[x.f]):`sírvelo y pesa ${Math.round(G[x.f])} g.`}`)}
      else base=V8635_REC[id]?V8635_REC[id](G):[];
      if(!v8641UsesLimon(id))return base;const lim=v8641Has('limon'),ajo=v8641Has('ajo');
      let out=base.filter(x=>!((G.arroz||0)<=0&&/arroz/i.test(x)&&!/papa|carne|cerdo|pollo|espinazo/i.test(x))).map(x=>(G.arroz||0)<=0?x.replace(/Sirve \d+ g de arroz, /,'Sirve ').replace(/ \d+ g de arroz con /,' '):x);
      if(G.papacriolla>0){
        // si la receta la cocina aparte (Parte … papa criolla) se cambia por la versión en agua con limón; si va dentro del plato
        // (sudado), solo se le agrega el limón al servir
        const i=out.findIndex(x=>/^Parte .*papa criolla/i.test(x)),j=out.findIndex(x=>/papa criolla/i.test(x));
        const st=lim?`Papa criolla (${Math.round(G.papacriolla)} g): cocínala entera en agua con sal y el jugo de 1 limón, 15–18 min; al servir, exprímele más limón. 🍋`:`Papa criolla (${Math.round(G.papacriolla)} g): cocínala entera en agua con sal 15–18 min. (Con limón queda ácida como te gusta: cómpralo 🍋)`;
        if(i>=0)out[i]=st;else if(j>=0)out[j]+=lim?' Al servir, exprímeles limón a las papas 🍋.':' (Con limón quedan ácidas: cómpralo 🍋)';else out.unshift(st)}
      const meat=v8641Dish(id).foods.find(f=>v8641Grp(f)==='carnes');
      const sz=meat?out.findIndex(x=>/^(Sazona|Dora|Sofríe|Corta|Abre)/.test(x)&&/carne|cerdo|pollo|espinazo|pechuga|pierna|molida/i.test(x)):-1;
      if(meat&&sz>=0){if(lim)out[sz]+=` Agrégale el jugo de ½ limón para que quede ácida 🍋.`}
      else if(meat)out.unshift(lim?`Adoba la carne 15 min con ${ajo?'ajo machacado, ':''}sal y el jugo de ½ limón (queda ácida 🍋).`:`Adoba la carne 15 min con ${ajo?'ajo machacado y ':''}sal.${lim?'':' (Con ½ limón queda ácida: cómpralo 🍋)'}`);
      return out;
    }
    // condimentos que faltan para las comidas de hoy en adelante
    function v8641CondNeed(){const t=today(),fut=v8641Slots().filter(s=>s.date>=t&&s.type!=='snack'&&v8641UsesLimon(s.id)),o={};
      if(fut.length&&!v8641Has('limon'))o.limon=Math.max(2,Math.ceil(fut.length*.75));
      if(fut.length&&!v8641Has('ajo'))o.ajo=1;return o}
    // estado de una comida de hoy: lo que ya tiene y lo que falta (para comprar al salir del gym)
    function v8641Status(d,type){
      const A=v8641Alloc(),m=A.meals.find(x=>x.date===d&&x.type===type);if(!m)return '';
      if(!v8641Cfg().pan.items.length)return `<div class="v8641-hs q">❔ Anota en 🧺 Lo que tengo (pestaña Semana) lo que compraste y te digo si te falta algo.</div>`;
      const miss=m.cov.filter(x=>x.role!=='F'&&x.take<x.need*.9).map(x=>`${esc(v8641Name(x.id).toLowerCase())} ${esc(v8641Amt(x.id,x.need-x.take).replace(/^≈ /,''))}`);
      const lim=type!=='snack'&&v8641UsesLimon(m.id)&&!v8641Has('limon');
      return miss.length?`<div class="v8641-hs buy">🛒 <b>Te falta comprar:</b> ${miss.join(', ')}${lim?', 🍋 limón':''}</div>`:`<div class="v8641-hs ok">✅ <b>Ya tienes todo</b>${lim?' (si pasas por la tienda: 🍋 limón, para que quede ácido)':''}</div>`;
    }
    let v8641LogOpen=false;
    // nombre del plato sin el arroz/pasta cuando ese día no lleva (porque se quitó por quedar en casi nada)
    const v8641NameOf=(id,R)=>{let n=v8641Dish(id).n;for(const [f,w] of [['arroz','arroz'],['pasta','pasta']])if(v8641Dish(id).foods.includes(f)&&!R.rows.some(r=>r.id===f&&r.g>0))n=n.replace(new RegExp(`(,| y| con) ${w}\\b`),'');return n};
    function v8641PendRows(){
      const host=$('#foodBody'),d=typeof foodDate!=='undefined'?foodDate:today();if(!host)return;
      // el snack no tiene fila propia en «Por registrar»: se agrega si está en el plan y aún no lo registra
      const pc=host.querySelector('.pend-card');
      if(pc&&!pc.querySelector('[data-meal-tab="snack"]')&&v8641SlotOn(d,'snack')&&!mealsOn(d).some(m=>m.type==='snack')){
        const html=`<div class="pend-row"><div><div class="meal-tag">${esc(MEAL_TYPES.snack||'Snack')}</div><div class="small"></div></div><div class="pend-btns"><button class="secondary" data-meal-tab="snack">Otra cosa</button></div></div>`;
        const cr=pc.querySelector('[data-meal-tab="cena"]')?.closest('.pend-row');if(cr)cr.insertAdjacentHTML('beforebegin',html);else pc.insertAdjacentHTML('beforeend',html)}
      for(const type of ['almuerzo','snack','cena']){
        const tab=host.querySelector(`.pend-card [data-meal-tab="${type}"]`),row=tab?.closest('.pend-row');if(!row||row.dataset.v8641)continue;
        const s=v8641SlotOn(d,type);if(!s)continue;row.dataset.v8641=1;
        const C=v8641Dish(s.id),R=v8641Plan(s),pes=v8641Pes(R);
        const sm=row.querySelector('.small');if(sm)sm.innerHTML=`<b>${esc(v8641NameOf(s.id,R))}</b><br>${pes.map(x=>{const f=v8633Food(x.id);return (window.v8685Row&&window.v8685Row(x.id,x.g,x.n,d+type))||`${x.g} g ${esc(x.n.toLowerCase())}${esc(v8633Units(f,x.g))}`}).join(' + ')}<br>~${R.k} kcal · ${R.p} g prot`;
        row.querySelector(`[data-quick-confirm="${type}"]`)?.remove();
        tab.textContent='Otra cosa';tab.classList.remove('primary');tab.classList.add('secondary');
        tab.insertAdjacentHTML('beforebegin',`<button class="primary" data-v8641-pz="${type}">⚖️ Pesar</button><button class="secondary" data-v8641-ate="${type}">✓ Lo comí así</button>`);
        // cambiar lo de hoy: snack con botones (uvas / gelatina), comida con una lista; los gramos se recalculan solos
        const pool=v8641Pool(type);if(type==='cena'&&s.id==='caldo')pool.unshift('caldo');
        const pick=type==='snack'?`<div class="v8641-pk">${pool.map(id=>`<button type="button" class="${id===s.id?'on':''}" data-v8641-pick="${type}:${id}">${id==='s_uvas'?'🍇 Uvas':id==='s_gelatina'?'🍮 Gelatina':id==='s_gelauvas'?'🍮+🍇':esc(v8641Dish(id).n)}</button>`).join('')}</div>`
          :`<label class="v8641-pkl">Cambiar plato: <select data-v8641-sel="${type}">${pool.map(id=>`<option value="${esc(id)}"${id===s.id?' selected':''}>${esc(v8641Dish(id).n)}</option>`).join('')}</select></label>`;
        sm?.insertAdjacentHTML('afterend',pick);
        // debajo: si ya tiene todo o qué comprar, y cómo prepararlo
        const G={};R.rows.forEach(r=>G[r.id]=r.g||0);const rec=type==='snack'?[]:v8641Rec(s.id,G);
        row.insertAdjacentHTML('afterend',`<div class="v8641-hx">${v8641Status(d,type)}${rec.length?`<details class="v8633-why v8635"><summary>👨‍🍳 ¿No sabes cómo hacerlo? Ver preparación</summary><div><ol>${rec.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div></details>`:''}</div>`);
      }
      // «Registrar comida» queda escondido: lo normal es pesar lo del plan
      const fl=host.querySelector('.food-log');
      if(fl&&host.querySelector('[data-v8641-pz]')){fl.classList.toggle('v8641-hide',!v8641LogOpen);
        if(!host.querySelector('#v8641LogBtn'))fl.insertAdjacentHTML('beforebegin',`<button type="button" class="secondary" id="v8641LogBtn" data-v8641-log style="width:100%;margin:0 0 12px">${v8641LogOpen?'Ocultar «Registrar comida»':'✏️ Comí algo que no está en el plan'}</button>`)}
    }
    function v8641SetToday(type,id){
      const d=typeof foodDate!=='undefined'?foodDate:today(),W=v8633WeekPlan(),c=v8641Cfg(),day=dayOf(d);if(weekStartStr(d)!==W.ws)return;
      (type==='cena'?W.d:type==='snack'?v8641Snack(W.ws).d:v8641Lunch(W.ws).d)[day]=id;v8633Cfg().week=W;
      if(c.adj?.m)delete c.adj.m[d+type];try{v8641Ajuste()}catch(e){console.error(e)}persist(true);try{renderFood()}catch{}
      toast(`${MEAL_TYPES[type]}: ${v8641Dish(id).n} ✓`);
    }
    document.addEventListener('change',e=>{const b=e.target.closest?.('[data-v8641-sel]');if(b)v8641SetToday(b.dataset.v8641Sel,b.value)});
    document.addEventListener('click',e=>{let b;
      if((b=e.target.closest?.('[data-v8641-pick]'))){e.preventDefault();e.stopPropagation();const [tp,id]=b.dataset.v8641Pick.split(':');v8641SetToday(tp,id);return}
      if(e.target.closest?.('[data-v8641-log]')){e.preventDefault();e.stopPropagation();v8641LogOpen=!v8641LogOpen;try{renderFood()}catch{}if(v8641LogOpen)setTimeout(()=>$('#foodBody .food-log')?.scrollIntoView({behavior:'smooth',block:'start'}),60);return}
      if(e.target.closest?.('.pend-card [data-meal-tab]')){v8641LogOpen=true;$('#foodBody .food-log')?.classList.remove('v8641-hide')}
      if((b=e.target.closest?.('[data-v8641-ate]'))){e.preventDefault();e.stopPropagation();v8641Ate(b.dataset.v8641Ate);return}
      if((b=e.target.closest?.('[data-v8641-pz]'))){e.preventDefault();e.stopPropagation();const type=b.dataset.v8641Pz,d=typeof foodDate!=='undefined'?foodDate:today(),s=v8641SlotOn(d,type);if(!s)return;
        v8633Open(type,null,{date:d,foods:v8641Dish(s.id).foods,cena:type==='snack'?null:s.id});if(type==='almuerzo'&&v8633St){v8633St.restOff=true;v8633Recalc()}
        if(type==='snack'&&v8633St){v8633St.rows=v8641Fixed(s.id).rows;v8633Render()}return}
    },true);
    // «Otra semana» también cambia los almuerzos que faltan
    const _wn8641=v8633WeekNew;
    v8633WeekNew=function(){const r=_wn8641.apply(this,arguments);try{const L=v8641Lunch(),t=today(),pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>Math.random()-.5);let i=0;for(const day of V8641_DAYS){if(addDaysStr(L.ws,day-1)<t)continue;L.d[day]=pool[i++%pool.length]}persist(true)}catch(e){console.error(e)}return r};
    try{v8641Cfg()}catch{}
    document.head.insertAdjacentHTML('beforeend',`<style id="v8641css">
      .v8641-tp{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:9px;margin-bottom:2px;background:rgba(127,127,127,.15)}
      .v8641-tp.a{color:#f5b942}.v8641-tp.s{color:#ff9db5}.v8641-tp.c{color:#8fb3ff}
      .v8633-wd.v8641-cont{border-top:0;padding-top:2px}
      .v8641-st{font-style:normal!important;font-weight:600}.v8641-st.ok{color:var(--green)!important}.v8641-st.half{color:#f5b942!important}.v8641-st.buy{color:#ff8a7a!important}
      .v8641-gh{margin:14px 0 4px;font-size:14px}.v8641-hide{display:none!important}.v8641-pk{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.v8641-pk button{margin:0;padding:6px 10px;font-size:12.5px;opacity:.6}.v8641-pk button.on{opacity:1;border-color:var(--green);color:var(--green)}.v8641-pkl{display:block;margin-top:8px;font-size:12px;color:var(--muted)}.v8641-pkl select{margin-top:4px;width:100%;font-size:13px}.v8641-hx{padding:0 0 10px}.v8641-hs{font-size:13px;padding:8px 10px;border-radius:10px;margin:2px 0 6px;background:rgba(127,127,127,.1)}.v8641-hs.ok{color:var(--green)}.v8641-hs.buy{color:#f5b942}.v8641-hs.q{color:var(--muted)}.v8641-when{margin:4px 0 10px;font-weight:700;font-size:14px}.v8641-mix span:first-child{padding-left:14px}.v8641-mix span:first-child::before{content:'• ';color:var(--muted)}
      .v8641-ib{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}.v8641-ib button{margin:0;padding:3px 9px;min-width:0;font-size:13px}
      .v8641-swf{padding:6px 0 10px;border-bottom:1px solid var(--line)}.v8641-swf small{color:var(--muted)}
      .v8641-nr{display:block;font-size:11px;color:#f5b942}.v8641-sob{color:var(--muted)!important}.v8641-add{display:grid;grid-template-columns:1fr 44px;gap:6px;margin-top:10px}.v8641-add select,.v8641-add input{margin:0;min-width:0}.v8641-add button{margin:0;padding:0}
      .v8641-pan .v8633-rr span:last-child{white-space:nowrap}.v8641-pan .v8633-rr button.mini{margin:0 0 0 6px;padding:2px 8px;min-width:0}
      .v8641-cov{margin-top:12px;font-size:13.5px}.v8641-ci{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.18))}
      .v8641-ci small{color:var(--muted);text-align:right}
      .v8641-hd{display:grid;grid-template-columns:36px 1fr 1fr 1fr;gap:6px;align-items:center;margin:5px 0}.v8641-hd span{font-weight:700;font-size:13px}
      .v8641-hd button{margin:0;padding:7px 4px;font-size:12.5px;opacity:.55}.v8641-hd button.on{opacity:1;border-color:var(--green);color:var(--green)}
    </style>`);
  }
