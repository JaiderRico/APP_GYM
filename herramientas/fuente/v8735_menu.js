  /* ===================== v8.7.27 · Menú del restaurante: una opción por botón ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8734). Al leer el menú de la foto la IA a veces pegaba las opciones con comas
  // («Hamburguesa completa, Planchita de pollo asada») y salía un solo botón. `v8735Sep` separa: la coma parte solo si lo que sigue empieza en mayúscula
  // (así «Lechuga, piña y cilantro» queda junta), nunca dentro de paréntesis; también parte «|», «;», «·» y saltos de línea, y abre «Leche descremada y
  // entera» y «Jugo de X con y sin azúcar». Se aplica al leer (foto, pegar, IA), al guardar y al menú ya guardado. El texto que pide la foto está en la base.
  // En «Pesar» (restaurante) cada opción suelta tiene su porción: antes «Cebolla de huevo» contaba como 2 huevos y el té como 150 kcal.
  // Siembra una sola vez (settings.v8735) el menú del 21 al 27 de diciembre de 2026, que había quedado mal leído.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const MAY=/^[^a-záéíóúüñ]*[A-ZÁÉÍÓÚÜÑ]/,cap1=x=>x.charAt(0).toUpperCase()+x.slice(1);
    function corta(s,seps){const o=[];let d=0,c='';for(const ch of s){if(ch==='(')d++;else if(ch===')')d=Math.max(0,d-1);if(!d&&seps.includes(ch)){o.push(c);c=''}else c+=ch}o.push(c);return o.map(x=>x.trim()).filter(Boolean)}
    function opciones(L){
      const out=[],add=x=>{x=x.replace(/^[+\-–•*\s]+/,'').replace(/[\s,.;]+$/,'').trim();if(x&&!out.some(y=>normName(y)===normName(x)))out.push(cap1(x))};
      for(const raw of L)for(const t of corta(String(raw??''),'|;·\n')){
        const P=corta(t,','),may=P.length>1&&MAY.test(P[0]),R=[];
        for(const p of P)if(!R.length||!may||MAY.test(p))R.push(p);else R[R.length-1]+=', '+p;   // todo en minúscula: cada coma es una opción
        for(const p of R){
          let m;
          if((m=p.match(/^leche (descremada|entera) y (descremada|entera)$/i))){add('Leche '+m[1].toLowerCase());add('Leche '+m[2].toLowerCase())}
          else if((m=p.match(/^(.+?) con y sin az[uú]car$/i))){add(m[1]+' con azúcar');add(m[1]+' sin azúcar')}
          else add(p);
        }
      }
      return out;
    }
    window.v8735Sep=days=>{for(const d of Object.values(days||{}))for(const c of Object.keys(d||{}))if(Array.isArray(d[c]))d[c]=opciones(d[c]);return days};
    const _pm35=parseMenuText;parseMenuText=function(){return window.v8735Sep(_pm35.apply(this,arguments))};
    const _sm35=saveMenuFromEditor;saveMenuFromEditor=function(days){return _sm35.call(this,window.v8735Sep(days))};
    // El menú guardado (también si llega de un respaldo)
    let visto=null;
    const _md35=menuDay;menuDay=function(){try{const D=data.restaurantMenu?.days;if(D&&D!==visto){window.v8735Sep(D);visto=D}}catch(e){console.error(e)}return _md35.apply(this,arguments)};
    /* ---------- Porciones de cada opción suelta ---------- */
    const cero={k:0,p:0,c:0,f:0},F=(k,p)=>({...cero,k,p});   // por 100 g
    const POR=[
      [/^(te|agua|solo sal|sal|limon|vinagre balsamico)$/,()=>cero,1,'Otros'],
      [/^aceite/,()=>F(884,0),7,'Otros'],[/^(vinagreta|aderezo|cremosa|mostaza)/,()=>F(260,1),15,'Otros'],
      [/^jugo.* sin azucar/,()=>F(25,.3),250,'Bebida'],[/^jugo/,()=>v8633Food('jugo'),250,'Bebida'],[/^mazamorra/,()=>F(75,2),200,'Bebida'],
      [/^leche descremada/,()=>F(35,3.4),200,'Bebida'],[/^leche entera/,()=>F(62,3.2),200,'Bebida'],
      [/^(galleta|mini ?brownie|bocadillo|panderito|minitume)/,()=>F(400,4),25,'Otros'],
      [/^hamburguesa/,()=>F(255,13),170,'Proteína'],[/^(papas? chips?|crispetas)/,()=>F(520,6),25,'Carbohidrato'],
      [/^pan /,()=>F(300,8),35,'Carbohidrato'],[/^croquetas? de yuca/,()=>F(220,3),60,'Carbohidrato'],[/^hogao/,()=>F(80,1),25,'Verdura'],
      [/^(legumbres|verduras|vegetales|salteado|repollitas|coliflor)/,()=>F(70,2.5),70,'Verdura'],
      [/^(cebolla|pepino|rabano|zanahoria|lechuga|repollo|tomate|ahuyama|remolacha|encurtido|brocoli|ceviche de tomate)/,()=>F(32,1),30,'Verdura'],
      [/^chicharron.*chorizo/,()=>F(430,20),65,'Proteína'],[/^chicharron.*huevo/,()=>F(300,17),95,'Proteína'],[/^molida.*chorizo/,()=>F(275,23),90,'Proteína'],
    ];
    const _ri35=v8633RestItem;
    v8633RestItem=function(key){
      if(String(key).startsWith('m:')){const t=key.slice(2),n=normName(t),x=POR.find(p=>p[0].test(n));if(x){const f=x[1]();if(f)return {key,n:t,f,g:x[2],grp:x[3],id:'m35'}}}
      return _ri35.apply(this,arguments);
    };
    // Lo que va entre paréntesis son ingredientes: no decide qué es el plato
    const _rm35=v8633RestMatch;v8633RestMatch=function(t){return _rm35(String(t).replace(/\([^)]*\)/g,' '))};
    /* ---------- Menú de esta semana, bien leído ---------- */
    try{
      if(!data.settings.v8735){
        const W='2026-12-21',M=data.restaurantMenu,X=['Leche descremada','Leche entera'],V=['Vinagre balsámico','Aceite de oliva'];
        if(today()<='2026-12-27'&&!((M?.weekStart||'')>W)){
          const D=(Sopa,Bebida,Arroz,Ac,Pr,Ensalada,Ad,Po)=>({Sopa,Bebida:[...Bebida,...X],Arroz,'Acompañante':Ac,'Proteína':Pr,Ensalada,Aderezo:[Ad,...V],Postre:[Po]}),B='Arroz blanco',T='Tomate chonto',C='Cebolla de huevo',Z='Zanahoria rallada',A='Arepa redonda';
          data.restaurantMenu={label:'Menú del 21 al 27 de diciembre',weekStart:W,rec:{},days:{
            1:D(['Sopa de las dos papas con arveja','Crema castellana'],['Jugo de tomate de árbol','Jugo de frutos amarillos sin azúcar'],[B,'Arroz con verduras'],['Salteado de champiñones, garbanzo y espinaca','Cubos de papa artesanal con paprika',A],['Pechuga florentina en salsa marfil','Cerdo asado'],['Lechuga, piña y cilantro','Ahuyama',T,C,'Remolacha cocida'],'Aderezo ranch','Galleta nucita'),
            2:D(['Crema de choclo','Sopa boyacense'],['Jugo de mango con azúcar','Jugo de mango sin azúcar'],[B],['Papas chips','Legumbres chinas (apio, cebolla, habichuela, pimentón, zanahoria, piña, azúcar, salsa soya)','Arepa redonda amarilla'],['Hamburguesa completa','Planchita de pollo asada'],['Lechuga','Repollo especial',T,C,'Pepino agridulce'],'Vinagreta clásica','Mini brownie'),
            3:D(['Crema de espinaca','Sopa carolina'],['Jugo de uva con azúcar','Jugo de uva sin azúcar'],[B,'Arroz con ajonjolí'],['Papa criolla con perejil','Verduras en salsa teriyaki',A],['Cerdo asado en salsa miel mostaza'],['Crispetas','Lechuga, melón y pasas','Zanahoria',T,C],'Cremosa de zanahoria','Minitume'),
            4:D(['Frijoles antioqueños','Sopa carmelita'],['Jugo tropical','Jugo de fresa sin azúcar','Mazamorra'],[B],['Plátano maduro al horno','Cascos de papa al vapor',A,'Hogao'],['Chicharrón / chorizo','Chicharrón / huevo','Molida / chorizo'],['Repollo',Z,T,C,'Limón'],'Vinagreta verde','Bocadillo veleño'),
            5:D(['Sopa de guisantes (apio, ahuyama, cebolla, repollo, zanahoria, arveja, papa criolla)','Sopa de yuca y papas'],['Jugo de fresa','Jugo de piña sin azúcar'],[B,'Arroz integral'],['Frijoles bostonianos cargamanto (frijol, papa, tocineta, panela, salsa de tomate)','Coliflor gratinada',A],['Res con salsa de puerros y champiñón','Filete de pescado apanado con hojuelas de maíz'],['Lechuga con acelga','Brócoli, maíz y apio','Rábano agridulce',T,C],'Vinagreta dulce de balsámico','Panderito'),
            6:D(['Sopa de avena','Crema de tomate natural y puerros'],['Jugo de mandarina','Jugo de frutos rojos sin azúcar'],[B],['Macarrones en salsa bechamel','Croquetas de yuca',A],['Cerdo con salsa china, miel y pasas','Res asada'],['Repollo y cilantro',Z,'Encurtido dulce y picante',T,C],'Mostaza y cilantro','Galleta sultana'),
            7:D(['Sopa de fideos y maíz','Crema de verduras y curry'],['Jugo de tomate de árbol','Jugo de uva sin azúcar'],[B],['Repollitas africanas (cebolla, repollo, tomate)','Pan tajado con ajo',A],['Cerdo asado en salsa BBQ criolla','Planchita de pollo asada'],['Lechuga','Ceviche de tomate',T,C,Z],'Vinagreta de zanahoria','Galleta quimbaya')}};
          fSel=null;
        }
        data.settings.v8735=true;persist(true);
      }
    }catch(e){console.error(e)}
  }
