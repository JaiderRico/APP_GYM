  /* ===================== v8.7.30 · Claude puede corregir, borrar y deshacer ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8736). Agrega órdenes a `window.v8677Run` (bandeja de Claude, v8677):
  //   corregir_comida {mealId, comida?, fecha?, items?, nota?}   (items reemplaza todos los alimentos)
  //   corregir_serie {entrenoId, ejercicio, serie, visto?, peso?, reps?, rir?, unidad?}   agregar_serie {entrenoId, ejercicio, peso, reps, rir?, unidad?}
  //   borrar_serie {entrenoId, ejercicio, serie, visto?}   borrar_ejercicio {entrenoId, ejercicio}
  //   corregir_entreno {entrenoId, fecha?, titulo?}   borrar_entreno {entrenoId}
  //   peso {fecha?, kg}   borrar_peso {fecha}   medida {fecha?, waist?, chest?, arm?, thigh?}   borrar_medida {fecha}
  //   caminata {fecha?, min, km?, kmh?, cal?, place?}   corregir_caminata {caminataId, …}   borrar_caminata {caminataId}
  //   agua {fecha?, ml}   agua_dia {fecha?, ml}  (deja el total de ese día)   despensa_quitar {items:["pechuga"]}
  //   deshacer {orden}   (id de una orden anterior: comidas, entrenos, peso, medidas, caminatas, creatina, agua o «Lo que tengo»)
  // `serie` es el número que ve Claude en el estado: cuenta solo las efectivas (sin calentamiento), desde 1. `visto` = texto de esa serie; si ya no
  // coincide, no se toca nada. Antes de cada orden se guarda solo lo que cambió en `settings.v8737.hist` (últimas 25).
  // El estado lleva `registros` {entrenos (21 días, con id), pesos, medidas, caminatas, agua}.
  if(V8661_ON&&window.v8677Run){
    const RUN=window.v8677Run,N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
    const malo=t=>{throw new Error(t)};
    const dia=(d,def)=>{if(d==null||d==='')return def===undefined?malo('falta la fecha'):def;d=String(d);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||isNaN(new Date(d+'T12:00:00')))malo('fecha dañada: '+d);if(d>today())malo('esa fecha no ha llegado: '+d);return d};
    const num=(v,min,max,que)=>{const n=Number(v);if(v===null||v===''||!isFinite(n)||n<min||n>max)malo(`${que} fuera de rango`);return n};
    const has=(c,k)=>c[k]!==undefined;
    const L=k=>(data[k]=Array.isArray(data[k])?data[k]:[]);
    const agua=()=>{const s=data.settings.agua=data.settings.agua||{};if(!s.d||typeof s.d!=='object')s.d={};return s.d};
    const pan=()=>((data.settings.v8641||{}).pan||{}).items||[];
    const entreno=id=>L('workouts').find(w=>w.id===id)||malo('no encontré ese entreno');
    const buscaEj=(w,n)=>{const T=(w.exercises||[]).filter(e=>e.id===n||N(e.name)===N(n));if(T.length>1)malo(`«${n}» está dos veces: falta el id`);return T[0]};
    const ej=(w,n)=>buscaEj(w,n)||malo(`«${n}» no está en ese entreno`);
    const efectivas=e=>(e.sets||[]).filter(isEffectiveSet);
    const txt=(s,e)=>`${loadText(s,setEquipment(s,e.equipment||''))}×${Number(s.solo)||0}${s.rir!=null&&s.rir!==''?' RIR '+s.rir:''}`;
    const serie=(e,c)=>{const s=efectivas(e)[num(c.serie,1,99,'serie')-1]||malo(`${e.name} no tiene serie ${c.serie}`);if(c.visto&&N(c.visto)!==N(txt(s,e)))malo(`la serie ${c.serie} ya no es la que vi (es ${txt(s,e)})`);return s};
    function poner(s,c){
      if(has(c,'peso'))s.load=num(c.peso,0,1000,'peso');
      if(has(c,'reps'))s.solo=Math.round(num(c.reps,0,200,'reps'));
      if(has(c,'rir'))s.rir=c.rir===null?null:num(c.rir,0,4,'RIR');
      if(has(c,'unidad')){if(!['kg','lb','plates'].includes(c.unidad))malo('unidad: kg, lb o plates');s.unit=c.unidad}
      if(setType(s)==='failure'||Number(s.assisted)>0)s.rir=0;
    }
    const dibuja=()=>setTimeout(()=>{try{if(!document.body.classList.contains('workout-mode'))renderAll()}catch(e){console.error(e)}},0);
    const caminar=(w,c)=>{
      if(has(c,'min'))w.min=Math.round(num(c.min,1,600,'minutos'));
      for(const [k,m] of [['km',60],['kmh',12],['cal',3000]])if(has(c,k)){if(c[k]===null)delete w[k];else w[k]=num(c[k],0,m,k)}
      if(has(c,'place'))w.place=c.place==='cinta'?'cinta':'afuera';
    };
    Object.assign(RUN,{
      corregir_comida(c){
        const m=L('meals').find(x=>x.id===c.mealId)||malo('no encontré esa comida');
        if(has(c,'comida')&&!['desayuno','almuerzo','cena','snack'].includes(c.comida))malo('comida desconocida');
        const f=has(c,'fecha')?dia(c.fecha):m.date;
        if(has(c,'items')){RUN.comida({fecha:f,comida:c.comida||m.type,items:c.items});const n=data.meals.pop();for(const k of ['items','text','protein','kcal','pesada'])m[k]=n[k];m.menu=false}
        m.date=f;if(has(c,'comida'))m.type=c.comida;
        if(has(c,'nota')){if(c.nota)m.note=String(c.nota).slice(0,200);else delete m.note}
        return `corregida ${MEAL_TYPES[m.type]||m.type} ${m.date}: ${m.kcal||0} kcal · ${m.protein||0} g prot`},
      corregir_serie(c){const w=entreno(c.entrenoId),e=ej(w,c.ejercicio),s=serie(e,c),a=txt(s,e);poner(s,c);rebuildPRs();dibuja();return `${e.name} (${w.date}) serie ${c.serie}: ${a} → ${txt(s,e)}`},
      agregar_serie(c){
        const w=entreno(c.entrenoId);num(c.peso,0,1000,'peso');num(c.reps,1,200,'reps');
        let e=buscaEj(w,c.ejercicio);
        if(!e){const n=[...CATALOG_BY_NAME.keys(),...(data.customExercises||[]).map(x=>x.name)].find(x=>N(x)===N(c.ejercicio))||malo(`no conozco el ejercicio «${c.ejercicio}»`);e={id:uid(),name:n,equipment:catalogProfile(n).equipment||'',station:'',note:'',sets:[]};w.exercises.push(e)}
        const u=efectivas(e).at(-1),s=u?{...structuredClone(u),id:uid(),drops:[],restPauses:[],assisted:0,rir:null,type:'normal'}:{id:uid(),type:'normal',assisted:0,rir:null};
        for(const k of ['completedAt','startedAt','timing'])delete s[k];
        ensureSetIds(s,e);poner(s,c);e.sets.push(s);rebuildPRs();dibuja();return `${e.name} (${w.date}): agregada ${txt(s,e)}`},
      borrar_serie(c){const w=entreno(c.entrenoId),e=ej(w,c.ejercicio),s=serie(e,c),a=txt(s,e);e.sets.splice(e.sets.indexOf(s),1);if(!e.sets.length)w.exercises.splice(w.exercises.indexOf(e),1);rebuildPRs();dibuja();return `${e.name} (${w.date}): borrada ${a}`},
      borrar_ejercicio(c){const w=entreno(c.entrenoId),e=ej(w,c.ejercicio);w.exercises.splice(w.exercises.indexOf(e),1);rebuildPRs();dibuja();return `borrado ${e.name} del entreno del ${w.date}`},
      corregir_entreno(c){const w=entreno(c.entrenoId);if(!has(c,'fecha')&&!has(c,'titulo'))malo('no dice qué cambiar');if(has(c,'fecha'))w.date=dia(c.fecha);if(has(c,'titulo'))w.title=String(c.titulo||'').slice(0,80);rebuildPRs();dibuja();return `entreno corregido: ${w.title} · ${w.date}`},
      borrar_entreno(c){const w=entreno(c.entrenoId);data.workouts=data.workouts.filter(x=>x!==w);rebuildPRs();dibuja();return `borrado el entreno ${w.title||''} del ${w.date}`},
      peso(c){const d=dia(c.fecha,today()),kg=Number(num(c.kg,30,250,'peso').toFixed(1)),x=L('bodyWeights').find(b=>b.date===d);if(x)x.kg=kg;else data.bodyWeights.push({id:uid(),date:d,kg});dibuja();return `peso ${d}: ${kg} kg`},
      borrar_peso(c){const d=dia(c.fecha),n=L('bodyWeights').length;data.bodyWeights=data.bodyWeights.filter(b=>b.date!==d);if(data.bodyWeights.length===n)malo('no hay peso ese día');dibuja();return `borrado el peso del ${d}`},
      medida(c){const d=dia(c.fecha,today()),K=['waist','chest','arm','thigh'].filter(k=>has(c,k));if(!K.length)malo('sin medidas');const v={};for(const k of K)v[k]=Number(num(c[k],10,250,k).toFixed(1));
        let x=L('bodyMeasurements').find(b=>b.date===d);if(!x)data.bodyMeasurements.push(x={id:uid(),date:d});Object.assign(x,v);dibuja();return `medidas ${d}: ${K.map(k=>`${({waist:'cintura',chest:'pecho',arm:'brazo',thigh:'pierna'})[k]} ${x[k]} cm`).join(', ')}`},
      borrar_medida(c){const d=dia(c.fecha),n=L('bodyMeasurements').length;data.bodyMeasurements=data.bodyMeasurements.filter(b=>b.date!==d);if(data.bodyMeasurements.length===n)malo('no hay medidas ese día');dibuja();return `borradas las medidas del ${d}`},
      caminata(c){const w={id:uid(),at:Date.now(),date:dia(c.fecha,today()),place:'afuera'};num(c.min,1,600,'minutos');caminar(w,c);if(w.place==='cinta')w.src='cam';L('walks').push(w);dibuja();return `caminata ${w.date}: ${w.min} min`},
      corregir_caminata(c){const w=L('walks').find(x=>x.id===c.caminataId)||malo('no encontré esa caminata');const d=has(c,'fecha')?dia(c.fecha):w.date;caminar(w,c);w.date=d;dibuja();return `caminata corregida ${w.date}: ${w.min} min`},
      borrar_caminata(c){const w=L('walks').find(x=>x.id===c.caminataId)||malo('no encontré esa caminata');data.walks=data.walks.filter(x=>x!==w);dibuja();return `borrada la caminata del ${w.date} (${w.min} min)`},
      agua(c){const d=dia(c.fecha,today()),ml=Math.round(num(c.ml,10,2000,'agua'));agua()[d]=(agua()[d]||[]).concat(ml);dibuja();return `agua ${d}: +${ml} ml (total ${agua()[d].reduce((n,x)=>n+x,0)})`},
      agua_dia(c){const d=dia(c.fecha,today()),ml=Math.round(num(c.ml,0,6000,'agua'));if(ml)agua()[d]=[ml];else delete agua()[d];dibuja();return `agua ${d}: queda en ${ml} ml`},
      despensa_quitar(c){const P=pan(),out=[];for(const t of (c.items||[])){const n=N(t),H=P.filter(x=>x.id===t||N(x.t)===n),F=H.length?H:P.filter(x=>n.length>2&&N(x.t).includes(n));if(F.length!==1){out.push(`«${t}»: ${F.length?'hay varios':'no estaba'}`);continue}P.splice(P.indexOf(F[0]),1);out.push(`${F[0].t} quitado`)}
        if(!out.some(x=>x.endsWith(' quitado')))malo(out.join(', ')||'sin alimentos');try{window.v8666Api.Ajuste()}catch{}return 'despensa: '+out.join(', ')},
    });
    // ---- Deshacer: compara antes y después de cada orden
    const LISTAS=['meals','workouts','bodyWeights','bodyMeasurements','walks'];
    const C=()=>{const c=data.settings.v8737=data.settings.v8737||{};if(!Array.isArray(c.hist))c.hist=[];return c};
    const SUELTOS={creatina:[()=>creatineDays(),v=>{data.creatine=v}],agua:[()=>agua(),v=>{data.settings.agua.d=v}],despensa:[()=>pan(),v=>{((data.settings.v8641=data.settings.v8641||{}).pan=data.settings.v8641.pan||{}).items=v}]};
    // Los récords y los tiempos se recalculan solos: no cuentan como cambio.
    const J=x=>JSON.stringify(x,(k,v)=>k==='prs'||k==='timing'?undefined:v);
    const foto=()=>({l:Object.fromEntries(LISTAS.map(k=>[k,new Map(L(k).map(x=>[x.id,J(x)]))])),s:Object.fromEntries(Object.entries(SUELTOS).map(([k,[g]])=>[k,J(g())]))});
    function volver(f){   // deja todo como en la foto
      for(const k of LISTAS){const hoy=new Map(L(k).map(x=>[x.id,x]));data[k]=[...f.l[k]].map(([id,j])=>hoy.has(id)&&J(hoy.get(id))===j?hoy.get(id):JSON.parse(j))}
      for(const [k,[g,p]] of Object.entries(SUELTOS))if(J(g())!==f.s[k])p(JSON.parse(f.s[k]));
      rebuildPRs();
    }
    for(const k of Object.keys(RUN)){
      const fn=RUN[k];
      RUN[k]=function(c){
        if(!c||!c.id)return fn.call(this,c);   // la usa la propia app, no Claude
        const a=foto();let r;
        try{r=fn.call(this,c)}catch(e){volver(a);throw e}   // si algo falla a medias, no queda nada cambiado
        const b=foto(),h={orden:String(c.id),l:{},s:{}};let hay=false;
        for(const q of LISTAS){const d=[];for(const [id,j] of a.l[q])if(b.l[q].get(id)!==j)d.push([id,j,b.l[q].get(id)??null]);for(const [id,j] of b.l[q])if(!a.l[q].has(id))d.push([id,null,j]);if(d.length){h.l[q]=d;hay=true}}
        for(const q in SUELTOS)if(a.s[q]!==b.s[q]){h.s[q]=[a.s[q],b.s[q]];hay=true}
        if(hay){const H=C().hist;H.push(h);if(H.length>25)H.splice(0,H.length-25)}
        return r;
      };
    }
    RUN.deshacer=c=>{
      const H=C().hist,i=H.map(h=>h.orden).lastIndexOf(String(c.orden));if(i<0)malo('no tengo guardado ese cambio');const h=H[i];
      for(const q in h.l)for(const [id,,j] of h.l[q]){const x=L(q).find(y=>y.id===id);if((x?J(x):null)!==j)malo('eso ya cambió después; no lo deshago')}
      for(const q in h.s)if(J(SUELTOS[q][0]())!==h.s[q][1])malo('eso ya cambió después; no lo deshago');
      for(const q in h.l)for(const [id,a] of h.l[q]){const p=L(q).findIndex(y=>y.id===id);if(a===null)data[q].splice(p,1);else if(p<0)data[q].push(JSON.parse(a));else data[q][p]=JSON.parse(a)}
      for(const q in h.s)SUELTOS[q][1](JSON.parse(h.s[q][0]));
      H.splice(i,1);rebuildPRs();dibuja();return 'deshecho: quedó como estaba antes';
    };
    // ---- Lo que Claude necesita para señalar cada registro
    window.v8737Registros=()=>{const t=today(),d21=addDaysStr(t,-21),d60=addDaysStr(t,-60);return {
      entrenos:sorted().filter(w=>w.date>=d21).map(w=>({id:w.id,fecha:w.date,titulo:w.title,ejercicios:(w.exercises||[]).map(e=>({id:e.id,n:e.name,series:efectivas(e).map(s=>txt(s,e))}))})),
      pesos:L('bodyWeights').filter(x=>x.date>=d60).map(x=>({fecha:x.date,kg:x.kg})),
      medidas:L('bodyMeasurements').slice(-6).map(({id,...x})=>x),
      caminatas:L('walks').filter(x=>x.date>=d21).map(x=>({id:x.id,fecha:x.date,min:x.min,km:x.km,kmh:x.kmh,cal:x.cal,place:x.place})),
      agua:Object.fromEntries(Object.entries(agua()).filter(([d])=>d>=addDaysStr(t,-7)).map(([d,v])=>[d,(v||[]).reduce((n,x)=>n+x,0)]))}};
    const _gas87=gas;
    gas=async function(a,x){if(a==='claude_estado'&&x&&x.payload){try{x.payload.registros=window.v8737Registros()}catch(e){console.warn('v8737 estado',e)}}return _gas87.apply(this,arguments)};
  }
