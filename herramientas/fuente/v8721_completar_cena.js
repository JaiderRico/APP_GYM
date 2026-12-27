  /* ===================== v8.7.21 · Cena: qué comer de más para llegar a las kcal ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();`, al final (después de v8720). Necesita v8633, v8677, v8681 y v8697.
  // Las porciones de la cena son fijas (v8697). Si con ellas no llega a lo que le queda del día, Pesar (cena) dice qué comer ADEMÁS
  // y con un toque lo suma. En Comida → Hoy, si ya registró las tres comidas y el día quedó corto, sale la misma ayuda.
  // `window.v8721Extra(rows,k,p,noCarb)` → [{id,g}] (lo usa también Antojitos, v8719). Sin claves de datos nuevas.
  if(typeof V8661_ON!=='undefined'&&V8661_ON&&V8633_ON){
    const MIN=90; // kcal: menos que esto no vale la pena completarlo
    const r5=g=>Math.max(0,Math.round(g/5)*5);
    const nm=f=>String(f.n).replace(/\s*\(.*\)$/,'').replace(/\s+cocid[oa]s?\b/i,'').replace(/ frito o revuelto/,'');
    const of=(id,g)=>v8633Of(v8633Food(id),g);
    const RAW={res:1.3,cerdo:1.3,pollo:1.35,molida:1.3,pescado:1.2,arroz:1/2.8,arrozint:1/2.8};
    const isEgg=id=>id==='huevo'||id==='huevofrito';
    const STARCH=/^(arroz|papa|platano|pataconaire|pasta|frijol|lentejas|pure|quinua|garbanzo|blanquillo|arracacha)/;
    function txt(id,g,mas){
      const f=v8633Food(id);if(!f)return '';
      if(isEgg(id)){const n=Math.round(g/50);return `${n} huevo${n>1?'s':''}${mas?' más':''}`}
      if(id==='leche')return '1 vaso de leche';
      if(id==='pan'){const n=Math.round(g/27);return `${n} tajada${n>1?'s':''} de pan`}
      if(/^arroz/.test(id))return `${r5(g*RAW[id])} g ${mas?'más ':''}de ${nm(f).toLowerCase()} (pesado crudo)`;
      if(RAW[id])return `${r5(g*RAW[id])} g de ${nm(f).toLowerCase()} (pesada cruda)`;
      return `${Math.round(g)} g ${mas?'más ':''}de ${nm(f).toLowerCase()}`;
    }
    const cE=(rows)=>rows.filter(r=>isEgg(r.id)).reduce((n,r)=>n+(r.g||0)/50,0);
    // Qué sumar: primero la proteína que falte, luego más del acompañante que ya tiene y luego cosas fáciles de la casa.
    function extra(rows,k,p,noCarb){
      const out=[],put=(id,g)=>{if(!v8633Food(id)||!(g>0))return;const x=out.find(y=>y.id===id);if(x)x.g+=g;else out.push({id,g});const o=of(id,g);k-=o.k;p-=o.p};
      const eggId=rows.find(r=>isEgg(r.id))?.id||'huevo',room=()=>Math.max(0,3-Math.round(cE(rows))-Math.round(cE(out))),ke=of(eggId,50).k;
      if(p>=26&&k>=120)put('pollo',r5(Math.min(185,p/.31,k/1.65)));
      if(p>=8&&k>=60)put(eggId,50*Math.min(room(),Math.round(p/6.5),Math.floor(k/ke+.35)));
      const carb=rows.filter(r=>STARCH.test(r.id)).sort((a,b)=>(b.g||0)-(a.g||0))[0]?.id||'arroz';
      const ya=rows.filter(r=>r.id===carb).reduce((n,r)=>n+(r.g||0),0);
      if(k>=50&&!noCarb){const g=r5(Math.min(150,Math.max(0,400-ya),k/(v8633Food(carb).k/100)));if(g>=30)put(carb,g)}
      if(k>=65&&room())put(eggId,50*Math.min(room(),2,Math.max(1,Math.round(k/ke))));
      if(k>=95)put('leche',250);
      if(k>=65)put('aguacate',r5(Math.min(100,k/1.6)));
      if(k>=65)put('pan',27*Math.min(2,Math.max(1,Math.round(k/70))));
      return out;
    }
    // Una sola cosa que cubra casi todo lo que falta
    function solo(rows,k){
      const c=[],carb=rows.filter(r=>STARCH.test(r.id)).map(r=>r.id);
      for(const id of new Set([...carb,'arroz','papaaire'])){const g=r5(k/(v8633Food(id).k/100));if(g<=250)c.push({id,g})}
      const e=rows.find(r=>isEgg(r.id))?.id||'huevo',n=Math.round(k/of(e,50).k);if(n>=1&&n<=3-Math.round(cE(rows)))c.push({id:e,g:n*50});
      if(k>=90&&k<=150)c.push({id:'leche',g:250});
      const t=Math.round(k/70);if(t>=1&&t<=3)c.push({id:'pan',g:t*27});
      return c.filter(x=>of(x.id,x.g).k>=k*.7).slice(0,4);
    }
    const sum=L=>L.reduce((s,x)=>{const o=of(x.id,x.g);return {k:s.k+o.k,p:s.p+o.p}},{k:0,p:0});
    window.v8721Extra=extra;window.v8721Txt=txt;

    let sug=[],alts=[];
    function card(){
      const o=document.getElementById('v8633'),S=v8633St;o?.querySelector('.v8721-c')?.remove();
      if(!o||!S||!(S.type==='cena'||(S.type==='almuerzo'&&window.v8738Sin?.(S.date)))||!S.rows.some(r=>(r.g||0)>0))return;
      const act=o.querySelector('.v8633-act');if(!act)return;
      const B=v8633Budget(S.type,S.date,S.editId),T=v8633Tot(),k=B.k-T.k,p=B.p-T.p;
      const st=o.querySelector('.v81-st');
      if(!S.fix&&st)st.innerHTML=`Tus porciones de siempre: <b>${T.k} de ${B.k} kcal</b>. Si mueves algo, la diferencia queda aquí.`;
      const falta=B.pend.filter(t=>t!==S.type&&(t==='desayuno'||(t==='almuerzo'&&S.type==='cena')));
      const nota=falta.length?`<p class="small">Ojo: no has registrado ${falta.map(t=>MEAL_TYPES[t].toLowerCase()).join(' ni ')}. Regístralo primero para que esta cuenta sea la real.</p>`:'';
      let h;
      if(k<MIN){
        if(k<-MIN)return;
        h=`<div class="v8721-c ok">✅ ${S.type==='cena'?'Con esta cena llegas a tus calorías del día.':'Con este almuerzo cubres tu parte.'}${nota}</div>`;
      }else{
        sug=extra(S.rows,k,p);alts=solo(S.rows,k);
        const s=sum(sug),has=id=>S.rows.some(r=>r.id===id);
        h=`<div class="v8721-c"><strong>🍽 Te faltan ${k} kcal${p>=8?` y ${Math.round(p)} g de proteína`:''}</strong>
          <p>Además de lo de arriba, come:</p>
          <ul>${sug.map(x=>`<li><b>${esc(txt(x.id,x.g,has(x.id)))}</b> <small>${Math.round(of(x.id,x.g).k)} kcal</small></li>`).join('')}</ul>
          <button type="button" class="primary" data-v8721-add="todo">＋ Sumarlo ${S.type==='cena'?'a la cena':'al almuerzo'} (+${Math.round(s.k)} kcal)</button>
          ${alts.length?`<p class="small">O solo una de estas:</p><div class="v8721-a">${alts.map((x,i)=>`<button type="button" class="secondary" data-v8721-add="${i}">${esc(txt(x.id,x.g,has(x.id)))}</button>`).join('')}</div>`:''}${nota}</div>`;
      }
      act.insertAdjacentHTML('beforebegin',h);
    }
    const _r21=v8633Render;
    v8633Render=function(){const r=_r21.apply(this,arguments);try{card()}catch(e){console.error(e)}return r};

    // Comida → Hoy: las tres comidas ya están y el día quedó corto
    let daySug=[];
    function dayCard(){
      $('#v8721Day')?.remove();
      const host=$('#foodBody');if(!host||foodDate!==today()||$('#v8639Tabs [data-v8639-tab="hoy"]')?.classList.contains('on')===false)return;
      const ms=mealsOn(foodDate);if(!['desayuno','almuerzo','cena'].every(t=>ms.some(m=>m.type===t)||(t==='desayuno'&&window.v8738Sin?.(foodDate))))return;
      const B=v8633Budget('snack',foodDate),k=Math.round(B.remK),p=Math.round(B.remP);if(k<MIN)return;
      daySug=extra([],k,p);const s=sum(daySug);
      const h=`<div class="card v8721-c" id="v8721Day" data-v8639="hoy"><strong>🍽 Hoy te faltan ${k} kcal${p>=8?` y ${p} g de proteína`:''}</strong><p>Para llegar a tu meta, come:</p>
        <ul>${daySug.map(x=>`<li><b>${esc(txt(x.id,x.g))}</b> <small>${Math.round(of(x.id,x.g).k)} kcal</small></li>`).join('')}</ul>
        <button type="button" class="primary" data-v8721-day>✓ Lo comí (+${Math.round(s.k)} kcal)</button></div>`;
      const at=host.querySelector('.goals-day');if(at)at.insertAdjacentHTML('afterend',h);else host.insertAdjacentHTML('afterbegin',h);
    }
    const _rf21=renderFood;
    renderFood=function(){const r=_rf21.apply(this,arguments);try{dayCard()}catch(e){console.error(e)}return r};

    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v8721-add],[data-v8721-day],[data-v8639-tab]');if(!t)return;
      if(t.matches('[data-v8639-tab]')){setTimeout(()=>{try{dayCard()}catch(err){console.error(err)}},0);return}
      e.preventDefault();e.stopPropagation();
      if(t.matches('[data-v8721-day]')){
        window.v8677Run.comida({fecha:foodDate,comida:'snack',items:daySug.map(x=>({id:x.id,g:x.g}))});delete data.meals[data.meals.length-1].claude;
        persist(true);renderFood();try{renderToday()}catch{}toast('Guardado ✓');return;
      }
      const S=v8633St;if(!S)return;
      const L=t.dataset.v8721Add==='todo'?sug:[alts[Number(t.dataset.v8721Add)]].filter(Boolean);
      for(const x of L){const r=S.rows.find(y=>y.id===x.id);if(r)r.g=Math.round((r.g||0)+x.g);else S.rows.push({id:x.id,g:Math.round(x.g)})}
      S.rows.forEach(r=>{r.manual=true});S.fix=true;S.recv=null;S.chg=null;S.msg='';
      v8633Recalc();toast(S.type==='cena'?'Sumado a la cena ✓':'Sumado al almuerzo ✓');
    },true);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8721css">
      .v8721-c{margin:12px 0;padding:12px 14px;border:1px solid var(--green);border-radius:14px;background:var(--panel2);font-size:14px;line-height:1.45}
      .v8721-c strong{display:block;font-size:16px}.v8721-c p{margin:6px 0}
      .v8721-c ul{margin:4px 0 10px;padding-left:20px}.v8721-c li{margin:3px 0}.v8721-c li small{color:var(--muted)}
      .v8721-c>.primary{width:100%}.v8721-c.ok{color:var(--green)}
      .v8721-a{display:flex;flex-wrap:wrap;gap:6px}.v8721-a button{margin:0;padding:8px 11px;font-size:13px}
    </style>`);
    try{renderFood()}catch{}
  }
