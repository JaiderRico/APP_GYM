  /* ===================== v8.6.99 · Semana de 5 días desde el viernes 18 (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8698). Lun Push · Mar Pull · Mié descanso · Jue Pierna A ·
  // Vie Torso y brazos · Sáb descanso · Dom Pierna B. Cambia HYP_PLAN 5 y 6 y, una sola vez (settings.v8699), las rutinas
  // propias: la del viernes toma la lista nueva y la del sábado queda guardada sin día (se puede elegir a mano).
  const V8699_VIE=[['Aperturas','10–15'],['Press inclinado','6–10'],['Jalón al pecho','8–12'],['Remo','8–12'],
    ['Elevaciones laterales','10–20'],['Extensión de tríceps sobre cabeza con cuerda','8–12'],['Curl bayesiano en polea','8–12']];
  function v8699Apply(){
    try{
      if(today()<V8698_DESDE)return false;
      const st=data.settings,items=V8699_VIE.map(x=>x[0]),all=Object.values(data.customRoutines||{});
      const viejas=Object.assign({},...[HYP_PLAN[1],HYP_PLAN[5],HYP_PLAN[6],...all].map(r=>r?.prescription||{}));
      const prescription={};
      for(const [n,reps] of V8699_VIE){const s=n==='Elevaciones laterales'?3:2;prescription[n]={...HYP_P(s,reps,HYP_ISO,180),...(viejas[n]||{}),sets:s}}
      let cambio=false;
      if(HYP_PLAN[6]?.items.length){
        HYP_PLAN[5]={title:'Viernes · Torso y brazos',items:items.slice(),prescription:structuredClone(prescription)};
        HYP_PLAN[6]={title:'Sábado · Descanso',items:[],prescription:{}};
        cambio=true;
      }
      if(!st.v8699){
        if(all.length){try{saveBackupVersion('Antes de la semana de 5 días')}catch{}}
        for(const r of all){
          const d=Number(r?.day);
          if(d===5){r.title='Viernes · Torso y brazos';r.items=items.slice();r.prescription=structuredClone(prescription)}
          else if(d===6){r.day='';r.title=String(r.title||'').replace('Sábado · ','')}
        }
        st.v8699=true;cambio=true;
      }
      if(cambio){rebuildRoutines();persist(true)}
      return cambio;
    }catch(e){console.error(e);return false}
  }
  if(HYP_ON&&V88_APP==='j'){
    v8699Apply();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&flowPhase==='setup'&&v8699Apply()){try{renderScreen(document.querySelector('.screen.active')?.id)}catch{}}});
  }

