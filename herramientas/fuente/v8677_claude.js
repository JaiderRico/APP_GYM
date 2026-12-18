  /* ===================== v8.6.77 · Puente con Claude (bandeja en Drive) ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8676). Necesita el backend v26 (claude_bandeja,
  // claude_estado) y el código admin guardado (hmCode).
  // Claude no puede editar archivos de Drive, solo crearlos: deja cada orden como un archivo .json en «Claude_Bandeja» (carpeta de la
  // app). La app la revisa al abrir, al volver a la app y cada 90 s mientras está abierta; aplica cada orden una vez
  // (settings.v8677.done = ids ya aplicados) y la manda a la papelera. Órdenes:
  //   {"id":"…","tipo":"creatina","fecha":"AAAA-MM-DD","accion":"marcar|desmarcar"}
  //   {"id":"…","tipo":"comida","fecha":"…","comida":"desayuno|almuerzo|cena|snack","items":[{"id":"pollo","g":150},{"nombre":"…","g":80,"k":120,"p":3}]}
  //   {"id":"…","tipo":"borrar_comida","mealId":"…"}
  //   {"id":"…","tipo":"despensa","items":[{"texto":"500 g de pechuga"}],"modo":"sumar|poner"}
  // Para que Claude vea cómo va todo, sube un resumen a claude_estado_jaider.json (claude_estado) unos segundos después de cada
  // cambio (máx. 1 vez por minuto): comidas de 14 días, creatina, metas, «Lo que tengo», plan de la semana, catálogo de alimentos
  // y el registro de lo que aplicó (settings.v8677.log, últimas 30).
  if(V8661_ON){
    const cfg77=()=>{const c=data.settings.v8677=data.settings.v8677||{};if(!Array.isArray(c.done))c.done=[];if(!Array.isArray(c.log))c.log=[];return c};
    const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
    const okDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(String(d||''))?String(d):today();
    const allFoods=()=>V8633_DB.map(x=>v8633Food(Array.isArray(x)?x[0]:x.id)).filter(Boolean);
    function food(x){
      if(x.id){const f=v8633Food(x.id);if(f)return f}
      const n=N(x.nombre||x.t||'');if(!n)return null;
      let best=null;for(const f of allFoods()){const fn=N(f.n);if(fn===n)return f;if(!best&&(fn.startsWith(n)||fn.includes(n)))best=f}
      return best;
    }
    const RUN={
      creatina(c){const d=okDate(c.fecha),l=creatineDays(),i=l.indexOf(d);
        if(c.accion==='desmarcar'){if(i>=0)l.splice(i,1);return `creatina desmarcada (${d})`}
        if(i<0)l.push(d);return `creatina marcada (${d})`},
      comida(c){const d=okDate(c.fecha),type=['desayuno','almuerzo','cena','snack'].includes(c.comida)?c.comida:'almuerzo';
        const pes=[];for(const x of (c.items||[])){const g=Math.round(Number(x.g)||0);if(!(g>0))continue;const f=food(x);
          if(f){const o=v8633Of(f,g);pes.push({id:f.id,n:f.n.replace(/\s*\(.*\)$/,''),g,k:Math.round(o.k),p:Math.round(o.p*10)/10})}
          else pes.push({id:'',n:String(x.nombre||x.t||'Alimento').slice(0,60),g,k:Math.round(Number(x.k)||0),p:Math.round((Number(x.p)||0)*10)/10})}
        if(!pes.length)throw new Error('comida sin alimentos con gramos');
        const items=pes.map(x=>`${x.n} ${x.g} g`),k=pes.reduce((n,x)=>n+x.k,0),p=Math.round(pes.reduce((n,x)=>n+x.p,0));
        const m={id:uid(),date:d,type,items,text:items.join(', '),menu:false,protein:p,kcal:k,pesada:pes,claude:true,createdAt:Date.now()};
        if(c.nota)m.note=String(c.nota).slice(0,200);
        data.meals=data.meals||[];data.meals.push(m);
        return `${MEAL_TYPES[type]||type} ${d}: ${k} kcal · ${p} g prot (id ${m.id})${pes.some(x=>!x.id)?' · algo sin reconocer':''}`},
      borrar_comida(c){const i=(data.meals||[]).findIndex(m=>m.id===c.mealId);if(i<0)throw new Error('no encontré esa comida');
        const m=data.meals.splice(i,1)[0];return `borrada ${MEAL_TYPES[m.type]||m.type} ${m.date}`},
      despensa(c){const api=window.v8666Api;if(!api)throw new Error('sin despensa');api.Settle();const P=api.cfg(),seen=new Set(),out=[];
        for(const x of (c.items||[])){const t=String(x.texto||x.t||'');if(!t)continue;const R=api.Parse(t);if(R.err){out.push(`«${t}»: ${R.err}`);continue}
          const sp=window.v8671Split?window.v8671Split(t,R.g):null;
          for(const y of (sp||[{t:R.t,g:R.g}])){const Q=api.Parse(`${y.g} g de ${y.t}`),id=!Q.err&&Q.id?api.C(Q.id):null,key=id||('t:'+api.Norm(y.t));
            const it=id?P.pan.items.find(z=>z.id===id):P.pan.items.find(z=>!z.id&&api.Norm(z.t)===api.Norm(y.t));
            if(it){if(c.modo==='poner'&&!seen.has(key))it.g=y.g;else it.g=Math.round(it.g+y.g)}else P.pan.items.push({t:y.t,id,g:y.g});
            seen.add(key);out.push(`${y.t} ${y.g} g${id?'':' (sin reconocer)'}`)}}
        try{api.Ajuste()}catch{}return 'despensa: '+out.join(', ')},
    };
    window.v8677Run=RUN;   // 8.7.19: otros bloques (antojitos) le agregan órdenes
    let busy=false,acks=[];
    async function revisar(){
      if(busy||!hmCode()||document.visibilityState==='hidden')return;busy=true;
      try{
        let r=await gas('claude_bandeja',{done:acks});acks=[];
        const C=cfg77(),hechos=[];
        for(const it of (r.items||[])){
          const cmd=it.cmd||{},cid=String(cmd.id||it.fid);
          if(C.done.includes(cid)){acks.push(it.fid);continue}
          let res;
          try{if(it.error)throw new Error(it.error);const fn=RUN[cmd.tipo];if(!fn)throw new Error('tipo desconocido: '+cmd.tipo);res='✓ '+fn(cmd)}
          catch(err){res='✗ '+(err.message||err)}
          C.done.push(cid);if(C.done.length>300)C.done.splice(0,C.done.length-300);
          C.log.push({at:new Date().toISOString(),id:cid,tipo:cmd.tipo||'',res});if(C.log.length>30)C.log.splice(0,C.log.length-30);
          hechos.push(res);acks.push(it.fid);
        }
        if(hechos.length){persist(true);try{renderFood()}catch{}try{renderToday()}catch{}toast('🤖 Claude: '+hechos.map(x=>x.replace(/ \(id [^)]*\)/,'')).join(' · '))}
        if(acks.length){await gas('claude_bandeja',{done:acks});acks=[]}
      }catch(err){console.warn('bandeja',err)}finally{busy=false}
    }
    // resumen para Claude
    let tEst=null,lastEst=0;
    function estado(){
      const t=today(),desde=addDaysStr(t,-14),G=goals();let K=G.kcal,Pr=G.protein;try{if(!K||!Pr){const c=v8633Calc();K=K||c.kcal;Pr=Pr||c.protein}}catch{}
      let plan=[];try{plan=window.v8666Api.Slots().filter(s=>s.date>=t).map(s=>({fecha:s.date,comida:s.type,plato:s.id,nombre:(v8633Cena(s.id)||{}).n||s.id}))}catch{}
      return {owner:'jaider',actualizado:new Date().toISOString(),hoy:t,version:APP_VERSION,
        metas:{kcal:K,proteina:Pr},
        comidas:(data.meals||[]).filter(m=>m.date>=desde).map(m=>({id:m.id,fecha:m.date,comida:m.type,texto:m.text,kcal:m.kcal,proteina:m.protein,pesada:m.pesada?m.pesada.map(x=>({id:x.id,g:x.g})):undefined})),
        creatina:creatineDays().filter(d=>d>=addDaysStr(t,-30)).sort(),
        despensa:((data.settings.v8641||{}).pan||{}).items||[],
        plan,
        alimentos:allFoods().map(f=>({id:f.id,n:f.n,k:f.k,p:f.p,c:f.c,f:f.f})),
        claudeLog:cfg77().log};
    }
    async function subir(){if(!hmCode())return;lastEst=Date.now();try{await gas('claude_estado',{payload:estado()})}catch(err){console.warn('estado',err)}}
    function programar(){clearTimeout(tEst);tEst=setTimeout(subir,Math.max(8000,60000-(Date.now()-lastEst)))}
    const _p77=persist;persist=function(){const r=_p77.apply(this,arguments);programar();return r};
    setTimeout(revisar,4000);setTimeout(subir,15000);
    setInterval(revisar,90000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(revisar,800)});
  }
