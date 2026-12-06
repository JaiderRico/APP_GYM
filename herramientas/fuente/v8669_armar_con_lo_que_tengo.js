  /* ===================== v8.6.69 · «Armar con lo que tengo» de verdad ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8668). Necesita window.v8666Api (v8641).
  // El botón [data-v8641-fit] (en «Lo que tengo») ya no corre v8641Fit (que mezcla con ahorro/compras): arma SOLO las comidas que
  // faltan de esta semana (almuerzos y cenas en casa desde hoy, sin las ya registradas) con platos cuyos alimentos principales
  // (proteína y carbohidrato) están en «Lo que tengo» (≥ 60 % de lo que pide el plato; Ajuste reparte el resto). Primero la
  // carne que se daña, luego lo demás; si ningún plato se puede, deja el que estaba. Luego v8641Ajuste reparte los gramos para
  // gastar lo que hay. Escucha en window (captura) para ir antes que el de v8641.
  if(V8661_ON){
    const MEAT=['pollopierna','pollo','pollomolido','molida','res','cerdo','piernacerdo','espinazo','pescado','costilla','chorizo','atun','sardina'];
    function v8669Armar(){
      const A=window.v8666Api;if(!A)return 0;
      try{A.Ajuste&&0}catch{}
      const P=A.cfg(),W=v8633Cfg().week,L=P.lw,t=today(),left={};
      for(const x of P.pan.items)if(x.id){const k=A.C(x.id);left[k]=(left[k]||0)+(Number(x.g)||0)}
      const had=(d,ty)=>(data.meals||[]).some(m=>m.date===d&&m.type===ty);
      const slots=A.Slots().filter(s=>s.date>=t&&s.type!=='snack'&&!had(s.date,s.type)&&(s.type==='cena'?W&&W.d:L&&L.d));
      const ids=V8633_CENAS.map(x=>x.id);let n=0;
      // los platos que ya están y caben se quedan; los que no, se cambian
      for(const s of slots){
        let best=null;
        for(const id of ids){
          const rows=A.Plan({...s,id}).rows;let ok=true,meat=0,carb=0,any=false;
          for(const r of rows){const f=v8633Food(r.id);if(!f||!(r.g>0)||!'PC'.includes(f.r))continue;any=true;
            const k=A.C(r.id),need=r.g*A.F(r.id),h=left[k]||0;if(h<need*.6){ok=false;break}
            const per=A.Per?A.Per(k):(MEAT.includes(k)?3:1);if(MEAT.includes(k))meat+=Math.min(need,h)*per;else carb+=Math.min(need,h)*per}
          if(!ok||!any)continue;
          const sc=meat+carb+(id===s.id?5:0); // 8.6.75: pesa lo que se daña más rápido (v8641Per: plátano > molida > carne…)
          if(!best||sc>best.sc)best={id,sc,rows};
        }
        if(!best)continue;
        if(best.id!==s.id){(s.type==='cena'?W.d:L.d)[s.day]=best.id;n++}
        for(const r of best.rows)if(r.g>0){const k=A.C(r.id);if(left[k]!=null)left[k]=Math.max(0,left[k]-r.g*A.F(r.id))}
      }
      v8633Cfg().week=W;P.lw=L;
      try{A.Ajuste()}catch(e){console.error(e)}
      persist(true);return n;
    }
    window.v8669Armar=v8669Armar;
    window.addEventListener('click',e=>{
      if(!e.target.closest('[data-v8641-fit]'))return;
      e.preventDefault();e.stopPropagation();
      const n=v8669Armar();try{window.v8666Api.Refresh()}catch(err){console.error(err)}
      toast(n?`Cambié ${n} comida${n===1?'':'s'}: lo que falta de la semana sale de lo que tienes ✓`:'Lo que falta de la semana ya sale de lo que tienes');
    },true);
    // texto del botón
    const _rf8669=renderFood;
    renderFood=function(){const r=_rf8669.apply(this,arguments);try{document.querySelectorAll('[data-v8641-fit]').forEach(b=>{b.textContent='🧺 Armar lo que falta de esta semana con lo que tengo';const p=b.nextElementSibling;if(p&&p.tagName==='P')p.textContent='Solo usa lo que está en «Lo que tengo» (no hay que comprar nada) y reparte los gramos para no dejar nada perdido. Lo que ya registraste no se toca.'})}catch{}return r};
  }
