  /* ===================== v8.6.38 · Desayuno fijo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8637). Necesita v8633.
  // settings.v8638.fixed = {rows:[{id,g}]} (ids de V8633_DB / propios). Por defecto: 2 tajadas de pan, 3 huevos fritos/revueltos
  // y 1 vaso de leche semidescremada. En Comida, la fila «Desayuno» de «Por registrar» trae «✓ Desayuno fijo» (lo guarda como
  // comida pesada, con kcal y proteína, en la fecha que estás viendo). «⚖️ Pesar» de desayuno arranca con esas cantidades
  // (manual:true) y tiene «📌 Guardar como desayuno fijo» para cambiarlo.
  const V8638_ON=!(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)&&(typeof V88_APP==='undefined'||V88_APP==='j');
  const V8638_DEF=[{id:'pan',g:54},{id:'huevofrito',g:150},{id:'leche',g:250}];
  function v8638Cfg(){data.settings=data.settings||{};const c=data.settings.v8638=data.settings.v8638||{};if(!c.fixed||!Array.isArray(c.fixed.rows))c.fixed={rows:V8638_DEF.map(r=>({...r}))};return c}
  function v8638Rows(){return v8638Cfg().fixed.rows.filter(r=>Number(r.g)>0&&v8633Food(r.id))}
  function v8638Pes(){return v8638Rows().map(r=>{const f=v8633Food(r.id),o=v8633Of(f,r.g);return {id:r.id,n:f.n.replace(/\s*\(.*\)$/,''),g:Math.round(r.g),k:Math.round(o.k),p:Math.round(o.p*10)/10}})}
  function v8638Label(r){const f=v8633Food(r.id);if(!f)return '';const n=f.n.replace(/\s*\(.*\)$/,'');if(f.u&&f.ug){const u=Math.round(r.g/f.ug*10)/10;return `${String(u).replace('.',',')} ${f.u}${u===1?'':(f.u.endsWith('o')||f.u.endsWith('a')?'s':'es')} · ${n.toLowerCase()}`}return `${Math.round(r.g)} g ${n.toLowerCase()}`}
  function v8638Tot(){const p=v8638Pes();return {k:p.reduce((n,x)=>n+x.k,0),p:Math.round(p.reduce((n,x)=>n+x.p,0)),pes:p}}
  function v8638Save(date){
    const T=v8638Tot();if(!T.pes.length){toast('El desayuno fijo está vacío.');return}
    if(mealsOn(date).some(m=>m.type==='desayuno')&&!confirm('Ya hay un desayuno ese día. ¿Agregar el fijo también?'))return;
    const items=T.pes.map(x=>`${x.n} ${x.g} g`);
    data.meals.push({id:uid(),date,type:'desayuno',items,text:items.join(', '),menu:false,protein:T.p,kcal:T.k,pesada:T.pes,fijo:true,createdAt:Date.now()});
    v8633Cfg().last.desayuno=T.pes.map(x=>x.id);
    persist(true);try{renderFood()}catch{}try{renderToday()}catch{}
    toast(`Desayuno fijo ✓ · ${T.k} kcal · ${T.p} g de proteína`);
  }
  if(V8638_ON){
    const _rf8638=renderFood;
    renderFood=function(){
      const r=_rf8638.apply(this,arguments);
      try{const host=$('#foodBody'),tab=host?.querySelector('.pend-card [data-meal-tab="desayuno"]');
        if(tab&&!host.querySelector('[data-v8638-use]')){const T=v8638Tot(),row=tab.closest('.pend-row');
          row?.querySelector('[data-quick-confirm="desayuno"]')?.remove();
          tab.insertAdjacentHTML('beforebegin',`<button class="primary" data-v8638-use>✓ Desayuno fijo</button>`);
          const sm=row?.querySelector('.small');if(sm)sm.textContent=`${v8638Rows().map(v8638Label).join(' + ')} · ${T.k} kcal · ${T.p} g prot`}}catch(e){console.error(e)}
      return r;
    };
    const _o8638=v8633Open;
    v8633Open=function(type,editMeal,opt={}){
      const r=_o8638.apply(this,arguments);
      try{if(v8633St&&v8633St.type==='desayuno'&&!editMeal&&!opt?.foods&&v8638Rows().length){v8633St.rows=v8638Rows().map(x=>({id:x.id,g:x.g,manual:true}));v8633Render()}}catch(e){console.error(e)}
      return r;
    };
    const _h8638=v8633Html;
    v8633Html=function(){const h=_h8638.apply(this,arguments);if(v8633St?.type!=='desayuno')return h;return h.replace('<div class="v8633-add">','<button type="button" class="secondary v8638-pin" data-v8638-pin>📌 Guardar estas cantidades como desayuno fijo</button><div class="v8633-add">')};
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-v8638-use]')){e.preventDefault();e.stopPropagation();v8638Save(typeof foodDate!=='undefined'?foodDate:today());return}
      if(e.target.closest('[data-v8638-pin]')){e.preventDefault();e.stopPropagation();const rows=(v8633St?.rows||[]).filter(r=>(r.g||0)>0&&v8633Food(r.id)).map(r=>({id:r.id,g:Math.round(r.g)}));
        if(!rows.length){toast('Agrega al menos un alimento con gramos.');return}v8638Cfg().fixed={rows,at:Date.now()};persist(true);const T=v8638Tot();toast(`Desayuno fijo: ${T.k} kcal · ${T.p} g de proteína`)}
    },true);
    try{v8638Cfg()}catch{}
    document.head.insertAdjacentHTML('beforeend','<style>.v8638-pin{width:100%;margin:8px 0}</style>');
  }
