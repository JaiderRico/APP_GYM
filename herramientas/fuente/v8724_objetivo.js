  /* ===================== v8.7.21 · Un solo objetivo por serie (y la descarga de verdad más suave) ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8723). Pedido de Jaider: que el peso y las repeticiones que
  // ofrece la pantalla de la serie sean los del 🎯 objetivo (±1 repetición), no los de la vez pasada.
  // - `todayTarget` envuelto: en semana de descarga = mismo peso y las reps que dejan RIR 3 (antes pedía progresar igual). Si ya hizo una
  //   serie hoy con otro peso, el objetivo sigue con ese peso (regla suya: el peso que sube se queda).
  // - `v8618Base` (botones de reps y ventana flotante): objetivo −1 / objetivo / +1.
  // - Peso inicial de las series = el del objetivo, solo si seguía siendo el de la vez pasada y no ha hecho ninguna (`ex.tgt21`).
  // - Con objetivo se quitan «Como la última vez», «Igual que la serie anterior» y «Tu referencia»; la sesión anterior sigue en «Ver sesión
  //   anterior». En descarga no sale «Por qué este peso» (hablaba de subir).
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const menos=s=>s?.rir===''||s?.rir==null?2:Math.min(3,Math.max(0,3-Number(s.rir)));
    const hechas=(ex,i)=>ex.sets.slice(0,i).filter(s=>s.completedAt&&setType(s)==='normal'&&isEffectiveSet(s)&&Number(s.solo)>0&&Number(s.load)>0);
    const _tt24=todayTarget;
    todayTarget=function(ex,idx){
      let t=_tt24.apply(this,arguments);if(!t)return t;
      const dl=!!deloadState();
      if(dl){const g=targetForSet(ex,idx),r=Math.max(1,Number(g.solo)-menos(g));
        t={load:Number(g.load),reps:r,unit:g.unit||'kg',loadMode:g.loadMode,why:'semana de descarga: mismo peso, menos repeticiones y te guardas 3'}}
      const h=hechas(ex,idx).at(-1);
      if(h&&(Number(h.load)!==t.load||(h.unit||'kg')!==t.unit)){
        const rr=repRange(ex),hi=rr?rr[1]:99,n=Number(h.solo);
        t={load:Number(h.load),reps:Math.max(1,dl?n:Math.min(hi,n)),unit:h.unit||'kg',loadMode:h.loadMode||t.loadMode,why:'sigues con el peso que pusiste hoy'};
      }
      return t;
    };
    const _b24=v8618Base;
    v8618Base=function(c){
      const b=_b24.apply(this,arguments);if(!c||c.warm)return b;
      try{
        const t=todayTarget(c.ex,c.i);if(t)return {opts:[t.reps-1,t.reps,t.reps+1].filter(n=>n>=1),base:t.reps,prev:false};
        if(deloadState()&&b?.base>0&&b.prev){const n=Math.max(1,b.base-menos(targetForSet(c.ex,c.i)));return {opts:[n-1,n,n+1].filter(x=>x>=1),base:n,prev:false}}
      }catch(e){console.error(e)}
      return b;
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
        if(deloadState())h=h.replace(/<details class="v78-why">.*?<\/details>/s,'');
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
