  /* ===================== v8.6.33 · Comida vuelve: pesar, almuerzo del restaurante, el porqué y cenas de la semana ===================== */
  // Solo app de Jaider (la libre lo trae apagado por MP_PUBLICA/V88_APP). Va al final, justo antes de `initV7();` (después de v8630).
  // Jaider pidió volver a tener Comida con lo de «Pesar comida» (v8622, que se sacó en 8.6.26), pero que cada cantidad diga POR QUÉ
  // (por qué esa meta de calorías, por qué esos gramos). Objetivo: grasa baja siempre mientras gana músculo (recomposición o
  // volumen limpio, nunca un superávit grande). v8626 se encarga de volver a mostrar la pestaña (data.settings.v8633food);
  // el bloqueo por no registrar (v940) sigue apagado y los recordatorios de comidas siguen como estaban.
  // (1) Metas: data.settings.v8633 = {mode:'recomp'|'limpio'|'manual', mine:{…}, last:{tipo:[ids]}, lunchRest, week, weekSeen, ow}.
  //     En recomp/limpio la meta (data.settings.nutritionGoals) se calcula con el último peso: Mifflin-St Jeor × 1,55
  //     (−10 % recomp / +5 % limpio) y proteína 2,2 / 1,8 g por kg. Guardar a mano «🎯 Metas diarias» pasa a 'manual'.
  // (2) Pesar (#v8633, desayuno/cena/snack): igual que v8622 y cada fila trae «¿Por qué N g?» (`why`), y arriba «¿Por qué
  //     N kcal en esta comida?». Guarda `pesada:[{id,n,g,k,p}]` como antes (lee las comidas pesadas de 8.6.22–8.6.25).
  // (3) Almuerzo del restaurante (no controla la cantidad, sí qué come): se eligen los platos (del menú del día si está en
  //     data.restaurantMenu, o la lista típica V8633_REST con porciones de restaurante) + «el plato vino poco/normal/mucho»;
  //     la app estima kcal/proteína, aconseja qué dejar/pedir y la cena se ajusta sola. Guarda `rest:{keys,scale}`.
  // (4) Cenas de la semana (económicas, V8633_CENAS): plan Lun–Dom en settings.v8633.week {ws,d:{1..7:id}}; tarjeta en Comida,
  //     se abre sola una vez al empezar la semana (weekSeen); 🔄 cambia un día, ⚖️ abre Pesar con esa cena, 🛒 lista de compras.
  const V8633_ON=!(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)&&(typeof V88_APP==='undefined'||V88_APP==='j');
  const V8633_SPLIT={desayuno:25,almuerzo:35,snack:10,cena:30};
  const V8633_BODY={h:170,age:20,kg:70,act:1.55}; // 1,70 m, 20 años; 70 kg solo si no hay peso registrado
  // [id, nombre, kcal, prot, carb, grasa, rol, unidad?, gramos por unidad?, gramos por defecto (V/G/F), máximo sugerido (g)]
  const V8633_DB=[
    ['arroz','Arroz blanco (casero, con aceite)',145,2.6,28,2.5,'C'],
    ['huevo','Huevo cocido',155,12.6,1.1,10.6,'P','huevo',50,0,200],
    ['huevofrito','Huevo frito o revuelto (con aceite)',196,13.6,.8,15,'P','huevo',50,0,200],
    ['leche','Leche semidescremada (ml)',46,3.2,4.8,1.6,'F','vaso',250,250],
    ['pan','Pan tajado blanco',260,9,48,3.5,'C','tajada',27],
    ['panint','Pan tajado integral',250,12,43,3.5,'C','tajada',28],
    ['frijol','Fríjoles cocidos (solos)',127,8.7,23,.5,'C'],
    ['frijolant','Fríjoles antioqueños (preparados)',151,6,21,5,'C'],
    ['arepa','Arepa redonda de maíz',220,3,49,1,'C','arepa',90],
    ['papa','Papa cocida',87,1.9,20,.1,'C','papa',150],
    ['papaaire','Papa en freidora de aire',125,2.6,24,2.5,'C'],
    ['platano','Plátano maduro (horno/freidora)',122,1.3,32,.4,'C'],
    ['patacon','Patacón',260,1.5,38,12,'C'],
    ['fideos','Fideos instantáneos (paquete)',446,9,60,18,'F','paquete',80,80],
    ['pollo','Pechuga de pollo cocida',165,31,0,3.6,'P'],
    ['pollopierna','Pierna/contramuslo de pollo (sin hueso)',215,26,0,12,'P'],
    ['pollomolido','Pollo molido cocido',190,23,0,10,'P'],
    ['sardina','Sardinas en salsa de tomate',186,21,.7,10.5,'P','sardina',85,0,255],
    ['atun','Atún en agua (escurrido)',116,26,0,.8,'P','lata',120],
    ['atunac','Atún en aceite (escurrido)',198,29,0,8,'P','lata',120],
    ['cerdo','Cerdo (lomo/filete) cocido',200,28,0,9,'P'],
    ['costilla','Costilla de cerdo',290,25,0,21,'P'],
    ['molida','Carne molida cocida',250,26,0,15,'P'],
    ['res','Carne de res magra cocida',215,27,0,11,'P'],
    ['pescado','Pescado (tilapia/bagre) cocido',130,26,0,3,'P'],
    ['chorizo','Chorizo antioqueño',250,14,3,20,'F','chorizo',63,63],
    ['queso','Queso campesino',270,18,3,21,'P','tajada',30,0,90],
    ['mozzarella','Queso mozzarella',300,22,2,22,'P','tajada',20,0,60],
    ['chocolate','Chocolate de mesa (pastilla)',480,4,80,16,'F','pastilla',25,25],
    ['aguapanela','Aguapanela (ml)',50,0,13,0,'F','vaso',250,250],
    ['jugo','Jugo natural con azúcar (ml)',45,.3,11,0,'F','vaso',300,300],
    ['postre','Postre (porción)',300,4,45,11,'F','porción',60,60],
    ['hogao','Hogao',90,1.5,8,6,'G','cucharada',15,30],
    ['ensalada','Ensalada / tomate (solo sal)',20,1,4,.2,'V',null,null,100],
    ['verduras','Verduras cocidas',35,2,7,.3,'V',null,null,100],
    ['caldo','Caldo / sopa (plato, sin la presa)',40,2.5,5,1.2,'F','plato',350,350],
    ['lentejas','Lentejas cocidas',116,9,20,.4,'C'],
    ['pasta','Pasta / espagueti cocido',158,5.8,31,.9,'C'],
    ['yuca','Yuca cocida',130,1.2,31,.3,'C'],
    ['avena','Avena en hojuelas (cruda)',380,13,67,7,'C'],
    ['uvas','Uvas',69,.7,18,.2,'C'],
    ['mandarina','Mandarina',53,.8,13,.3,'C','mandarina',90],
    ['manzana','Manzana',52,.3,14,.2,'C','manzana',180],
    ['banano','Banano',89,1.1,23,.3,'C','banano',120],
    ['papaya','Papaya / piña',45,.5,11,.2,'C'],
    ['gelatina','Gelatina cero',8,1.5,.5,0,'F','vaso',120,120],
    ['croissant','Croissant',406,8,46,21,'C','croissant',60],
    ['clara','Clara de huevo',52,11,.7,.2,'P','clara',33],
    ['whey','Proteína en polvo',400,80,8,6,'P','scoop',30,0,60],
    ['yogur','Yogur griego natural',97,9,4,5,'P'],
    ['aguacate','Aguacate',160,2,8.5,14.7,'G',null,null,50],
    ['aceite','Aceite',884,0,0,100,'G','cucharada',13,5],
    ['mani','Mantequilla de maní',588,25,20,50,'G','cucharada',16,16],
  ].map(a=>({id:a[0],n:a[1],k:a[2],p:a[3],c:a[4],f:a[5],r:a[6],u:a[7]||'',ug:a[8]||0,dg:a[9]||0,mx:a[10]||400}));
  const V8633_ROLE={P:'🍗 Proteína',C:'🍚 Carbohidrato',V:'🥗 Verdura',G:'🥑 Grasa',F:'📌 Fijo'};
  // Almuerzo del restaurante: porción típica servida (g, ya cocida). Orden = prioridad al reconocer el texto del menú
  // (postre antes que arroz por «arroz con leche»). [id, alimento, gramos, nombre, palabras clave, grupo]
  const V8633_REST=[
    ['postre','postre',60,'Postre',/postre|arroz con leche|gelatin|torta|dulce|flan|natilla/,'Otros'],
    ['jugo','jugo',300,'Jugo / limonada con azúcar',/jugo|limonad|refresc|gaseos|bebida/,'Bebida'],
    ['sopa','caldo',250,'Sopa del día',/sopa|crema|consom|sancoch|ajiaco|mondongo|caldo/,'Otros'],
    ['pollo','pollopierna',120,'Pollo (presa)',/pollo|pechug|muslo|alas?\b/,'Proteína'],
    ['pescado','pescado',130,'Pescado',/pescad|tilapi|bagre|mojarra|salm|trucha/,'Proteína'],
    ['molida','molida',100,'Carne molida / albóndigas',/molid|albond|hamburgu/,'Proteína'],
    ['cerdo','cerdo',110,'Cerdo',/cerdo|lomo|chuleta|costill|tocin|chicharr|lechona/,'Proteína'],
    ['res','res',110,'Carne de res',/\bres\b|carne|bistec|sobrebarriga|posta|asado|sudado|goulash/,'Proteína'],
    ['huevo','huevofrito',100,'Huevo (2)',/huevo/,'Proteína'],
    ['frijol','frijolant',150,'Fríjoles',/fri[js]ol/,'Carbohidrato'],
    ['lentejas','lentejas',150,'Lentejas / garbanzos',/lentej|garbanz|arveja/,'Carbohidrato'],
    ['pasta','pasta',150,'Pasta / espagueti',/pasta|espag|spag|fideo|macarr/,'Carbohidrato'],
    ['arroz','arroz',150,'Arroz',/arroz/,'Carbohidrato'],
    ['patacon','patacon',90,'Patacón',/patac/,'Carbohidrato'],
    ['maduro','platano',100,'Maduro',/maduro|platano|plátano/,'Carbohidrato'],
    ['papa','papa',120,'Papa',/papa/,'Carbohidrato'],
    ['yuca','yuca',120,'Yuca',/yuca/,'Carbohidrato'],
    ['arepa','arepa',60,'Arepa pequeña',/arepa/,'Carbohidrato'],
    ['ensalada','ensalada',80,'Ensalada',/ensalad|verdur|tomate|lechug|repollo/,'Verdura'],
    ['aguacate','aguacate',40,'Aguacate (tajada)',/aguacat/,'Verdura'],
  ].map(a=>({id:a[0],f:a[1],g:a[2],n:a[3],kw:a[4],grp:a[5]}));
  const V8633_OTHER={k:150,p:4}; // algo del menú que no reconoce
  // Cenas económicas con lo que hay en casa. why = por qué es buena opción.
  const V8633_CENAS=[
    {id:'arrozhuevo',n:'Arroz con huevos revueltos y ensalada',foods:['arroz','huevofrito','ensalada'],why:'El huevo es de la proteína más barata que hay y cada uno da ~6 g; la ensalada llena sin calorías.'},
    {id:'lentejas',n:'Lentejas con arroz y huevo cocido',foods:['lentejas','arroz','huevo','ensalada'],why:'Lenteja + arroz se completan como proteína y es lo más barato por gramo; el huevo completa lo que falta.'},
    {id:'sardina',n:'Arroz con sardinas en tomate y ensalada',foods:['arroz','sardina','ensalada'],why:'Una lata grande alcanza para dos cenas y trae omega 3.'},
    {id:'pierna',n:'Pierna de pollo en freidora, papa y ensalada',foods:['pollopierna','papaaire','ensalada'],why:'La pierna/contramuslo cuesta menos que la pechuga y en la freidora no necesita aceite.'},
    {id:'frijol',n:'Fríjoles con arroz y huevo',foods:['frijolant','arroz','huevo'],why:'Casero y llenador; el fríjol también aporta proteína, por eso el huevo va justo.'},
    {id:'atun',n:'Pasta con atún y tomate',foods:['pasta','atun','ensalada'],why:'El atún en agua es casi pura proteína: mucha proteína por pocas calorías.'},
    {id:'molida',n:'Arroz con carne molida y verduras',foods:['arroz','molida','verduras'],why:'La molida rinde y se cocina rápido; con verduras el plato se ve grande sin sumar mucho.'},
    {id:'arepa',n:'Arepa con huevos y queso',foods:['arepa','huevo','queso'],why:'Cena rápida y barata para los días que llegas cansado.'},
    {id:'caldo',n:'Caldo con papa y huevos',foods:['caldo','papa','huevo'],why:'Liviana y caliente, buena para el día de descanso.'},
    {id:'pollomol',n:'Pollo molido con papa en freidora y ensalada',foods:['pollomolido','papaaire','ensalada'],why:'El pollo molido suele ser más barato que la pechuga entera y es igual de rendidor.'},
  ];
  // Crudo ≈ cocido × factor (para la lista de compras)
  const V8633_RAW={arroz:[1/2.8,'g de arroz crudo'],lentejas:[1/2.5,'g de lentejas crudas'],frijolant:[1/2.3,'g de fríjol crudo'],frijol:[1/2.3,'g de fríjol crudo'],pasta:[1/2.3,'g de pasta cruda'],pollopierna:[1.6,'g de pierna con hueso'],pollo:[1.35,'g de pechuga cruda'],pollomolido:[1.3,'g de pollo molido crudo'],molida:[1.3,'g de carne molida cruda'],papaaire:[1.15,'g de papa cruda'],papa:[1,'g de papa']};
  let v8633St=null,v8633Week=null;

  function v8633Cfg(){data.settings=data.settings||{};const c=data.settings.v8633=data.settings.v8633||{};c.mine=c.mine||{};c.last=c.last||{};c.ow=c.ow||{};return c}
  const v8633Norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const v8633R5=g=>Math.max(0,Math.round(g/5)*5);
  const v8633R50=x=>Math.round(x/50)*50;
  const v8633Of=(f,g)=>({k:f.k*g/100,p:f.p*g/100});
  const v8633N=x=>String(Math.round(x*10)/10).replace('.',',');

  // ---------- Metas: por qué esa meta ----------
  function v8633Weights(){return [...(data.bodyWeights||[])].filter(w=>Number(w.kg)>0&&w.date).sort((a,b)=>a.date.localeCompare(b.date))}
  function v8633Calc(){
    const ws=v8633Weights(),last=ws[ws.length-1],W=Number(last?.kg)||V8633_BODY.kg,{h,age,act}=V8633_BODY;
    const bmr=10*W+6.25*h-5*age+5,tdee=bmr*act,mode=v8633Cfg().mode||'recomp';
    const fac=mode==='limpio'?1.05:.9,pk=mode==='limpio'?1.8:2.2;
    const kcal=v8633R50(tdee*fac),protein=Math.round(W*pk/5)*5,fat=Math.round(W*.8);
    const carb=Math.max(0,Math.round((kcal-protein*4-fat*9)/4));
    // Tendencia: peso de hace 2–5 semanas contra el último
    let trend=null;
    if(last){const old=ws.filter(w=>w.date<=addDaysStr(last.date,-14)&&w.date>=addDaysStr(last.date,-35)).pop();
      if(old){const wk=Math.max(1,(parseD(last.date)-parseD(old.date))/864e5/7);trend={pct:(last.kg-old.kg)/old.kg*100/wk,kg:(last.kg-old.kg)/wk,from:old,to:last}}}
    return {W,hasW:!!last,wDate:last?.date||'',bmr:Math.round(bmr),tdee:Math.round(tdee),mode,fac,pk,kcal,protein,fat,carb,trend};
  }
  function v8633ApplyGoals(){
    const c=v8633Cfg();if(c.mode==='manual')return;
    const C=v8633Calc(),g=data.settings.nutritionGoals||{};
    if(Number(g.kcal)!==C.kcal||Number(g.protein)!==C.protein){data.settings.nutritionGoals={kcal:C.kcal,protein:C.protein};try{persist(true)}catch{}}
  }
  function v8633Init(){
    const c=v8633Cfg();if(c.init)return;
    const g=data.settings.nutritionGoals||{},old=data.settings.v8622||{};
    // Si la meta era la de 8.6.22 (2400/140) o no había, pasa a calculada; si Jaider puso otra, se respeta.
    c.mode=(!g.kcal&&!g.protein)||(Number(g.kcal)===2400&&Number(g.protein)===140)?'recomp':'manual';
    c.prevGoals=g.kcal||g.protein?{...g}:null;
    if(old.mine)c.mine={...old.mine,...c.mine};if(old.last)c.last={...old.last,...c.last};
    if(c.lunchRest===undefined)c.lunchRest=true;
    c.init=Date.now();try{persist(true)}catch{}
    v8633ApplyGoals();
  }
  function v8633GoalWhyHtml(){
    const C=v8633Calc(),c=v8633Cfg(),G=goals(),man=c.mode==='manual';
    const pct=C.mode==='limpio'?'+5 %':'−10 %';
    let tr='';
    if(C.trend){const t=C.trend,p=t.pct,sp=`${v8633N(Math.abs(t.kg))} kg por semana (${v8633N(Math.abs(p))} %)`;
      if(C.mode==='limpio'&&p>.5)tr=`⚠️ Estás subiendo ${sp}: más rápido de lo que el músculo puede crecer, así que parte es grasa. Baja ~150 kcal o pasa a Recomposición.`;
      else if(C.mode!=='limpio'&&p<-.75)tr=`⚠️ Estás bajando ${sp}: muy rápido, así se arriesga músculo. Sube ~150 kcal.`;
      else if(C.mode!=='limpio'&&p>.25)tr=`Estás subiendo ${sp}. Si la cintura también sube, baja ~150 kcal.`;
      else tr=`Tu peso va ${p<0?'bajando':'subiendo'} ${sp}: va bien para lo que buscas.`;}
    return `<details class="card fold-card v8633-goal"${c.ow.__g?' open':''} data-v8633-ow="__g"><summary><strong>🧮 Por qué ${G.kcal||C.kcal} kcal y ${G.protein||C.protein} g de proteína</strong></summary>
      <div class="seg2 v8633-mode">${[['recomp','Recomposición'],['limpio','Volumen limpio'],['manual','Mis números']].map(([k,l])=>`<button type="button" class="${c.mode===k?'on':''}" data-v8633-mode="${k}">${l}</button>`).join('')}</div>
      <ol class="v8633-steps">
        <li><b>Lo que gastas en un día.</b> Con tu peso (${v8633N(C.W)} kg${C.hasW?`, del ${esc(C.wDate)}`:', estimado: registra tu peso en Cuerpo'}), 1,70 m y 20 años, la fórmula de Mifflin-St Jeor da <b>${C.bmr} kcal</b> solo por estar vivo. Por 6 entrenos de pesas a la semana se multiplica × 1,55 → <b>≈ ${C.tdee} kcal</b>. Ese es tu mantenimiento: comiendo eso, ni subes ni bajas.</li>
        <li><b>Por qué esa meta.</b> El músculo crece despacio (unos 0,25–0,5 kg al mes con tu experiencia) y para eso no hace falta comer de más: lo que te comas por encima de lo que el músculo usa se guarda como grasa. Como quieres <b>grasa baja siempre</b>, ${C.mode==='limpio'?`en volumen limpio solo se pone un 5 % encima (${pct}) → <b>${C.kcal} kcal</b>: lo justo para construir sin engordar.`:`en recomposición se come un 10 % por debajo (${pct}) → <b>${C.kcal} kcal</b>: el cuerpo saca de la grasa lo que falta y el entreno pesado + la proteína alta le dicen que guarde y construya músculo.`} Pasarte de ese número muchos días = más grasa, no más músculo.</li>
        <li><b>Proteína ${C.protein} g</b> = ${v8633N(C.pk)} g × ${v8633N(C.W)} kg. Los análisis que juntan muchos estudios ven que el beneficio para el músculo se aplana alrededor de 1,6 g/kg y llega hasta ~2,2 g/kg; ${C.mode==='limpio'?'comiendo un poco por encima del mantenimiento 1,8 g/kg es suficiente.':'comiendo por debajo del mantenimiento conviene el extremo alto (2,2) para no perder músculo.'}</li>
        <li><b>Grasa mínimo ${C.fat} g</b> (0,8 g por kg) para las hormonas; <b>carbohidratos ≈ ${C.carb} g</b>: todo lo demás, que es la energía para entrenar pesado.</li>
        <li><b>Repartido en el día:</b> desayuno 25 %, almuerzo 35 % (el del restaurante, que es el plato grande), snack 10 % y cena 30 %. Así cada comida trae ~${Math.round(C.protein*.3)} g de proteína (0,4–0,55 g/kg por comida, 3–4 veces al día, es lo que mejor aprovecha el músculo).</li>
      </ol>
      ${man?`<p class="small">Estás con <b>tus números</b> (${G.kcal} kcal · ${G.protein} g). Lo calculado para recomposición sería ${v8633R50(C.tdee*.9)} kcal · ${Math.round(C.W*2.2/5)*5} g.</p>`:`<p class="small">Se recalcula solo cuando registras tu peso. Si prefieres poner tú los números, usa «Mis números» o «🎯 Metas diarias».</p>`}
      ${tr?`<p class="v8633-trend">${tr}</p>`:'<p class="small">Para saber si vas bien: pésate 2–3 veces por semana y mírate la cintura cada 2 semanas. Si la cintura sube, baja 100–150 kcal.</p>'}
    </details>`;
  }

  // ---------- Pesar ----------
  function v8633Foods(){const mine=Object.entries(v8633Cfg().mine).map(([id,x])=>({id:'m_'+id,mine:1,u:'',ug:0,dg:0,c:0,f:0,mx:400,...x}));return mine.concat(V8633_DB)}
  const v8633Food=id=>v8633Foods().find(x=>x.id===id);
  // Presupuesto de la comida: lo que queda del día repartido entre esta comida y las que faltan.
  function v8633Budget(type,date,skipId){
    const G=goals(),C=G.kcal&&G.protein?null:v8633Calc(),K=G.kcal||C.kcal,P=G.protein||C.protein;
    const ms=mealsOn(date).filter(m=>m.id!==skipId);
    const est=(m,v,T)=>Number(v)>0?Number(v):T*(V8633_SPLIT[m.type]||10)/100;
    const usedK=ms.reduce((n,m)=>n+est(m,m.kcal,K),0),usedP=ms.reduce((n,m)=>n+est(m,m.protein,P),0);
    const pend=['desayuno','almuerzo','snack','cena'].filter(t=>t===type||!ms.some(m=>m.type===t));
    const tot=pend.reduce((n,t)=>n+V8633_SPLIT[t],0)||1,sh=V8633_SPLIT[type]/tot;
    const remK=Math.max(0,K-usedK),remP=Math.max(0,P-usedP);
    let k=remK*sh,p=remP*sh,cap=false;
    if(type==='snack'&&(k>K*.15||p>P*.2)){k=Math.min(k,K*.15);p=Math.min(p,P*.2);cap=true}
    const estN=ms.filter(m=>!(Number(m.kcal)>0)).length;
    return {k:Math.round(k),p:Math.round(p),remK,remP,usedK,K,P,usedP,estN,ms,pend,sh,type,cap};
  }
  function v8633BudgetWhy(B){
    const by=B.ms.map(m=>`${esc(MEAL_TYPES[m.type]||m.type)} ${Math.round(Number(m.kcal)||B.K*(V8633_SPLIT[m.type]||10)/100)}${Number(m.kcal)>0?'':' (estimado)'}`).join(' · ');
    const sp=B.pend.map(t=>`${MEAL_TYPES[t]} ${V8633_SPLIT[t]} %`).join(' + ');
    return `<p>Tu meta del día es <b>${B.K} kcal</b> y <b>${B.P} g</b> de proteína (abajo en «🧮 Por qué» está de dónde sale).</p>
      <p>${B.ms.length?`Antes de esta comida ya llevas <b>${Math.round(B.usedK)} kcal</b> (${by}). Te quedan <b>${Math.round(B.remK)} kcal</b> y ${Math.round(B.remP)} g de proteína.`:`Aún no registras nada este día: tienes las <b>${B.K} kcal</b> completas.`}</p>
      <p>Faltan: ${sp}. A ${esc((MEAL_TYPES[B.type]||'').toLowerCase())} le toca el ${Math.round(B.sh*100)} % de lo que queda → <b>${B.k} kcal · ${B.p} g</b>. Si comes más ahora, a lo que falta le toca menos (y al revés), para que el día cierre en tu meta.${B.cap?' Un snack no pasa del 15 % del día, para no quitarle a la cena.':''}</p>`;
  }
  // Reparte gramos y dice por qué: verduras/grasas/fijos con su porción; proteínas hasta la proteína de la comida (máx. 60 % de
  // sus kcal); carbohidratos con lo que sobra. 3 pasadas: la proteína de los carbohidratos baja lo que deben poner las proteínas.
  function v8633PlanRows(rowsIn,B){
    const rows=rowsIn.map(r=>({...r,f:v8633Food(r.id)})).filter(r=>r.f);
    const snapP=(f,g)=>f.ug?Math.max(f.ug,Math.round(g/f.ug)*f.ug):v8633R5(g);
    for(const r of rows)if(!r.manual&&'VGF'.includes(r.f.r))r.g=r.f.dg||r.f.ug||100;
    let k0=0,p0=0;
    for(const r of rows)if(r.manual||'VGF'.includes(r.f.r)){const o=v8633Of(r.f,r.g);k0+=o.k;p0+=o.p}
    const Ps=rows.filter(r=>!r.manual&&r.f.r==='P'),Cs=rows.filter(r=>!r.manual&&r.f.r==='C');
    let carbP=0,k=k0,p=p0,needP=0,left=0,capK=0;
    for(let it=0;it<3;it++){
      k=k0;p=p0;
      if(Ps.length){
        needP=Math.max(B.p-p0-carbP,Ps.length*6);capK=Math.max(0,B.k*.6);
        for(const r of Ps){
          let g=(needP/Ps.length)/(r.f.p/100);r.capK=false;r.capM=false;
          if(g*r.f.k/100>capK/Ps.length){g=(capK/Ps.length)/(r.f.k/100);r.capK=true}
          if(g>(r.f.mx||400))r.capM=true;
          r.gRaw=(needP/Ps.length)/(r.f.p/100);r.g=Math.min(snapP(r.f,Math.min(g,r.f.mx||400)),r.f.mx||400);const o=v8633Of(r.f,r.g);k+=o.k;p+=o.p;
        }
      }
      carbP=0;
      if(Cs.length){
        left=Math.max(0,B.k-k);
        for(const r of Cs){const gc=Math.min((left/Cs.length)/(r.f.k/100),600);r.g=r.f.ug&&gc>0?Math.max(r.f.ug,Math.round(gc/r.f.ug)*r.f.ug):v8633R5(gc);const o=v8633Of(r.f,r.g);k+=o.k;p+=o.p;carbP+=o.p}
      }
    }
    for(const r of rows){
      const f=r.f,o=v8633Of(f,r.g||0),kk=Math.round(o.k),g=Math.round(r.g||0);
      if(r.manual||r.lock)r.why=`Esta cantidad la pusiste tú${r.lock?' (🔒 fija)':''}: ${kk} kcal y ${Math.round(o.p)} g de proteína. Lo demás se acomoda alrededor para no pasar las ${B.k} kcal de esta comida.`;
      else if(f.r==='V')r.why=`Porción fija de ${g} g: son solo ${kk} kcal y la fibra te llena. No se recorta porque casi no suma; si tienes hambre, sirve más de esto.`;
      else if(f.r==='G')r.why=`Va en poquito porque la grasa es lo que más calorías tiene: ${f.k} kcal por 100 g, así que ${g} g ya son ${kk} kcal.`;
      else if(f.r==='F')r.why=`Se cuenta la porción normal (${f.ug?`1 ${f.u}`:g+' g'}) = ${kk} kcal, porque viene así. Lo que se ajusta son los demás alimentos.`;
      else if(f.r==='P'){
        const share=needP/Math.max(1,Ps.length),raw=Math.round(r.gRaw||g),cut=g<raw-5;
        r.why=`Esta comida debe darte ~${B.p} g de proteína${p0>=1||carbP>=1?` (${[p0>=1?`lo fijo ya pone ${Math.round(p0)} g`:'',carbP>=1?`los carbohidratos ~${Math.round(carbP)} g`:''].filter(Boolean).join(' y ')})`:''}. ${Ps.length>1?`Se reparte entre ${Ps.length} proteínas: `:''}${esc(f.n.replace(/\s*\(.*\)$/,''))} debe poner ~${Math.round(share)} g y tiene ${v8633N(f.p)} g por cada 100 g → ${Math.round(share)} ÷ ${String(Math.round(f.p)/100).replace('.',',')} ≈ ${raw} g.`
          +(cut?` Se deja en ${g} g${esc(v8633Units(f,g))} porque ${r.capK?'la proteína no debe pasar del 60 % de las calorías de esta comida (así queda espacio para el carbohidrato, que es tu energía)':`${f.mx} g es el máximo razonable por comida`}; lo que falta lo completan las otras comidas del día.`:f.ug?` Redondeado a${esc(v8633Units(f,g)).replace(' ≈','')}.`:'');
      }else if(f.r==='C'){
        r.why=left>0?`Después de la proteína y lo fijo quedan ~${Math.round(left)} kcal de esta comida para carbohidratos${Cs.length>1?`, repartidas entre ${Cs.length}`:''}. ${esc(f.n.replace(/\s*\(.*\)$/,''))} tiene ${f.k} kcal por 100 g → ${Math.round(left/Cs.length)} ÷ ${String(f.k/100).replace(".",",")} ≈ ${r.f.ug?`${Math.round(left/Cs.length/(f.k/100))} g → redondeado a${esc(v8633Units(f,g)).replace(' ≈','')} (${g} g)`:g+' g'}. Es tu energía para entrenar; más que esto te saca de la meta del día y lo que sobra se guarda como grasa.`
          :`No quedan calorías para carbohidrato en esta comida: con lo demás ya llegas a lo que le toca. Si te quedas con hambre, sube la verdura o la ensalada.`;
      }
      delete r.capK;delete r.capM;delete r.gRaw;
    }
    return {rows:rows.map(({f,...r})=>r),k:Math.round(k),p:Math.round(p)};
  }
  function v8633Plan(){
    const S=v8633St,B=v8633Budget(S.type,S.date,S.editId);S.B=B;
    const R=v8633PlanRows(S.rows,B);S.rows=R.rows;return {k:R.k,p:R.p};
  }
  function v8633Tot(){let k=0,p=0;for(const r of v8633St.rows){const f=v8633Food(r.id);if(!f)continue;const o=v8633Of(f,r.g||0);k+=o.k;p+=o.p}return {k:Math.round(k),p:Math.round(p)}}
  function v8633Units(f,g){if(!f.ug||!g)return '';const n=Math.round(g/f.ug*10)/10;return ` ≈ ${String(n).replace('.',',')} ${f.u}${n===1?'':(/[aeiou]$/.test(f.u)?'s':'es')}`}

  function v8633Bar(lab,before,meal,goal,u){
    before=Math.round(before);meal=Math.round(meal);const tot=before+meal,sc=Math.max(goal,tot)||1,pc=x=>Math.max(0,x/sc*100);
    const over=Math.max(0,tot-goal),mIn=Math.max(0,meal-Math.max(0,before+meal-goal)-Math.max(0,before-goal)),bIn=Math.min(before,goal);
    const rest=goal-tot;
    return `<div class="v8633-bar"><div class="v8633-bh"><span>${lab}</span><b>${tot} / ${goal} ${u}</b></div>
      <div class="v8633-tr"><i class="b" style="width:${pc(bIn)}%"></i><i class="m" style="width:${pc(mIn)}%"></i><i class="o" style="width:${pc(over)}%"></i>${over?`<em style="left:${pc(goal)}%"></em>`:''}</div>
      <div class="v8633-bs"><span>Antes ${before} · esta comida +${meal}</span><span class="${rest<0?'ov':rest===0?'ok':''}">${rest>0?`Faltan ${rest} ${u}`:rest===0?'Meta cumplida':`Te pasas ${-rest} ${u}`}</span></div></div>`;
  }
  function v8633Redist(fn,id,how){
    const S=v8633St,prev={};S.rows.forEach(r=>{prev[r.id]=Number(r.g)||0});
    fn();S.rows.forEach(r=>{if(!r.lock)r.manual=false});v8633Plan();
    S.chg=Object.keys(prev).length&&(how==='del'||S.rows.length>1)?{id,how,prev}:null;
  }
  function v8633ChgHtml(){
    const S=v8633St,c=S.chg;if(!c)return '';const f=v8633Food(c.id);if(!f)return '';
    const L=S.rows.filter(r=>r.id!==c.id&&c.prev[r.id]!==undefined).map(r=>{const d=Math.round((r.g||0)-c.prev[r.id]);return d?`${esc(v8633Food(r.id)?.n||'')} <b>${d<0?'−':'+'}${Math.abs(d)} g</b>`:''}).filter(Boolean);
    if(c.how==='add'){const r=S.rows.find(x=>x.id===c.id);return `<div class="v8633-chg">Para meter <b>${esc(f.n)}</b> (${Math.round(r?.g||0)} g) sin pasarte: ${L.length?L.join(' · '):'no hubo que bajar nada'}.</div>`}
    return `<div class="v8633-chg">Quitaste <b>${esc(f.n)}</b>: ${L.length?L.join(' · '):'lo demás queda igual'}.</div>`;
  }
  const v8633Det=(id,sum,body,cls='')=>`<details class="v8633-why ${cls}" data-v8633-ow="${esc(id)}"${v8633St?.ow?.[id]?' open':''}><summary>${sum}</summary><div>${body}</div></details>`;

  // ---------- Almuerzo del restaurante ----------
  const v8633IsRest=S=>S.type==='almuerzo'&&v8633Cfg().lunchRest!==false&&!S.restOff;
  function v8633RestMatch(t){const n=v8633Norm(t);return V8633_REST.find(x=>x.kw.test(n))||null}
  function v8633RestItem(key){
    if(key.startsWith('g:')){const x=V8633_REST.find(y=>y.id===key.slice(2));if(!x)return null;const f=v8633Food(x.f);return {key,n:x.n,f,g:x.g,grp:x.grp,id:x.id}}
    const t=key.slice(2),x=v8633RestMatch(t);
    if(x){const f=v8633Food(x.f);return {key,n:t,f,g:x.g,grp:x.grp,id:x.id,as:x.n}}
    return {key,n:t,f:null,g:0,grp:'Otros',other:true};
  }
  function v8633RestTot(keys,scale){
    let k=0,p=0;const L=keys.map(v8633RestItem).filter(Boolean).map(x=>{const o=x.f?v8633Of(x.f,x.g*scale):{k:V8633_OTHER.k*scale,p:V8633_OTHER.p*scale};k+=o.k;p+=o.p;return {...x,k:Math.round(o.k),p:Math.round(o.p)}});
    return {L,k:Math.round(k),p:Math.round(p)};
  }
  function v8633RestTips(T,B){
    const tips=[],has=g=>T.L.some(x=>x.grp===g),carbs=T.L.filter(x=>x.grp==='Carbohidrato');
    const prot=T.L.filter(x=>x.grp==='Proteína').reduce((n,x)=>n+x.p,0);
    if(!T.L.length){
      const ideal=v8633RestTot(['g:pollo','g:arroz','g:frijol','g:ensalada'],1);
      tips.push(`El plato que mejor te sirve: <b>proteína + ensalada + arroz + un acompañante</b> (fríjol, maduro o papa). Por ejemplo pollo, arroz, fríjoles y ensalada ≈ <b>${ideal.k} kcal · ${ideal.p} g</b> de proteína; a este almuerzo le tocan ~${B.k} kcal · ${B.p} g.`);
      return tips;
    }
    if(!has('Proteína'))tips.push(`🍗 <b>Pide la proteína</b> (carne, pollo o pescado): da ~25–30 g de los ${B.p} g que este almuerzo debe darte. Sin ella la cena tendría que cargar todo.`);
    else if(prot<B.p*.6)tips.push(`🍗 La proteína del plato da ~${prot} g de ${B.p}. Si hay huevo o un segundo acompañante con proteína (fríjol, lentejas), te acerca; si no, la cena lo completa.`);
    if(!has('Verdura'))tips.push(`🥗 <b>Agrega la ensalada:</b> 80 g son ~16 kcal y te llenan, así aguantas sin picar.`);
    const over=T.k-B.k;
    if(over>B.k*.1&&carbs.length){
      const big=[...carbs].sort((a,b)=>b.k-a.k)[0];
      tips.push(`⚖️ Así te pasas ~${over} kcal de lo que le toca al almuerzo. ${carbs.length>=2?`Tienes ${carbs.length} carbohidratos: deja uno — el que más pesa es <b>${esc(big.n)}</b> (~${big.k} kcal).`:`Deja la mitad de <b>${esc(big.n)}</b> (~${Math.round(big.k/2)} kcal menos).`} Si te lo comes igual, no pasa nada: la cena baja sola para que el día cierre en tu meta.`);
    }else if(over>B.k*.1)tips.push(`⚖️ Te pasas ~${over} kcal de lo que le toca al almuerzo; la cena baja sola para compensar.`);
    if(T.L.some(x=>x.id==='jugo'))tips.push(`🥤 El jugo con azúcar son ~${T.L.find(x=>x.id==='jugo').k} kcal sin proteína. Con té o agua te las ahorras para la cena.`);
    if(T.L.some(x=>x.id==='postre'))tips.push(`🍮 El postre son ~${T.L.find(x=>x.id==='postre').k} kcal casi sin proteína: si lo comes, que sea de vez en cuando.`);
    if(T.L.some(x=>x.other))tips.push(`❔ Lo que no reconocí lo cuento como ~${V8633_OTHER.k} kcal cada uno (una porción de acompañante).`);
    if(!tips.length||over<=B.k*.1&&has('Proteína')&&has('Verdura'))tips.unshift(`✅ Buen plato: proteína, verdura y ${carbs.length||'sin'} carbohidrato${carbs.length===1?'':'s'}, dentro de lo que le toca.`);
    return tips;
  }
  function v8633RestHtml(S,B){
    const T=v8633RestTot(S.rs,S.scale),md=typeof menuDay==='function'?menuDay(S.date,'almuerzo'):null,on=k=>S.rs.includes(k);
    const after=v8633RestAfter(S,T);
    let pick='';
    if(md){
      pick=MENU_COMPONENTS.filter(c=>(md[c]||[]).length).map(c=>`<div class="v8633-grp"><div class="comp-name">${esc(c)}</div><div class="v8633-chips">${md[c].map(o=>{const k='m:'+o,x=v8633RestItem(k);return `<button class="fchip ${on(k)?'on':''}" data-v8633-rs="${esc(k)}">${esc(o)}${x.other?' ❔':''}</button>`}).join('')}</div></div>`).join('')
        +`<details class="v8633-why"><summary>Otras opciones (si no está en el menú)</summary><div class="v8633-chips">${V8633_REST.map(x=>`<button class="fchip ${on('g:'+x.id)?'on':''}" data-v8633-rs="g:${x.id}">${esc(x.n)}</button>`).join('')}</div></details>`;
    }else{
      pick=['Proteína','Carbohidrato','Verdura','Otros','Bebida'].map(gp=>`<div class="v8633-grp"><div class="comp-name">${gp}</div><div class="v8633-chips">${V8633_REST.filter(x=>x.grp===gp).map(x=>`<button class="fchip ${on('g:'+x.id)?'on':''}" data-v8633-rs="g:${x.id}">${esc(x.n)}</button>`).join('')}</div></div>`).join('');
    }
    const list=T.L.map(x=>`<div class="v8633-rr"><span>${esc(x.n)}${x.as&&v8633Norm(x.as)!==v8633Norm(x.n)?` <small>(como ${esc(x.as.toLowerCase())})</small>`:''}</span><span>${x.other?'≈ ':''}${x.k} kcal · ${x.p} g</span></div>`).join('');
    return `<div class="v8633-rest">
      <p class="small" style="margin:8px 0">🍽 En el restaurante no eliges la cantidad, pero sí <b>qué comes</b>. Marca lo que vas a pedir o lo que te sirvieron: calculo con las porciones normales de restaurante y la cena se ajusta.</p>
      ${pick}
      ${S.rs.length?`<div class="v8633-grp"><div class="comp-name">¿Cómo vino el plato?</div><div class="seg2">${[[.8,'Poquito'],[1,'Normal'],[1.25,'Bien servido']].map(([v,l])=>`<button type="button" class="${S.scale===v?'on':''}" data-v8633-scale="${v}">${l}</button>`).join('')}</div></div>
      <div class="v8633-rl">${list}<div class="v8633-rr tot"><b>Total estimado</b><b>${T.k} kcal · ${T.p} g</b></div></div>`:''}
      <div class="v8633-tips">${v8633RestTips(T,B).map(t=>`<p>${t}</p>`).join('')}</div>
      ${S.rs.length&&after?`<div class="v8633-chg">Si comes esto, a lo que falta del día le quedan <b>${after}</b>.</div>`:''}
      <div class="row v8633-act"><button class="secondary" data-v8633-restoff>⚖️ Hoy lo peso</button><button class="primary" data-v8633-rsave>${S.editId?'Guardar cambios':'✓ Guardar almuerzo'}</button></div>
      ${v8633Det('__rw','¿Por qué estas porciones?','<p>Son las porciones que suele servir un restaurante de menú del día (arroz ~150 g cocido, una presa ~110–130 g, fríjol ~1 cucharón, ensalada ~80 g). No es exacto, pero como comes ahí casi todos los días, los errores se compensan y lo que importa es la tendencia de tu peso. Si un día te sirven mucho más, usa «Bien servido».</p>')}
    </div>`;
  }
  function v8633RestAfter(S,T){
    const B=S.B||v8633Budget(S.type,S.date,S.editId),left=Math.round(B.remK-T.k),leftP=Math.round(B.remP-T.p);
    const pend=B.pend.filter(t=>t!==S.type);if(!pend.length)return '';
    return `${Math.max(0,left)} kcal y ${Math.max(0,leftP)} g de proteína para ${pend.map(t=>MEAL_TYPES[t].toLowerCase()).join(', ')}`+(left<0?' — ya pasaste la meta del día; la cena debería ser liviana (proteína + ensalada).':'');
  }
  function v8633RestSave(){
    const S=v8633St;if(!S.rs.length){toast('Marca lo que comiste.');return}
    const T=v8633RestTot(S.rs,S.scale),items=T.L.map(x=>x.n);
    const extra={rest:{keys:[...S.rs],scale:S.scale}};
    const old=S.editId?(data.meals||[]).find(m=>m.id===S.editId):null;
    if(old){Object.assign(old,{type:'almuerzo',items,text:items.join(', '),protein:T.p,kcal:T.k,editedAt:Date.now()},extra);delete old.pesada}
    else data.meals.push({id:uid(),date:S.date,type:'almuerzo',items,text:items.join(', '),menu:false,protein:T.p,kcal:T.k,createdAt:Date.now(),...extra});
    v8633Close();persist(true);try{renderFood()}catch{}try{renderToday()}catch{}
    toast(`Almuerzo guardado ✓ · ~${T.k} kcal`);
  }

  function v8633Html(){
    const S=v8633St,B=S.B||v8633Budget(S.type,S.date,S.editId),rest=v8633IsRest(S);
    const T=rest?v8633RestTot(S.rs,S.scale):v8633Tot();
    const q=v8633Norm(S.q),list=v8633Foods().filter(f=>!S.rows.some(r=>r.id===f.id)&&(!q||v8633Norm(f.n).includes(q)));
    const rows=S.rows.map(r=>{const f=v8633Food(r.id);if(!f)return '';const o=v8633Of(f,r.g||0);
      const ch=S.chg,pg=ch?ch.prev[r.id]:undefined,dg=pg===undefined?null:Math.round((r.g||0)-pg);
      const dHtml=!ch?'':r.id===ch.id?'<span class="v8633-d nw">nuevo</span>':dg?`<span class="v8633-d ${dg<0?'dn':'up'}">${dg<0?'↓ baja':'↑ sube'} ${Math.abs(dg)} g <small>(antes ${Math.round(pg)})</small></span>`:'';
      return `<div class="v8633-row${r.lock?' lk':''}"><div class="nm"><b>${esc(f.n)}</b><small>${V8633_ROLE[f.r]||''}${r.lock?' · 🔒 fijo':r.manual?' · lo cambiaste':''}</small>${dHtml}</div>
      <div class="gr"><button class="secondary" data-v8633-step="${esc(r.id)}" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" step="5" value="${Math.round(r.g||0)}" data-v8633-g="${esc(r.id)}"><span>g</span><button class="secondary" data-v8633-step="${esc(r.id)}" data-d="1">＋</button></div>
      <div class="kc">${Math.round(o.k)} kcal · ${Math.round(o.p)} g prot${esc(v8633Units(f,r.g))}</div>
      ${r.why?v8633Det('r_'+r.id,`¿Por qué ${Math.round(r.g||0)} g?`,`<p>${r.why}</p>`,'rw'):''}
      <button class="v8633-x" data-v8633-del="${esc(r.id)}" aria-label="Quitar">✕</button><button class="v8633-x v8633-lk" data-v8633-lock="${esc(r.id)}" aria-label="Fijar">${r.lock?'🔒':'🔓'}</button></div>`}).join('');
    const fut=S.date!==today();
    return `<div class="v8633p"><div class="v8633-h"><div><h2>${rest?'🍽 Almuerzo':'⚖️ Pesar comida'}</h2>${fut?`<div class="small">${esc(cap(dayLabelLong(S.date)))}${S.date>today()?' · para planear':''}</div>`:''}</div><button class="v8633-x" data-v8633-close aria-label="Cerrar">✕</button></div>
      <div class="seg2 meal-tabs">${Object.entries(MEAL_TYPES).map(([k,v])=>`<button type="button" class="${S.type===k?'on':''}" data-v8633-type="${k}">${v}</button>`).join('')}</div>
      <div class="v8633-bars">${v8633Bar('🔥 Calorías',B.usedK,T.k,B.K,'kcal')}${v8633Bar('🍗 Proteína',B.usedP,T.p,B.P,'g')}
      <div class="v8633-leg"><span><i class="b"></i>Antes de esta comida</span><span><i class="m"></i>Esta comida</span>${B.estN?`<span>· ${B.estN} comida${B.estN>1?'s':''} sin kcal: estimada${B.estN>1?'s':''}</span>`:''}</div>
      ${v8633Det('__b',`Le tocan <b>${B.k} kcal · ${B.p} g prot</b> · ¿por qué?`,v8633BudgetWhy(B),'bw')}</div>
      ${rest?v8633RestHtml(S,B):`${S.rows.length?`${v8633ChgHtml()}<div class="v8633-list">${rows}</div>
      <div class="row v8633-act"><button class="secondary" data-v8633-auto>↺ Recalcular</button><button class="primary" data-v8633-save>${S.editId?'Guardar cambios':'✓ Ya lo pesé, guardar'}</button></div>
      <p class="small">La carne y el arroz los puedes pesar crudos (casilla «crudo» de cada uno); lo demás, como se come (atún escurrido). Si sirves otra cantidad, escríbela: lo demás se reajusta. Toca «¿Por qué?» en cada alimento.</p>`
      :`<p class="small" style="margin:12px 0 4px">Elige lo que vas a comer y te digo cuántos gramos servir de cada cosa y por qué.</p>`}
      ${S.type==='almuerzo'&&v8633Cfg().lunchRest!==false?'<button class="secondary" data-v8633-reston style="width:100%;margin-top:8px">🍽 Volver a «es del restaurante»</button>':''}
      <div class="v8633-add"><input id="v8633Q" placeholder="Buscar alimento (arroz, pollo, huevo…)" autocomplete="off" value="${esc(S.q||'')}">
      <div class="v8633-chips">${list.slice(0,q?30:16).map(f=>`<button class="fchip" data-v8633-add="${esc(f.id)}">${f.mine?'⭐ ':''}${esc(f.n)}</button>`).join('')||'<span class="small">No está en la lista.</span>'}</div>
      <details class="v8633-new"${q&&!list.length?' open':''}><summary class="small">＋ Agregar un alimento propio (de la etiqueta)</summary>
        <div class="v8633-nf"><input id="v8633N" placeholder="Nombre" value="${esc(q&&!list.length?S.q:'')}"><input id="v8633K" type="number" inputmode="decimal" placeholder="kcal por 100 g"><input id="v8633P" type="number" inputmode="decimal" placeholder="Proteína por 100 g">
        <select id="v8633R">${Object.entries(V8633_ROLE).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button class="secondary" data-v8633-mine>Guardar alimento</button></div></details></div>`}</div>`;
  }
  function v8633Render(){const o=$('#v8633');if(!o)return;const y=o.querySelector('.v8633p')?.scrollTop||0;o.innerHTML=v8633Html();const p=o.querySelector('.v8633p');if(p)p.scrollTop=y}
  function v8633Recalc(){const S=v8633St;S.B=v8633Budget(S.type,S.date,S.editId);if(!v8633IsRest(S))v8633Plan();v8633Render()}
  function v8633Open(type,editMeal,opt={}){
    v8633Init();
    const date=opt.date||(typeof foodDate!=='undefined'?foodDate:today());
    type=type||(typeof autoMealType==='function'?autoMealType(date):'almuerzo');
    let rows;
    if(editMeal?.pesada)rows=editMeal.pesada.filter(x=>v8633Food(x.id)).map(x=>({id:x.id,g:x.g,manual:true}));
    else if(opt.foods)rows=opt.foods.filter(id=>v8633Food(id)).map(id=>({id,g:0}));
    else rows=(v8633Cfg().last[type]||[]).filter(id=>v8633Food(id)).map(id=>({id,g:0}));
    v8633St={type,date,rows,q:'',editId:editMeal?.id||null,rs:editMeal?.rest?.keys?[...editMeal.rest.keys]:[],scale:editMeal?.rest?.scale||1,restOff:!!editMeal?.pesada&&type==='almuerzo',ow:{},cena:opt.cena||null};
    document.getElementById('v8633')?.remove();
    document.body.insertAdjacentHTML('beforeend','<div id="v8633" role="dialog" aria-modal="true"></div>');
    if(editMeal?.pesada){v8633St.B=v8633Budget(type,date,v8633St.editId);v8633Plan();v8633Render()}else v8633Recalc();
  }
  function v8633Close(){document.getElementById('v8633')?.remove();v8633St=null}
  function v8633Save(){
    const S=v8633St,rows=S.rows.filter(r=>(r.g||0)>0&&v8633Food(r.id));
    if(!rows.length){toast('Agrega al menos un alimento con gramos.');return}
    const pes=rows.map(r=>{const f=v8633Food(r.id),o=v8633Of(f,r.g);return {id:r.id,n:f.n.replace(/\s*\(.*\)$/,''),g:Math.round(r.g),k:Math.round(o.k),p:Math.round(o.p*10)/10}});
    const items=pes.map(x=>`${x.n} ${x.g} g`),k=pes.reduce((n,x)=>n+x.k,0),p=Math.round(pes.reduce((n,x)=>n+x.p,0));
    v8633Cfg().last[S.type]=rows.map(r=>r.id);
    const old=S.editId?(data.meals||[]).find(m=>m.id===S.editId):null;
    if(old){Object.assign(old,{type:S.type,items,text:items.join(', '),protein:p,kcal:k,pesada:pes,editedAt:Date.now()});delete old.rest}
    else data.meals.push({id:uid(),date:S.date,type:S.type,items,text:items.join(', '),menu:false,protein:p,kcal:k,pesada:pes,createdAt:Date.now()});
    v8633Close();persist(true);try{renderFood()}catch{}try{renderToday()}catch{}
    toast(`${MEAL_TYPES[S.type]} guardado ✓ · ${k} kcal`);
  }

  // ---------- Cenas de la semana ----------
  function v8633WeekPlan(ws){
    const c=v8633Cfg();ws=ws||weekStartStr(today());
    if(c.week?.ws===ws&&c.week.d)return c.week;
    const prev=c.week?.d?Object.values(c.week.d):[];
    // Mezcla con semilla de la semana; evita repetir lo de la semana pasada al inicio y deja el caldo para el jueves (descanso).
    let seed=Number(ws.replace(/-/g,''))%2147483647;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    const ids=V8633_CENAS.map(x=>x.id).sort(()=>rnd()-.5).sort((a,b)=>(prev.includes(a)?1:0)-(prev.includes(b)?1:0));
    const pick=ids.filter(x=>x!=='caldo').slice(0,6),d={};
    [1,2,3,5,6,7].forEach((day,i)=>d[day]=pick[i]);d[4]='caldo';
    c.week={ws,d};try{persist(true)}catch{}
    return c.week;
  }
  function v8633WeekNew(){
    const c=v8633Cfg(),W=v8633WeekPlan(),t=today(),d={...W.d};
    const ids=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>Math.random()-.5);let i=0;
    for(const day of [1,2,3,5,6,7]){if(addDaysStr(W.ws,day-1)<t)continue;let n=ids[i++%ids.length];if(n===W.d[day])n=ids[i++%ids.length];d[day]=n}
    c.week={ws:W.ws,d};persist(true);
  }
  const v8633Cena=id=>V8633_CENAS.find(x=>x.id===id)||V8633_CENAS[0];
  function v8633CenaPlan(id,date){
    const C=v8633Cena(id),B=date&&date<=today()?v8633Budget('cena',date):(()=>{const G=goals(),K=G.kcal||v8633Calc().kcal,P=G.protein||v8633Calc().protein;return {k:Math.round(K*.3),p:Math.round(P*.3)}})();
    return v8633PlanRows(C.foods.map(id=>({id,g:0})),B);
  }
  function v8633WeekHtml(full){
    const W=v8633WeekPlan(),t=today(),ws=W.ws;
    const rows=[1,2,3,4,5,6,7].map(day=>{const d=addDaysStr(ws,day-1),C=v8633Cena(W.d[day]),R=v8633CenaPlan(C.id,d);
      const gr=R.rows.map(r=>{const f=v8633Food(r.id);return `${esc(f.n.replace(/\s*\(.*\)$/,''))} ${Math.round(r.g)} g${esc(v8633Units(f,r.g))}`}).join(' · ');
      return `<div class="v8633-wd${d===t?' hoy':''}${d<t?' past':''}"><div class="dn">${DAY_SHORT[day]}<small>${d.slice(8)}</small></div><div class="ds"><b>${esc(C.n)}</b><small>~${R.k} kcal · ${R.p} g prot</small>${full?`<small class="gr">${gr}</small><small class="wy">${esc(C.why)}</small>`:''}</div>
        <div class="bt"><button class="secondary" data-v8633-wswap="${day}" aria-label="Cambiar">🔄</button><button class="secondary" data-v8633-wpesar="${day}" aria-label="Pesar">⚖️</button></div></div>`}).join('');
    return `${rows}${v8633Det('__wy','¿Por qué estas cenas?',`<p>Son platos baratos con lo que normalmente hay en casa (arroz, huevo, lentejas, fríjol, sardina, atún, pierna de pollo, papa). Cada uno trae una proteína, un carbohidrato y casi siempre verdura, y los gramos salen del 30 % de tu meta del día. Los días ya pasados o el de hoy se ajustan con lo que de verdad comiste (si el almuerzo fue grande, la cena baja).</p><p>El jueves es tu día de descanso, por eso va la cena más liviana.</p>`)}
      <div class="row v8633-act"><button class="secondary" data-v8633-wnew>🔀 Otra semana</button><button class="primary" data-v8633-wshop>🛒 Lista de compras</button></div>`;
  }
  function v8633ShopHtml(){
    const W=v8633WeekPlan(),tot={};
    for(let day=1;day<=7;day++){const d=addDaysStr(W.ws,day-1);if(d<today())continue;const R=v8633CenaPlan(W.d[day],d);for(const r of R.rows)tot[r.id]=(tot[r.id]||0)+(r.g||0)}
    const L=Object.entries(tot).filter(([,g])=>g>0).map(([id,g])=>{const f=v8633Food(id),raw=V8633_RAW[id];
      let s=f.ug?`${Math.ceil(g/f.ug)} ${f.u}${Math.ceil(g/f.ug)===1?'':(/[aeiou]$/.test(f.u)?'s':'es')}`:raw?`≈ ${v8633R5(g*raw[0])} ${raw[1]}`:`≈ ${v8633R5(g)} g`;
      if(id==='sardina')s=`${Math.ceil(g/425*10)/10>1?Math.ceil(g/425):1} lata${g>425?'s':''} grande${g>425?'s':''} (425 g)`;
      return `<div class="v8633-rr"><span>${esc(f.n.replace(/\s*\(.*\)$/,''))}</span><span>${esc(s)}</span></div>`});
    return `<p class="small">Para las cenas que faltan de esta semana (desde hoy). Solo lo de la cena: el desayuno y la casa van aparte.</p><div class="v8633-rl">${L.join('')||'<p class="small">No faltan cenas esta semana.</p>'}</div>
      <p class="small">Para gastar menos: el huevo por cubeta, el arroz y las lentejas por libra/kilo, la pierna-pernil en bandeja familiar y la sardina en lata grande rinden más que por unidad.</p>`;
  }
  function v8633OpenWeek(view){
    document.getElementById('v8633w')?.remove();v8633Week={view:view||'plan'};
    document.body.insertAdjacentHTML('beforeend','<div id="v8633w" role="dialog" aria-modal="true"></div>');v8633RenderWeek();
  }
  function v8633RenderWeek(){
    const o=$('#v8633w');if(!o||!v8633Week)return;const shop=v8633Week.view==='shop';
    o.innerHTML=`<div class="v8633p"><div class="v8633-h"><div><h2>${shop?'🛒 Lista de compras':'🗓️ Cenas de esta semana'}</h2><div class="small">Semana del ${esc(v8633WeekPlan().ws.slice(8))}/${esc(v8633WeekPlan().ws.slice(5,7))} · económicas</div></div><button class="v8633-x" data-v8633-wclose aria-label="Cerrar">✕</button></div>
      ${shop?`${v8633ShopHtml()}<button class="secondary" data-v8633-wback style="width:100%;margin-top:10px">‹ Volver al plan</button>`:v8633WeekHtml(true)}</div>`;
  }
  function v8633WeekSwap(day){
    const c=v8633Cfg(),W=v8633WeekPlan(),used=Object.values(W.d),cur=W.d[day];
    const opts=V8633_CENAS.map(x=>x.id),i=opts.indexOf(cur);
    let n=opts[(i+1)%opts.length];for(let k=1;k<opts.length&&used.includes(n);k++)n=opts[(i+1+k)%opts.length];
    W.d[day]=n;c.week=W;persist(true);
  }

  if(V8633_ON){
    document.head.insertAdjacentHTML('beforeend',`<style id="v8633css">
      #v8633,#v8633w{position:fixed;inset:0;z-index:9400;background:#000b;display:flex;align-items:flex-end;justify-content:center}
      .v8633p{background:var(--panel);border:1px solid var(--line);border-radius:20px 20px 0 0;width:min(560px,100%);max-height:94vh;overflow:auto;padding:16px 14px calc(18px + env(safe-area-inset-bottom))}
      .v8633-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.v8633-h h2{margin:0;font-size:20px}
      .v8633-x{margin:0;min-width:0;width:34px;height:34px;padding:0;border-radius:50%;background:transparent;border:1px solid var(--line);color:var(--muted)}
      .v8633-bars{position:sticky;top:-16px;z-index:2;margin:12px -14px;padding:10px 14px 8px;background:var(--panel);border-bottom:1px solid var(--line)}
      .v8633-bar{margin-bottom:9px}.v8633-bh{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin-bottom:4px}.v8633-bh b{font-size:14px}
      .v8633-tr{position:relative;height:14px;border-radius:8px;background:var(--panel2);overflow:hidden;display:flex}
      .v8633-tr i{display:block;height:100%;transition:width .25s}.v8633-tr i.b{background:#60a5fa}.v8633-tr i.m{background:var(--green)}.v8633-tr i.o{background:var(--orange,#f59e0b)}
      .v8633-tr em{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--text)}
      .v8633-bs{display:flex;justify-content:space-between;gap:6px;font-size:11.5px;color:var(--muted);margin-top:3px}.v8633-bs .ok{color:var(--green)}.v8633-bs .ov{color:var(--orange,#f59e0b)}
      .v8633-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--muted)}.v8633-leg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:4px;vertical-align:-1px}.v8633-leg i.b{background:#60a5fa}.v8633-leg i.m{background:var(--green)}
      .v8633-why{margin-top:6px;font-size:12.5px}.v8633-why>summary{cursor:pointer;color:var(--green);font-size:12.5px;list-style:none}.v8633-why>summary::-webkit-details-marker{display:none}
      .v8633-why>summary:before{content:'ⓘ ';}.v8633-why[open]>summary{margin-bottom:4px}
      .v8633-why>div{background:var(--panel2);border-radius:10px;padding:8px 10px;line-height:1.45;color:var(--text)}.v8633-why p{margin:0 0 6px}.v8633-why p:last-child{margin:0}
      .v8633-why.bw>summary{color:var(--muted)}.v8633-why.bw>summary b{color:var(--text)}.v8633-why.bw>div{max-height:40vh;overflow:auto}
      .v8633-why.rw{grid-column:1/-1;margin-top:0}
      .v8633-list{display:grid;gap:8px}
      .v8633-row{position:relative;display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:10px 40px 10px 12px}
      .v8633-row .v8633-why>div{background:var(--panel)}
      .v8633-row .nm b{display:block;font-size:14px;line-height:1.25}.v8633-row .nm small,.v8633-row .kc{font-size:11.5px;color:var(--muted)}
      .v8633-row .kc{grid-column:1/-1}.v8633-row .v8633-x{position:absolute;top:8px;right:8px;width:26px;height:26px;font-size:12px}
      .v8633-row .v8633-lk{top:40px;font-size:12px}.v8633-row.lk{border-color:#60a5fa66}
      .v8633-d{display:inline-block;margin-top:4px;font-size:12px;font-weight:700;padding:2px 8px;border-radius:8px;background:var(--panel)}
      .v8633-d.dn{color:var(--orange,#f59e0b)}.v8633-d.up{color:#60a5fa}.v8633-d.nw{color:var(--green)}.v8633-d small{font-weight:400;color:var(--muted)}
      .v8633-chg{margin:10px 0;padding:9px 12px;border-radius:12px;background:var(--panel2);border-left:4px solid var(--green);font-size:13px;line-height:1.45}
      .v8633-row .gr{display:flex;align-items:center;gap:4px}.v8633-row .gr button{margin:0;min-width:0;width:34px;height:38px;padding:0}
      .v8633-row .gr input{width:70px;height:38px;margin:0;text-align:center;font-size:18px;font-weight:800;padding:4px}.v8633-row .gr span{font-size:12px;color:var(--muted)}
      .v8633-act{display:grid!important;grid-template-columns:1fr 1.6fr;gap:8px;margin-top:10px}.v8633-act button{margin:0}
      .v8633-add{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}.v8633-add>input{width:100%}
      .v8633-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
      .v8633-nf{display:grid;gap:6px;margin-top:8px}.v8633-nf button{margin:0}
      .v8633-card{display:flex;align-items:center;gap:12px}.v8633-card .ic{font-size:28px}.v8633-card>div{flex:1}.v8633-card button{margin:0}
      .v8633-grp{margin-top:10px}.v8633-grp .comp-name{font-size:12px;color:var(--muted);font-weight:700}
      .v8633-rl{margin-top:10px;background:var(--panel2);border-radius:12px;padding:6px 12px}
      .v8633-rr{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:6px 0;border-bottom:1px solid var(--line)}.v8633-rr:last-child{border:0}.v8633-rr small{color:var(--muted)}.v8633-rr span:last-child{white-space:nowrap;color:var(--muted)}
      .v8633-rr.tot b:last-child{color:var(--text)}
      .v8633-tips p{margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--panel2);font-size:13px;line-height:1.45}
      .v8633-goal .v8633-mode{margin:10px 0}.v8633-steps{padding-left:18px;margin:6px 0;font-size:13px;line-height:1.5}.v8633-steps li{margin-bottom:8px}
      .v8633-trend{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:var(--panel2);font-size:13px}
      .v8633-wd{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}
      .v8633-wd .dn{font-weight:800;font-size:13px;text-align:center}.v8633-wd .dn small{display:block;font-weight:400;color:var(--muted)}
      .v8633-wd .ds b{display:block;font-size:13.5px;line-height:1.3}.v8633-wd .ds small{display:block;font-size:11.5px;color:var(--muted)}.v8633-wd .ds small.wy{font-style:italic}
      .v8633-wd .bt{display:flex;gap:4px}.v8633-wd .bt button{margin:0;min-width:0;width:36px;height:36px;padding:0}
      .v8633-wd.hoy{background:var(--panel2);border-radius:12px;padding:9px 6px;border:1px solid var(--green)}.v8633-wd.past{opacity:.55}
      .v8633-wk summary{display:flex;justify-content:space-between;align-items:center}
    </style>`);
    try{v94LockDay=()=>null}catch{}try{$('#v94Lock')?.remove();$('#v94Bar')?.remove()}catch{}
    v8633Init();v8633ApplyGoals();
    const _rf8633=renderFood;
    renderFood=function(){
      try{v8633ApplyGoals()}catch{}
      _rf8633();const host=$('#foodBody');if(!host||host.querySelector('.v8633-card'))return;
      const d=typeof foodDate!=='undefined'?foodDate:today();
      const G=goals(),used=kcalOn(d),nt=d<=today()?autoMealType(d):'cena',rest=nt==='almuerzo'&&v8633Cfg().lunchRest!==false;
      const W=v8633WeekPlan(weekStartStr(d)),cena=v8633Cena(W.d[dayOf(d)]);
      const html=`<div class="card v8633-card"><span class="ic">${rest?'🍽':'⚖️'}</span><div><b>${rest?'Almuerzo del restaurante':'Pesar comida'}</b><div class="small">Meta ${G.kcal||v8633Calc().kcal} kcal · llevas ${Math.round(used)}. ${rest?'Marca qué pediste y te digo cómo queda el día.':'Dime qué vas a comer y te digo cuánto servir y por qué.'}</div></div><button class="primary" data-v8633-open>${rest?'Elegir':'Pesar'}</button></div>
        <details class="card fold-card v8633-wk"${dayOf(today())===1&&d===today()?' open':''}><summary><strong>🗓️ Cena del ${esc(DAY_NAMES[dayOf(d)].toLowerCase())}</strong><span class="small">${esc(cena.n)}</span></summary>${v8633WeekHtml(false)}</details>
        ${v8633GoalWhyHtml()}`;
      const ref=host.querySelector('.goals-day')||host.querySelector('.goals-card');
      if(ref)ref.insertAdjacentHTML('afterend',html);else host.insertAdjacentHTML('afterbegin',html);
      host.querySelectorAll('[data-meal-del]').forEach(b=>{const m=(data.meals||[]).find(x=>x.id===b.dataset.mealDel);if((m?.pesada||m?.rest)&&!b.parentElement.querySelector('[data-v8633-edit]'))b.insertAdjacentHTML('beforebegin',`<button class="secondary" data-v8633-edit="${esc(m.id)}" aria-label="Cambiar">${m.rest?'🍽':'⚖️'}</button>`)});
    };
    $('#foodBody')?.addEventListener('click',e=>{
      if(e.target.closest('[data-goals-save]')){v8633Cfg().mode='manual'}
      if(e.target.closest('[data-v8633-open]')){v8633Open();return}
      const md=e.target.closest('[data-v8633-mode]');if(md){const c=v8633Cfg();c.mode=md.dataset.v8633Mode;c.ow.__g=true;
        if(c.mode==='manual'){if(c.prevGoals&&!(Number(goals().kcal)>0))data.settings.nutritionGoals={...c.prevGoals}}else v8633ApplyGoals();
        persist(true);renderFood();try{renderToday()}catch{}toast(c.mode==='manual'?'Usando tus números (cámbialos en 🎯 Metas diarias).':`Meta: ${goals().kcal} kcal · ${goals().protein} g`);return}
      const ed=e.target.closest('[data-v8633-edit]');if(ed){e.stopPropagation();const m=(data.meals||[]).find(x=>x.id===ed.dataset.v8633Edit);if(m)v8633Open(m.type,m)}
    },true);
    document.addEventListener('toggle',e=>{
      const d=e.target;if(!d.matches?.('[data-v8633-ow]'))return;const id=d.dataset.v8633Ow;
      if(id==='__g'){v8633Cfg().ow.__g=d.open;return}
      if(v8633St)v8633St.ow[id]=d.open;
    },true);
    document.addEventListener('click',e=>{
      const w=e.target.closest('#v8633w'),t=e.target;
      const wk=t.closest('[data-v8633-wswap],[data-v8633-wpesar],[data-v8633-wnew],[data-v8633-wshop],[data-v8633-wback],[data-v8633-wclose]');
      if(w&&(t===w||t.closest('[data-v8633-wclose]'))){w.remove();v8633Week=null;return}
      if(wk){
        const W=v8633WeekPlan();
        if(wk.dataset.v8633Wswap){v8633WeekSwap(Number(wk.dataset.v8633Wswap))}
        else if(wk.dataset.v8633Wpesar){const day=Number(wk.dataset.v8633Wpesar),dt=addDaysStr(W.ws,day-1);$('#v8633w')?.remove();v8633Week=null;v8633Open('cena',null,{date:dt,foods:v8633Cena(W.d[day]).foods,cena:W.d[day]});return}
        else if(wk.hasAttribute('data-v8633-wnew')){v8633WeekNew()}
        else if(wk.hasAttribute('data-v8633-wshop')){if(!w){v8633OpenWeek('shop');return}v8633Week.view='shop'}
        else if(wk.hasAttribute('data-v8633-wback')){v8633Week.view='plan'}
        if(w)v8633RenderWeek();try{renderFood()}catch{}return;
      }
      const o=t.closest('#v8633');if(!o||!v8633St)return;
      const S=v8633St;
      if(t===o||t.closest('[data-v8633-close]')){v8633Close();return}
      if(t.closest('summary'))return;
      const ty=t.closest('[data-v8633-type]');if(ty){S.type=ty.dataset.v8633Type;S.restOff=false;S.chg=null;if(!S.rows.length)S.rows=(v8633Cfg().last[S.type]||[]).filter(id=>v8633Food(id)).map(id=>({id,g:0}));v8633Recalc();return}
      const rs=t.closest('[data-v8633-rs]');if(rs){const k=rs.dataset.v8633Rs;S.rs=S.rs.includes(k)?S.rs.filter(x=>x!==k):[...S.rs,k];v8633Render();return}
      const sc=t.closest('[data-v8633-scale]');if(sc){S.scale=Number(sc.dataset.v8633Scale);v8633Render();return}
      if(t.closest('[data-v8633-restoff]')){S.restOff=true;v8633Recalc();return}
      if(t.closest('[data-v8633-reston]')){S.restOff=false;v8633Recalc();return}
      if(t.closest('[data-v8633-rsave]')){v8633RestSave();return}
      const ad=t.closest('[data-v8633-add]');if(ad){const id=ad.dataset.v8633Add;v8633Redist(()=>S.rows.push({id,g:0}),id,'add');S.q='';v8633Render();return}
      const dl=t.closest('[data-v8633-del]');if(dl){const id=dl.dataset.v8633Del;v8633Redist(()=>{S.rows=S.rows.filter(r=>r.id!==id)},id,'del');v8633Render();return}
      const lk=t.closest('[data-v8633-lock]');if(lk){const r=S.rows.find(x=>x.id===lk.dataset.v8633Lock);if(r){r.lock=!r.lock;r.manual=r.lock;S.chg=null;v8633Recalc()}return}
      const st=t.closest('[data-v8633-step]');if(st){const r=S.rows.find(x=>x.id===st.dataset.v8633Step),f=v8633Food(r?.id);if(r&&f){const s=f.ug||(f.r==='G'?5:10);r.g=Math.max(0,(Number(r.g)||0)+s*Number(st.dataset.d));r.manual=true;S.chg=null;v8633Recalc()}return}
      if(t.closest('[data-v8633-auto]')){S.rows.forEach(r=>{r.manual=false;r.lock=false});S.chg=null;v8633Recalc();return}
      if(t.closest('[data-v8633-save]')){v8633Save();return}
      if(t.closest('[data-v8633-mine]')){
        const n=($('#v8633N')?.value||'').trim(),k=Number(String($('#v8633K')?.value).replace(',','.')),p=Number(String($('#v8633P')?.value).replace(',','.'))||0,r=$('#v8633R')?.value||'C';
        if(!n||!(k>0)){toast('Pon el nombre y las kcal por 100 g.');return}
        const id=uid();v8633Cfg().mine[id]={n,k,p,r};S.rows.push({id:'m_'+id,g:0});S.q='';persist(true);v8633Recalc();toast('Alimento guardado ✓');return}
    });
    document.addEventListener('change',e=>{
      const i=e.target.closest?.('[data-v8633-g]');if(!i||!v8633St)return;
      const r=v8633St.rows.find(x=>x.id===i.dataset.v8633G);if(!r)return;r.g=Math.max(0,Number(i.value)||0);r.manual=true;v8633St.chg=null;v8633Recalc();
    });
    document.addEventListener('input',e=>{
      if(e.target.id!=='v8633Q'||!v8633St)return;v8633St.q=e.target.value;
      const pos=e.target.selectionStart;v8633Render();const q=$('#v8633Q');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch{}}
    });
    // Al empezar la semana (la primera vez que abre la app desde el lunes) le muestra las cenas, si no está entrenando.
    setTimeout(()=>{try{
      const c=v8633Cfg(),ws=weekStartStr(today());if(c.weekSeen===ws||data.settings.foodOff)return;
      if(document.body.classList.contains('workout-mode')||document.querySelector('.modal:not(.hidden)'))return;
      c.weekSeen=ws;persist(true);v8633OpenWeek('plan');
    }catch(e){console.error(e)}},2500);
  }
