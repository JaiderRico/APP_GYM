  /* ===================== v8.6.86 · La app decide la descarga (obligatoria) ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8685). Necesita `deloadAdvice`, `startDeload`,
  // `deloadState` y `deloadHtml` (index base) y, si existe, la versión de hipertrofia de `deloadAdvice` (v8610).
  // Jaider pidió: que la app NO le pregunte «¿empezamos la semana de descarga?» (él no la aceptaría por gusto), sino que
  // cuando la propia app considere que hace falta (los mismos criterios de siempre: fatiga alta + ejercicios estancados o
  // varias semanas seguidas) la active sola y sea obligatoria: sin «Empezar», sin «Ahora no» y sin «Terminar».
  // - Solo se activa con la app en «setup» (nunca en pleno entreno) y deja al menos 14 días entre una descarga y la siguiente.
  // - `data.settings.deload` = {start,end,auto:true,why} (el resto lo hace `startDeload`: mitad de series y RIR 3).
  if(typeof deloadAdvice==='function'&&typeof startDeload==='function'&&typeof deloadHtml==='function'){
    try{
      let busy=false;
      const E=s=>(typeof esc==='function'?esc(s):String(s));
      function v8686Check(){
        if(busy)return false;
        try{
          if(deloadState())return false;
          if(typeof flowPhase!=='undefined'&&flowPhase!=='setup')return false;      // nunca en pleno entreno
          const st=data.settings;
          const lastEnd=(st.deloads||[]).map(x=>x&&x.end).filter(Boolean).sort().at(-1)||'';
          if(lastEnd&&addDaysStr(lastEnd,14)>today())return false;                   // mínimo 2 semanas entre descargas
          const saved=st.deloadDismissed;st.deloadDismissed='';                       // el viejo «Ahora no» ya no cuenta
          let a=null;try{a=deloadAdvice()}finally{st.deloadDismissed=saved}
          if(!a)return false;
          busy=true;
          startDeload();
          const why=[a.wk>=5?`${a.wk} semanas seguidas entrenando`:'',a.st>=2?`${a.st} ejercicios estancados`:'',a.f==='high'?'fatiga alta':''].filter(Boolean).join(' · ');
          if(st.deload){st.deload.auto=true;st.deload.why=why;persist()}
          return true;
        }catch(e){console.error(e);return false}
        finally{busy=false}
      }
      const _dh=deloadHtml;
      deloadHtml=function(where){
        try{if(!deloadState())v8686Check()}catch(e){console.error(e)}
        const d=deloadState();
        if(!d)return '';                                                              // sin pregunta: o está activa o no se muestra nada
        let h=String(_dh.apply(this,arguments)||'');
        h=h.replace(/<button class="secondary" data-deload-stop>[^<]*<\/button>/g,'');
        h=h.replace('<b>Semana de descarga</b>','<b>Semana de descarga (la decidió la app)</b>');
        h=h.replace('<div class="small">Hasta el',`<div class="small">${d.why?'Por: '+E(d.why)+'. ':''}Hasta el`);
        return h;
      };
      // «Terminar» ya no existe; por si algún otro botón con ese atributo apareciera, no hace nada.
      document.addEventListener('click',e=>{
        if(e.target.closest&&e.target.closest('[data-deload-stop]')){
          e.stopImmediatePropagation();e.preventDefault();
          try{toast('La descarga la decide la app: sigue hasta que termine la semana.')}catch{}
        }
      },true);
      // Revisar al abrir la app y cada vez que vuelve a primer plano (la pantalla de Entrenar también revisa al dibujarse).
      const again=()=>{try{if(v8686Check()&&typeof renderAll==='function')renderAll()}catch(e){console.error(e)}};
      setTimeout(again,2500);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(again,800)});
    }catch(err){console.error('v8686',err)}
  }
