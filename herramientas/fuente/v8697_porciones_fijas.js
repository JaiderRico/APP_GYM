  /* ===================== v8.6.97 · Porciones fijas y sin «Lo que tengo» ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();`, después de v8690. Necesita v8633, v8681 y v8688.
  // (1) Se esconde la tarjeta «🧺 Lo que tengo» y el aviso ✅/🛒 de «Por registrar» (los datos no se borran).
  // (2) Almuerzo y cena en casa (Pesar «libre», v8688): porción FIJA, ya no se mueve para cerrar las kcal.
  //     Carne 200 g CRUDOS (250 hasta 8.7.31) · arroz 90 g crudo (250 g cocido) o papa 300 g (los dos: mitad y mitad) · ensalada/verdura 150 g.
  //     Atún y sardina: 1 lata y los huevos que completen ~52 g de proteína. Carve: gramos SECOS (100 g = 50 g de proteína).
  //     Si marca varias proteínas, cada una pone su parte (1/N de su porción completa).
  // (3) Botones rápidos: 🍚 Arroz · 🥔 Papa · 🍚🥔 Los dos · 🥗 Ensalada, y chips de lo que de verdad usa.
  if(typeof v8633Open==='function'&&V8633_ON){
    const T_P=52; // meta de proteína de una comida: solo decide cuántos huevos acompañan (200 g de carne cruda dan ~40 g)
    const RAW={res:1.3,cerdo:1.3,piernacerdo:1.4,pollo:1.35,pollomolido:1.3,molida:1.3,pescado:1.2,espinazo:2.5,pollopierna:1.6,arroz:1/2.8,arrozint:1/2.8}; // arroz: 100 g crudo ≈ 280 g cocido (8.7.31)
    const LATA={atun:156,atunac:156,sardina:200}; // g escurridos de una lata (atún: 3 porciones de 52 g)
    const FRUTA=['uvas','mandarina','manzana','banano','papaya','avena','pan','panint','croissant','pina','naranja','pera','mango','fresa','sandia','melon','guayaba','arepaqueso','almojabana','bunuelo','empanada','panesito','galletas','granola','tajadas'];
    const r5=g=>Math.max(0,Math.round(g/5)*5);
    const nm=f=>String(f.n).replace(/\s*\(.*\)$/,'').replace(/\s+cocid[oa]s?\b/i,'');
    const libre=S=>!!S&&(S.type==='almuerzo'||S.type==='cena')&&!v8633IsRest(S);
    const isCarb=f=>f.r==='C'&&f.id!=='arepa'&&!FRUTA.includes(f.id);
    const isTuber=f=>/^(papa|yuca|name|arracacha|pure)/.test(f.id);
    const isEgg=f=>f.id==='huevo'||f.id==='huevofrito';
    const MAIN=['carne','lata','carve','otra'];
    const HIDRATA=3; // el Carve hidratado pesa unas 2,5 a 3 veces lo que pesa seco (es solo agua)

    // Carve (soya texturizada) y la lata de atún de Jaider
    if(!V8633_DB.some(f=>f.id==='carve'))V8633_DB.push({id:'carve',n:'Carve (soya texturizada, SECA)',k:321,p:50,c:34,f:2.5,r:'P',u:'',ug:0,dg:0,mx:200});
    for(const id of ['atun','atunac']){const f=V8633_DB.find(x=>x.id===id);if(f)f.ug=LATA[id]}

    const cls=f=>{
      if(f.r==='P'&&RAW[f.id])return 'carne';
      if(LATA[f.id])return 'lata';
      if(f.id==='carve')return 'carve';
      if(isEgg(f))return 'huevo';
      if(f.r==='P')return 'otra';
      if(isCarb(f))return 'carb';
      if(f.r==='V')return 'veg';
      return 'resto';
    };
    const pH=f=>f.ug?f.p*f.ug/100:6.5; // proteína de 1 huevo

    function v97Reparto(){
      const S=v8633St,B=v8633Budget(S.type,S.date,S.editId);S.B=B;
      const rows=S.rows.map(r=>({r,f:v8633Food(r.id)})).filter(x=>x.f);
      rows.forEach(x=>{x.c=cls(x.f)});
      const free=x=>!x.r.manual;
      const mains=rows.filter(x=>MAIN.includes(x.c)&&free(x)),nM=Math.max(1,mains.length),fr=1/nM;
      for(const x of mains){
        const f=x.f,id=f.id;
        if(x.c==='carne')x.r.g=Math.round(200/RAW[id]*fr);
        else if(x.c==='lata')x.r.g=nM===1?LATA[id]:r5(LATA[id]*fr);
        else if(x.c==='carve')x.r.g=r5(100*fr);
        else x.r.g=Math.min(f.mx||400,r5((T_P*fr)/(f.p/100)));
      }
      // huevos: completan la proteína (1 a 3); si son lo único, 3 huevos
      const eggs=rows.filter(x=>x.c==='huevo'&&free(x));
      if(eggs.length){
        const pM=rows.filter(x=>MAIN.includes(x.c)).reduce((s,x)=>s+v8633Of(x.f,x.r.g||0).p,0);
        const hayMain=rows.some(x=>MAIN.includes(x.c));
        const n=hayMain?Math.min(3,Math.max(1,Math.round((T_P-pM)/pH(eggs[0].f)))):3;
        eggs.forEach(x=>{x.r.g=Math.round(n/eggs.length*(x.f.ug||50))});
      }
      const carbs=rows.filter(x=>x.c==='carb'&&free(x));
      for(const x of carbs)x.r.g=r5((isTuber(x.f)?300:250)/carbs.length);
      for(const x of rows){
        if(!free(x))continue;
        if(x.c==='veg')x.r.g=150;
        else if(x.c==='resto'){const f=x.f;x.r.g=f.ug?(f.r==='C'?f.ug*2:f.ug):(f.dg||150)}
      }
      for(const x of rows){
        const f=x.f,o=v8633Of(f,x.r.g||0),kk=Math.round(o.k),g=Math.round(x.r.g||0),pp=Math.round(o.p);
        if(x.r.manual){x.r.why=`Esta cantidad la pusiste tú: ${g} g = ${kk} kcal y ${pp} g de proteína.`;continue}
        if(x.c==='carne')x.r.why=`Tu porción fija: 200 g de carne cruda${nM>1?`, repartida entre ${nM} proteínas`:''} → ${r5(g*RAW[f.id])} g crudos (≈ ${g} g ya cocida) = ${kk} kcal y ${pp} g de proteína.`;
        else if(x.c==='lata')x.r.why=`Una lata escurrida pesa ~${LATA[f.id]} g${nM>1?` (aquí va ${g} g porque hay más proteínas)`:''}: ${kk} kcal y ${pp} g de proteína. Si te queda corta de proteína, súmale huevo.`;
        else if(x.c==='carve')x.r.why=`Pesa el Carve SECO: ${g} g = ${kk} kcal y ${pp} g de proteína. Ponlo a hidratar en agua; ya hidratado pesa unas ${HIDRATA} veces más (~${g*HIDRATA} g), pero eso es solo agua: las calorías son las mismas.`;
        else if(x.c==='huevo')x.r.why=`${Math.round(g/(f.ug||50))} huevo(s) para completar la proteína de la comida (${pp} g).`;
        else if(x.c==='carb')x.r.why=`Tu porción fija: ${isTuber(f)?'300 g de papa':RAW[f.id]?'90 g de arroz crudo':'250 g'}${carbs.length>1?', partida entre los dos acompañantes':''} → ${RAW[f.id]?`${r5(g*RAW[f.id])} g crudos (≈ ${g} g ya cocido, según el agua que absorba)`:`${g} g ya cocido`} = ${kk} kcal.`;
        else if(x.c==='veg')x.r.why=`Tu ensalada de siempre: 150 g (son solo ${kk} kcal y llena sin dar tanto volumen).`;
        else x.r.why=`Porción normal (${g} g = ${kk} kcal).`;
      }
      const t=v8633Tot();return {k:t.k,p:t.p};
    }
    const _plan97=v8633Plan;
    v8633Plan=function(){const S=v8633St;return libre(S)&&!S.fix?v97Reparto():_plan97.apply(this,arguments)};

    // Cómo servir cada cosa, en palabras
    function v97Line(r,f){
      const c=cls(f),g=Math.round(r.g||0);
      if(c==='carne'||RAW[f.id])return `<b>${esc(nm(f))}</b> ${r5(g*RAW[f.id])} g crudos`;
      if(c==='lata')return `<b>${esc(nm(f))}</b> ${g>=LATA[f.id]-5?'1 lata':g+' g'} (${g} g escurridos)`;
      if(c==='carve')return `<b>Carve</b> ${g} g SECOS → a hidratar en agua (≈ ${g*HIDRATA} g ya hidratado)`;
      if(c==='huevo'){const n=Math.round(g/(f.ug||50));return `<b>Huevo</b> ${n} (${g} g)`}
      return `<b>${esc(nm(f))}</b> ${g} g`;
    }
    function v97Summary(S){
      const L=S.rows.map(r=>{const f=v8633Food(r.id);return f?v97Line(r,f):''}).filter(Boolean);
      if(!L.length)return '';
      const t=v8633Tot();
      let h=`<div class="v88-ya">🍽 Sírvete: ${L.join(' · ')}<br><small>Total: ${t.k} kcal · ${t.p} g de proteína</small></div>`;
      const tieneLata=S.rows.some(r=>LATA[r.id]),tieneHuevo=S.rows.some(r=>{const f=v8633Food(r.id);return f&&isEgg(f)});
      if(tieneLata&&!tieneHuevo){
        const pM=S.rows.reduce((s,r)=>{const f=v8633Food(r.id);return f&&MAIN.includes(cls(f))?s+v8633Of(f,r.g||0).p:s},0),falta=T_P-pM,n=Math.min(3,Math.round(falta/6.5));
        if(falta>=6&&n>=1)h+=`<div class="v97-tip">💡 Con eso te faltan ~${Math.round(falta)} g de proteína: súmale ${n} huevo${n>1?'s':''}.</div>`;
      }
      return h;
    }

    // Botones rápidos y chips de lo que de verdad usa
    function v97Deco(){
      const o=document.getElementById('v8633'),S=v8633St;if(!o||!libre(S))return;
      const add=o.querySelector('.v8633-add');if(!add)return;
      const carbRows=S.rows.map(r=>v8633Food(r.id)).filter(f=>f&&isCarb(f)).map(f=>f.id).sort().join(',');
      const on=k=>({arroz:'arroz',papa:'papaaire',ambos:'arroz,papaaire'}[k]===carbRows?' on':'');
      const ens=S.rows.some(r=>r.id==='ensalada');
      const combo=`<div class="v97-combo"><div class="v88-g" style="margin-top:0">🍚 Acompañante (porción fija)</div>
        <div class="v97-b"><button type="button" data-v97-carb="arroz" class="${on('arroz').trim()}">🍚 Arroz <small>90 g crudo</small></button><button type="button" data-v97-carb="papa" class="${on('papa').trim()}">🥔 Papa <small>300 g</small></button><button type="button" data-v97-carb="ambos" class="${on('ambos').trim()}">🍚🥔 Los dos <small>45 g crudo + 150 g</small></button><button type="button" data-v97-ens="1" class="${ens?'on':''}">🥗 Ensalada <small>150 g</small></button></div></div>`;
      const old=add.querySelector('.v97-combo');if(old)old.remove();
      add.insertAdjacentHTML('afterbegin',combo);
      const box=add.querySelector('.v8633-chips');if(!box||S.q)return;
      const free=id=>{const f=v8633Food(id);return f&&!S.rows.some(r=>r.id===id)?f:null};
      const chip=f=>{const k=f.ug?`${Math.round(f.k*f.ug/100)} kcal/${f.u}`:`${f.k} kcal/100 g`;return `<button class="fchip" data-v8633-add="${esc(f.id)}">${esc(nm(f))} <small class="v81-k">${esc(k)}</small></button>`};
      const grupos=[['🍗 Proteína',['res','cerdo','pollo','molida','pescado','atun','sardina','carve','huevofrito']],['🍠 Otro acompañante',['papacriolla','platano','pataconaire','frijolant','lentejas','pasta','arrozint']],['🥗 Verdura y otros',['brocoli','zanahoria','verduras','aguacate']]];
      let h=v97Summary(S);
      for(const [t,ids] of grupos){const L=ids.map(free).filter(Boolean);if(L.length)h+=`<div class="v88-g">${t}</div>`+L.map(chip).join('')}
      box.innerHTML=h;
    }
    const _render97=v8633Render;
    v8633Render=function(){
      const r=_render97.apply(this,arguments);
      try{v97Deco()}catch(e){console.error(e)}
      return r;
    };
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-v97-carb],[data-v97-ens]'),S=v8633St;if(!b||!S||!libre(S))return;
      e.preventDefault();e.stopPropagation();
      if(b.dataset.v97Carb){
        const want=b.dataset.v97Carb==='arroz'?['arroz']:b.dataset.v97Carb==='papa'?['papaaire']:['arroz','papaaire'];
        v8633Redist(()=>{S.rows=S.rows.filter(r=>{const f=v8633Food(r.id);return !(f&&isCarb(f))});want.forEach(id=>{if(v8633Food(id))S.rows.push({id,g:0})})},want[0],'add');
      }else{
        const has=S.rows.some(r=>r.id==='ensalada');
        v8633Redist(()=>{if(has)S.rows=S.rows.filter(r=>r.id!=='ensalada');else S.rows.push({id:'ensalada',g:0})},'ensalada',has?'del':'add');
      }
      S.chg=null;S.q='';v8633Render();
    },true);

    document.head.insertAdjacentHTML('beforeend',`<style id="v8697css">
      .v8641-pan,.v8641-st{display:none!important}
      .v97-combo{width:100%;margin:0 0 8px}
      .v97-b{display:flex;gap:6px;flex-wrap:wrap}
      .v97-b button{margin:0;padding:8px 11px;font-size:14px;border-radius:12px;background:transparent;border:1px solid var(--line);color:var(--text)}
      .v97-b button small{opacity:.7;font-size:11px}
      .v97-b button.on{border-color:var(--green);background:rgba(120,200,140,.14);font-weight:700}
      .v97-tip{width:100%;font-size:13px;margin:6px 0 2px;color:var(--muted)}
    </style>`);
    try{renderFood()}catch{}
  }
