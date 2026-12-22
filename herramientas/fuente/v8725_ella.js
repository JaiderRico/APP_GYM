  /* ===================== v8.7.21 (solo app de Ella): lo nuevo de la app de Jaider, a la medida de cada persona ===================== */
  // Va al final, justo antes de `initV7();`, en el index de Ella (después de v930). Archivo armado a partir de los bloques de Jaider; NO copiar
  // aquí cosas personales suyas (restaurante, rutina, porciones de 250 g, puente con Claude, medición de uso).
  // (1) Cuestionario completo: datos, objetivo, apetito y qué secciones quiere. Sale al activar la app y UNA vez a quien ya la tenía.
  //     Datos: settings.e87 {sexo,edad,talla,peso,act,dias,obj,comida,snacks,agua,ciclo,kcal,prot,done} y herPrefs {meals,measures,walk}.
  // (2) Comida: meta del día con lo que falta, y «¿Qué quieres comer?» (antojitos con cantidades). (3) Caminata con temporizador y meta progresiva.
  // (4) Entreno: un solo objetivo por serie, descarga más suave, calentamientos seguidos, el peso que subes se queda, orden de la rutina,
  //     superserie con el descanso mayor, y agregar/cambiar/quitar ejercicios en pleno entreno (v8630, pegado aparte antes de este).
  // Necesitan código nativo y no están: modo sueño, voz al terminar el descanso y botones en la ventana flotante.
  {
    const e87=()=>data.settings.e87=data.settings.e87||{};
    const nEs=(x,d=1)=>Number(x).toLocaleString('es-CO',{maximumFractionDigits:d});
    /* ---------- Metas ---------- */
    function metas(c=e87()){
      const kg=Number(lastWeight())||Number(c.peso)||60,h=Number(c.talla)||163,ed=Number(c.edad)||25;
      const bmr=10*kg+6.25*h-5*ed+(c.sexo==='h'?5:c.sexo==='m'?-161:-78),gasto=bmr*(Number(c.act)||1.3)+(Number(c.dias)||4)*220/7;
      // Sin déficit si es menor de edad o si ya está en un peso bajo
      const imc=kg/((h/100)**2),grasa=c.obj==='grasa'&&ed>=18&&imc>=20;
      const f=c.obj==='masa'?1.1:grasa?.88:1;
      return {kcal:Math.round(Math.max(gasto*f,bmr*1.15)/50)*50,prot:Math.round(kg*(grasa?2:1.7)/5)*5,suave:c.obj==='grasa'&&!grasa};
    }
    const G=()=>{const c=e87();return c.done?metas(c):{kcal:0,prot:0}};

    /* ---------- (1) Cuestionario ---------- */
    const PRE=onbSteps,SEC=[['comida','🍽','¿Quieres registrar tus comidas?','La pestaña <b>Comida</b> te dice cuánto llevas, cuánto te falta y cuánto comer de lo que se te antoje.'],
      ['snacks','🥤','¿Te cuesta comer lo suficiente?','Si dices que sí, te propongo snacks pequeños con bastante energía y te los recuerdo.'],
      ['walk','🚶','¿Quieres medir tus caminatas?','Un temporizador para caminadora o para caminar afuera, con una meta que sube poco a poco.'],
      ['agua','💧','¿Quieres llevar la cuenta del agua?','Te digo cuánta tomar y te la recuerdo durante el día.'],
      ['ciclo','🌸','¿Quieres registrar tu ciclo?','Sirve para ajustar el entreno según cómo te sientes. Solo lo ves tú en tu app.']];
    onbSteps=function(){
      const old=PRE.apply(this,arguments),a=onb.a,s=['hi','theme','e_datos','e_obj','e_act','comida'];
      if(a.comida)s.push('snacks');s.push('agua','walk','measures');if(a.measures)s.push('prio');if(a.sexo!=='h')s.push('ciclo');
      if(old.includes('jaider'))s.push('jaider');if(old.includes('cloud'))s.push('cloud');return s.concat('done');
    };
    const _show=showOnboarding;
    showOnboarding=function(){
      const r=_show.apply(this,arguments),c=e87();
      Object.assign(onb.a,{sexo:c.sexo||'',edad:c.edad||'',talla:c.talla||'',peso:lastWeight()||c.peso||'',obj:c.obj||'',act:c.act||'',dias:c.dias||0,comida:c.done?!!c.comida:true,snacks:!!c.snacks,agua:!!c.agua,walk:!!herPrefs().walk,ciclo:c.ciclo!==false});
      renderOnb();return r;
    };
    const _ren=renderOnb;
    renderOnb=function(){
      const steps=onbSteps(),k=steps[onb.i],a=onb.a;
      const opt=(key,L)=>`<div class="e87-o">${L.map(([v,t,d])=>`<button type="button" class="${String(a[key])===String(v)?'on':''}" data-e87-set="${key}" data-v="${v}"><b>${t}</b>${d?`<small>${d}</small>`:''}</button>`).join('')}</div>`;
      const next='<p class="hg-err" id="e87Err"></p><button class="hg-btn" data-e87-next>Continuar</button>';
      let h='';const sec=SEC.find(x=>x[0]===k);
      if(sec)h=`<div class="hg-q">${sec[1]}</div><h1>${sec[2]}</h1><p>${sec[3]}</p><div class="hg-yn"><button data-onb-no="${k}">No, gracias</button><button class="yes" data-onb-yes="${k}">Sí</button></div>`;
      else if(k==='e_datos')h=`<div class="hg-q">📋</div><h1>Cuéntame de ti</h1><p>Lo uso para calcular cuánta comida necesitas.</p>${opt('sexo',[['m','Mujer'],['h','Hombre']])}
        <div class="e87-f">${[['edad','Edad','años'],['talla','Estatura','cm'],['peso','Peso','kg']].map(([i,l,u])=>`<label>${l}<input id="e87_${i}" type="number" inputmode="decimal" value="${esc(a[i])}" placeholder="${u}"></label>`).join('')}</div>${next}`;
      else if(k==='e_obj')h=`<div class="hg-q">🎯</div><h1>¿Qué quieres lograr?</h1>${opt('obj',[['masa','Ganar músculo','Comer un poco más de lo que gastas'],['fuerza','Ponerme más fuerte','Comer lo que gastas'],['grasa','Perder grasa','Comer un poco menos, con más proteína']])}${next}`;
      else if(k==='e_act')h=`<div class="hg-q">🗓️</div><h1>¿Cómo es tu semana?</h1><p>¿Cuántos días vas a entrenar?</p><div class="e87-d">${[2,3,4,5,6].map(n=>`<button type="button" class="${a.dias===n?'on':''}" data-e87-set="dias" data-v="${n}">${n}</button>`).join('')}</div><p>¿Y el resto del día?</p>${opt('act',[['1.2','Casi siempre sentada o sentado'],['1.35','Un rato sentada, un rato de pie'],['1.5','De pie o moviéndome mucho']])}${next}`;
      else if(k==='done'){
        const m=metas(a),y=(b,t)=>`<li class="${b?'':'no'}">${b?'✅':'➖'} ${t}</li>`;
        h=`<div class="hg-q">✨</div><h1>¡Todo listo!</h1>${a.comida?`<p>Tu meta del día: <b>${nEs(m.kcal,0)} kcal</b> y <b>${m.prot} g</b> de proteína.${m.suave?' Por tu edad o tu peso no te pongo a comer menos: la meta es mantenerte.':''}</p>`:''}
          <ul class="hg-sum e87-l">${y(1,'Entrenar')}${y(a.comida,'Comida')}${a.comida?y(a.snacks,'Snacks con energía'):''}${y(a.agua,'Agua')}${y(a.walk,'Caminatas')}${y(a.measures,'Peso y medidas')}${a.sexo!=='h'?y(a.ciclo,'Ciclo'):''}${steps.includes('jaider')?y(a.viewJaider,'Ver entrenos de Jaider'):''}${steps.includes('cloud')?y(a.cloud,'Copia en la nube'):''}</ul>
          <p>Lo cambias cuando quieras en Ajustes ⚙.</p><button class="hg-btn" data-onb-finish>Entrar a mi app</button><button class="hg-ghost" data-onb-back>Atrás</button>`}
      if(!h)return _ren.apply(this,arguments);
      gateEl().innerHTML=`<div class="hg-card still"><div class="hg-dots">${steps.map((_,i)=>`<i class="${i===onb.i?'on':''}"></i>`).join('')}</div>${h}${k!=='done'?'<button class="hg-ghost" data-onb-back>Atrás</button>':''}</div>`;
    };
    const leer=()=>['edad','talla','peso'].forEach(i=>{const e=$('#e87_'+i);if(e)onb.a[i]=e.value.replace(',','.')});
    document.addEventListener('click',e=>{
      const s=e.target.closest?.('[data-e87-set]');
      if(s){leer();const k=s.dataset.e87Set;onb.a[k]=k==='dias'?Number(s.dataset.v):s.dataset.v;renderOnb();return}
      if(!e.target.closest?.('[data-e87-next]'))return;
      leer();const a=onb.a,k=onbSteps()[onb.i],bad=m=>{const x=$('#e87Err');if(x)x.textContent=m};
      if(k==='e_datos'){
        if(!a.sexo)return bad('Elige una opción de arriba.');
        if(!(a.edad>=12&&a.edad<=90))return bad('Revisa la edad.');if(!(a.talla>=130&&a.talla<=215))return bad('La estatura va en centímetros, por ejemplo 163.');if(!(a.peso>=30&&a.peso<=200))return bad('Revisa el peso.');
      }
      if(k==='e_obj'&&!a.obj)return bad('Elige una.');
      if(k==='e_act'&&(!a.dias||!a.act))return bad('Elige los días y cómo es tu día.');
      onb.i++;renderOnb();
    });
    // Lo que se ve según lo que eligió (h87Force ya no obliga a tener Comida)
    function aplicar(){
      const c=e87(),p=herPrefs();if(!c.done)return;
      window.e87NoSnacks=!c.comida||!c.snacks;
      document.body.classList.toggle('e87-nosnack',window.e87NoSnacks);document.body.classList.toggle('e87-nociclo',c.ciclo===false);document.body.classList.toggle('e87-walk',!!p.walk);
    }
    h87Force=function(){if(!e87().done){const p=herPrefs();if(!p.meals){p.meals=true;herSavePrefs();applyPrefs()}}};
    const _fin=finishOnboarding;
    finishOnboarding=function(){
      const a={...onb.a},c=e87();
      Object.assign(c,{sexo:a.sexo,edad:Number(a.edad),talla:Number(a.talla),peso:Number(a.peso),act:Number(a.act),dias:a.dias,obj:a.obj,comida:!!a.comida,snacks:!!(a.comida&&a.snacks),agua:!!a.agua,ciclo:a.sexo!=='h'&&!!a.ciclo,done:true});
      if(Number(a.peso)>0&&Number(lastWeight())!==Number(a.peso)){data.bodyWeights=(data.bodyWeights||[]).filter(w=>w.date!==today());data.bodyWeights.push({id:uid(),date:today(),kg:Number(a.peso)})}
      const r=_fin.apply(this,arguments),p=herPrefs(),rm=s81().reminders;
      p.meals=c.comida;p.walk=!!a.walk;rm.meals=c.comida;rm.snacks=c.snacks;data.settings.h87={...(data.settings.h87||{at:Date.now()}),seen:Date.now()};
      herSavePrefs();aplicar();applyPrefs();try{renderFood();renderHerHome();window.aguaPintar?.();pushReminders()}catch(e){console.error(e)}return r;
    };
    // Ajustes → Mi app: caminatas, snacks y ciclo
    const _set=herSettingsHtml;
    herSettingsHtml=function(){
      const h=_set.apply(this,arguments),c=e87(),p=herPrefs(),sw=(k,t,s,v)=>`<label class="hp-row"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" class="hp-sw" data-e87-sw="${k}" ${v?'checked':''}></label>`;
      return h.replace(/(<button type="button" class="secondary"[^>]*data-hp-onb)/,`${sw('agua','Agua','Cuánta tomar y recordatorios, en Inicio.',c.agua)}${sw('walk','Caminatas','Temporizador y meta en la pestaña Cuerpo.',p.walk)}${sw('snacks','Snacks con energía','Ideas y recordatorios para comer lo suficiente.',c.snacks)}${c.sexo!=='h'?sw('ciclo','Mi ciclo','Registro del ciclo en Inicio.',c.ciclo!==false):''}$1`);
    };
    document.addEventListener('change',e=>{
      const k=e.target.dataset?.e87Sw;if(k){const c=e87(),p=herPrefs();if(k==='walk')p.walk=e.target.checked;else c[k]=e.target.checked;if(k==='snacks')s81().reminders.snacks=c.snacks;herSavePrefs();aplicar();applyPrefs();try{renderFood();window.aguaPintar?.();pushReminders()}catch{}return}
      if(e.target.dataset?.hp==='meals'){e87().comida=e.target.checked;persist(true);aplicar()}
    });
    // A quien ya tenía la app se le pregunta una vez
    setTimeout(()=>{try{if(herUnlocked()&&herPrefs().done&&!e87().done&&flowPhase==='setup'&&!$('#herGate'))showOnboarding()}catch(e){console.error(e)}},1800);

    /* ---------- (2) Comida ---------- */
    const DB=[["arroz","Arroz blanco (casero, con aceite)",145,2.6,"C",0,0,0],["huevo","Huevo cocido",155,12.6,"P","huevo",50,0],["huevofrito","Huevo frito o revuelto (con aceite)",196,13.6,"P","huevo",50,0],["leche","Leche semidescremada (ml)",46,3.2,"F","vaso",250,250],["pan","Pan tajado blanco",260,9,"C","tajada",27,0],["panint","Pan tajado integral",250,12,"C","tajada",28,0],["frijol","Fríjoles cocidos (solos)",127,8.7,"C",0,0,0],["frijolant","Fríjoles antioqueños (preparados)",151,6,"C",0,0,0],["arepa","Arepa redonda de maíz",150,3,"C","arepa",90,0],["papa","Papa cocida",87,1.9,"C","papa",150,0],["papaaire","Papa en freidora de aire (sin aceite)",93,2.5,"C",0,0,0],["platano","Plátano maduro (horno/freidora)",135,1.3,"C",0,0,0],["patacon","Patacón",260,1.5,"C",0,0,0],["fideos","Fideos instantáneos (paquete)",446,9,"F","paquete",80,80],["pollo","Pechuga de pollo cocida",165,31,"P",0,0,0],["pollopierna","Pierna/contramuslo de pollo (sin hueso)",215,26,"P",0,0,0],["pollomolido","Pollo molido cocido",190,23,"P",0,0,0],["sardina","Sardinas en salsa de tomate",186,21,"P","sardina",85,0],["atun","Atún en agua (escurrido)",116,26,"P","lata",156,0],["atunac","Atún en aceite (escurrido)",198,29,"P","lata",156,0],["cerdo","Cerdo (lomo/filete) cocido",200,28,"P",0,0,0],["costilla","Costilla de cerdo",290,25,"P",0,0,0],["molida","Carne molida cocida",250,26,"P",0,0,0],["res","Carne de res magra cocida",215,27,"P",0,0,0],["pescado","Pescado (tilapia/bagre) cocido",130,26,"P",0,0,0],["chorizo","Chorizo antioqueño",250,14,"F","chorizo",63,63],["queso","Queso campesino",270,18,"P","tajada",30,0],["mozzarella","Queso mozzarella",300,22,"P","tajada",20,0],["chocolate","Chocolate de mesa (pastilla)",480,4,"F","pastilla",25,25],["aguapanela","Aguapanela (ml)",50,0,"F","vaso",250,250],["jugo","Jugo natural con azúcar (ml)",45,0.3,"F","vaso",300,300],["postre","Postre (porción)",300,4,"F","porción",60,60],["hogao","Hogao",90,1.5,"G","cucharada",15,30],["ensalada","Ensalada / tomate (solo sal)",20,1,"V",0,0,150],["verduras","Verduras cocidas",35,2,"V",0,0,150],["caldo","Caldo / sopa (plato, sin la presa)",40,2.5,"F","plato",350,350],["lentejas","Lentejas cocidas",116,9,"C",0,0,0],["pasta","Pasta / espagueti cocido",158,5.8,"C",0,0,0],["yuca","Yuca cocida",150,1.3,"C",0,0,0],["avena","Avena en hojuelas (cruda)",380,13,"C",0,0,0],["uvas","Uvas",69,0.7,"C",0,0,0],["mandarina","Mandarina",53,0.8,"C","mandarina",90,0],["manzana","Manzana",52,0.3,"C","manzana",180,0],["banano","Banano",89,1.1,"C","banano",120,0],["papaya","Papaya / piña",45,0.5,"C",0,0,0],["gelatina","Gelatina cero",8,1.5,"F","vaso",120,120],["croissant","Croissant",406,8,"C","croissant",60,0],["clara","Clara de huevo",52,11,"P","clara",33,0],["whey","Proteína en polvo",400,80,"P","scoop",30,0],["yogur","Yogur griego natural",97,9,"P",0,0,0],["aguacate","Aguacate",160,2,"G",0,0,50],["aceite","Aceite",884,0,"G","cucharada",13,5],["mani","Mantequilla de maní",588,25,"G","cucharada",16,16],["espinazo","Espinazo de cerdo (la carne) cocido",250,24,"P",0,0,0],["piernacerdo","Pierna de cerdo cocida",210,27,"P",0,0,0],["papacriolla","Papa criolla cocida",90,2,"C","papita",30,0],["limon","Limón",29,1,"F","limón",40,0],["ajo","Ajo (cabeza)",149,6,"F","cabeza",40,0],["pataconaire","Plátano verde (patacón en freidora, sin aceite)",140,1.2,"C",0,0,0],["brocoli","Brócoli (broccoli)",35,2.4,"V",0,0,0],["coliflor","Coliflor cocida",23,1.8,"V",0,0,0],["zanahoria","Zanahoria",36,0.8,"V",0,0,0],["habichuela","Habichuela cocida",35,1.9,"V",0,0,0],["espinaca","Espinaca cocida",23,3,"V",0,0,0],["lechuga","Lechuga",15,1.4,"V",0,0,0],["tomate","Tomate",18,0.9,"V",0,0,0],["pepino","Pepino",15,0.7,"V",0,0,0],["cebolla","Cebolla",40,1.1,"V",0,0,0],["repollo","Repollo",25,1.3,"V",0,0,0],["pimenton","Pimentón",28,1,"V",0,0,0],["remolacha","Remolacha cocida",44,1.7,"V",0,0,0],["ahuyama","Ahuyama cocida",30,1,"V",0,0,0],["calabacin","Calabacín (zucchini)",17,1.2,"V",0,0,0],["champinon","Champiñones",28,2.5,"V",0,0,0],["arveja","Arvejas verdes cocidas",84,5.4,"C",0,0,0],["mazorca","Mazorca / maíz tierno",96,3.4,"C",0,0,0],["arrozint","Arroz integral cocido",123,2.7,"C",0,0,0],["quinua","Quinua cocida",120,4.4,"C",0,0,0],["pure","Puré de papa (con leche y mantequilla)",110,2,"C",0,0,0],["papacasco","Papa en cascos al horno",130,2.6,"C",0,0,0],["tajadas","Tajadas de maduro fritas",230,1.3,"C",0,0,0],["garbanzo","Garbanzos cocidos",164,8.9,"C",0,0,0],["blanquillo","Fríjol blanco cocido",139,9.7,"C",0,0,0],["arepaqueso","Arepa con queso",260,8,"C",0,0,0],["almojabana","Almojábana",330,9,"C",0,0,0],["bunuelo","Buñuelo",400,9,"C",0,0,0],["empanada","Empanada de carne",290,8,"C",0,0,0],["panesito","Pan de sal / francés",280,9,"C",0,0,0],["galletas","Galletas de soda",430,9,"C",0,0,0],["granola","Granola",450,10,"C",0,0,0],["pina","Piña",50,0.5,"C",0,0,0],["naranja","Naranja",47,0.9,"C",0,0,0],["pera","Pera",57,0.4,"C",0,0,0],["mango","Mango",60,0.8,"C",0,0,0],["fresa","Fresas",32,0.7,"C",0,0,0],["sandia","Sandía",30,0.6,"C",0,0,0],["melon","Melón",34,0.8,"C",0,0,0],["guayaba","Guayaba",68,2.6,"C",0,0,0],["higado","Hígado de res",175,27,"P",0,0,0],["lomocerdo","Chuleta de cerdo (asada)",230,27,"P",0,0,0],["chicharron","Chicharrón",540,30,"P",0,0,0],["carnedesm","Carne desmechada",220,28,"P",0,0,0],["albondigas","Albóndigas de res",230,18,"P",0,0,0],["hamburguesa","Carne de hamburguesa",260,24,"P",0,0,0],["pechugapl","Pechuga de pollo apanada",260,24,"P",0,0,0],["muslopiel","Pollo con piel asado",240,25,"P",0,0,0],["salmon","Salmón",208,22,"P",0,0,0],["camaron","Camarones cocidos",99,24,"P",0,0,0],["salchicha","Salchicha",290,12,"F",0,0,60],["salchichon","Salchichón",300,14,"F",0,0,60],["jamon","Jamón",120,18,"F",0,0,60],["mortadela","Mortadela",300,12,"F",0,0,60],["morcilla","Morcilla / rellena",300,10,"F",0,0,60],["quesocrema","Queso crema",340,6,"G",0,0,15],["cuajada","Cuajada",170,13,"P",0,0,0],["lecheentera","Leche entera (ml)",61,3.2,"F",0,0,250],["lechedesl","Leche deslactosada (ml)",46,3.2,"F",0,0,250],["kumis","Kumis (ml)",75,2.8,"F",0,0,200],["yogurbeb","Yogur bebible (ml)",80,2.8,"F",0,0,200],["cafeleche","Café con leche (ml)",40,2,"F",0,0,200],["gaseosa","Gaseosa (ml)",42,0,"F",0,0,300],["chocoleche","Chocolate con leche (ml)",80,3,"F",0,0,250],["mantequilla","Mantequilla / margarina",720,0.5,"G",0,0,15],["mayonesa","Mayonesa",680,1,"G",0,0,15],["salsatom","Salsa de tomate",110,1.2,"G",0,0,15],["crema","Crema de leche",200,2.5,"G",0,0,15],["mani2","Maní",590,25,"G",0,0,15],["almendras","Almendras",580,21,"G",0,0,15],["bocadillo","Bocadillo de guayaba",300,0.4,"F",0,0,60],["arequipe","Arequipe",320,6,"F",0,0,60],["panela","Panela",380,0.5,"F",0,0,60],["azucar","Azúcar",390,0,"F",0,0,60],["torta","Torta / ponqué",370,5,"F",0,0,60],["helado","Helado",200,3.5,"F",0,0,60],["pizza","Pizza (porción)",270,11,"F",0,0,60],["papasfritas","Papas a la francesa",310,3.4,"C",0,0,0],["carve","Carve (soya texturizada, SECA)",321,50,"P",0,0,0]].map(a=>({id:a[0],n:a[1],k:a[2],p:a[3],r:a[4],u:a[5]||'',ug:a[6],dg:a[7]}));
    const mine=()=>e87().mine=e87().mine||{};
    const v8633Cfg=()=>({mine:mine()});
    const v8633Foods=()=>Object.entries(mine()).map(([id,x])=>({id:'m_'+id,u:'',ug:0,dg:0,...x})).concat(DB);
    const v8633Food=id=>v8633Foods().find(f=>f.id===id);
    const v8633Of=(f,g)=>({k:f.k*g/100,p:f.p*g/100});
    const SPLIT={desayuno:25,almuerzo:35,snack:12,cena:28};
    function v8633Budget(type,date){
      const g=metas(),ms=mealsOn(date),est=(m,v,T)=>Number(v)>0?Number(v):T*(SPLIT[m.type]||10)/100;
      const uk=ms.reduce((n,m)=>n+est(m,m.kcal,g.kcal),0),up=ms.reduce((n,m)=>n+est(m,m.protein,g.prot),0);
      const pend=Object.keys(SPLIT).filter(t=>t===type||!ms.some(m=>m.type===t)),sh=SPLIT[type]/pend.reduce((n,t)=>n+SPLIT[t],0);
      const remK=Math.max(0,g.kcal-uk),remP=Math.max(0,g.prot-up);return {k:Math.round(remK*sh),p:Math.round(remP*sh),remK,remP,K:g.kcal,P:g.prot,usedK:uk,usedP:up,ms,pend,type};
    }
    const autoMealType=d=>{const t=defaultMealType(),ms=mealsOn(d);return ms.some(m=>m.type===t)?(['desayuno','almuerzo','cena'].find(x=>!ms.some(m=>m.type===x))||t):t};
    const guardar=(fecha,tipo,items,nota)=>{const pes=items.map(x=>{const f=v8633Food(x.id),o=v8633Of(f,x.g);return {n:f.n.replace(/\s*\(.*\)$/,''),g:Math.round(x.g),k:Math.round(o.k),p:Math.round(o.p*10)/10}});
      data.meals.push({id:uid(),date:fecha,type:tipo,text:pes.map(x=>`${x.n} ${x.g} g`).join(', '),kcal:pes.reduce((n,x)=>n+x.k,0),protein:Math.round(pes.reduce((n,x)=>n+x.p,0)),note:nota||'',createdAt:Date.now()});persist(true)};
    // Qué sumar cuando falta: poco volumen primero
    function extra(rows,k,p,noCarb){
      const out=[],has=id=>rows.some(r=>r.id===id)||out.some(r=>r.id===id),put=(id,g)=>{const f=v8633Food(id);if(!f||!(g>0)||has(id))return;out.push({id,g});const o=v8633Of(f,g);k-=o.k;p-=o.p};
      const n5=g=>Math.round(g/5)*5;
      if(p>=20&&k>=110)put('pollo',n5(Math.min(120,p/.31)));
      if(p>=6&&k>=60&&!has('huevofrito'))put('huevo',50*Math.min(2,Math.max(1,Math.round(p/6.5))));
      if(k>=140)put('lecheentera',250);if(k>=120)put('mani2',30);
      if(k>=110&&!noCarb)put('arroz',n5(Math.min(150,k/1.45)));
      if(k>=70)put('banano',120);if(k>=70)put('queso',30);return out;
    }
    function metaHtml(){
      const g=G();if(!g.kcal||!herPrefs().meals)return '';
      const ms=mealsOn(foodDate),k=ms.reduce((n,m)=>n+(Number(m.kcal)||0),0),p=ms.reduce((n,m)=>n+(Number(m.protein)||0),0),sin=ms.filter(m=>!(Number(m.kcal)>0)).length;
      const bar=(l,v,m,u)=>`<div class="e87-b"><div><span>${l}</span><b>${nEs(v,0)} / ${nEs(m,0)} ${u}</b></div><p><i style="width:${Math.min(100,v/m*100)}%"></i></p></div>`;
      let h=`<div class="card" id="e87Meta">${bar('Calorías',k,g.kcal,'kcal')}${bar('Proteína',p,g.prot,'g')}${sin?`<div class="small">${sin===1?'Una comida no tiene':sin+' comidas no tienen'} calorías anotadas. Usa «Estimar con IA» para que cuente.</div>`:''}`;
      const B=v8633Budget('snack',foodDate);
      if(foodDate===today()&&['desayuno','almuerzo','cena'].every(t=>ms.some(m=>m.type===t))&&B.remK>=120){
        dia=extra([],B.remK,B.remP);const L=dia.map(x=>`<li>${esc(linea(x.id,x.g))} de ${esc(v8633Food(x.id).n.replace(/\s*\(.*\)$/,'').toLowerCase())}</li>`).join('');
        h+=`<strong class="e87-t">Te faltan ${nEs(Math.round(B.remK),0)} kcal. Puedes sumar:</strong><ul>${L}</ul><button type="button" class="primary" data-e87-dia style="width:100%">✓ Lo comí</button>`;
      }
      return h+'</div>';
    }
    let dia=[];
    let linea=(id,g)=>`${Math.round(g)} g`;
    document.addEventListener('click',e=>{if(!e.target.closest?.('[data-e87-dia]'))return;guardar(foodDate,'snack',dia);renderFood();try{renderToday()}catch{}toast('Guardado ✓')});
    {
    const cfg=()=>{const c=data.settings.v8719=data.settings.v8719||{};if(!Array.isArray(c.items))c.items=[];return c};
    const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
    const find=n=>cfg().items.find(x=>N(x.n)===N(n));
    function add(n,nota,by){
      n=String(n||'').trim().slice(0,200);nota=String(nota||'').trim().slice(0,160);if(!n)return null;
      let it=find(n);
      if(it){if(nota)it.nota=nota;if(it.done){it.done=false;delete it.doneAt}return it}
      it={id:uid(),n,at:today()};if(nota)it.nota=nota;if(by)it.by=by;cfg().items.push(it);return it;
    }
    // ---------- Reconocer ----------
    const RAW={res:1.3,cerdo:1.3,piernacerdo:1.4,pollo:1.35,pollomolido:1.3,molida:1.3,pescado:1.2,espinazo:2.5,pollopierna:1.6};
    const LATA={atun:156,atunac:156,sardina:200};
    const KW=[['mozzarella',/mozz?arell?a|mozarela|quesillo/],['quesocrema',/queso crema/],['cuajada',/cuajada/],['arepaqueso',/arepas? (con|de) queso/],['atunac',/atun(es)? en aceite/],['atun',/atun/],['sardina',/sardina/],
      ['papacriolla',/criolla/],['pure',/pure\b/],['papasfritas',/papas? (a la )?francesas?|papas? fritas?/],['papaaire',/papas? .*(freidora|airfryer|horno)/],['papa',/papas?\b/],
      ['pataconaire',/patacon|platanos? verdes?/],['platano',/platano|maduro/],['yuca',/yuca/],['arrozint',/arroz integral/],['arroz',/arroz/],['pasta',/pasta|espagueti|macarron/],['lentejas',/lenteja/],['frijolant',/frijol/],['arepa',/arepa/],['avena',/avena/],['panint',/pan integral/],['pan',/\bpan\b/],['mazorca',/mazorca|maiz/],
      ['pollomolido',/pollo molido/],['pollopierna',/pierna de pollo|contramuslo|muslo|alitas?/],['pollo',/pechuga|\bpollo/],['piernacerdo',/pierna de cerdo|pernil/],['costilla',/costilla/],['chicharron',/chicharron/],['cerdo',/cerdo/],['molida',/molida/],['hamburguesa',/carne de hamburguesa/],['res',/\bres\b|carne|bistec/],['pescado',/pescado|tilapia|bagre|trucha/],['salmon',/salmon/],['camaron',/camaron/],
      ['huevofrito',/huevos? (frito|revuelto|perico)/],['huevo',/huevo/],['carve',/\bcarve\b|soya/],['salchicha',/salchicha/],['chorizo',/chorizo/],['jamon',/jamon/],['queso',/queso/],
      ['brocoli',/brocoli/],['zanahoria',/zanahoria/],['tomate',/tomate/],['cebolla',/cebolla/],['lechuga',/lechuga/],['pepino',/pepino/],['repollo',/repollo/],['ensalada',/ensalada/],['verduras',/verdura/],['aguacate',/aguacate|guacamole/],['mantequilla',/mantequilla/],['mayonesa',/mayonesa/],['crema',/crema de leche/],['aceite',/aceite/],['leche',/leche/],['banano',/banano/]];
    // Platos cuyos ingredientes no vienen dichos: eso lo sabe la IA
    const PLATO=/hamburguesa|pizza|perro caliente|salchipapa|lasana|empanada|burrito|taco|sandwich|sanduche|sushi|wrap|quesadilla|pancake|panqueque|crepe|ramen|nugget|ceviche|bandeja|sancocho|croqueta/;
    // Palabras que no son ingredientes
    const FILL=new Set('a al la las lo los el un una unos unas y e o u de del con sin en por para que se me mi le te eso esa ese esto esta este ahi como asi pues tipo quiero quisiera quiera comer comerme hacer hacerme preparar antoja antojo antojaron antoje antojan antojito hoy almuerzo cena comida va hey oye ve creo entonces ademas tambien mas poco poquito poquitico pedacito pedazo trozo trozos bastante algo adentro dentro encima arriba relleno rellena rellenas rellenos torta tortas tortica torticas tortita tortitas bolita bolitas freidora aire airfryer horno asado asada asadas asados sudado frito frita fritas fritos cocido cocida cocidas cocinada plancha sarten sal limon ajo pimienta especias agua lata latas gramo gramos gr g kg libra unidad unidades medio media tajada tajadas cucharada cucharadas y/o unas junto juntos mezclado mezclada mezclar todo rico cosa cosas casero casera puedo podria vaso huevos huevo'.split(' '));
    const NUM={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,media:.5,medio:.5};
    function qty(c,id){
      const f=v8633Food(id),s=N(c);let m=s.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilos?|gramos?|grs?|g|ml)\b/);
      if(m){let g=Number(m[1].replace(',','.'))*(/^k/.test(m[2])?1000:1);if(RAW[id]&&/crud/.test(s))g/=RAW[id];return g}
      m=s.match(/\b(\d+(?:[.,]\d+)?|un|una|uno|dos|tres|cuatro|cinco|seis|media|medio)\s+(latas?|huevos?|tajadas?|vasos?|lonchas?|cucharadas?|arepas?|chorizos?|salchichas?)\b/);
      if(!m)return 0;
      const n=NUM[m[1]]||Number(m[1].replace(',','.')),u=m[2];
      if(/^lata/.test(u))return LATA[id]?n*LATA[id]:0;
      if(/^huevo/.test(u))return /^huevo/.test(id)?n*50:0;
      if(/^cuchar/.test(u))return n*(f?.r==='G'?13:15);
      if(/^salch/.test(u))return n*45;
      return f?.ug?n*f.ug:/^(tajada|loncha)/.test(u)?n*25:/^vaso/.test(u)?n*250:0;
    }
    function local(text){
      const s=N(text),rows=[],unk=[];
      const parts=s.split(/[,;\n+]|\.(?!\d)|\s+(?:y|e|con|mas|ademas)\s+/).map(x=>x.trim()).filter(Boolean);
      for(const c of parts){
        let rest=c,hit=null;
        for(let i=0;i<4;i++){
          const k=KW.find(([id,rx])=>rx.test(rest)&&v8633Food(id));if(!k)break;
          const id=k[0];hit=id;rest=rest.replace(k[1],' ');
          if(!rows.some(r=>r.id===id))rows.push({id,g:Math.round(qty(c,id))||0,u:qty(c,id)>0});
        }
        const left=rest.replace(/\d+(?:[.,]\d+)?/g,' ').split(/[^a-zñ]+/).filter(w=>w.length>2&&!FILL.has(w)&&!NUM[w]);
        if(!hit&&left.length){
          const f=v8633Foods().find(f=>N(f.n).split(/[^a-zñ]+/)[0]===left[0]||N(f.n)===left.join(' '));
          if(f){if(!rows.some(r=>r.id===f.id)){const g=Math.round(qty(c,f.id));rows.push({id:f.id,g:g||0,u:g>0})}continue}
        }
        unk.push(...left);
      }
      return {rows,unk,plato:PLATO.test(s)};
    }
    async function conIA(text){
      const cat=v8633Foods().map(f=>`${f.id}=${f.n.replace(/\s*\(.*\)$/,'')}`).join('; ');
      const a=await aiAsk({json:true,maxTokens:1200,
        system:`Te dictan una comida casera que alguien quiere hacer (Colombia). Di SOLO sus ingredientes con calorías; no calcules porciones ni opines. Si nombra un plato (hamburguesa, pizza casera…) pon sus ingredientes básicos. No agregues acompañantes que no nombró. Responde SOLO JSON {"items":[{"id":string|null,"nombre":string,"g":number|null,"kcal":number,"proteina":number,"rol":"P"|"C"|"V"|"G"|"F","porcion":number}]}. id: uno de la lista si es el mismo alimento, si no null. g: solo si la persona dijo la cantidad, si no null. kcal y proteina por 100 g como se come. rol: P proteína, C acompañante con almidón, V verdura, G grasa o salsa, F otro de porción fija. porcion: gramos normales por persona. Si no es comida, {"items":[]}. Lista: ${cat}`,
        user:text});
      const j=typeof a==='string'?JSON.parse(a.slice(a.indexOf('{'),a.lastIndexOf('}')+1)):a,rows=[];
      const dijo=/\d|\b(un|una|dos|tres|cuatro|media|medio)\b/.test(N(text));
      for(const x of (Array.isArray(j?.items)?j.items:[]).slice(0,12)){
        let id=x.id&&v8633Food(x.id)?x.id:null;
        if(!id){
          const n=String(x.nombre||'').trim().slice(0,40),k=Math.round(Number(x.kcal)),p=Math.round(Number(x.proteina)*10)/10||0;
          if(!n||!(k>0&&k<=900)||p<0||p>100)continue;
          const mine=v8633Cfg().mine,old=Object.keys(mine).find(q=>N(mine[q].n)===N(n));
          if(old)id='m_'+old;
          else{const q=uid(),r=['P','C','V','G','F'].includes(x.rol)?x.rol:'F';mine[q]={n,k,p,r,dg:'GF'.includes(r)?Math.min(300,Math.max(5,Math.round(Number(x.porcion)||50))):0,ia:true};id='m_'+q}
        }
        const g=dijo?Math.round(Number(x.g)||0):0;
        if(!rows.some(r=>r.id===id))rows.push({id,g:g>0&&g<1500?g:0,u:g>0&&g<1500});
      }
      return rows;
    }
    // ---------- Calcular ----------
    const r5=g=>Math.max(0,Math.round(g/5)*5);
    const nm=f=>String(f.n).replace(/\s*\(.*\)$/,'').replace(/\s+cocid[oa]s?\b/i,'');
    const POCO=['mozzarella','queso','cuajada','quesocrema'];
    const isTuber=id=>/^(papa|yuca|pure)/.test(id),isEgg=id=>/^huevo/.test(id);
    const cls=f=>POCO.includes(f.id)?'poco':isEgg(f.id)?'huevo':f.r==='P'?'prot':f.r==='C'?'carb':f.r==='V'?'veg':'fijo';
    const val=(id,g)=>v8633Of(v8633Food(id),g||0);
    const tot=L=>L.reduce((s,r)=>{const o=val(r.id,r.g);return {k:s.k+o.k,p:s.p+o.p}},{k:0,p:0});
    let st={text:'',type:'',res:null,busy:false,err:'',free:false};
    // Deja en r.g lo que puede comer de cada cosa. u = cantidad que puso él (no se mueve salvo que pida ajustar).
    function calc(){
      const R=st.res;if(!R)return;
      const B=v8633Budget(st.type,foodDate),rows=R.rows;R.B=B;R.extra=[];
      const X=rows.map(r=>({r,f:v8633Food(r.id)})).filter(x=>x.f);X.forEach(x=>{x.c=cls(x.f)});
      const free=X.filter(x=>!x.r.u),of=c=>free.filter(x=>x.c===c);
      const pr=X.filter(x=>x.c==='prot').length||1,metaP=Math.min(45,Math.max(18,B.p));
      for(const x of of('prot')){const id=x.f.id;x.r.g=RAW[id]?Math.round(Math.min(170,Math.max(70,metaP*.85/(x.f.p/100)))/pr):LATA[id]?(pr===1?LATA[id]:r5(LATA[id]/pr)):id==='carve'?r5(100/pr):r5(Math.min(250,metaP/pr/(x.f.p/100)))}
      for(const x of of('poco'))x.r.g=x.f.id==='quesocrema'?20:30;
      for(const x of of('veg'))x.r.g=Math.round(150/Math.max(1,X.filter(y=>y.c==='veg').length)/10)*10;
      for(const x of of('fijo'))x.r.g=x.f.dg||x.f.ug||(x.f.r==='G'?15:60);
      for(const x of of('huevo')){const o=tot(X.filter(y=>y!==x&&y.c!=='carb').map(y=>y.r));x.r.g=50*Math.min(3,Math.max(1,Math.round((metaP-6-o.p)/6.5)))}
      // el acompañante parte de su porción fija y se mueve para cerrar la comida
      const cs=of('carb');
      const carb=()=>{const left=B.k-tot(R.extra).k-tot(X.filter(x=>!cs.includes(x)).map(x=>x.r)).k;
        for(const x of cs){const base=(isTuber(x.f.id)?230:180)/cs.length;let g=Math.max(0,left)/cs.length/(x.f.k/100);g=Math.min(base*1.35,Math.max(base*.35,g));
          x.r.g=x.f.ug&&!isTuber(x.f.id)?Math.max(1,Math.round(g/x.f.ug))*x.f.ug:r5(g)}};
      // sin una proteína de verdad: se aparta espacio para sumar carne
      const sinP=metaP-tot(X.filter(x=>x.c!=='carb').map(x=>x.r)).p-6;
      if(sinP>=14&&!X.some(x=>x.c==='prot'))R.extra=[{id:'pollo',g:r5(Math.min(130,sinP/.31))}];
      carb();
      // si aun así se pasa, bajan la proteína (hasta la mitad) y lo de porción fija
      let over=tot([...rows,...R.extra]).k-B.k;
      if(over>60)for(const x of [...of('prot'),...of('fijo')]){if(over<=0)break;const g=Math.max(x.r.g*.5,x.r.g-over/(x.f.k/100));over-=(x.r.g-g)*x.f.k/100;x.r.g=r5(g)}
      const T=tot([...rows,...R.extra]),k=B.k-T.k,p=metaP-T.p;
      if(k>=90)R.extra.push(...extra(rows,k,p>=8&&!R.extra.length?p:0,X.some(x=>x.c==='carb')).filter(x=>x.g>0));
      else if(p>=12&&k>=20){const n=Math.min(3,Math.round(p/6.5),Math.floor(k/78+.5));if(n>0&&!rows.some(r=>isEgg(r.id)))R.extra.push({id:'huevo',g:n*50})}
    }
    linea=function(id,g){
      const f=v8633Food(id);g=Math.round(g||0);
      if(RAW[id])return `${r5(g*RAW[id])} g cruda`;
      if(LATA[id]&&Math.abs(g/LATA[id]-Math.round(g/LATA[id]))<.04)return `${Math.round(g/LATA[id])} lata${g>LATA[id]*1.5?'s':''} (${g} g escurrida)`;
      if(isEgg(id))return `${Math.round(g/50)} unidad${g>74?'es':''}`;
      if(id==='carve')return `${g} g secos`;
      if(id==='arepa'||id==='pan')return `${Math.round(g/f.ug)} ${f.u}${g>f.ug*1.5?'s':''} (${g} g)`;
      return `${g} ${/\(ml\)/.test(f.n)?'ml':'g'}`;
    };
    const comida=()=>String(MEAL_TYPES[st.type]||'comida').toLowerCase();
    function resHtml(){
      const R=st.res;if(!R)return '';const B=R.B,base=tot(R.rows),all=tot([...R.rows,...R.extra]),d=Math.round(all.k-B.k),mios=R.rows.some(r=>r.u);
      const metaP=Math.min(45,Math.max(18,B.p)),q='tu '+comida();
      const v=R.unk?.length?['ov','🟡 No estoy seguro','Hay algo que no reconocí, así que la cuenta puede quedar corta.']:d>90?['ov','🟡 Se puede, pero te pasas',`Así son ${d} kcal más de lo que le toca a ${q}.`]
        :all.p<metaP-14?['ov','🟡 Se puede, pero le falta proteína',`Quedaría en ${Math.round(all.p)} g y lo ideal son unos ${Math.round(metaP)} g.`]
        :['ok',`✅ Sí es viable para ${q}`,mios?(R.extra.length?'Tus cantidades te sirven; más abajo está lo que falta.':'Con esas cantidades te cuadra.'):'Usa estas cantidades:'];
      const ya=mealsOn(foodDate).some(m=>m.type===st.type);
      const row=(r,ex)=>{const f=v8633Food(r.id),o=val(r.id,r.g);return `<div class="v8719-row"><div class="v8719-t"><b>${esc(nm(f))}</b><small>${Math.round(o.k)} kcal · ${Math.round(o.p)} g de proteína${f.ia?' · valores estimados por la IA':''}</small></div>${st.edit?`<input class="v8719-i" type="number" inputmode="numeric" min="0" value="${Math.round(r.g)}" data-v8719-gr="${esc(r.id)}" data-ex="${ex?1:''}" aria-label="Gramos"> g`:`<span class="v8719-g">${esc(linea(r.id,r.g))}</span>`}<button type="button" class="secondary mini" data-v8719-x="${esc(r.id)}" data-ex="${ex?1:''}" aria-label="Quitar ${esc(nm(f))}">✕</button></div>`};
      const rest=Math.round(B.remK-all.k);
      return `<div class="v8719-res"><div class="v8719-v ${v[0]}"><b>${v[1]}</b><span>${v[2]}</span></div>
        ${R.rows.map(r=>row(r)).join('')}
        ${R.extra.length?`<div class="v8719-h">➕ Además, para completar ${q}</div>${R.extra.map(r=>row(r,1)).join('')}`:''}
        <div class="v8719-tot"><b>Total: ${Math.round(all.k)} kcal · ${Math.round(all.p)} g de proteína</b><small>A ${q} le tocan ${B.k} kcal. Después de comer esto te quedan ${Math.max(0,rest)} kcal para el resto del día.</small></div>
        ${R.unk?.length?`<p class="small">No reconocí: ${esc(R.unk.join(', '))}. Si lleva calorías, escríbelo con otro nombre.</p>`:''}
        ${ya?`<p class="small">Ojo: ya anotaste ${comida()} este día. Si guardas esto, se suma.</p>`:''}
        ${mios&&(d>90||d<-90||v[0]==='ov')?'<button type="button" class="secondary v8719-w" data-v8719-fit>↕ Ajústame las cantidades</button>':''}
        <button type="button" class="primary v8719-w" data-v8719-save>✓ Guardar como ${comida()}</button>
        <button type="button" class="secondary v8719-w" data-v8719-pesar>${st.edit?'✓ Listo':'⚖️ Cambiar los gramos'}</button></div>`;
    }
    async function calcular(){
      const text=($('#v8719T')?.value||st.text||'').trim();st.text=text;if(!text){toast('Escribe qué quieres comer');return}
      if(st.busy)return;st.err='';st.res=null;
      const L=local(text);let rows=L.rows,unk=[...new Set(L.unk)];
      if(L.plato||unk.length||!rows.length){
        if(aiCfg().key){
          st.busy=true;apply();
          try{const r=await conIA(text);if(r.length){rows=r;unk=[]}}catch(e){console.warn('antojitos IA',e)}
          st.busy=false;
        }
        if(L.plato&&rows===L.rows){st.err='Para ese plato necesito internet. Si no tienes, escríbeme los ingredientes separados por comas.';apply();return}
      }
      if(!rows.length){st.err='No reconocí los ingredientes. Escríbelos separados por comas, por ejemplo: papa, atún, mozzarella.';apply();return}
      st.res={rows,unk,extra:[]};calc();add(text,'');persist(true);apply();
      try{$('.v8719-res')?.scrollIntoView({block:'nearest',behavior:'smooth'})}catch{}
    }
    // Pestaña
    function cardHtml(){
      if(!st.type){const t=autoMealType(foodDate);st.type=['desayuno','almuerzo','cena'].includes(t)?t:'almuerzo'}
      const L=cfg().items.slice().reverse().slice(0,8);
      return `<div class="card v8719-card" id="v8719Card"><strong>🍽 ¿Qué quieres comer?</strong>
        <p class="small">Escribe lo que quieres hacer y te digo si te sirve de comida y cuánto usar de cada cosa.</p>
        <div class="seg2 v8719-s">${['desayuno','almuerzo','cena'].map(t=>`<button type="button" class="${st.type===t?'on':''}" data-v8719-type="${t}">${MEAL_TYPES[t]}</button>`).join('')}</div>
        <textarea id="v8719T" rows="3" maxlength="200" placeholder="Ej: torticas de papa con atún y un poquito de mozzarella adentro">${esc(st.text)}</textarea>
        <button type="button" class="primary v8719-w" data-v8719-calc ${st.busy?'disabled':''}>${st.busy?'Pensando…':'¿Cuánto puedo comer?'}</button>
        ${st.err?`<p class="v8719-err">${esc(st.err)}</p>`:''}${resHtml()}
        ${L.length?`<div class="v8719-h">Tus antojos</div>${L.map(x=>`<div class="v8719-row"><button type="button" class="v8719-use" data-v8719-use="${esc(x.id)}">${esc(x.n)}</button><button type="button" class="secondary mini" data-v8719-del="${esc(x.id)}" aria-label="Borrar">✕</button></div>`).join('')}`:''}</div>`;
    }
    function apply(){
      const host=$('#foodBody');if(!host)return;$('#v8719Card')?.remove();$('#e87Meta')?.remove();if(!e87().done)return;
      const at=host.firstElementChild,h=metaHtml()+cardHtml();
      const d=host.querySelector('.food-strip')?.closest('.card')||at;if(d)d.insertAdjacentHTML('afterend',h);else host.insertAdjacentHTML('beforeend',h);
      const sn=$('#h87Card'),me=$('#v8719Card');if(sn&&me)me.after(sn);
    }
    const refresh=()=>{if(document.activeElement?.id!=='v8719T')apply()};
    document.addEventListener('input',e=>{if(e.target?.id==='v8719T')st.text=e.target.value},true);
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v8719-calc],[data-v8719-type],[data-v8719-x],[data-v8719-fit],[data-v8719-save],[data-v8719-pesar],[data-v8719-use],[data-v8719-del]');if(!t)return;
      e.preventDefault();e.stopPropagation();const D=t.dataset,R=st.res;
      if(t.matches('[data-v8719-calc]'))return void calcular();
      if(D.v8719Type){st.type=D.v8719Type;calc();return apply()}
      if(D.v8719Use){st.text=cfg().items.find(x=>x.id===D.v8719Use)?.n||'';const i=$('#v8719T');if(i)i.value=st.text;return void calcular()}
      if(D.v8719Del){cfg().items=cfg().items.filter(x=>x.id!==D.v8719Del);persist(true);return apply()}
      if(!R)return;
      if(D.v8719X){
        if(D.ex)R.extra=R.extra.filter(x=>x.id!==D.v8719X);
        else{R.rows=R.rows.filter(x=>x.id!==D.v8719X);if(R.rows.length)calc();else st.res=null}
        return apply();
      }
      if(t.matches('[data-v8719-fit]')){R.rows.forEach(r=>{r.u=false});calc();return apply()}
      const L=[];for(const r of [...R.rows,...R.extra]){const x=L.find(y=>y.id===r.id);if(x)x.g+=r.g;else if(r.g>0)L.push({id:r.id,g:Math.round(r.g)})}
      if(t.matches('[data-v8719-save]')){
        guardar(foodDate,st.type,L,st.text);
        const n=MEAL_TYPES[st.type],k=Math.round(tot(L).k);st={text:'',type:'',res:null,busy:false,err:''};
        persist(true);renderFood();try{renderToday()}catch{}toast(`${n} guardado ✓ · ${k} kcal`);return;
      }
      st.edit=!st.edit;apply();
    },true);
    document.addEventListener('change',e=>{const i=e.target.closest?.('[data-v8719-gr]');if(!i||!st.res)return;const L=i.dataset.ex?st.res.extra:st.res.rows,x=L.find(y=>y.id===i.dataset.v8719Gr);if(!x)return;x.g=Math.max(0,Number(i.value)||0);x.u=true;apply()});
    const _rf=renderFood;
    renderFood=function(){const r=_rf.apply(this,arguments);try{apply()}catch(err){console.error(err)}return r};
    document.head.insertAdjacentHTML('beforeend',`<style id="v8719css">
      .v8719-i{width:74px!important;flex:none;text-align:center;padding:8px 4px}
      .v8719-card>strong{display:block;margin-bottom:4px;font-size:18px}
      .v8719-card textarea{width:100%;margin:10px 0;font-size:16px;resize:vertical}
      .v8719-w{width:100%;margin:8px 0 0}
      .v8719-err{color:var(--orange,#f59e0b)}
      .v8719-res{margin-top:14px}
      .v8719-v{display:flex;flex-direction:column;gap:3px;padding:11px 13px;border-radius:14px;border:1px solid var(--green);margin-bottom:4px}
      .v8719-v b{font-size:16px}.v8719-v.ov{border-color:var(--orange,#f59e0b)}
      .v8719-h{margin:16px 0 4px;font-weight:700}
      .v8719-g{font-weight:700;text-align:right;max-width:42%}
      .v8719-tot{padding:12px 0;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:3px}.v8719-tot small{color:var(--muted)}
      .v8719-use{flex:1;min-width:0;text-align:left;margin:0;padding:8px 0;background:transparent;border:0;color:var(--text);font-weight:400;overflow-wrap:anywhere}
      .v8719-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line,rgba(127,127,127,.18))}
      .v8719-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}
      .v8719-t small{color:var(--muted);font-size:12px}
      .v8719-row .mini{min-width:40px}
    </style>`);
    }

    /* ---------- (3) Caminatas ---------- */
    {
      const sec=$('#body');if(sec&&!$('#e87Walk')){const d=document.createElement('div');d.id='e87Walk';sec.querySelector('.sectionhead')?.after(d)}
    const walks=()=>(data.walks=Array.isArray(data.walks)?data.walks:[]);
    const isCam=w=>!!w&&w.place==='cinta';
    const N=(x,d=1)=>Number(x).toLocaleString('es-CO',{maximumFractionDigits:d});
    const kmOf=w=>{const k=Number(w.km);if(k>0)return k;const v=Number(w.kmh),m=Number(w.min);return v>0&&m>0?v*m/60:0};
    // Lunes a domingo de esta semana
    function weekRange(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));const a=d.toLocaleDateString('en-CA');d.setDate(d.getDate()+6);return [a,d.toLocaleDateString('en-CA')]}
    // «30» = 30 min; «30:15» = 30 min 15 s (como lo muestra la pantalla de la caminadora)
    function parseTime(s){s=String(s||'').trim().replace(',','.');if(!s)return 0;const m=s.match(/^(\d+):(\d{1,2})$/);if(m)return Number(m[1])+Number(m[2])/60;const v=parseFloat(s);return isFinite(v)&&v>0?v:0}
    const camList=()=>walks().filter(isCam).sort((a,b)=>String(b.date).localeCompare(String(a.date))||(b.at||0)-(a.at||0));
    const sig=()=>camList().map(w=>[w.id,w.date,w.min,w.kmh||'',w.km||'',w.cal||''].join('~')).join('|')+(L?'|L'+(L.run?1:0):'')+(fin?'|F':'');
    // ---------- Meta progresiva ----------
    const MAXV=6,r1=x=>Math.round(x*10)/10,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
    function lvl(){
      const c=data.settings.v8720=data.settings.v8720||{};
      if(!(c.min>0&&c.kmh>0)){
        const h=camList().filter(w=>Number(w.min)>=10&&kmOf(w)>0).slice(0,3),av=f=>h.reduce((n,w)=>n+f(w),0)/h.length;
        c.min=h.length?clamp(Math.round(av(w=>Number(w.min))),15,40):20;c.kmh=h.length?clamp(r1(av(w=>kmOf(w)/(Number(w.min)/60))),3.5,MAXV):4.5;c.ok=0;c.hard=0;
      }
      return c;
    }
    const isLeg=()=>{try{return /pierna/i.test(ROUTINES[dayOf(today())]?.title||'')}catch{return false}};
    function goal(){const c=lvl();return isLeg()?{min:20,kmh:Math.max(3.5,r1(c.kmh-.6)),leg:true}:{min:c.min,kmh:c.kmh}}
    function progress(w,g,feel){
      const c=lvl();if(g.leg)return 'Hoy era de pierna, así que tu meta sigue igual.';
      const avg=kmOf(w)/(w.min/60),done=w.min>=g.min*.9&&avg>=g.kmh-.35;
      if(feel==='dura'){c.ok=0;c.hard=(c.hard||0)+1;if(c.hard<2)return 'La próxima repites la misma meta.';c.hard=0;c.min>24?c.min-=4:c.kmh=Math.max(3.5,r1(c.kmh-.3));return 'Van dos duras seguidas: bajo un poco la meta.'}
      c.hard=0;if(!done){c.ok=0;return 'No llegaste a la meta de hoy; la próxima la repites.'}
      c.ok=(c.ok||0)+1;if(feel!=='facil'&&c.ok<2)return 'Meta cumplida. Una más así y sube.';
      c.ok=0;if(avg>c.kmh)c.kmh=clamp(r1(avg),3.5,MAXV);
      if(c.min<40)c.min=Math.min(40,c.min+2);else if(c.kmh<MAXV){c.kmh=Math.min(MAXV,r1(c.kmh+.2));c.min=34}
      return '¡Meta cumplida! La próxima sube.';
    }
    // ---------- En vivo ----------
    const LK='mp_cam_live_v1',TOPE=3*36e5;let L=null,fin=null;
    try{L=JSON.parse(localStorage.getItem(LK)||'null')}catch{}
    const store=()=>{try{L?localStorage.setItem(LK,JSON.stringify(L)):localStorage.removeItem(LK)}catch{}};
    const kcMin=v=>(.1*v*1000/60+3.5)*(Number(lastWeight())||60)/1000*5; // ACSM, caminar en plano
    function flush(){
      if(!L||!L.run)return;const n=Date.now();let d=Math.max(0,n-L.at);if(L.ms+d>=TOPE){d=Math.max(0,TOPE-L.ms);L.run=false}
      L.ms+=d;L.km+=L.v*d/36e5;L.kc+=L.v>0?kcMin(L.v)*d/6e4:0;L.at=n;
    }
    const clock=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),p=x=>String(x).padStart(2,'0');return (h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)};
    // Suave 3 min, meta, y los últimos 2 min suaves
    function phase(){
      const g=L.goal,m=L.ms/6e4,soft=Math.max(3,r1(g.kmh-1));
      if(m>=g.min)return {k:'fin',v:0,t:'✅ Meta cumplida. Termina o sigue si quieres.',say:'Cumpliste la meta de hoy.'};
      if(m>=g.min-2)return {k:'calma',v:soft,t:`Últimos 2 minutos: baja a ${N(soft)} km/h`,say:`Últimos dos minutos. Baja a ${N(soft)}.`};
      if(m>=3)return {k:'meta',v:g.kmh,t:`Ponla en ${N(g.kmh)} km/h`,say:`Sube a ${N(g.kmh)} kilómetros por hora.`};
      return {k:'suave',v:soft,t:`Empieza suave: ${N(soft)} km/h`,say:''};
    }
    function liveHtml(){
      const sp=(d,l)=>`<button type="button" class="secondary" data-v20-v="${d}">${l}</button>`;
      return `<div class="v20-tip" id="v20Tip"></div><div class="v20-clock" id="v20Clock"></div><div class="v20-bar"><i id="v20Bar"></i></div>
        <div class="v20-lab">Velocidad (km/h)</div>
        <div class="v20-sp">${sp(-.5,'−0,5')}${sp(-.1,'−0,1')}<b id="v20V"></b>${sp(.1,'+0,1')}${sp(.5,'+0,5')}</div>
        <button type="button" class="secondary v20-w" data-v20-goalv id="v20G"></button>
        <div class="cp-stats"><div class="cp-stat"><strong id="v20K"></strong><span>km</span></div><div class="cp-stat"><strong id="v20C"></strong><span>kcal aprox.</span></div><div class="cp-stat"><strong id="v20A"></strong><span>km/h promedio</span></div></div>
        <div class="v20-2"><button type="button" class="secondary" data-v20-pause>${L.run?'⏸ Pausar':'▶ Seguir'}</button><button type="button" class="primary" data-v20-end>⏹ Terminar</button></div>`;
    }
    function paint(){
      if(!L||!$('#v20Clock'))return;const P=phase(),set=(id,x)=>{const e=$(id);if(e&&e.textContent!==x)e.textContent=x};
      set('#v20Clock',clock(L.ms));set('#v20V',N(L.v));set('#v20K',N(L.km,2));set('#v20C',String(Math.round(L.kc)));set('#v20A',L.ms>3e4?N(L.km/(L.ms/36e5)):'—');
      set('#v20Tip',L.run?P.t:'En pausa');$('#v20Bar').style.width=Math.min(100,L.ms/6e4/L.goal.min*100)+'%';
      const b=$('#v20G');b.classList.toggle('hidden',!P.v||Math.abs(P.v-L.v)<.25);set('#v20G',`Ya la puse en ${N(P.v)}`);
    }
    function tick(){
      if(!L)return;const was=L.run;flush();const P=phase();
      if(was&&L.said!==P.k){L.said=P.k;if(P.say){try{navigator.vibrate?.(300)}catch{}}}
      store();if(was!==L.run)render();paint();
    }
    function finHtml(){
      const w=fin.w;return `<div class="v20-tip">${N(w.min,0)} min · ${N(w.km,2)} km · ${N(w.kmh)} km/h promedio · ≈${Math.round(fin.kc)} kcal</div>
        <div class="v20-lab">¿Cómo la sentiste?</div><div class="v20-3">${[['facil','Fácil'],['bien','Bien'],['dura','Dura']].map(([k,l])=>`<button type="button" class="${k==='bien'?'primary':'secondary'}" data-v20-feel="${k}">${l}</button>`).join('')}</div>
        <button type="button" class="secondary v20-w" data-v20-drop>No guardarla</button>`;
    }
    function goalHtml(){
      const g=goal(),hoy=camList().some(w=>w.date===today()&&w.src==='cam');
      return `${hoy?'<p class="small" style="margin:4px 0">✅ Ya caminaste hoy. Si haces otra, que sea opcional.</p>':''}<div class="v20-goal"><small>${g.leg?'Hoy, suave':hoy?'Tu próxima meta':'Tu meta de hoy'}</small><b>${g.min} min a ${N(g.kmh)} km/h</b>
        <span>${g.leg?'Es día de pierna: corta y suave para no quitarle fuerza al entreno.':'Los primeros 3 y los últimos 2 minutos van más suaves. Debes poder hablar sin ahogarte: así gastas grasa sin cansar las piernas para entrenar.'}</span></div>
        <button type="button" class="primary v20-w" data-v20-start>▶ Empezar caminata</button>`;
    }
    function act(t){
      const v=t.closest('[data-v20-v]');
      if(t.closest('[data-v20-start]')){const g=goal();L={date:today(),at:Date.now(),run:true,v:Math.max(3,r1(g.kmh-1)),ms:0,km:0,kc:0,goal:g,said:'suave'};store();render();return true}
      if(L){
        if(v){flush();L.v=clamp(r1(L.v+Number(v.dataset.v20V)),0,10);store();paint();return true}
        if(t.closest('[data-v20-goalv]')){flush();L.v=phase().v||L.v;store();paint();return true}
        if(t.closest('[data-v20-pause]')){if(L.run){flush();L.run=false}else{L.run=true;L.at=Date.now()}store();render();return true}
        if(t.closest('[data-v20-end]')){
          flush();if(L.ms<6e4||!(L.km>0)){if(confirm('Llevas menos de un minuto. ¿Descartarla?')){L=null;store();render()}return true}
          const min=Math.max(1,Math.round(L.ms/6e4));fin={g:L.goal,kc:L.kc,w:{id:uid(),at:Date.now(),date:L.date,min,place:'cinta',src:'cam',kmh:r1(L.km/(L.ms/36e5)),km:Math.round(L.km*100)/100,meta:{min:L.goal.min,kmh:L.goal.kmh}}};
          L.run=false;store();render();return true;
        }
      }
      const f=t.closest('[data-v20-feel]');
      if(f&&fin){const w=fin.w;w.feel=f.dataset.v20Feel;walks().push(w);const m=progress(w,fin.g,w.feel);fin=null;L=null;store();persist(true);render();toast('🏃 Guardada. '+m);return true}
      if(fin&&t.closest('[data-v20-drop]')){if(confirm('¿Borrar esta caminata sin guardarla?')){fin=null;L=null;store();render()}return true}
      return false;
    }
    function html(){
      const all=camList(),[a,b]=weekRange(),wk=all.filter(w=>w.date>=a&&w.date<=b),last=all[0];
      const s=wk.reduce((x,w)=>({min:x.min+(Number(w.min)||0),km:x.km+kmOf(w),cal:x.cal+(Number(w.cal)||(kmOf(w)>0?kcMin(kmOf(w)/(w.min/60))*w.min:0))}),{min:0,km:0,cal:0});
      const stat=(v,l)=>`<div class="cp-stat"><strong>${v}</strong><span>${l}</span></div>`;
      const rows=all.slice(0,5).map(w=>`<div class="cp-row"><div><strong>${esc(dateLabel(w.date))}</strong><div class="small">${esc(w.min)} min${w.kmh?` · ${N(w.kmh)} km/h`:''}${kmOf(w)?` · ${N(kmOf(w),2)} km`:''}${w.cal?` · ${N(w.cal,0)} kcal (pantalla)`:''}</div></div><button type="button" class="secondary mini danger" data-v20-del="${esc(w.id)}" aria-label="Eliminar">🗑</button></div>`).join('');
      return `<div class="card" id="v8720card"><strong>🚶 Caminata</strong>
${fin?finHtml():L?liveHtml():goalHtml()}
<details class="v20-old"><summary>Anotar una que ya hice</summary><div class="cp-grid"><div class="field"><label for="v20Date">Fecha</label><input type="date" id="v20Date" value="${today()}"></div>
<div class="field"><label for="v20Min">Tiempo (min)</label><input id="v20Min" inputmode="text" placeholder="30 ó 30:15"></div>
<div class="field"><label for="v20Kmh">Velocidad (km/h)</label><input type="number" id="v20Kmh" min="0" max="10" step="0.1" inputmode="decimal" placeholder="${last&&last.kmh?esc(last.kmh):'4.0'}"></div>
<div class="field"><label for="v20Km">Distancia (km)</label><input type="number" id="v20Km" min="0" step="0.01" inputmode="decimal" placeholder="opcional"></div>
<div class="field"><label for="v20Cal">Calorías (pantalla)</label><input type="number" id="v20Cal" min="0" step="1" inputmode="numeric" placeholder="opcional"></div></div>
<button type="button" class="primary" data-v20-save style="width:100%;margin-top:10px">Guardar caminata</button></details>
<div class="cp-stats" style="margin-top:12px">${stat(wk.length,'esta semana')}${stat(s.min,'minutos')}${stat(N(s.km),'km')}${stat(s.cal?N(s.cal,0):'—','kcal aprox.')}</div>
${rows?`<div class="cp-list" style="margin-top:8px">${rows}</div>`:''}</div>`;
    }
    function render(){const c=$('#v8720');if(!c)return;c.innerHTML=html();c.dataset.sig=sig();paint()}
    function mount(){
      const pane=$('#e87Walk');if(!pane)return;
      let c=$('#v8720');
      if(!c||c.parentNode!==pane){c=document.createElement('div');c.id='v8720';pane.insertBefore(c,pane.firstChild);render();return}
      // Solo se redibuja si cambiaron los datos y no está escribiendo
      if(c.dataset.sig!==sig()&&!c.contains(document.activeElement))render();
    }
    function save(){
      const num=id=>{const v=parseFloat(String($(id)?.value||'').replace(',','.'));return isFinite(v)?v:0};
      const date=$('#v20Date')?.value||today(),t=parseTime($('#v20Min')?.value),kmh=num('#v20Kmh'),dist=num('#v20Km'),cal=Math.round(num('#v20Cal'));
      if(!(t>0)){toast('Escribe el tiempo que marcó la pantalla.');$('#v20Min')?.focus();return}
      const min=Math.max(1,Math.round(t));
      if(min>600){toast('Revisa el tiempo.');return}
      if(kmh>10){toast('Revisa la velocidad: máximo 10 km/h.');return}
      const w={id:uid(),at:Date.now(),date,min,place:'cinta',src:'cam'};
      if(kmh>0)w.kmh=kmh;if(dist>0)w.km=dist;if(cal>0)w.cal=cal;
      walks().push(w);persist(true);render();
      
      toast('🏃 Caminata guardada.');
    }
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest?.('#v8720'))return;
      if(act(t))return;
      if(t.closest('[data-v20-save]')){save();return}
      const d=t.closest('[data-v20-del]');
      if(d){if(!confirm('¿Eliminar esta caminata?'))return;data.walks=walks().filter(w=>w.id!==d.dataset.v20Del);persist(true);render();
        toast('Caminata eliminada.')}
    });
    setInterval(()=>{try{tick()}catch(e){console.error(e)}},1000);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8720css">
      .v20-goal{display:flex;flex-direction:column;gap:3px;margin:8px 0}.v20-goal small,.v20-goal span{color:var(--muted);font-size:13px}.v20-goal b{font-size:24px}
      .v20-w{width:100%;margin:8px 0}.v20-tip{font-size:17px;font-weight:700;color:var(--green);margin:8px 0 0}
      .v20-clock{font-size:58px;line-height:1.1;font-weight:800;text-align:center;font-variant-numeric:tabular-nums;margin:6px 0}
      .v20-bar{height:8px;border-radius:8px;background:var(--panel2);overflow:hidden;margin-bottom:12px}.v20-bar i{display:block;height:100%;width:0;background:var(--green)}
      .v20-lab{font-size:13px;color:var(--muted);margin:8px 0 6px}
      .v20-sp{display:grid;grid-template-columns:1fr 1fr 1.2fr 1fr 1fr;gap:6px;align-items:center}.v20-sp button{margin:0;padding:14px 2px;font-size:15px;min-width:0}.v20-sp b{font-size:30px;text-align:center}
      .v20-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.v20-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.v20-2 button,.v20-3 button{margin:0;padding:14px 4px}
      .v20-old{margin-top:12px}.v20-old>summary{color:var(--muted);font-size:14px;padding:6px 0}
    </style>`);
    setInterval(()=>{try{mount()}catch(e){console.error(e)}},800);
    setTimeout(()=>{try{mount()}catch(e){console.error(e)}},600);
    }

    /* ---------- (4) Entreno ---------- */
    {
    const menos=s=>s?.rir===''||s?.rir==null?2:Math.min(3,Math.max(0,3-Number(s.rir)));
    const hechas=(ex,i)=>ex.sets.slice(0,i).filter(s=>s.completedAt&&setType(s)==='normal'&&isEffectiveSet(s)&&Number(s.solo)>0&&Number(s.load)>0);
    const _tt24=todayTarget;
    todayTarget=function(ex,idx){
      let t=_tt24.apply(this,arguments);if(!t)return t;
      const dl=!!deloadState();
      if(dl){const g=targetForSet(ex,idx),r=Math.max(1,Number(g.solo)-menos(g));
        t={load:Number(g.load),reps:r,unit:g.unit||'kg',loadMode:g.loadMode,why:'semana de descarga: mismo peso, menos repeticiones y te guardas 3'}}
      const s0=ex.sets[idx];if(!dl&&Number(s0.goalReps)>0&&Number(s0.load)>0&&Number(s0.load)!==t.load)t={...t,load:Number(s0.load),reps:Number(s0.goalReps),unit:s0.unit||t.unit,why:'según lo que hiciste la vez pasada'};
      const h=hechas(ex,idx).at(-1);
      if(h&&(Number(h.load)!==t.load||(h.unit||'kg')!==t.unit)){
        const rr=repRange(ex),hi=rr?rr[1]:99,n=Number(h.solo);
        t={load:Number(h.load),reps:Math.max(1,dl?n:Math.min(hi,n)),unit:h.unit||'kg',loadMode:h.loadMode||t.loadMode,why:'sigues con el peso que pusiste hoy'};
      }
      return t;
    };
    function pesos(){
      if(editingExisting||flowPhase==='setup')return;
      for(const ex of draft){
        if(ex.tgt21||!ex.sets)continue;ex.tgt21=true;if(hechas(ex,ex.sets.length).length)continue;
        const L=ex.sets.map((s,i)=>[s,todayTarget(ex,i),targetForSet(ex,i)]);
        for(const [s,t,g] of L)if(t&&g&&!s.completedAt&&Number(s.load)===Number(g.load)&&(s.unit||'kg')===t.unit)s.load=t.load;
      }
    }
    const _sg24=seriesGuidance;
    seriesGuidance=function(ex,index){
      let h=_sg24.apply(this,arguments);
      try{
        if(todayTarget(ex,index))h=h.replace(/^<strong>.*?<\/strong><div class="series-guidance">.*?<\/div>/s,'');
        if(deloadState())h=h;
      }catch(e){console.error(e)}
      return h;
    };
    const _rf24=renderFocus;
    renderFocus=function(){
      try{pesos()}catch(e){console.error(e)}
      const r=_rf24.apply(this,arguments);
      try{const c=$('#focusContent .focus-card');if(c?.__target&&c.querySelector('.target-chip'))c.querySelectorAll('[data-repeat]').forEach(b=>b.remove())}catch(e){console.error(e)}
      return r;
    };
    }
  orderByRoutine=function(items){return Array.isArray(items)?items.slice():items};
  saveRoutineOrder=function(){};
  const _restSeconds8660=restSeconds;
  restSeconds=function(name){
    const base=_restSeconds8660(name);
    try{
      const ex=draft.find(e=>e.name===name&&e.superset);if(!ex)return base;
      const ms=draft.filter(x=>x.superset===ex.superset&&!x.skipped);if(ms.length<2)return base;
      return Math.max(base,...ms.map(x=>Number(_restSeconds8660(x.name))||0));
    }catch{return base}
  };
  const V8716_PESADOS=/prensa|peso muerto|sentadilla|hack/i;
  {
    const _beginRest8716=beginRest;
    beginRest=function(){
      try{
        const L=lastCompletedRef,N=pendingNext;
        if(L&&N&&L.exerciseId===N.exerciseId){
          const ex=draft.find(x=>x.id===L.exerciseId),a=ex?.sets.find(s=>s.id===L.setId),b=ex?.sets.find(s=>s.id===N.setId);
          if(a&&b&&a!==b&&setType(a)==='warmup'&&setType(b)==='warmup'&&!V8716_PESADOS.test(ex.name)&&setActiveById(N.exerciseId,N.setId)){
            pendingNext=null;flowPhase='set';if(!b.presentedAt)b.presentedAt=Date.now();renderFocus();saveActive();toast('Sigue el calentamiento, sin descanso.');return;
          }
        }
      }catch(e){console.error(e)}
      return _beginRest8716.apply(this,arguments);
    };
  }

    const _c8661=carryLoadForward;
    carryLoadForward=function(ex,from){
      _c8661.apply(this,arguments);
      try{
        const cur=ex?.sets?.[from];if(!cur||!isEffectiveSet(cur)||setType(cur)!=='normal'||!(Number(cur.load)>0))return;
        const eq=setEquipment(cur,ex.equipment||'');let n=0,nl=null;
        for(let i=from+1;i<(ex.sets||[]).length;i++){
          const nx=ex.sets[i];
          if(!isEffectiveSet(nx)||nx.completedAt||nx.startedAt||setType(nx)!=='normal')continue;
          if(String(nx.load)===String(cur.load)&&(nx.unit||'kg')===(cur.unit||'kg'))continue;
          nx.load=cur.load;nx.unit=cur.unit||'kg';nx.loadMode=loadMode(cur,eq);nx.equipment=eq;nx.station=cur.station||ex.station||'';
          nx.execution=cur.execution||profileForExercise(ex).execution||'bilateral';nx.autoLoad=true;n++;nl=cur.load;
        }
        if(n)toast(`Las ${n===1?'serie que falta queda':n+' series que faltan quedan'} con ${nl} ${cur.unit||'kg'}.`);
      }catch(e){console.error(e)}
    };


    // Inicio: continuar el entreno a medias
    const _hh=renderHerHome;
    renderHerHome=function(){
      const r=_hh.apply(this,arguments);
      try{const a=flowPhase==='setup'?readActive():null,t=$('#herTop');if(a&&t)t.insertAdjacentHTML('afterbegin',`<div class="card her-banner hot" data-e87-go><div class="ic">▶</div><div><strong>Continuar ${esc(a.title||'tu entreno')}</strong><span class="small">Quedó a medias: ${completedCount(a.draft)} series guardadas.</span></div><span class="go">›</span></div>`)}catch(e){console.error(e)}return r};
    const _go87=go;go=function(s){const r=_go87.apply(this,arguments);if(s==='home')renderHerHome();return r};
    document.addEventListener('click',e=>{if(!e.target.closest?.('[data-e87-go]'))return;e.preventDefault();e.stopPropagation();if(flowPhase==='setup')restoreActiveSession();else go('train')},true);

    document.head.insertAdjacentHTML('beforeend',`<style id="e87css">
      .e87-o{display:grid;gap:8px;margin:10px 0}.e87-o button,.e87-d button{padding:13px;border-radius:16px;border:1.5px solid var(--t-f2a9c9);background:#fff;color:var(--t-8e1d55);font-size:16px}
      .e87-o small{display:block;color:var(--muted);margin-top:2px;font-size:13px}.e87-o button.on,.e87-d button.on{background:var(--t-e94b8a);color:#fff;border-color:transparent}.e87-o button.on small{color:#fff}
      .e87-d{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-bottom:14px}.e87-f{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.e87-f label{font-size:13px;color:var(--muted)}.hg-card .e87-f input{letter-spacing:0;padding:12px 4px;margin-top:4px}
      .e87-l{list-style:none;margin:0 0 12px}.e87-l .no{opacity:.55}
      .e87-b{margin-bottom:10px}.e87-b>div{display:flex;justify-content:space-between}.e87-b p{height:9px;border-radius:9px;background:var(--panel2);overflow:hidden;margin:5px 0 0}.e87-b i{display:block;height:100%;background:var(--t-e94b8a)}
      .e87-t{display:block;margin-top:12px}#e87Meta ul{margin:6px 0 10px;padding-left:20px}
      body.e87-nosnack #h87Card,body.e87-nociclo #cycleBox,body:not(.e87-walk) #e87Walk,body:not(.pref-measures) #coachBox,body:not(.pref-measures) #prioCard,body:not(.pref-measures) #bodyCards{display:none!important}
      .cp-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px}.cp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.cp-stat{display:flex;flex-direction:column;padding:9px 8px;border-radius:12px;background:var(--panel2);border:1px solid var(--line)}
      .cp-stat strong{font-size:19px;line-height:1.1}.cp-stat span{font-size:11px;color:var(--muted)}.cp-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
    </style>`);
    aplicar();try{applyPrefs()}catch(e){console.error(e)}
  }
