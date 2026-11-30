  /* ===================== v8.6.42 · Peso con lista de chequeo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8641). Debajo del peso (Cuerpo/Resumen, #saveWeight)
  // dos casillas: «🌅 En ayunas» y «🚽 Ya fui al baño». Si falta alguna, «Guardar» primero avisa y pide «Guardar igual».
  // El registro guarda cond {ayunas,bano} en data.bodyWeights[i] y en la lista sale «⚠️» si no se cumplió. Los viejos no tienen cond.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    const v8642St={ayunas:false,bano:false,force:false};
    function v8642Html(){
      return `<div id="v8642" class="v8642"><div class="small"><b>Antes de anotar:</b></div><div class="v8642-ch">
        <button type="button" class="secondary ${v8642St.ayunas?'on':''}" data-v8642="ayunas">${v8642St.ayunas?'✅':'⬜'} 🌅 En ayunas</button>
        <button type="button" class="secondary ${v8642St.bano?'on':''}" data-v8642="bano">${v8642St.bano?'✅':'⬜'} 🚽 Ya fui al baño</button></div>
        <div id="v8642Warn"></div></div>`;
    }
    function v8642Mount(){
      const e=$('#saveWeight')?.closest('.weight-entry');if(!e)return;
      $('#v8642')?.remove();e.insertAdjacentHTML('afterend',v8642Html());
    }
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-v8642]');
      if(b){e.preventDefault();const k=b.dataset.v8642;v8642St[k]=!v8642St[k];v8642St.force=false;v8642Mount();return}
      if(e.target.closest?.('[data-v8642-force]')){e.preventDefault();v8642St.force=true;$('#saveWeight')?.click();return}
      if(e.target.closest?.('#saveWeight')){
        if(!(v8642St.ayunas&&v8642St.bano)&&!v8642St.force&&Number($('#weightKg')?.value)>0){
          e.preventDefault();e.stopImmediatePropagation();
          const f=[!v8642St.ayunas&&'no estás en ayunas',!v8642St.bano&&'no has ido al baño'].filter(Boolean).join(' y ');
          const w=$('#v8642Warn');if(w)w.innerHTML=`<p class="small v8642-w">Si ${f}, el peso puede salir 0,5–1,5 kg más y no se compara bien con los otros días.</p><button type="button" class="secondary mini" data-v8642-force>Guardar igual</button>`;
          return;
        }
        const kg=Number($('#weightKg')?.value),date=$('#weightDate')?.value||today(),cond={ayunas:v8642St.ayunas,bano:v8642St.bano};
        setTimeout(()=>{try{const w=(data.bodyWeights||[]).find(x=>x.date===date&&Math.abs(Number(x.kg)-kg)<.01);
          if(w){w.cond=cond;persist(true);try{renderHome()}catch{}}
          v8642St.ayunas=v8642St.bano=v8642St.force=false;v8642Mount()}catch(err){console.error(err)}},60);
      }
    },true);
    // Marca en la lista los pesos que no fueron en ayunas/después del baño
    const v8642Mark=()=>{try{$('#weightSummary')?.querySelectorAll('[data-edit-weight]').forEach(b=>{const w=(data.bodyWeights||[]).find(x=>x.id===b.dataset.editWeight);
      const row=b.closest('div,li,tr');if(w?.cond&&!(w.cond.ayunas&&w.cond.bano)&&row&&!row.querySelector('.v8642-x'))b.insertAdjacentHTML('beforebegin',`<span class="v8642-x" title="${w.cond.ayunas?'':'sin ayunas '}${w.cond.bano?'':'sin baño'}">⚠️</span>`)})}catch{}};
    {const _rh8642=renderHome;renderHome=function(){const r=_rh8642.apply(this,arguments);v8642Mark();if(!$('#v8642'))v8642Mount();return r}}
    v8642Mount();setTimeout(()=>{if(!$('#v8642'))v8642Mount();v8642Mark()},500);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8642css">
      .v8642{margin-top:10px}.v8642-ch{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}
      .v8642-ch button{margin:0;padding:9px 6px;font-size:13px;opacity:.75}.v8642-ch button.on{opacity:1;border-color:var(--green);color:var(--green)}
      .v8642-w{color:#f5b942;margin:8px 0 6px}.v8642-x{margin-right:4px}
    </style>`);
  }
