  /* ===================== v8.6.39 · Comida en pestañas + gasto del día a la vista ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8638). Necesita v8633 y v8637.
  // (1) Comida dividida en pestañas (#v8639Tabs): 📝 Hoy (día, metas de hoy, por registrar, pesar, registrar, lo del día),
  //     🗓️ Semana (cenas de la semana, menú del restaurante, resumen) y 🎯 Metas (metas, por qué N kcal, IA). Cada tarjeta de
  //     #foodBody se clasifica en v8639TabOf; al entrar a Comida desde otra pantalla vuelve siempre a «Hoy».
  // (2) En «Hoy», tarjeta #v8639Gasto: cómo sale la meta del día (cuerpo y día + 🏋️ gimnasio + 🚶 caminatas = mantenimiento,
  //     luego el modo −10 % / +5 %), para que se vea que el gimnasio sí se cuenta. Sin claves de datos nuevas.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    const V8639_TABS=[['hoy','📝','Hoy'],['semana','🗓️','Semana'],['metas','🎯','Metas']];
    let v8639Tab='hoy';
    function v8639TabOf(n,prev,next){
      const c=n.classList;
      if(n.id==='v8639Gasto')return 'hoy';
      if(c.contains('goals-card')||c.contains('v8633-goal')||c.contains('v8636-card'))return 'metas';
      if(c.contains('v8633-wk')||c.contains('nag-card')||c.contains('v8641-pan'))return 'semana';
      const t=(n.innerText||n.textContent||'').trim().slice(0,60);
      if(/^Resumen de la semana/i.test(t))return 'semana';
      return 'hoy';
    }
    function v8639GastoHtml(){
      try{
        const c=v8633Cfg();if(c.mode==='manual')return '';
        const C=v8633Calc(foodDate),D=C.D;if(!D)return '';
        const hoy=foodDate===today(),pct=Math.round((C.fac-1)*100);
        const gym=D.gym>0?`<b>+${D.gym}</b>${D.gymEst?' <small>(estimado: día de entreno)</small>':''}`:`<b>0</b> <small>${hoy?'(hoy no toca)':'(no entrenaste)'}</small>`;
        const cam=D.fixed.length||D.walks.length?`<b>+${D.fk+D.wk}</b>`:`<b>0</b> <button type="button" class="secondary mini" data-v8637-goroutes>Poner mis caminatas</button>`;
        return `<div class="card v8639-g" id="v8639Gasto"><strong>🔥 Gasto ${hoy?'de hoy':'de ese día'} ≈ ${D.tdee} kcal</strong>
          <div class="v8639-r"><span>🧍 Cuerpo + tu día</span><span>${D.base}</span></div>
          <div class="v8639-r"><span>🏋️ Gimnasio</span><span>${gym}</span></div>
          <div class="v8639-r"><span>🚶 Caminatas</span><span>${cam}</span></div>
          <div class="v8639-r tot"><span>${c.mode==='limpio'?'Volumen limpio':'Recomposición'} (${pct>0?'+':'−'}${Math.abs(pct)} %)</span><span>→ ${C.kcal} kcal</span></div>
          ${C.hasW?'':`<p class="small">Sin peso registrado: calcula con ${D.kg} kg. Anótalo en Cuerpo para que sea tuyo.</p>`}
          <button type="button" class="secondary mini" data-v8639-tab="metas">Ver el porqué o cambiar el modo ›</button></div>`;
      }catch(e){console.error(e);return ''}
    }
    function v8639Organize(){
      const host=$('#foodBody');if(!host)return;
      $('#v8639Gasto')?.remove();
      const g=v8639GastoHtml(),gd=host.querySelector('.goals-day');
      if(g){if(gd)gd.insertAdjacentHTML('afterend',g);else host.insertAdjacentHTML('afterbegin',g)}
      const kids=[...host.children];
      kids.forEach((n,i)=>{n.dataset.v8639=v8639TabOf(n,kids[i-1],kids[i+1])});
      // Hoy: el día, la meta, el gasto, lo que falta, pesar y registrar, en ese orden; lo demás queda como venía.
      const hoyOrder=[kids.find(n=>n.dataset.v8639==='hoy'&&/^‹/.test((n.innerText||'').trim())),gd,$('#v8639Gasto'),host.querySelector('.pend-card'),host.querySelector('.v8633-card'),host.querySelector('.food-log')].filter(Boolean);
      const firstOther=kids.find(n=>!hoyOrder.includes(n));
      hoyOrder.forEach(n=>host.insertBefore(n,firstOther&&firstOther.parentNode===host?firstOther:null));
      let nav=$('#v8639Tabs');if(!nav){host.insertAdjacentHTML('beforebegin','<div class="stg-tabs v8639-tabs" id="v8639Tabs" role="tablist"></div>');nav=$('#v8639Tabs')}
      nav.innerHTML=V8639_TABS.map(([k,i,n])=>`<button type="button" role="tab" data-v8639-tab="${k}" class="${k===v8639Tab?'on':''}"><span>${i}</span>${n}</button>`).join('');
      for(const n of host.children)n.classList.toggle('v8639-off',n.dataset.v8639!==v8639Tab);
      // En Semana, las cenas abiertas de una
      if(v8639Tab==='semana'){const w=host.querySelector('details.v8633-wk');if(w&&!w.dataset.v8639o){w.open=true;w.dataset.v8639o=1}}
    }
    function v8639Set(k){v8639Tab=k;v8639Organize();try{$('#v8639Tabs')?.scrollIntoView({block:'start'});window.scrollBy(0,-70)}catch{}}
    document.addEventListener('click',e=>{const b=e.target.closest?.('[data-v8639-tab]');if(b){e.preventDefault();e.stopPropagation();v8639Set(b.dataset.v8639Tab)}},true);
    const _rf8639=renderFood;
    renderFood=function(){const r=_rf8639.apply(this,arguments);try{v8639Organize()}catch(e){console.error(e)}return r};
    const _go8639=go;
    go=function(s){const was=$('#food')?.classList.contains('active');if(s==='food'&&!was)v8639Tab='hoy';return _go8639.apply(this,arguments)};
    document.head.insertAdjacentHTML('beforeend',`<style id="v8639css">
      #foodBody>.v8639-off{display:none!important}
      .v8639-tabs{position:sticky;top:0;z-index:5;margin:0 0 12px}
      .v8639-g .v8639-r{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.18));font-size:14px}
      .v8639-g .v8639-r small{color:var(--muted);font-size:11px}
      .v8639-g .v8639-r.tot{border-bottom:0;font-weight:700}
      .v8639-g strong{display:block;margin-bottom:4px}
      .v8639-g>button{width:100%;margin-top:8px}
    </style>`);
  }
