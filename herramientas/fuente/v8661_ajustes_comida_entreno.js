  /* ===================== v8.6.61 · Snack pequeño, festivos, peso que se queda y tiempos sin botón ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8660). Necesita v8633, v8637 y v8641.
  // (1) Comida: el snack real de Jaider es pequeño (gelatina cero o ~100 g de uvas ≈ 80 kcal). Mientras no lo registra, la app solo
  //     aparta V8661_SNK.k kcal / .p g para él (antes apartaba el 10 % del día, 225 kcal) y el resto va a las comidas grandes.
  //     El snack sugerido no pasa de V8661_SNK.maxK kcal / .maxP g. «Tope» pasa a decir «meta» (en el index y en las fuentes).
  // (2) Días sin trabajo: festivos de Colombia (ley Emiliani + Semana Santa) o «No trabajo hoy» → el almuerzo es en casa ese día.
  //     settings.v8661.free {fecha:true|false} (solo lo que cambió Jaider frente al festivo); v8661Sync pone home[día].a=true de la
  //     semana (guarda el valor de siempre en settings.v8641.homeBase) y Pesar-almuerzo abre sin «restaurante».
  // (3) Peso: al terminar una serie, las siguientes sin hacer (normales) toman su peso (carryLoadForward solo cambiaba las vacías).
  // (4) Tiempos sin botón: ejecución = fin de la serie − (fin del descanso + margen de arranque). Margen 7 s (±5–10) y 30 s en
  //     prensa, peso muerto, press inclinado, sentadilla y hack. Se guardan presentedAt/restStartedAt en cada serie del entreno.
  //     «▶ Empiezo la serie» queda oculto (settings.v8637.noStart=true); si ya había marca, esa manda.
  const V8661_ON=!(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)&&(typeof V88_APP==='undefined'||V88_APP==='j');
  if(V8661_ON){
    const V8661_SNK={k:80,p:2,maxK:120,maxP:5};
    const V8661_HEAVY=/prensa|peso muerto|press inclinado|sentadilla|hack/;
    const V8661_DELAY={n:7,h:30};
    const v8661Norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    function v8661Cfg(){data.settings=data.settings||{};const c=data.settings.v8661=data.settings.v8661||{};c.free=c.free&&typeof c.free==='object'?c.free:{};return c}

    /* ---------- (1) Presupuesto con snack pequeño ---------- */
    const _b8661=v8633Budget;
    v8633Budget=function(type){
      const B=_b8661.apply(this,arguments);
      try{
        if(B.type==='snack'){
          const k=Math.min(B.k,V8661_SNK.maxK),p=Math.min(B.p,V8661_SNK.maxP);
          if(k<B.k||p<B.p){B.k=k;B.p=p;B.cap=true}
        }else if(B.pend.includes('snack')){
          const others=B.pend.filter(t=>t!=='snack'),tot=others.reduce((n,t)=>n+V8633_SPLIT[t],0)||1,sh=V8633_SPLIT[B.type]/tot;
          const sk=Math.min(V8661_SNK.k,B.remK),sp=Math.min(V8661_SNK.p,B.remP);
          B.k=Math.round(Math.max(0,B.remK-sk)*sh);B.p=Math.round(Math.max(0,B.remP-sp)*sh);B.sh=sh;B.snkK=Math.round(sk);B.snkP=Math.round(sp);
        }
      }catch(e){console.error(e)}
      return B;
    };
    v8633BudgetWhy=function(B){
      const by=B.ms.map(m=>`${esc(MEAL_TYPES[m.type]||m.type)} ${Math.round(Number(m.kcal)||B.K*(V8633_SPLIT[m.type]||10)/100)}${Number(m.kcal)>0?'':' (estimado)'}`).join(' · ');
      const big=B.pend.filter(t=>t!=='snack'),sp=big.map(t=>`${MEAL_TYPES[t]} ${V8633_SPLIT[t]} %`).join(' + ');
      const nm=esc((MEAL_TYPES[B.type]||'').toLowerCase());
      let p3;
      if(B.type==='snack')p3=`<p>Tu snack es pequeño (gelatina o ~100 g de uvas, unas ${V8661_SNK.k} kcal), así que no te sugiero más de ${V8661_SNK.maxK} kcal ni ${V8661_SNK.maxP} g de proteína para el snack: lo demás del día es de las comidas grandes. Sugerido: <b>${B.k} kcal · ${B.p} g</b>.</p>`;
      else p3=`<p>${B.snkK!=null?`Aparto <b>${B.snkK} kcal y ${B.snkP} g</b> para tu snack pequeño (gelatina o uvas). Si hoy no haces snack, esas kcal quedan libres: súbelas en esta comida si quieres cerrar en tu meta. `:''}${big.length>1?`Lo demás se reparte entre ${sp}. A ${nm} le toca el ${Math.round(B.sh*100)} % → `:`A ${nm} le toca todo lo que queda → `}<b>${B.k} kcal · ${B.p} g</b>. Si comes más ahora, a lo que falta le toca menos (y al revés), para que el día cierre en tu meta.</p>`;
      return `<p>Tu meta del día es <b>${B.K} kcal</b> y <b>${B.P} g</b> de proteína (abajo en «🧮 Por qué» está de dónde sale). La idea es llegar a ella: comer muy por debajo no te ayuda a perder grasa sin perder músculo.</p>
      <p>${B.ms.length?`Antes de esta comida ya llevas <b>${Math.round(B.usedK)} kcal</b> (${by}). Te quedan <b>${Math.round(B.remK)} kcal</b> y ${Math.round(B.remP)} g de proteína.`:`Aún no registras nada este día: tienes las <b>${B.K} kcal</b> completas.`}</p>${p3}`;
    };

    /* ---------- (2) Festivos y días sin trabajo ---------- */
    const v8661Pad=n=>String(n).padStart(2,'0');
    const v8661Str=dt=>`${dt.getUTCFullYear()}-${v8661Pad(dt.getUTCMonth()+1)}-${v8661Pad(dt.getUTCDate())}`;
    function v8661Easter(y){
      const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;
      return new Date(Date.UTC(y,mo-1,da));
    }
    const v8661Add=(dt,n)=>new Date(dt.getTime()+n*86400000);
    const v8661Mon=dt=>{const w=dt.getUTCDay();return w===1?dt:v8661Add(dt,(8-w)%7)}; // lunes siguiente (o el mismo)
    const v8661Cache={};
    function v8661Fest(y){
      if(v8661Cache[y])return v8661Cache[y];
      const m=new Map(),put=(dt,n)=>m.set(v8661Str(dt),n),U=(mo,d)=>new Date(Date.UTC(y,mo-1,d)),E=v8661Easter(y);
      put(U(1,1),'Año Nuevo');put(U(5,1),'Día del Trabajo');put(U(7,20),'Independencia');put(U(8,7),'Batalla de Boyacá');put(U(12,8),'Inmaculada Concepción');put(U(12,25),'Navidad');
      put(v8661Mon(U(1,6)),'Reyes Magos');put(v8661Mon(U(3,19)),'San José');put(v8661Mon(U(6,29)),'San Pedro y San Pablo');put(v8661Mon(U(8,15)),'Asunción de la Virgen');
      put(v8661Mon(U(10,12)),'Día de la Raza');put(v8661Mon(U(11,1)),'Todos los Santos');put(v8661Mon(U(11,11)),'Independencia de Cartagena');
      put(v8661Add(E,-3),'Jueves Santo');put(v8661Add(E,-2),'Viernes Santo');put(v8661Add(E,43),'Ascensión');put(v8661Add(E,64),'Corpus Christi');put(v8661Add(E,71),'Sagrado Corazón');
      return v8661Cache[y]=m;
    }
    const v8661Festivo=d=>{const y=Number(String(d).slice(0,4));return y>2000?(v8661Fest(y).get(d)||null):null};
    function v8661IsFree(d){const f=v8661Cfg().free;return f[d]!==undefined?!!f[d]:!!v8661Festivo(d)}
    // Las semanas de almuerzo en casa salen de settings.v8641.home[día].a: en los días libres de ESTA semana se pone en true
    // (y se devuelve a como estaba cuando ya no es libre).
    function v8661Sync(){
      try{
        const c=data.settings?.v8641;if(!c||!c.home)return;
        const ws=weekStartStr(today());c.homeBase=c.homeBase||{};let ch=false;
        for(let d=1;d<=7;d++){
          const h=c.home[d];if(!h)continue;const date=addDaysStr(ws,d-1);
          if(v8661IsFree(date)){if(c.homeBase[d]===undefined)c.homeBase[d]=!!h.a;if(!h.a){h.a=true;ch=true}}
          else if(c.homeBase[d]!==undefined){if(!!h.a!==c.homeBase[d]){h.a=c.homeBase[d];ch=true}delete c.homeBase[d];ch=true}
        }
        if(ch)persist(true);
      }catch(e){console.error(e)}
    }
    const _rf8661=renderFood;
    renderFood=function(){
      v8661Sync();
      _rf8661.apply(this,arguments);
      try{
        const host=$('#foodBody');if(!host)return;
        const d=typeof foodDate!=='undefined'?foodDate:today(),dw=dayOf(d),fest=v8661Festivo(d),free=v8661IsFree(d);
        const card=host.querySelector('.v8633-card');
        if(card&&free){ // el almuerzo de hoy es en casa
          const b=card.querySelector('b'),ic=card.querySelector('.ic'),btn=card.querySelector('[data-v8633-open]');
          if(b&&/restaurante/i.test(b.textContent)){b.textContent='Pesar comida';if(ic)ic.textContent='⚖️';if(btn)btn.textContent='Pesar';const sm=card.querySelector('.small');if(sm)sm.textContent=sm.textContent.replace(/Marca qué pediste y te digo cómo queda el día\./,'Dime qué vas a comer y te digo cuánto servir y por qué.')}
        }
        if(card&&!host.querySelector('.v8661-free')&&(dw<=5||fest||v8661Cfg().free[d]!==undefined)){
          const msg=free?(fest&&v8661Cfg().free[d]===undefined?`Festivo (${esc(fest)}): no trabajas`:'Hoy no trabajas'):'Hoy trabajas';
          const sub=free?'El almuerzo lo preparas en casa: sale en «Por registrar» con los gramos.':'Almuerzo del restaurante, como siempre.';
          card.insertAdjacentHTML('afterend',`<div class="card v8661-free"><span class="ic">📅</span><div><b>${msg}</b><div class="small">${sub}</div></div><button class="secondary" data-v8661-free>${free?'Sí trabajo':'No trabajo hoy'}</button></div>`);
        }
      }catch(e){console.error(e)}
    };
    document.addEventListener('click',e=>{
      if(!e.target.closest('[data-v8661-free]'))return;
      e.preventDefault();e.stopPropagation();
      const d=typeof foodDate!=='undefined'?foodDate:today(),f=v8661Cfg().free,now=v8661IsFree(d),def=!!v8661Festivo(d);
      if(!now===def)delete f[d];else f[d]=!now;
      const lim=addDaysStr(today(),-120);for(const k of Object.keys(f))if(k<lim)delete f[k];
      v8661Sync();persist(true);renderFood();try{renderToday()}catch{}
      toast(!now?'Día sin trabajo: el almuerzo es en casa.':'Día de trabajo: almuerzo del restaurante.');
    },true);
    // Pesar → almuerzo en un día libre abre como «en casa» (no como restaurante)
    const _o8661=v8633Open;
    v8633Open=function(type,editMeal){
      const r=_o8661.apply(this,arguments);
      try{if(!editMeal&&v8633St&&v8633St.type==='almuerzo'&&v8661IsFree(v8633St.date)&&!v8633St.restOff){v8633St.restOff=true;v8633Recalc()}}catch(e){console.error(e)}
      return r;
    };
    document.addEventListener('click',e=>{
      try{if(e.target.closest('[data-v8633-type]')&&v8633St&&v8633St.type==='almuerzo'&&v8661IsFree(v8633St.date)&&!v8633St.restOff){v8633St.restOff=true;v8633Recalc()}}catch(err){console.error(err)}
    });

    /* ---------- (3) El peso nuevo se queda en las series siguientes ---------- */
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

    /* ---------- (4) Tiempos sin botón ---------- */
    try{const c=v8637Cfg();if(!c.v8661ns){c.v8661ns=1;c.noStart=true;persist(true)}}catch{}
    // guardar presentedAt / restStartedAt en las series del entreno (draftWorkout no los copiaba)
    const _dw8661=draftWorkout;
    draftWorkout=function(){
      const w=_dw8661.apply(this,arguments);
      try{const m=new Map();for(const e of draft||[])for(const st of e.sets||[])if(st.presentedAt||st.restStartedAt)m.set(st.id,[st.presentedAt||null,st.restStartedAt||null]);
        for(const e of w.exercises||[])for(const st of e.sets||[]){const v=m.get(st.id);if(v){if(v[0])st.presentedAt=v[0];if(v[1])st.restStartedAt=v[1]}}}catch(e){console.error(e)}
      return w;
    };
    const v8661Names=new WeakMap();
    const _tm8661=v8637Timing;
    v8637Timing=function(w){
      try{for(const e of w?.exercises||[])for(const st of e.sets||[])v8661Names.set(st,e.name)}catch{}
      return _tm8661.apply(this,arguments);
    };
    const _st8661=v8637SetTimes;
    v8637SetTimes=function(st){
      const base=_st8661.apply(this,arguments);
      try{
        if(base.meas||!st.completedAt)return base;
        const target=Number(st.targetRestSeconds),rs=Number(st.restStartedAt),pr=Number(st.presentedAt);
        const restEnd=rs>0&&target>0?rs+target*1000+(Number(st.restExcludedMs)||0):0;
        const from=Math.min(pr>0?pr:Infinity,restEnd>0?restEnd:Infinity);
        if(!isFinite(from))return base;
        const heavy=V8661_HEAVY.test(v8661Norm(v8661Names.get(st)||'')),delay=heavy?V8661_DELAY.h:V8661_DELAY.n;
        const raw=(st.completedAt-from)/1000;if(raw<5||raw>10*60)return base;
        const est=v8637ExecEst(st),inf=raw-delay;
        const ex=Math.round(Math.max(10,Math.min(240,(inf>=est*.5&&inf<=est*2+30)?inf:est)));
        let rest=rs>0&&pr>0?Math.max(0,(Math.min(pr,restEnd||pr)-rs-(Number(st.restExcludedMs)||0))/1000)+delay:base.rest;
        if(rest!=null&&rest>20*60)rest=null;
        return {ex,rest:rest==null?null:Math.round(rest),meas:false,margin:heavy?30:10};
      }catch(e){console.error(e);return base}
    };
    var v8661Api={isFree:v8661IsFree};
  }
