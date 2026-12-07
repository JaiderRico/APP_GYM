  /* ===================== v8.6.79 · Salsas en las recetas, suplementos y más datos para Claude ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8678).
  // (1) «🧂 Salsas y especias» (settings.v8679.salsas [{k,n,kc}] · kc = kcal por cucharadita): tarjeta en Comida debajo de
  //     «🧺 Lo que tengo» (misma pestaña). Se agregan escribiendo («salsa de soja») o por orden de Claude: las órdenes de despensa
  //     usan window.v8666Api.Parse, que aquí se envuelve: si el texto es una salsa/especia conocida (V79_SAL) o dice
  //     «salsa/especia/cucharadita», se guarda aquí en vez de pedir gramos.
  // (2) Recetas: cada V8635_REC[id] y V8635_PREP[id] se envuelve para agregar el paso «🧂 …» con las salsas que tiene
  //     (v79Tips según los alimentos del plato), en cucharaditas y con sus kcal.
  // (3) «💊 Suplementos» (settings.v8679.sup [{id,tipo,n,total,porc,abierto,usos:[fechas]}]): creatina descuenta una porción por
  //     cada día marcado en creatineDays() desde `abierto`; los demás con «＋ Porción hoy» (usos). Avisa con ≤ 10 porciones.
  //     Orden de Claude: despensa con texto «Suplemento: creatina Optimum 300 g, porción 5 g, abierta 2026-11-20».
  // (4) claude_estado: se envuelve gas() para sumar al resumen `planDetalle` (cada comida desde hoy con gramos, kcal, proteína y
  //     receta con salsas), `salsas`, `suplementos`, `entrenos` (21 días), `pesos`, `chequeo` (v78) y nombres bien de los snacks.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    const v79Cfg=()=>{const s=data.settings;s.v8679=s.v8679&&typeof s.v8679==='object'?s.v8679:{};if(!Array.isArray(s.v8679.salsas))s.v8679.salsas=[];if(!Array.isArray(s.v8679.sup))s.v8679.sup=[];return s.v8679};
    const v79N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
    // k, nombre, regex, kcal por cucharadita (5 ml o lo que pesa)
    const V79_SAL=[
      ['soja','Salsa de soja',/soja|soya/,2],['inglesa','Salsa inglesa',/inglesa|worcester/,2],['chipotle','Salsa chipotle',/chipotle/,2],
      ['bbq','Salsa barbecue',/barbecue|barbacoa|bbq/,3],['teriyaki','Salsa teriyaki',/teriyaki/,1.5],['negra','Salsa negra',/salsa negra/,1],
      ['tomate','Salsa de tomate',/salsa de tomate|ketchup/,5],['mostaza','Mostaza',/mostaza/,3],['picante','Salsa picante',/picante|tabasco|aji\b/,1],
      ['paprika','Paprika',/paprika|pimenton dulce|pimenton ahumado/,6],['comino','Comino',/comino/,8],['pimienta','Pimienta',/pimienta/,5],
      ['ajopolvo','Ajo en polvo',/ajo en polvo/,10],['oregano','Orégano',/oregano/,3],['curcuma','Cúrcuma',/curcuma/,9],['humo','Humo líquido',/humo/,0],
      ['vinagre','Vinagre',/vinagre/,1],['mayonesa','Mayonesa',/mayonesa/,34]
    ];
    const v79Cat=t=>{const n=v79N(t);return V79_SAL.find(x=>x[2].test(n))||null};
    const v79Has=k=>v79Cfg().salsas.find(x=>x.k===k);
    function v79AddSalsa(t){
      const raw=String(t||'').replace(/\(.*?\)/g,' ').replace(/\s+/g,' ').trim();if(!raw)return null;const c=v79Cat(raw),C=v79Cfg();
      const k=c?c[0]:'x:'+v79N(raw).slice(0,40),kcM=String(t).match(/(\d+(?:[.,]\d+)?)\s*kcal/i);
      const n=c?c[1]:raw.charAt(0).toUpperCase()+raw.slice(1),kc=c?c[3]:(kcM?Number(kcM[1].replace(',','.')):2);
      const it=C.salsas.find(x=>x.k===k);if(it){it.at=today();return it}
      const o={k,n,kc,at:today()};C.salsas.push(o);return o;
    }
    // ---------- (3) suplementos ----------
    const V79_TIPOS={creatina:['💪','Creatina',5],proteina:['🥛','Proteína',30],pre:['⚡','Preentreno',10],otro:['💊','Otro',5]};
    function v79SupTipo(t){const n=v79N(t);return /creatin/.test(n)?'creatina':/whey|proteina|protein/.test(n)?'proteina':/pre ?entreno|pre-?workout|preentreno/.test(n)?'pre':'otro'}
    function v79SupLeft(s){
      const usados=s.tipo==='creatina'?creatineDays().filter(d=>d>=s.abierto).length:(s.usos||[]).length;
      const total=Math.max(0,Math.floor((Number(s.total)||0)/(Number(s.porc)||1))),left=Math.max(0,total-usados);
      return {total,usados,left,g:Math.max(0,(Number(s.total)||0)-usados*(Number(s.porc)||0))};
    }
    function v79AddSup(t){
      const s=String(t||''),tipo=v79SupTipo(s),gM=s.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gramos|lb|libras?)\b/i),pM=s.match(/porci[oó]n(?:es)?\s*(?:de)?\s*(\d+(?:[.,]\d+)?)\s*g/i),dM=s.match(/(\d{4}-\d{2}-\d{2})/);
      let total=gM?Number(gM[1].replace(',','.')):0;if(gM&&/kg/i.test(gM[2]))total*=1000;if(gM&&/lb|libra/i.test(gM[2]))total*=453.6;
      if(!(total>0))return {err:'¿Cuántos gramos trae? Ej.: «Suplemento: creatina Optimum 300 g, porción 5 g».'};
      const n=s.replace(/^\s*suplemento\s*:?\s*/i,'').replace(/,.*$/,'').replace(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gramos|lb|libras?)\b/i,'').replace(/\s+/g,' ').trim()||V79_TIPOS[tipo][1];
      const C=v79Cfg(),o={id:uid(),tipo,n:n.charAt(0).toUpperCase()+n.slice(1),total:Math.round(total),porc:pM?Number(pM[1].replace(',','.')):V79_TIPOS[tipo][2],abierto:dM?dM[1]:today(),usos:[]};
      C.sup=C.sup.filter(x=>!(x.tipo===o.tipo&&o.tipo!=='otro'&&v79SupLeft(x).left<=0));C.sup.push(o);return o;
    }
    // ---------- órdenes de Claude por la despensa ----------
    function v79WrapParse(){const api=window.v8666Api;if(!api||api.__v79)return;const P0=api.Parse;api.__v79=true;
      api.Parse=function(t){const s=String(t||''),n=v79N(s);
        if(/^\s*suplemento\b/i.test(s)||(/creatin|whey|proteina en polvo|preentreno|pre-?workout/.test(n)&&!/pechuga|pollo/.test(n))){const r=v79AddSup(s);return r.err?{err:r.err}:{err:`guardado en 💊 Suplementos (${r.total} g, porción ${r.porc} g)`}}
        if(v79Cat(s)||/\b(salsa|especia|cucharadita)/.test(n)){const r=v79AddSalsa(s);if(r)return {err:`guardada en 🧂 Salsas y especias (${r.kc} kcal por cucharadita)`}}
        const s2=s.replace(/\(.*?\)/g,' ').replace(/:/g,' ').replace(/\b(tajadas?|rebanadas?)\b/gi,' ').replace(/\s+/g,' ').trim();return P0.call(this,s2)}}
    v79WrapParse();setTimeout(v79WrapParse,3000);
    // ---------- (2) recetas con salsas ----------
    const v79Kc=(k,c)=>{const x=v79Has(k);return x?Math.round((Number(x.kc)||0)*c*10)/10:0};
    function v79Tips(ids){
      const S=new Set(ids),has=k=>!!v79Has(k),out=[];let kc=0;const add=(t,parts)=>{out.push(t);for(const [k,c] of parts)kc+=v79Kc(k,c)};
      const L=[...S],any=re=>L.some(x=>re.test(x)),cerdo=any(/cerdo|costilla|espinazo|lomo|chuleta/),res=any(/^res|molida|carne|sobrebarriga|higado/),pollo=any(/pollo|pechuga/),pez=any(/pescado|atun|sardina|tilapia/),huevo=any(/^huevo/);
      const papa=any(/papaaire|papacriolla|platano|patacon/)&&!S.has('caldo'),verd=S.has('verduras');
      if(cerdo){const p=[];/*v79*/let t='';if(has('soja')){t+='2 cdtas de salsa de soja';p.push(['soja',2])}if(has('inglesa')){t+=(t?' + ':'')+'1 cdta de salsa inglesa';p.push(['inglesa',1])}
        if(t)add(`Adoba el cerdo 15 min con ${t}.`,p);
        if(has('bbq')){add(`Al final, 1–2 cdtas de barbecue por encima${any(/costilla/)?' de la costilla':''} (último minuto, que no se queme).`,[['bbq',1.5]])}
        else if(has('teriyaki'))add('Al final, 1–2 cdtas de teriyaki por encima como glaseado.',[['teriyaki',1.5]]);}
      if(res){const p=[];let t='';if(has('inglesa')){t+='1 cdta de salsa inglesa';p.push(['inglesa',1])}if(has('paprika')){t+=(t?', ':'')+'½ cdta de paprika';p.push(['paprika',.5])}if(has('chipotle')){t+=(t?' y ':'')+'1 cdta de chipotle si la quieres picantica';p.push(['chipotle',1])}
        if(t)add(`A la carne, cuando esté casi lista: ${t}.`,p)}
      if(pollo){const p=[];let t='';if(has('soja')){t+='2 cdtas de soja';p.push(['soja',2])}if(has('paprika')){t+=(t?' y ':'')+'½ cdta de paprika';p.push(['paprika',.5])}
        if(t)add(`Adoba el pollo 15 min con ${t}.`,p);if(has('bbq')&&!cerdo)add('Si lo quieres ahumado: 1 cdta de barbecue al final.',[['bbq',1]])}
      if(pez&&has('soja'))add('Al pescado o atún: 1 cdta de soja y limón.',[['soja',1]]);
      if(huevo&&(has('paprika')||has('chipotle')))add(has('chipotle')?'Al huevo: 1 cdta de chipotle por encima.':'Al huevo: una pizca de paprika.',[[has('chipotle')?'chipotle':'paprika',has('chipotle')?1:.25]]);
      if(papa&&has('paprika'))add('Espolvorea ½ cdta de paprika a la papa o el plátano antes de la freidora o al servir.',[['paprika',.5]]);
      if(verd&&has('soja')&&!cerdo&&!pollo)add('Saltea las verduras con 1 cdta de soja.',[['soja',1]]);
      if(!out.length)return '';
      return `🧂 Salsas: ${out.join(' ')}${kc>=1?` (≈ ${Math.round(kc)} kcal en total)`:''}`;
    }
    window.v79Tips=v79Tips;
    try{for(const id of Object.keys(V8635_REC)){const f=V8635_REC[id];if(typeof f!=='function'||f.__v79)continue;const w=function(G){const r=f.apply(this,arguments);try{const ids=Object.keys(G||{}).filter(k=>(G[k]||0)>0);const t=v79Tips(ids);if(t&&Array.isArray(r))return [...r,t]}catch(e){console.error(e)}return r};w.__v79=true;V8635_REC[id]=w}}catch(e){console.error(e)}
    try{for(const id of Object.keys(V8635_PREP)){const P=V8635_PREP[id];if(!Array.isArray(P)||typeof P[1]!=='function'||P[1].__v79)continue;const f=P[1];if(v8633Food(id)?.r!=='P'&&!['papaaire','platano','pataconaire'].includes(id))continue;const w=function(g){const r=f.apply(this,arguments);try{const t=v79Tips([id]);if(t)return `${r} ${t}`}catch(e){console.error(e)}return r};w.__v79=true;P[1]=w}}catch(e){console.error(e)}
    // ---------- tarjeta en Comida ----------
    function v79Card(){
      const C=v79Cfg(),hoy=today();
      const sal=C.salsas.map((x,i)=>`<div class="v8633-rr"><span>${esc(x.n)}</span><span><small class="small">${x.kc} kcal/cdta</small> <button class="secondary mini" data-v79-dsal="${i}" aria-label="Quitar">✕</button></span></div>`).join('');
      const sup=C.sup.map(s=>{const L=v79SupLeft(s),T=V79_TIPOS[s.tipo]||V79_TIPOS.otro,low=L.left<=10,dias=s.tipo==='creatina'?` · ≈ ${L.left} días`:'';
        return `<div class="v79-sup ${low?'low':''}"><div class="row between"><strong>${T[0]} ${esc(s.n)}</strong><button class="secondary mini" data-v79-dsup="${esc(s.id)}" aria-label="Quitar">✕</button></div><div class="v79-bar"><i style="width:${L.total?Math.round(L.left/L.total*100):0}%"></i></div><div class="small">Te quedan <b>${L.left} de ${L.total} porciones</b> (≈ ${Math.round(L.g)} g)${dias}. ${s.tipo==='creatina'?`Cuenta los días que marcas creatina desde el ${esc(dateLabel(s.abierto).replace(/ de \d{4}$/,''))}.`:`Porción de ${s.porc} g.`}${low?' <b>📝 Cómpralo pronto.</b>':''}</div>${s.tipo!=='creatina'?`<button class="secondary mini" data-v79-uso="${esc(s.id)}" style="margin-top:6px">＋ Porción hoy${(s.usos||[]).includes(hoy)?' (ya 1)':''}</button>`:''}</div>`}).join('');
      return `<div class="card v79-card"><strong>🧂 Salsas y especias</strong><p class="small">Se usan por cucharaditas y salen en las recetas con sus calorías.</p>${sal?`<div class="v8633-rl">${sal}</div>`:'<p class="small">Aún no tienes.</p>'}<div class="v8641-add"><input id="v79Sal" type="text" autocomplete="off" placeholder="Ej.: salsa de soja"><button class="primary" data-v79-asal>＋</button></div>
        <hr class="v79-hr"><strong>💊 Suplementos</strong><p class="small">Creatina, proteína o preentreno: te digo cuánto te queda.</p>${sup||'<p class="small">Aún no anotas ninguno.</p>'}
        <details class="v8633-why"><summary>＋ Agregar suplemento</summary><div class="v79-form"><select id="v79Tipo">${Object.entries(V79_TIPOS).map(([k,v])=>`<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select><input id="v79N" placeholder="Marca (ej. Optimum Nutrition)"><div class="row" style="gap:6px"><input id="v79G" type="number" inputmode="decimal" placeholder="Gramos del tarro"><input id="v79P" type="number" inputmode="decimal" placeholder="Porción (g)"></div><label class="small">Lo abriste el <input id="v79D" type="date" value="${hoy}" max="${hoy}"></label><button class="primary" data-v79-asup>Guardar</button></div></details></div>`;
    }
    function v79Paint(){const host=$('#foodBody'),pan=host?.querySelector('.v8641-pan');if(!pan)return;host.querySelector('.v79-card')?.remove();pan.insertAdjacentHTML('afterend',v79Card());const c=host.querySelector('.v79-card');if(c){c.dataset.v8639=pan.dataset.v8639||'semana';c.classList.toggle('v8639-off',pan.classList.contains('v8639-off'))}}
    const _rf79=renderFood;renderFood=function(){const r=_rf79.apply(this,arguments);try{v79Paint()}catch(e){console.error(e)}return r};
    document.addEventListener('click',e=>{if(e.target.closest?.('[data-v8639-tab]'))setTimeout(()=>{const c=$('#foodBody .v79-card'),p=$('#foodBody .v8641-pan');if(c&&p)c.classList.toggle('v8639-off',p.classList.contains('v8639-off'))},0)},true);
    document.addEventListener('click',e=>{let b;
      if(e.target.closest('[data-v79-asal]')){const i=$('#v79Sal'),v=i?.value.trim();if(!v){toast('Escribe la salsa o especia.');return}const r=v79AddSalsa(v);persist(true);v79Paint();toast(`${r.n} agregada ✓`);return}
      if((b=e.target.closest('[data-v79-dsal]'))){v79Cfg().salsas.splice(Number(b.dataset.v79Dsal),1);persist(true);v79Paint();return}
      if((b=e.target.closest('[data-v79-dsup]'))){const C=v79Cfg();C.sup=C.sup.filter(x=>x.id!==b.dataset.v79Dsup);persist(true);v79Paint();return}
      if((b=e.target.closest('[data-v79-uso]'))){const s=v79Cfg().sup.find(x=>x.id===b.dataset.v79Uso);if(s){s.usos=s.usos||[];s.usos.push(today());persist(true);v79Paint();toast('Porción anotada ✓')}return}
      if(e.target.closest('[data-v79-asup]')){const tipo=$('#v79Tipo')?.value||'otro',g=Number($('#v79G')?.value),p=Number($('#v79P')?.value),d=$('#v79D')?.value||today(),n=($('#v79N')?.value||'').trim();
        if(!(g>0)){toast('¿Cuántos gramos trae el tarro?');return}const T=V79_TIPOS[tipo];const C=v79Cfg();C.sup.push({id:uid(),tipo,n:n?`${T[1]} ${n}`:T[1],total:Math.round(g),porc:p>0?p:T[2],abierto:d>today()?today():d,usos:[]});persist(true);v79Paint();toast('Suplemento guardado ✓')}
    });
    // ---------- (4) más datos para Claude ----------
    function v79Extra(){
      const t=today(),C=v79Cfg(),x={};
      x.salsas=C.salsas.map(s=>({n:s.n,kcalPorCucharadita:s.kc}));
      x.suplementos=C.sup.map(s=>{const L=v79SupLeft(s);return {tipo:s.tipo,n:s.n,totalG:s.total,porcionG:s.porc,abierto:s.abierto,porcionesTotales:L.total,usadas:L.usados,quedan:L.left,quedanG:Math.round(L.g)}});
      try{x.planDetalle=window.v8666Api.Slots().filter(s=>s.date>=t).slice(0,21).map(s=>{
        let P=null,rec=[],nombre='';try{P=window.v8666Api.Plan(s)}catch(e){}
        const G={};(P?.rows||[]).forEach(r=>{if(r.g>0)G[r.id]=Math.round(r.g)});
        if(s.type==='snack')nombre='Snack: '+Object.entries(G).map(([id,g])=>`${(v8633Food(id)?.n||id).replace(/\s*\(.*\)$/,'')} ${g} g`).join(' + ');else{try{nombre=v8633Cena(s.id)?.n||''}catch(e){}try{rec=typeof v8641Rec==='function'?v8641Rec(s.id,G):(V8635_REC[s.id]?V8635_REC[s.id](G):[])}catch(e){try{rec=V8635_REC[s.id]?V8635_REC[s.id](G):[]}catch(e2){}}}
        return {fecha:s.date,comida:s.type,plato:s.id,nombre,kcal:P?.k,proteina:P?.p,gramos:Object.entries(G).map(([id,g])=>({id,n:(v8633Food(id)?.n||id),g})),receta:rec}})}catch(e){console.warn('planDetalle',e)}
      try{x.entrenos=sorted().filter(w=>w.date>=addDaysStr(t,-21)).map(w=>({fecha:w.date,titulo:w.title,ejercicios:(w.exercises||[]).map(e=>({n:e.name,series:(e.sets||[]).filter(isEffectiveSet).map(st=>`${loadText(st,setEquipment(st,e.equipment||''))}×${Number(st.solo)||0}${st.rir!=null&&st.rir!==''?' RIR '+st.rir:''}`)}))}))}catch(e){}
      try{x.pesos=(data.bodyWeights||[]).slice(-15).map(b=>({fecha:b.date,kg:b.kg}))}catch(e){}
      try{const ck=(data.settings.v78||{}).check||{};x.chequeo=ck[t]||null}catch(e){}
      return x;
    }
    window.v79Extra=v79Extra;
    const _gas79=gas;
    gas=async function(action,extra){
      if(action==='claude_estado'&&extra&&extra.payload){try{const X=v79Extra();Object.assign(extra.payload,X);if(Array.isArray(extra.payload.plan)&&X.planDetalle)extra.payload.plan=extra.payload.plan.map(p=>{const d=X.planDetalle.find(q=>q.fecha===p.fecha&&q.comida===p.comida);return d&&d.nombre?{...p,nombre:d.nombre}:p})}catch(e){console.warn('v79 estado',e)}}
      return _gas79.apply(this,arguments);
    };
    document.head.insertAdjacentHTML('beforeend',`<style>
      .v79-card{margin-top:12px}.v79-hr{border:0;border-top:1px solid var(--line);margin:14px 0 10px}
      .v79-sup{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-top:8px}.v79-sup.low{border-color:#e0a030}
      .v79-bar{height:6px;border-radius:4px;background:var(--panel2);margin:6px 0;overflow:hidden}.v79-bar i{display:block;height:100%;background:var(--green)}.v79-sup.low .v79-bar i{background:#e0a030}
      .v79-form{display:flex;flex-direction:column;gap:6px;margin-top:6px}.v79-form .row input{flex:1;min-width:0}
    </style>`);
  }
