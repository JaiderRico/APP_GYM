  /* ===================== v8.7.21 · Resumen corto y una sola caminadora ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8722). Sale de la revisión que Jaider aprobó punto por punto.
  // (1) Resumen: el encabezado dice qué entreno toca hoy (o «Continuar» si quedó uno a medias) y todo lo que va después de «Esta semana»
  //     queda dentro de `#v8723Mas` («Ver más»), cerrado al abrir. Los bloques siguen vivos (se mueven, no se vuelven a crear).
  // (2) Caminatas: «Registrar caminata» (v8615, editado en fuente e index) es solo para caminar afuera y va plegado.
  // (3) Avisos viejos: se esconde `.v8641-hs` («Lo que tengo», quitado en 8.6.97). El texto «sin descanso» del calentamiento está en el index
  //     (renderFocusContent), con la misma regla de v8716. Sin claves de datos nuevas.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    function hero(){
      const h=$('#home .hero');if(!h)return;
      const eye=h.querySelector('.eyebrow'),t=h.querySelector('h1'),p=h.querySelector('p'),b=h.querySelector('button.primary');if(!t||!p||!b)return;
      const a=readActive(),R=ROUTINES[dayOf(today())],n=R?.items?.length||0,ya=(data.workouts||[]).find(w=>w.date===today());
      const nombre=String(R?.title||'').replace(/^(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s*·\s*/i,'');
      let x;
      if(a)x=['Entreno a medias',a.title||'Entrenamiento',`${completedCount(a.draft)} series guardadas. Sigues donde ibas.`,'▶ Continuar'];
      else if(ya)x=['Hoy','Ya entrenaste',ya.title||'Entrenamiento guardado','＋ Registrar otro'];
      else if(n)x=['Hoy toca',nombre,`${n} ejercicios`,'Ir a entrenar'];
      else x=['Hoy','Descanso','El músculo crece mientras te recuperas.','＋ Entrenar igual'];
      if(eye)eye.textContent=x[0];t.textContent=x[1];p.textContent=x[2];b.textContent=x[3];
      b.toggleAttribute('data-v8723-go',!!a);
    }
    function plegar(){
      const home=$('#home'),ex=$('#homeExtras');if(!home||!ex||ex.parentNode!==home)return;
      let d=$('#v8723Mas');
      if(!d){d=document.createElement('details');d.id='v8723Mas';d.innerHTML='<summary>Ver más: logros, rutina, fatiga y actividad</summary>';home.appendChild(d)}
      for(let n=ex.nextElementSibling;n;){const s=n.nextElementSibling;if(n!==d)d.appendChild(n);n=s}
    }
    const ordenar=()=>{try{hero();plegar()}catch(e){console.error(e)}};
    const _rh23=renderHome;renderHome=function(){const r=_rh23.apply(this,arguments);ordenar();return r};
    const _go23=go;go=function(s){const r=_go23.apply(this,arguments);if(s==='home')ordenar();return r};
    document.addEventListener('click',e=>{
      if(!e.target.closest?.('[data-v8723-go]'))return;e.preventDefault();e.stopPropagation();
      if(flowPhase==='setup')restoreActiveSession();else go('train');
    },true);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8723css">
      .v8641-hs{display:none!important}
      /* 8.7.25: «Empezar entrenamiento» quedaba tapado por la barra de abajo */
      #setupWorkout .savebar{bottom:calc(82px + env(safe-area-inset-bottom))!important}
      #home #v8690Card,#home #todayBox,#home #aguaCard,#home #v20Hoy,#home #homeExtras{margin-top:14px}#home #v8690Card,#home #aguaCard,#home #v20Hoy{margin-bottom:0}
      #v8723Mas{margin-top:14px}#v8723Mas>summary,#cpWalkForm details>summary{cursor:pointer;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--panel);font-weight:700}
      #cpWalkForm details>.card{margin-top:8px}
    </style>`);
    ordenar();setTimeout(ordenar,900);
  }
