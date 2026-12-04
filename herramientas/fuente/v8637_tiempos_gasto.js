  /* ===================== v8.6.37 · Tiempos del entreno y calorías según lo que gastas ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8636). Necesita v8615 (caminatas) y v8633 (metas).
  // (1) Tiempos: cada serie ya guardaba completedAt y actualRestSeconds. Ahora en la serie hay «▶ Empiezo la serie» (opcional):
  //     guarda st.startedAt y st.startMark (= el mismo número) → ejecución y descanso medidos. Si no lo toca, la ejecución se
  //     estima con las reps (V8637_TEMPO s por rep + 5 s) y el descanso = actualRestSeconds − esa estimación.
  //     Resumen por entreno en w.timing {v,sets,execS,restS,restN,avgExecS,avgRestS,measured,perEx:{nombre:{n,execS,restS,rn}},kcal}
  //     (se guarda al terminar y se calcula para los viejos). Se ve en Historial, en Revisar y en Logros → Estadísticas → ⏱ Tiempos.
  // (2) Gasto del día (recomp/limpio): Mifflin × base (settings.v8637.base: 1,2 / 1,3 / 1,45, sin gimnasio ni caminatas)
  //     + caminatas fijas del día + caminatas registradas (data.walks, ACSM neto) + gimnasio (MET con los tiempos: ejecución 6,
  //     el resto 2,5; neto = MET − 1). Hoy sin entreno guardado y con día de entreno en el plan → promedio de los últimos.
  //     goals(d) devuelve la meta de ESE día (renderFood y v8633Budget pasan su fecha). Modo manual: igual que antes.
  // (3) Caminatas fijas en Cuerpo → Caminar: settings.v8637.routes [{id,name,min,km?,kmh,days:[1..7],since,samples:[min]}],
  //     settings.v8637.skips {fecha:[ids]} («hoy no»), settings.v8637.meas {id,at} (cronómetro «Salgo / Llegué»).
  const V8637_ON=!(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)&&(typeof V88_APP==='undefined'||V88_APP==='j');
  const V8637_TEMPO=3.2,V8637_MET_EX=6,V8637_MET_REST=2.5;
  const V8637_BASES=[[1.2,'Sentado casi todo el día'],[1.3,'Mixto: sentado y de pie'],[1.45,'De pie y moviéndome casi todo el turno']];
  function v8637Cfg(){data.settings=data.settings||{};const c=data.settings.v8637=data.settings.v8637||{};if(!Array.isArray(c.routes))c.routes=[];c.skips=c.skips&&typeof c.skips==='object'?c.skips:{};if(!(Number(c.base)>0))c.base=1.3;return c}
  const v8637Mmss=s=>{s=Math.max(0,Math.round(Number(s)||0));const m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0')};
  const v8637Min=s=>{const m=Math.round((Number(s)||0)/60);return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
  const v8637N=(x,d=1)=>Number(x).toLocaleString('es-CO',{maximumFractionDigits:d});

  /* ---------- (1) Tiempos ---------- */
  function v8637Reps(st){let r=(Number(st.solo)||0)+(Number(st.assisted)||0);for(const d of st.drops||[])r+=Number(d.reps)||0;for(const p of st.restPauses||[])r+=Number(p.reps)||0;return r}
  function v8637ExecEst(st){let s=5+v8637Reps(st)*V8637_TEMPO;for(const p of st.restPauses||[])if(Number(p.reps)>0)s+=Number(p.restSeconds)||15;return Math.max(10,Math.min(150,Math.round(s)))}
  function v8637SetTimes(st){
    const meas=!!(st.startMark&&st.startedAt&&st.startMark===st.startedAt&&st.completedAt&&st.completedAt-st.startedAt>=3000&&st.completedAt-st.startedAt<10*60000);
    const ex=meas?Math.round((st.completedAt-st.startedAt)/1000):v8637ExecEst(st);
    let rest=null;const a=Number(st.actualRestSeconds);
    if(st.actualRestSeconds!=null&&a>=0){rest=meas?a:Math.max(0,a-ex);if(rest>20*60)rest=null}
    return {ex,rest,meas};
  }
  function v8637Timing(w){
    const T={v:1,sets:0,execS:0,restS:0,restN:0,measured:0,perEx:{}};
    T.transS=0;T.transN=0;
    for(const e of w?.exercises||[])(e.sets||[]).forEach((st,i)=>{
      if(!(v8637Reps(st)>0))return;
      const t=v8637SetTimes(st),p=T.perEx[e.name]=T.perEx[e.name]||{n:0,execS:0,restS:0,rn:0};
      T.sets++;T.execS+=t.ex;p.n++;p.execS+=t.ex;if(t.meas)T.measured++;
      if(t.rest==null)return;
      if(i===0){T.transS+=t.rest;T.transN++;return} // del ejercicio anterior a este: cambio de máquina
      if(isEffectiveSet(st)){T.restS+=t.rest;T.restN++;p.restS+=t.rest;p.rn++}
    });
    T.avgExecS=T.sets?Math.round(T.execS/T.sets):0;T.avgRestS=T.restN?Math.round(T.restS/T.restN):0;
    T.kcal=v8637GymKcal(w,T);return T;
  }
  function v8637KgOn(d){const ws=[...(data.bodyWeights||[])].filter(x=>Number(x.kg)>0&&x.date).sort((a,b)=>a.date.localeCompare(b.date));const b=ws.filter(x=>!d||x.date<=d).pop()||ws[0];return Number(b?.kg)||70}
  function v8637GymKcal(w,T){
    T=T||w.timing||v8637Timing(w);const kg=v8637KgOn(w.date),exM=T.execS/60;
    const tot=v8637Dur(w,T);
    const other=Math.max(0,tot-exM);
    return Math.round(kg*((V8637_MET_EX-1)*exM/60+(V8637_MET_REST-1)*other/60));
  }
  function v8637Dur(w,T){ // minutos del entreno: los activos guardados; si no hay, series + descansos (o 3 min por serie)
    const m=Number(w.durationActiveMinutes)||Number(w.durationMinutes)||0;if(m>0&&m<=300)return m;
    T=T||v8637Of(w);if(T.restN)return (T.execS+T.restS+(T.transS||0))/60;return T.sets*(T.avgExecS+180)/60;
  }
  function v8637Of(w){if(!w.timing||w.timing.v!==1)w.timing=v8637Timing(w);return w.timing}
  function v8637Fill(){let ch=0;for(const w of data.workouts||[])if(!w.timing||w.timing.v!==1){w.timing=v8637Timing(w);ch++}return ch}

  // Guardar startMark en el entreno (draftWorkout no lo copiaba)
  const _dw8637=draftWorkout;
  draftWorkout=function(){
    const w=_dw8637.apply(this,arguments);
    try{const m=new Map();for(const e of draft||[])for(const st of e.sets||[])if(st.startMark)m.set(st.id,st.startMark);
      for(const e of w.exercises||[])for(const st of e.sets||[])if(m.has(st.id))st.startMark=m.get(st.id)}catch(e){console.error(e)}
    return w;
  };
  const _cw8637=commitWorkoutV7;
  commitWorkoutV7=function(){
    const before=new Set((data.workouts||[]).map(w=>w.id));
    const r=_cw8637.apply(this,arguments);
    try{let ch=false;for(const w of data.workouts||[])if(!before.has(w.id)){w.timing=v8637Timing(w);ch=true}
      if(ch){persist(true);if(V8637_ON)try{v8633ApplyGoals()}catch{}}}catch(e){console.error(e)}
    return r;
  };
  // Al guardar (incluye editar un entreno viejo) se recalculan los tiempos
  const _p8637=persist;
  persist=function(noRender){try{for(const w of data.workouts||[])w.timing=v8637Timing(w)}catch{}return _p8637.apply(this,arguments)}; // barato: así una serie corregida también se actualiza

  // «▶ Empiezo la serie» en la pantalla de la serie
  function v8637Cur(){try{if(flowPhase!=='set'||editingExisting)return null;syncActiveIndices();const e=draft[activeExercise],st=e?.sets?.[activeSet];return e&&st&&!st.completedAt?{e,st}:null}catch{return null}}
  function v8637StartHtml(){
    const c=v8637Cur();if(!c||v8637Cfg().noStart)return '';
    const on=c.st.startMark&&c.st.startMark===c.st.startedAt;
    return on?`<div class="v8637-run"><span>⏱ En la serie <b id="v8637Run">${v8637Mmss((Date.now()-c.st.startedAt)/1000)}</b></span><button type="button" class="secondary mini" data-v8637-unstart>Aún no</button></div>`
      :`<button type="button" class="secondary v8637-start" data-v8637-start>▶ Empiezo la serie <span>(mide la ejecución y el descanso)</span></button>`;
  }
  const _rf8637=renderFocus;
  renderFocus=function(){
    const r=_rf8637.apply(this,arguments);
    try{const b=$('#finishCurrent');if(b&&!b.parentElement.querySelector('.v8637-start,.v8637-run')){const h=v8637StartHtml();if(h)b.insertAdjacentHTML('beforebegin',h)}}catch(e){console.error(e)}
    return r;
  };
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-v8637-start]')){e.preventDefault();const c=v8637Cur();if(!c||sessionPausedAt)return;touchActivity();const t=Date.now();c.st.startedAt=t;c.st.startMark=t;saveActive();renderFocus();return}
    if(e.target.closest('[data-v8637-unstart]')){e.preventDefault();const c=v8637Cur();if(!c)return;c.st.startedAt=null;c.st.startMark=null;saveActive();renderFocus()}
  },true);

  // Historial: una línea con los tiempos
  function v8637Line(w){const T=v8637Of(w);if(!T.sets)return '';return `<div class="v8637-hl">⏱ ${v8637Min(T.execS)} en series (${v8637Mmss(T.avgExecS)} c/u) · descanso ${T.restN?v8637Mmss(T.avgRestS):'—'} · ≈${T.kcal} kcal${T.measured?'':' <i>(estimado)</i>'}</div>`}
  const _rh8637=renderHistory;
  renderHistory=function(){
    const r=_rh8637.apply(this,arguments);
    try{$$('#historyList [data-edit-workout]').forEach(b=>{const card=b.closest('.card'),w=(data.workouts||[]).find(x=>x.id===b.dataset.editWorkout);if(!card||!w||card.querySelector('.v8637-hl'))return;const h=v8637Line(w);if(h)card.querySelector('.row')?.insertAdjacentHTML('afterend',h)})}catch(e){console.error(e)}
    return r;
  };
  // Revisar: tiempos de hoy
  const _rr8637=renderReviewModal;
  renderReviewModal=function(){
    const r=_rr8637.apply(this,arguments);
    try{const host=$('#reviewContent');if(host){const w=draftWorkout();w.durationActiveMinutes=Math.round((typeof sessionActiveMs!=='undefined'?sessionActiveMs:0)/60000);const T=v8637Timing(w);
      if(T.sets)host.insertAdjacentHTML('afterbegin',`<div class="v8637-rev"><b>⏱ Tiempos de hoy</b><div class="v8637-g">${[[v8637Min(T.execS),'en series'],[v8637Mmss(T.avgExecS),'por serie'],[T.restN?v8637Mmss(T.avgRestS):'—','descanso prom.'],['≈'+T.kcal,'kcal']].map(([a,b])=>`<div><strong>${a}</strong><span>${b}</span></div>`).join('')}</div><p class="small">${T.measured?`${T.measured} de ${T.sets} series medidas con «▶ Empiezo»${T.measured<T.sets?'; las demás, estimadas con el fin del descanso y tu margen':''}.`:'Estimado: se asume que arrancas cuando termina el descanso (margen de ±10 s; ±30 s en prensa, peso muerto y press inclinado).'}</p></div>`)}}catch(e){console.error(e)}
    return r;
  };
  // Logros → Estadísticas: ⏱ Tiempos del periodo
  function v8637StatsHtml(){
    const period=$('#statsPeriod')?.value||'week';let ws=[];try{ws=periodWorkouts(period)}catch{}
    if(!ws.length)return '';
    const A={sets:0,execS:0,restS:0,restN:0,measured:0,kcal:0,min:0,ex:{}};
    for(const w of ws){const T=v8637Of(w);A.sets+=T.sets;A.execS+=T.execS;A.restS+=T.restS;A.restN+=T.restN;A.measured+=T.measured;A.kcal+=T.kcal;A.min+=v8637Dur(w,T);
      for(const [n,p] of Object.entries(T.perEx||{})){const q=A.ex[n]=A.ex[n]||{n:0,execS:0,restS:0,rn:0,ses:0};q.n+=p.n;q.execS+=p.execS;q.restS+=p.restS;q.rn+=p.rn;q.ses++}}
    const stat=(v,l)=>`<div class="analytics-stat"><strong>${v}</strong><span>${l}</span></div>`;
    const rows=Object.entries(A.ex).sort((a,b)=>b[1].n-a[1].n).map(([n,q])=>{const tot=(q.execS+q.restS)/q.ses;return `<tr><td>${esc(n)}</td><td>${q.n}</td><td>${v8637Mmss(q.execS/q.n)}</td><td>${q.rn?v8637Mmss(q.restS/q.rn):'—'}</td><td>${v8637Min(tot)}</td></tr>`}).join('');
    return `<div class="card" id="v8637Stats"><strong>⏱ Tiempos</strong><div class="analytics-grid" style="margin-top:10px">${stat(v8637Min(A.min/ws.length),'por entreno')}${stat(v8637Mmss(A.sets?A.execS/A.sets:0),'ejecución por serie')}${stat(A.restN?v8637Mmss(A.restS/A.restN):'—','descanso promedio')}${stat('≈'+Math.round(A.kcal/ws.length),'kcal por entreno')}</div>
      <details class="v8637-tbl"><summary>Por ejercicio</summary><table><thead><tr><th>Ejercicio</th><th>Series</th><th>Ejec.</th><th>Desc.</th><th>Total/día</th></tr></thead><tbody>${rows}</tbody></table></details>
      <p class="small" style="margin:8px 0 0">${A.measured?`${Math.round(A.measured/Math.max(1,A.sets)*100)} % de las series medidas con «▶ Empiezo»; el resto se estima con las reps (~${v8637N(V8637_TEMPO)} s por rep).`:`Todo estimado con las reps (~${v8637N(V8637_TEMPO)} s por rep). Para medirlo exacto toca «▶ Empiezo la serie» al arrancar.`} El descanso cuenta solo antes de series efectivas; «Total/día» = series + descansos de ese ejercicio en un entreno.</p></div>`;
  }
  const _ra8637=renderAnalytics;
  renderAnalytics=function(){
    const r=_ra8637.apply(this,arguments);
    try{$('#v8637Stats')?.remove();const h=v8637StatsHtml();const card=$('#analyticsGrid')?.closest('.card');if(h&&card)card.insertAdjacentHTML('afterend',h)}catch(e){console.error(e)}
    return r;
  };

  /* ---------- (2) Gasto del día y meta de calorías ---------- */
  function v8637WalkNet(kmh,incl,min,kg){if(!(kmh>0&&min>0&&kg>0))return 0;const S=kmh*1000/60,G=(Number(incl)||0)/100;return Math.round((.1*S+1.8*S*G)*kg/1000*5*min)}
  function v8637RouteKmh(r){const km=Number(r.km),m=Number(r.min);if(km>0&&m>0)return Math.max(2.5,Math.min(6.5,km/(m/60)));return Number(r.kmh)||5}
  function v8637RoutesOn(d){const c=v8637Cfg(),sk=c.skips[d]||[],dw=dayOf(d);return c.routes.filter(r=>Number(r.min)>0&&(r.days||[]).includes(dw)&&(!r.since||r.since<=d)).map(r=>({r,skip:sk.includes(r.id)}))}
  function v8637PlanTrain(d){
    try{if(typeof HYP_ON!=='undefined'&&HYP_ON&&!data.settings.hypOff&&typeof HYP_PLAN!=='undefined'){const p=HYP_PLAN[dayOf(d)];if(p)return (p.items||[]).length>0}}catch{}
    const dw=dayOf(d),lim=addDaysStr(today(),-28);return (data.workouts||[]).filter(w=>w.date>=lim&&dayOf(w.date)===dw).length>=2;
  }
  function v8637GymAvg(){const ws=[...(data.workouts||[])].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,6).map(w=>v8637Of(w).kcal).filter(k=>k>0);return ws.length?Math.round(ws.reduce((a,b)=>a+b,0)/ws.length):230}
  function v8637Day(d){
    d=d||today();const c=v8637Cfg(),kg=v8637KgOn(d),{h,age}=V8633_BODY;
    const bmr=10*kg+6.25*h-5*age+5,base=bmr*c.base;
    const fixed=v8637RoutesOn(d).map(({r,skip})=>({id:r.id,name:r.name,min:Number(r.min),kmh:v8637RouteKmh(r),skip,kcal:skip?0:v8637WalkNet(v8637RouteKmh(r),0,Number(r.min),kg)}));
    const walks=(Array.isArray(data.walks)?data.walks:[]).filter(w=>w.date===d).map(w=>{const m=Number(w.min)||0,km=Number(w.km),v=Number(w.kmh)||(km>0&&m>0?km/(m/60):0);return {min:m,kmh:v,place:w.place,kcal:v8637WalkNet(v,w.incl,m,kg)}});
    const ws=(data.workouts||[]).filter(w=>w.date===d);
    let gym=ws.reduce((n,w)=>n+v8637Of(w).kcal,0),gymEst=false,gymMin=Math.round(ws.reduce((n,w)=>n+v8637Dur(w),0));
    if(!ws.length&&d>=today()&&v8637PlanTrain(d)){gym=v8637GymAvg();gymEst=true}
    const fk=fixed.reduce((n,x)=>n+x.kcal,0),wk=walks.reduce((n,x)=>n+x.kcal,0);
    return {d,kg,bmr:Math.round(bmr),base:Math.round(base),fac:c.base,fixed,walks,fk,wk,gym,gymEst,gymMin,nWork:ws.length,tdee:Math.round(base+fk+wk+gym)};
  }
  let v8637Ctx=null;
  const _c8637=v8633Calc;
  v8633Calc=function(d){
    const C=_c8637.apply(this,arguments);if(!V8637_ON)return C;
    const D=v8637Day(d||v8637Ctx||today());
    const kcal=v8633R50(D.tdee*C.fac),carb=Math.max(0,Math.round((kcal-C.protein*4-C.fat*9)/4));
    return {...C,W:D.kg,bmr:D.bmr,tdee:D.tdee,kcal,carb,D};
  };
  const _g8637=goals;
  goals=function(d){
    const g=_g8637.apply(this,arguments);if(!V8637_ON)return g;
    try{const c=v8633Cfg();if(c.mode==='manual'||!c.init)return g;const C=v8633Calc(d||v8637Ctx||today());return {protein:C.protein,kcal:C.kcal}}catch(e){console.error(e);return g}
  };
  goalsHtml=function(d){const g=goals(d);if(!g.protein&&!g.kcal)return '';return `<div class="goals-box">${g.protein?goalBar('Proteína',proteinOn(d),g.protein,'g'):''}${g.kcal?goalBar('Calorías',kcalOn(d),g.kcal,'kcal'):''}</div>`};
  const _ag8637=v8633ApplyGoals;
  v8633ApplyGoals=function(){const o=v8637Ctx;v8637Ctx=null;try{return _ag8637.apply(this,arguments)}finally{v8637Ctx=o}}; // nutritionGoals = la de hoy
  const _b8637=v8633Budget;
  v8633Budget=function(type,date){const o=v8637Ctx;v8637Ctx=date||o;try{return _b8637.apply(this,arguments)}finally{v8637Ctx=o}};
  const _rfd8637=renderFood;
  renderFood=function(){const o=v8637Ctx;v8637Ctx=typeof foodDate!=='undefined'?foodDate:today();try{return _rfd8637.apply(this,arguments)}finally{v8637Ctx=o}};
  if(V8637_ON)v8633GoalWhyHtml=function(){
    const d=v8637Ctx||today(),C=v8633Calc(d),D=C.D,c=v8633Cfg(),G=goals(d),man=c.mode==='manual',hoy=d===today();
    const pct=C.mode==='limpio'?'+5 %':'−10 %';
    let tr='';
    if(C.trend){const t=C.trend,p=t.pct,sp=`${v8633N(Math.abs(t.kg))} kg por semana (${v8633N(Math.abs(p))} %)`;
      if(C.mode==='limpio'&&p>.5)tr=`⚠️ Estás subiendo ${sp}: más rápido de lo que el músculo puede crecer, así que parte es grasa. Baja ~150 kcal o pasa a Recomposición.`;
      else if(C.mode!=='limpio'&&p<-.75)tr=`⚠️ Estás bajando ${sp}: muy rápido, así se arriesga músculo. Sube un nivel la base o ~150 kcal.`;
      else if(C.mode!=='limpio'&&p>.25)tr=`Estás subiendo ${sp}. Si la cintura también sube, baja un nivel la base.`;
      else tr=`Tu peso va ${p<0?'bajando':'subiendo'} ${sp}: va bien para lo que buscas.`;}
    const fx=D.fixed.length?D.fixed.map(x=>`${esc(x.name)} ${x.skip?'<s>':''}${x.min} min ≈ ${x.skip?0:x.kcal} kcal${x.skip?'</s> (hoy no)':''}`).join(' · '):'';
    const wl=D.walks.length?D.walks.map(x=>`${x.place==='cinta'?'caminadora':'afuera'} ${x.min} min ≈ ${x.kcal}`).join(' · '):'';
    const gy=D.nWork?`gimnasio ${D.gymMin} min ≈ <b>${D.gym} kcal</b> (con los tiempos reales: series a ritmo fuerte y descansos de pie)`:D.gymEst?`gimnasio ≈ <b>${D.gym} kcal</b> (estimado: el promedio de tus últimos entrenos; al guardar el de hoy se cambia por el real)`:'sin gimnasio';
    return `<details class="card fold-card v8633-goal"${c.ow.__g?' open':''} data-v8633-ow="__g"><summary><strong>🧮 Por qué ${G.kcal||C.kcal} kcal y ${G.protein||C.protein} g de proteína</strong><span class="small">${hoy?'hoy':esc(dateLabel(d))}: gastas ≈ ${D.tdee} kcal</span></summary>
      <div class="seg2 v8633-mode">${[['recomp','Recomposición'],['limpio','Volumen limpio'],['manual','Mis números']].map(([k,l])=>`<button type="button" class="${c.mode===k?'on':''}" data-v8633-mode="${k}">${l}</button>`).join('')}</div>
      <ol class="v8633-steps">
        <li><b>Lo que gastas ${hoy?'hoy':'ese día'}</b> se arma con lo que haces, no con un número fijo:
          <ul class="v8637-ul">
            <li>Por estar vivo (Mifflin-St Jeor con ${v8633N(D.kg)} kg, 1,70 m, 20 años): <b>${D.bmr} kcal</b>.</li>
            <li>Tu día sin contar caminatas ni gimnasio × ${v8633N(D.fac)} → <b>${D.base} kcal</b>.
              <div class="seg2 v8637-base">${V8637_BASES.map(([f,l])=>`<button type="button" class="${Math.abs(D.fac-f)<.01?'on':''}" data-v8637-base="${f}" title="${esc(l)}">${esc(l.split(':')[0].split(' casi')[0])}</button>`).join('')}</div></li>
            <li>Caminatas fijas: ${fx?fx+` → <b>+${D.fk} kcal</b>`:`ninguna para este día. <button type="button" class="secondary mini" data-v8637-goroutes>🚶 Poner mis caminatas fijas</button>`}</li>
            ${wl?`<li>Caminatas registradas: ${wl} → <b>+${D.wk} kcal</b></li>`:''}
            <li>${gy}${D.gym?` → <b>+${D.gym}</b>`:''}.</li>
          </ul>
          Total <b>≈ ${D.tdee} kcal</b>: tu mantenimiento ${hoy?'de hoy':'de ese día'}. ${hoy?'Si hoy no caminas o no entrenas, baja solo; si haces más, sube.':''}</li>
        <li><b>Por qué esa meta.</b> El músculo crece despacio (unos 0,25–0,5 kg al mes con tu experiencia) y para eso no hace falta comer de más: lo que te comas por encima de lo que el músculo usa se guarda como grasa. Como quieres <b>grasa baja siempre</b>, ${C.mode==='limpio'?`en volumen limpio solo se pone un 5 % encima (${pct}) → <b>${C.kcal} kcal</b>: lo justo para construir sin engordar.`:`en recomposición se come un 10 % por debajo (${pct}) → <b>${C.kcal} kcal</b>: el cuerpo saca de la grasa lo que falta y el entreno pesado + la proteína alta le dicen que guarde y construya músculo.`}</li>
        <li><b>Proteína ${C.protein} g</b> = ${v8633N(C.pk)} g × ${v8633N(C.W)} kg. Los análisis que juntan muchos estudios ven que el beneficio para el músculo se aplana alrededor de 1,6 g/kg y llega hasta ~2,2 g/kg. No cambia con el gasto del día: lo que se mueve son los carbohidratos.</li>
        <li><b>Grasa mínimo ${C.fat} g</b> (0,8 g por kg) para las hormonas; <b>carbohidratos ≈ ${C.carb} g</b>: todo lo demás, la energía para entrenar.</li>
        <li><b>Repartido en el día:</b> desayuno 25 %, almuerzo 35 %, snack 10 % y cena 30 %. Como la cena es lo último, es la que más se ajusta si el día cambió.</li>
      </ol>
      <p class="small">Los gastos son estimaciones (fórmula de caminar del ACSM y valores MET del Compendio de actividades); pueden fallar ±10 %. Lo que manda es la tendencia del peso y la cintura.</p>
      ${man?`<p class="small">Estás con <b>tus números</b> (${G.kcal} kcal · ${G.protein} g). Con tu gasto de ${hoy?'hoy':'ese día'} lo calculado para recomposición sería ${v8633R50(D.tdee*.9)} kcal.</p>`:''}
      ${tr?`<p class="v8633-trend">${tr}</p>`:'<p class="small">Para saber si vas bien: pésate 2–3 veces por semana y mírate la cintura cada 2 semanas. Si la cintura sube, baja un nivel la base.</p>'}
    </details>`;
  };
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-v8637-base]');if(b){e.preventDefault();e.stopPropagation();const c=v8637Cfg();c.base=Number(b.dataset.v8637Base)||1.3;v8633Cfg().ow.__g=true;persist(true);try{v8633ApplyGoals()}catch{}try{renderFood()}catch{}try{renderToday()}catch{}toast(`Base: ${(V8637_BASES.find(x=>x[0]===c.base)||[])[1]||''} · meta ${goals().kcal} kcal`);return}
    if(e.target.closest('[data-v8637-goroutes]')){e.preventDefault();e.stopPropagation();try{go('cuerpo');v8615Pane('caminar')}catch{}setTimeout(()=>$('#v8637Fixed')?.scrollIntoView({behavior:'smooth',block:'start'}),250)}
  },true);

  /* ---------- (3) Caminatas fijas ---------- */
  let v8637Edit=null;
  const V8637_DL=['','L','M','M','J','V','S','D'];
  function v8637FixedHtml(){
    const c=v8637Cfg(),d=today(),kg=v8637KgOn(d),sk=c.skips[d]||[],dw=dayOf(d),M=c.meas;
    const ed=v8637Edit?(v8637Edit==='new'?{id:'new',name:'',min:'',km:'',days:[1,2,3,4,5]}:c.routes.find(r=>r.id===v8637Edit)):null;
    const form=ed?`<div class="v8637-form"><div class="cp-grid"><div class="field"><label for="v8637Name">Nombre</label><input id="v8637Name" maxlength="40" placeholder="Casa → trabajo" value="${esc(ed.name)}"></div>
      <div class="field"><label for="v8637MinI">Minutos</label><input id="v8637MinI" type="number" min="1" max="180" inputmode="numeric" placeholder="se puede medir" value="${ed.min?esc(ed.min):''}"></div>
      <div class="field"><label for="v8637Km">Distancia (km)</label><input id="v8637Km" type="number" min="0" step="0.01" inputmode="decimal" placeholder="opcional" value="${ed.km?esc(ed.km):''}"></div></div>
      <div class="v8637-days">${[1,2,3,4,5,6,7].map(i=>`<button type="button" data-v8637-day="${i}" class="${(ed.days||[]).includes(i)?'on':''}">${V8637_DL[i]}</button>`).join('')}</div>
      <p class="small" style="margin:6px 0">Si no sabes los minutos, guárdala y usa «⏱ Salgo» / «🏁 Llegué» el día que la hagas. Sin distancia se toma paso normal (5 km/h); la distancia la puedes sacar de Google Maps.</p>
      <div class="row" style="gap:8px"><button type="button" class="primary" data-v8637-save style="flex:1">Guardar</button><button type="button" class="secondary" data-v8637-cancel>Cancelar</button></div></div>`:'';
    const list=c.routes.map(r=>{
      const on=(r.days||[]).includes(dw),off=sk.includes(r.id),run=M&&M.id===r.id,kmh=v8637RouteKmh(r),k=Number(r.min)>0?v8637WalkNet(kmh,0,Number(r.min),kg):0;
      return `<div class="v8637-route"><div class="v8637-rt"><div><strong>${esc(r.name)}</strong><div class="small">${Number(r.min)>0?`${r.min} min${r.samples?.length>1?` (promedio de ${r.samples.length})`:''} · ${v8637N(kmh)} km/h · ≈${k} kcal`:'falta medirla'} · ${(r.days||[]).map(i=>V8637_DL[i]).join(' ')||'ningún día'}</div></div>
        <div class="v8637-acts"><button type="button" class="secondary mini" data-v8637-edit="${esc(r.id)}" aria-label="Editar">✏️</button><button type="button" class="secondary mini" data-v8637-del="${esc(r.id)}" aria-label="Borrar">🗑</button></div></div>
        <div class="row" style="gap:6px;margin-top:8px">${run?`<button type="button" class="primary" data-v8637-stop style="flex:1">🏁 Llegué · <b id="v8637Meas">${v8637Mmss((Date.now()-M.at)/1000)}</b></button><button type="button" class="secondary mini" data-v8637-mcancel>✕</button>`:`<button type="button" class="secondary" data-v8637-go="${esc(r.id)}" style="flex:1">⏱ Salgo (medir)</button>`}
        ${on?`<button type="button" class="secondary ${off?'':'on'} v8637-today" data-v8637-skip="${esc(r.id)}">${off?'Hoy no ✗':'Hoy ✓'}</button>`:''}</div></div>`}).join('');
    const sug=!c.routes.length&&!ed?`<button type="button" class="primary" data-v8637-pair style="width:100%;margin-top:8px">＋ Crear «Casa → trabajo» y «Trabajo → casa»</button>`:'';
    const D=v8637Day(d);
    return `<div class="card" id="v8637Fixed"><div class="row between"><strong>🚶 Caminatas fijas</strong>${ed?'':`<button type="button" class="secondary mini" data-v8637-new>＋ Otra</button>`}</div>
      <p class="small" style="margin:6px 0 0">Las que haces siempre (ida y vuelta del trabajo…). Cuentan solas en tu gasto los días marcados; si un día no la haces, toca «Hoy ✓» para quitarla. Hoy suman <b>${D.fk} kcal</b>.</p>
      ${list}${sug}${form}</div>`;
  }
  function v8637RenderFixed(){
    if(!V8637_ON)return;const f=$('#cpWalkForm');if(!f)return;let h=$('#v8637FixedHost');
    if(!h){h=document.createElement('div');h.id='v8637FixedHost';f.before(h)}
    h.innerHTML=v8637FixedHtml();
  }
  const _rw8637=v8615RenderWalks;
  v8615RenderWalks=function(){const r=_rw8637.apply(this,arguments);try{v8637RenderFixed()}catch(e){console.error(e)}return r};
  function v8637Changed(msg){persist(true);try{v8633ApplyGoals()}catch{}v8637RenderFixed();if(msg)toast(msg)}
  document.addEventListener('click',e=>{
    const t=e.target,c=v8637Cfg();if(!t.closest?.('#v8637Fixed'))return;
    const q=s=>t.closest(s);
    if(q('[data-v8637-pair]')){const s=today();c.routes.push({id:'r'+uid(),name:'Casa → trabajo',min:'',days:[1,2,3,4,5],since:s,samples:[]},{id:'r'+uid(),name:'Trabajo → casa',min:'',days:[1,2,3,4,5],since:s,samples:[]});v8637Changed('Listo. Mídelas con «⏱ Salgo» o pon los minutos con ✏️.');return}
    if(q('[data-v8637-new]')){v8637Edit='new';v8637RenderFixed();return}
    if(q('[data-v8637-cancel]')){v8637Edit=null;v8637RenderFixed();return}
    const ed=q('[data-v8637-edit]');if(ed){v8637Edit=ed.dataset.v8637Edit;v8637RenderFixed();return}
    const dy=q('[data-v8637-day]');if(dy){dy.classList.toggle('on');return}
    if(q('[data-v8637-save]')){
      const name=($('#v8637Name')?.value||'').trim()||'Caminata',min=Math.round(Number($('#v8637MinI')?.value)||0),km=Number(String($('#v8637Km')?.value||'').replace(',','.'))||0;
      const days=$$('#v8637Fixed [data-v8637-day].on').map(b=>Number(b.dataset.v8637Day));
      if(min>180){toast('Máximo 180 minutos.');return}
      let r=v8637Edit==='new'?null:c.routes.find(x=>x.id===v8637Edit);
      if(!r){r={id:'r'+uid(),since:today(),samples:[]};c.routes.push(r)}
      if(min&&Number(r.min)!==min)r.samples=[min];
      Object.assign(r,{name,min:min||'',km:km||'',days});v8637Edit=null;v8637Changed('Caminata fija guardada.');return}
    const del=q('[data-v8637-del]');if(del){const r=c.routes.find(x=>x.id===del.dataset.v8637Del);if(r&&confirm(`¿Borrar «${r.name}»? Deja de contar desde hoy.`)){c.routes=c.routes.filter(x=>x!==r);if(c.meas?.id===r.id)c.meas=null;v8637Changed('Caminata borrada.')}return}
    const sk=q('[data-v8637-skip]');if(sk){const d=today(),a=c.skips[d]=c.skips[d]||[],id=sk.dataset.v8637Skip,i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);
      const lim=addDaysStr(d,-60);for(const k of Object.keys(c.skips))if(k<lim||!c.skips[k].length)delete c.skips[k];v8637Changed(i>=0?'Cuenta hoy.':'Hoy no cuenta.');return}
    const g=q('[data-v8637-go]');if(g){c.meas={id:g.dataset.v8637Go,at:Date.now()};v8637Changed('Cronómetro andando. Toca «🏁 Llegué» al llegar (puedes cerrar la app).');return}
    if(q('[data-v8637-mcancel]')){c.meas=null;v8637Changed('Medición cancelada.');return}
    if(q('[data-v8637-stop]')){const M=c.meas,r=M&&c.routes.find(x=>x.id===M.id);c.meas=null;if(!r){v8637Changed();return}
      const min=Math.round((Date.now()-M.at)/60000);
      if(min<2){v8637Changed('Muy corto: no se guardó.');return}
      if(min>180){v8637Changed('Pasaron más de 3 horas: parece que se te olvidó parar. No se guardó.');return}
      r.samples=[...(r.samples||[]),min].slice(-6);r.min=Math.round(r.samples.reduce((a,b)=>a+b,0)/r.samples.length);
      v8637Changed(`${r.name}: ${min} min. Queda en ${r.min} min${r.samples.length>1?' (promedio)':''}.`)}
  });

  // Reloj de «En la serie» y del cronómetro de caminata
  setInterval(()=>{try{
    const a=$('#v8637Run');if(a){const c=v8637Cur();if(c?.st.startedAt)a.textContent=v8637Mmss((Date.now()-c.st.startedAt)/1000)}
    const b=$('#v8637Meas'),M=v8637Cfg().meas;if(b&&M)b.textContent=v8637Mmss((Date.now()-M.at)/1000);
  }catch{}},1000);

  try{if(v8637Fill())persist(true)}catch(e){console.error(e)}
  if(V8637_ON)try{v8633ApplyGoals()}catch(e){console.error(e)}
  document.head.insertAdjacentHTML('beforeend',`<style>
    .v8637-start{width:100%;margin:0 0 8px;padding:10px;border-radius:12px;font-weight:800}
    .v8637-start span{font-weight:600;font-size:12px;color:var(--muted)}
    .v8637-run{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:9px 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--green)}
    .v8637-run b{font-size:20px;font-variant-numeric:tabular-nums}
    .v8637-hl{font-size:12px;color:var(--muted);margin-top:6px}
    .v8637-rev{padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--panel2);margin-bottom:10px}
    .v8637-g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 4px}
    .v8637-g div{text-align:center}.v8637-g strong{display:block;font-size:16px}.v8637-g span{font-size:10px;color:var(--muted)}
    .v8637-tbl{margin-top:10px}.v8637-tbl summary{font-weight:700;cursor:pointer}
    .v8637-tbl table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}
    .v8637-tbl th,.v8637-tbl td{padding:5px 4px;border-bottom:1px solid var(--line);text-align:right}
    .v8637-tbl th:first-child,.v8637-tbl td:first-child{text-align:left}
    .v8637-ul{margin:6px 0;padding-left:18px}.v8637-ul li{margin:4px 0}
    .v8637-base{margin-top:6px}.v8637-base button{font-size:12px;padding:7px 4px}
    .v8637-route{border-top:1px solid var(--line);padding:10px 0 2px;margin-top:10px}
    .v8637-rt{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
    .v8637-acts{display:flex;gap:4px}
    .v8637-today{min-width:86px}.v8637-today.on{background:var(--green);border-color:var(--green);color:var(--ink,#06110b)}
    .v8637-form{border-top:1px solid var(--line);margin-top:10px;padding-top:10px}
    .v8637-days{display:flex;gap:5px;margin-top:8px}
    .v8637-days button{flex:1;padding:8px 0;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--text);font-weight:800}
    .v8637-days button.on{background:var(--green);border-color:var(--green);color:var(--ink,#06110b)}
  </style>`);
