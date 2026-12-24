  /* ===================== v8.6.88 · Yo elijo qué voy a comer (porciones de 250 g) ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8686). Necesita v8633, v8641 y v8681.
  // Ya no hay plan de almuerzos y cenas: en cada comida marca lo que va a comer y Pesar le pone los gramos.
  // Base 250 g de cada cosa (la carne en CRUDO, como la compra); el carbohidrato se mueve un poco para cerrar las kcal.
  // En v8641 (fuente e index) v8641Slots ya solo devuelve el snack.
  if(typeof v8633Open==='function'&&V8633_ON){
    const V88L_BASE=250,V88L_CARNE=200; // carne cruda: 200 g desde 8.7.32
    const RAW={res:1.3,cerdo:1.3,piernacerdo:1.4,pollo:1.35,pollomolido:1.3,molida:1.3,pescado:1.2,espinazo:2.5,pollopierna:1.6,arroz:1/2.8,arrozint:1/2.8}; // arroz: 100 g crudo ≈ 280 g cocido (8.7.31)
    const FRUTA=['uvas','mandarina','manzana','banano','papaya','avena','pan','panint','croissant','pina','naranja','pera','mango','fresa','sandia','melon','guayaba','arepaqueso','almojabana','bunuelo','empanada','panesito','galletas','granola','tajadas'];
    const r5=g=>Math.max(0,Math.round(g/5)*5);
    const nm=f=>String(f.n).replace(/\s*\(.*\)$/,'').replace(/\s+cocid[oa]s?\b/i,'');
    const libre=S=>!!S&&(S.type==='almuerzo'||S.type==='cena')&&!v8633IsRest(S);
    const isCarb=f=>f.r==='C'&&f.id!=='arepa'&&!FRUTA.includes(f.id); // la papa tiene unidad, pero va en gramos

    function v88Reparto(){
      const S=v8633St,B=v8633Budget(S.type,S.date,S.editId);S.B=B;
      const rows=S.rows.map(r=>({r,f:v8633Food(r.id)})).filter(x=>x.f);
      const meats=rows.filter(x=>x.f.r==='P'&&RAW[x.f.id]),carbs=rows.filter(x=>isCarb(x.f)&&!x.r.manual);
      for(const {r,f} of rows){
        if(r.manual||isCarb(f))continue;
        if(f.r==='P'&&RAW[f.id])r.g=r5(V88L_CARNE/meats.length/RAW[f.id]);
        else if(f.r==='V')r.g=V88L_BASE;
        else r.g=f.ug?(f.r==='P'&&f.id.startsWith('huevo')?150:f.r==='C'?f.ug*2:f.ug):(f.dg||(FRUTA.includes(f.id)?150:V88L_BASE));
      }
      let rest=B.k;for(const {r,f} of rows)if(!carbs.some(c=>c.r===r))rest-=v8633Of(f,r.g||0).k;
      const lo=carbs.length>1?80:150,hi=carbs.length>1?250:300;
      for(const {r,f} of carbs)r.g=Math.min(hi,Math.max(lo,r5((Math.max(0,rest)/carbs.length)/(f.k/100))));
      for(const {r,f} of rows){
        const o=v8633Of(f,r.g||0),kk=Math.round(o.k),g=Math.round(r.g||0);
        if(r.manual)r.why=`Esta cantidad la pusiste tú: ${g} g = ${kk} kcal y ${Math.round(o.p)} g de proteína. Lo demás se acomoda alrededor.`;
        else if(f.r==='P'&&RAW[f.id])r.why=`Base de ${V88L_CARNE} g crudos${meats.length>1?` repartidos entre ${meats.length} carnes`:''}; al cocinarla queda en ~${g} g (${kk} kcal, ${Math.round(o.p)} g de proteína). Si tu paquete pesó otra cosa, escríbelo en «crudo».`;
        else if(isCarb(f))r.why=`Parte de ${V88L_BASE} g y se mueve para cerrar las ${B.k} kcal de esta comida (entre ${lo} y ${hi} g): quedan ${g} g = ${kk} kcal, ya cocido.`;
        else if(f.r==='V')r.why=`${V88L_BASE} g: son solo ${kk} kcal y llena.`;
        else r.why=`Porción normal (${g} g = ${kk} kcal).`;
      }
      const t=v8633Tot();return {k:t.k,p:t.p};
    }
    const _plan88=v8633Plan;
    v8633Plan=function(){const S=v8633St;return libre(S)&&!S.fix?v88Reparto():_plan88.apply(this,arguments)};

    // Cada almuerzo y cena empieza en blanco: él marca lo de hoy (si ya había dejado un borrador de ese día, vuelve).
    const _open88=v8633Open;
    v8633Open=function(type,editMeal,opt){
      const d=opt?.date||(typeof foodDate!=='undefined'?foodDate:today());
      type=type||(typeof autoMealType==='function'?autoMealType(d):'almuerzo');
      if(!editMeal&&!opt?.foods&&(type==='almuerzo'||type==='cena'))opt={...(opt||{}),foods:[]};
      return _open88.call(this,type,editMeal,opt);
    };

    // Alimentos por grupos (primero lo que tiene) y el peso en crudo de cada carne.
    function v88Deco(){
      const o=document.getElementById('v8633'),S=v8633St;if(!o||!S||v8633IsRest(S))return;
      o.querySelectorAll('.v8633-row').forEach(row=>{
        const id=row.querySelector('[data-v8633-g]')?.dataset.v8633G,r=S.rows.find(x=>x.id===id);
        if(!r||!RAW[id]||row.querySelector('.v88-raw'))return;
        const arroz=/^arroz/.test(id);if(!arroz&&!libre(S))return;
        row.querySelector('.kc')?.insertAdjacentHTML('afterend',`<label class="v88-raw">${arroz?'🍚 Pésalo crudo':'🥩 Pésala cruda'}: <input type="number" inputmode="numeric" min="0" step="10" value="${r5((r.g||0)*RAW[id])}" data-v88-raw="${esc(id)}"> g <small>(arriba va ${arroz?'cocido':'cocida'})</small></label>`);
      });
      const box=o.querySelector('.v8633-add .v8633-chips');if(!box||S.q||!libre(S))return;
      const have=new Set((data.settings.v8641?.pan?.items||[]).filter(x=>x.id&&x.g>0).map(x=>x.id));
      const free=v8633Foods().filter(f=>!S.rows.some(r=>r.id===f.id));
      const chip=f=>{const k=f.ug?`${Math.round(f.k*f.ug/100)} kcal/${f.u}`:`${f.k} kcal/100 g`;return `<button class="fchip" data-v8633-add="${esc(f.id)}">${have.has(f.id)?'🧺 ':''}${esc(nm(f))} <small class="v81-k">${esc(k)}</small></button>`};
      const main=['res','cerdo','pollo','pollopierna','molida','pescado','huevofrito','atun','arroz','papa','papaaire','platano','frijolant','lentejas','pasta','arepa','brocoli','zanahoria','ensalada','verduras','aguacate'];
      const rank=f=>(have.has(f.id)?0:100)+(main.includes(f.id)?main.indexOf(f.id):50);
      const grupos=[['🍗 Carne o proteína',f=>f.r==='P'],['🍚 Acompañante',f=>f.r==='C'&&!FRUTA.includes(f.id)],['🥗 Verdura y otros',f=>f.r==='V'||f.id==='aguacate']];
      const ya=S.rows.map(r=>{const f=v8633Food(r.id);if(!f)return '';return `<b>${esc(nm(f))}</b> ${RAW[f.id]?`${r5((r.g||0)*RAW[f.id])} g crudo`:`${Math.round(r.g||0)} g`}`}).filter(Boolean);
      let h=ya.length?`<div class="v88-ya">🍽 Sírvete: ${ya.join(' · ')}</div>`:'';for(const [t,fn] of grupos){const L=free.filter(fn).sort((a,b)=>rank(a)-rank(b));if(L.length)h+=`<div class="v88-g">${t}</div>`+L.slice(0,9).map(chip).join('')}
      box.innerHTML=h;
    }
    const _render88=v8633Render;
    v8633Render=function(){
      const r=_render88.apply(this,arguments);
      try{v88Deco()}catch(e){console.error(e)}
      return r;
    };
    document.addEventListener('change',e=>{
      const i=e.target.closest?.('[data-v88-raw]'),S=v8633St;if(!i||!S)return;
      const r=S.rows.find(x=>x.id===i.dataset.v88Raw);if(!r)return;
      r.g=r5(Math.max(0,Number(i.value)||0)/RAW[r.id]);r.manual=true;r.lock=true;S.chg=null;v8633Recalc();
    });

    // Ya no se abre sola la ventana con las comidas de la semana.
    v8633OpenWeek=function(){};

    // «Por registrar»: almuerzo y cena piden elegir qué va a comer.
    function v88Pend(){
      const host=$('#foodBody'),d=typeof foodDate!=='undefined'?foodDate:today();if(!host)return;
      const home=!!data.settings.v8641?.home?.[dayOf(d)]?.a;
      for(const type of ['almuerzo','cena']){
        const tab=host.querySelector(`.pend-card [data-meal-tab="${type}"]`),row=tab?.closest('.pend-row');if(!row||row.dataset.v88)continue;
        row.dataset.v88=1;const enCasa=type==='cena'||home;
        if(enCasa){
          const sm=row.querySelector('.small');if(sm)sm.textContent='Marca lo que vas a comer y te digo cuánto servir.';
          row.querySelector(`[data-quick-confirm="${type}"]`)?.remove();
          tab.textContent='Otra cosa';tab.classList.remove('primary');tab.classList.add('secondary');
        }
        tab.insertAdjacentHTML('beforebegin',`<button type="button" class="${enCasa?'primary':'secondary'}" data-v88-pick="${type}">${enCasa?'🍽 ¿Qué voy a comer?':'🏠 Como en casa'}</button>`);
      }
    }
    const _rf88=renderFood;
    renderFood=function(){const r=_rf88.apply(this,arguments);try{v88Pend()}catch(e){console.error(e)}return r};
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-v88-pick]');if(!b)return;e.preventDefault();e.stopPropagation();
      const type=b.dataset.v88Pick;v8633Open(type,null,{date:typeof foodDate!=='undefined'?foodDate:today()});
      if(type==='almuerzo'&&v8633St){v8633St.restOff=true;v8633Recalc()}
    },true);

    document.head.insertAdjacentHTML('beforeend',`<style id="v8688css">
      details.v8633-wk,.v8641-pan .v8641-cov,.v8641-pan [data-v8641-fit],.v8641-pan [data-v8641-fit]+p,.v8641-pan details.v8633-why,.v8641-pan [data-v8633-wshop]{display:none!important}
      .v88-ya{width:100%;font-size:14px;line-height:1.5;padding:9px 11px;border:1px solid var(--green);border-radius:12px}
      .v88-g{width:100%;font-size:12px;font-weight:700;margin:8px 0 2px;color:var(--muted)}
      .v88-raw{grid-column:1/-1;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;margin:4px 0}
      .v88-raw input{width:78px;padding:6px 8px;text-align:center}
    </style>`);
    try{renderFood()}catch{}
  }
