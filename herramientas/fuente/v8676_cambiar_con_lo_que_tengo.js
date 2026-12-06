  /* ===================== v8.6.76 · 🔄 Cambiar solo a platos que puedo hacer ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8674). Necesita window.v8666Api (v8641) y v8633Cena.
  // El 🔄 de almuerzos y cenas ([data-v8633-wswap] día de cena, [data-v8641-aswap] "día:almuerzo") pasaba al siguiente plato de la
  // lista sin mirar «Lo que tengo» (así salió «Pechuga con maduro» sin tener pechuga). Ahora rota entre los platos cuya proteína
  // y carbohidrato están en «Lo que tengo» (≥ 60 % de lo que pide el plato, descontando lo que se comen las comidas de antes desde
  // hoy), ordenados por lo que se daña primero (gramos × v8641Per). Si con lo que hay no sale ningún otro plato, avisa y deja el 🔄
  // de siempre. Snacks: sin cambio. Escucha en window (captura) para ir antes que v8633/v8641.
  if(V8661_ON){
    const had=(d,ty)=>(data.meals||[]).some(m=>m.date===d&&m.type===ty);
    function opciones(slot){
      const A=window.v8666Api,P=A.cfg(),t=today(),left={};
      for(const x of P.pan.items)if(x.id){const k=A.C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}
      // lo que se comen antes las comidas que faltan (desde hoy, sin registrar)
      for(const s of A.Slots()){if(s.date<t||s.type==='snack'||had(s.date,s.type))continue;
        if(s.date>slot.date||(s.date===slot.date&&(s.type===slot.type||slot.type==='almuerzo')))continue;
        for(const r of A.Plan(s).rows)if(r.g>0){const k=A.C(r.id);if(left[k]!=null)left[k]=Math.max(0,left[k]-r.g*A.F(r.id))}}
      const out=[];
      for(const x of V8633_CENAS){if(x.id==='caldo')continue;
        let ok=true,any=false,sc=0;
        for(const r of A.Plan({...slot,id:x.id}).rows){const f=v8633Food(r.id);if(!f||!(r.g>0)||!'PC'.includes(f.r))continue;any=true;
          const k=A.C(r.id),need=r.g*A.F(r.id),h=left[k]||0;if(h<need*.6){ok=false;break}sc+=Math.min(need,h)*(A.Per?A.Per(k):1)}
        if(ok&&any)out.push({id:x.id,sc});
      }
      return out.sort((a,b)=>b.sc-a.sc).map(x=>x.id);
    }
    window.v8676Opciones=opciones;
    window.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-v8633-wswap],[data-v8641-aswap]');if(!b)return;
      let day,type;
      if(b.dataset.v8633Wswap){day=Number(b.dataset.v8633Wswap);type='cena'}else{const [d,tp]=b.dataset.v8641Aswap.split(':');day=Number(d);type=tp}
      if(type==='snack')return;
      try{
        const A=window.v8666Api,slot=A.Slots().find(s=>s.day===day&&s.type===type);if(!slot)return;
        const ops=opciones(slot);
        if(!ops.length||(ops.length===1&&ops[0]===slot.id)){toast('Con lo que tienes no sale otro plato: te muestro uno que hay que comprar.');return}
        e.preventDefault();e.stopPropagation();
        // no repetir lo que ya está esta semana si se puede
        const W=v8633WeekPlan(),L=A.cfg().lw,used=new Set([...Object.values(W.d||{}),...Object.values((L&&L.d)||{})]);
        const i=ops.indexOf(slot.id);let n=null;
        for(let k=1;k<=ops.length;k++){const c=ops[(Math.max(i,-1)+k)%ops.length];if(c!==slot.id&&!used.has(c)){n=c;break}}
        if(!n)for(let k=1;k<=ops.length;k++){const c=ops[(Math.max(i,-1)+k)%ops.length];if(c!==slot.id){n=c;break}}
        if(!n)return;
        if(type==='cena'){W.d[day]=n;v8633Cfg().week=W}else{if(!L||!L.d)return;L.d[day]=n}
        try{A.Ajuste()}catch(err){console.error(err)}
        persist(true);A.Refresh();toast(`Cambiado a «${v8633Cena(n).n}» con lo que tienes ✓`);
      }catch(err){console.error(err)}
    },true);
  }
