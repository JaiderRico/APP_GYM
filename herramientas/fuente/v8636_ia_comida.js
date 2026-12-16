  /* ===================== v8.6.36 · Pregúntale a la IA sobre comida ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8635). Necesita v8633.
  // Chat de dudas de comida (#v8636, role=dialog): tarjeta «✦ Pregúntale a la IA» en Comida y botón «✦ Preguntar» en Pesar.
  // Usa aiAsk (las claves de IA salen por el Apps Script como el resto). Cada pregunta manda el contexto armado por
  // v8636Ctx(): metas y de dónde salen (v8633Calc), comidas del día y lo que falta, menú del restaurante de hoy, cenas de la
  // semana, la comida que está pesando (si se abrió desde Pesar), entreno de hoy y lo que se sabe de Jaider (horarios,
  // restaurante, presupuesto). Historial en data.settings.v8636.chat [{q,a,at}] (últimas 30; manda las 6 últimas a la IA).
  const V8636_ON=typeof V8633_ON!=='undefined'&&V8633_ON;
  const V8636_QUICK=['¿Qué pido hoy en el restaurante?','Me quedé con hambre, ¿qué como sin pasarme?','Cámbiame la cena de hoy por algo barato','¿Por qué no puedo comer más si quiero músculo?','¿Qué desayuno rápido antes de las 5 a. m.?'];
  let v8636St=null;
  function v8636Cfg(){const c=data.settings.v8636=data.settings.v8636||{};c.chat=Array.isArray(c.chat)?c.chat:[];return c}
  function v8636Ctx(pesar){
    const t=today(),G=goals(),C=v8633Calc(),ms=mealsOn(t),B=v8633Budget('cena',t);
    const L=[];
    L.push(`Hoy: ${DAY_NAMES[dayOf(t)]} ${t}.`);
    L.push(`Persona: hombre, 20 años, 1,70 m, ${v8633N(C.W)} kg${C.hasW?'':' (estimado)'}. Entrena pesas 5 días (Lun push, Mar pull, Mié descanso, Jue pierna, Vie torso y brazos, Sáb descanso, Dom pierna). Toma 5 g de creatina. Solo camina, no trota.`);
    L.push(`Objetivo: ganar músculo manteniendo SIEMPRE la grasa baja (nada de volumen sucio).`);
    L.push(`Metas del día: ${G.kcal||C.kcal} kcal y ${G.protein||C.protein} g de proteína. Modo: ${C.mode==='limpio'?'volumen limpio (+5 % sobre mantenimiento)':C.mode==='manual'?'números puestos por él':'recomposición (−10 % del mantenimiento)'}. Mantenimiento estimado ${C.tdee} kcal (Mifflin-St Jeor ${C.bmr} × 1,55). Grasa mínima ${C.fat} g.`);
    L.push(`Horario: se levanta 4 a. m., desayuna en casa antes de ir al trabajo (entra 5:20–5:30), almuerza en el restaurante del trabajo (NO controla la cantidad, solo qué elige del menú), sale 3 p. m., cena en casa (sí controla). Reparto: desayuno 25 %, almuerzo 35 %, snack 10 %, cena 30 %.`);
    L.push(`Presupuesto bajo: prefiere comida barata colombiana (arroz, huevo, lentejas, fríjol, sardina, atún, pierna de pollo, papa, plátano). Bebe té; ensalada solo con sal. No toma alcohol.`);
    L.push(ms.length?`Comido hoy: ${ms.map(m=>`${MEAL_TYPES[m.type]}: ${m.text}${m.kcal?` (${m.kcal} kcal, ${m.protein||0} g prot)`:''}`).join(' | ')}. Lleva ${Math.round(B.usedK)} kcal y ${Math.round(B.usedP)} g; le quedan ${Math.round(B.remK)} kcal y ${Math.round(B.remP)} g.`:'Hoy aún no registra comidas.');
    try{const md=menuDay(t,'almuerzo');if(md)L.push('Menú del restaurante hoy: '+MENU_COMPONENTS.filter(c=>(md[c]||[]).length).map(c=>`${c}: ${md[c].join(' / ')}`).join('; '))}catch{}
    try{const W=v8633WeekPlan();L.push('Cenas planeadas esta semana: '+[1,2,3,4,5,6,7].map(d=>`${DAY_SHORT[d]} ${v8633Cena(W.d[d]).n}`).join('; '))}catch{}
    try{const w=(data.workouts||[]).filter(x=>x.date===t);if(w.length)L.push('Entrenó hoy: '+w.map(x=>x.title||'entreno').join(', '))}catch{}
    if(pesar&&v8633St){const S=v8633St;
      if(v8633IsRest(S)){const T=v8633RestTot(S.rs,S.scale);L.push(`Está eligiendo el almuerzo del restaurante: ${T.L.map(x=>`${x.n} (~${x.k} kcal)`).join(', ')||'nada aún'}. Le tocan ~${S.B?.k} kcal y ${S.B?.p} g.`)}
      else L.push(`Está pesando ${MEAL_TYPES[S.type].toLowerCase()}: ${S.rows.map(r=>{const f=v8633Food(r.id);return f?`${f.n} ${Math.round(r.g||0)} g`:''}).filter(Boolean).join(', ')}. A esta comida le tocan ~${S.B?.k} kcal y ${S.B?.p} g de proteína.`)}
    return L.join('\n');
  }
  const V8636_SYS='Eres el nutricionista deportivo de Jaider dentro de su app del gimnasio. Responde en español de Colombia, directo y práctico, máximo 180 palabras, con listas cortas si ayudan. Siempre explica el PORQUÉ con números concretos (gramos, kcal, proteína) usando sus metas y lo que ya comió. Recomienda comida barata y fácil de conseguir en Colombia. Su objetivo es ganar músculo con la grasa baja: no le sugieras superávit grande ni "comer más para crecer". Si algo es de salud (dolor, enfermedad, suplementos raros), dile que lo consulte con un profesional. No inventes datos que no estén en el contexto; si falta algo, pregunta una sola cosa.';
  function v8636Html(){
    const c=v8636Cfg(),S=v8636St;
    const msgs=c.chat.slice(-12).map(m=>`<div class="v8636-q">${esc(m.q)}</div><div class="v8636-a ai-md">${renderAiHtml(m.a)}</div>`).join('');
    return `<div class="v8633p v8636p"><div class="v8633-h"><div><h2>✦ Pregúntale a la IA</h2><div class="small">Sabe tus metas, lo que llevas hoy y tus cenas${S.pesar?' · y lo que estás pesando':''}</div></div><button class="v8633-x" data-v8636-close aria-label="Cerrar">✕</button></div>
      <div class="v8636-log">${msgs||'<p class="small">Pregúntale lo que quieras de tu comida: qué pedir, con qué cambiar algo, si te puedes comer algo, por qué una cantidad…</p>'}${S.busy?'<div class="v8636-a"><span class="small">Pensando…</span></div>':''}</div>
      <div class="v8633-chips">${V8636_QUICK.map(q=>`<button class="fchip" data-v8636-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div class="v8636-in"><textarea id="v8636T" rows="2" placeholder="Escribe tu duda…">${esc(S.draft||'')}</textarea><button class="primary" data-v8636-send ${S.busy?'disabled':''}>Enviar</button></div>
      ${c.chat.length?'<button class="secondary v8636-clr" data-v8636-clear>Borrar conversación</button>':''}
      <p class="ai-hint">Orientación general generada por IA; no reemplaza a un profesional.</p></div>`;
  }
  function v8636Render(){const o=$('#v8636');if(!o)return;o.innerHTML=v8636Html();const l=o.querySelector('.v8636-log');if(l)l.scrollIntoView({block:'end'});const p=o.querySelector('.v8636p');if(p)p.scrollTop=p.scrollHeight}
  function v8636Open(pesar){
    document.getElementById('v8636')?.remove();v8636St={pesar:!!pesar,busy:false,draft:''};
    document.body.insertAdjacentHTML('beforeend','<div id="v8636" role="dialog" aria-modal="true"></div>');v8636Render();
  }
  async function v8636Send(q){
    const S=v8636St;q=String(q||'').trim();if(!S||S.busy||!q)return;
    const c=v8636Cfg(),hist=c.chat.slice(-6).map(m=>`Jaider: ${m.q}\nTú: ${m.a}`).join('\n\n');
    S.busy=true;S.draft='';c.chat.push({q,a:'',at:Date.now(),tmp:1});v8636Render();
    try{
      const a=await aiAsk({system:V8636_SYS,user:`CONTEXTO\n${v8636Ctx(S.pesar)}\n\n${hist?`CONVERSACIÓN ANTERIOR\n${hist}\n\n`:''}PREGUNTA\n${q}`,maxTokens:900});
      const m=c.chat[c.chat.length-1];m.a=String(a).trim();delete m.tmp;
    }catch(e){c.chat.pop();S.draft=q;toast(e.message||'No se pudo preguntar a la IA.')}
    c.chat=c.chat.filter(m=>!m.tmp).slice(-30);S.busy=false;try{persist(true)}catch{}
    if(v8636St===S)v8636Render();
  }
  if(V8636_ON){
    document.head.insertAdjacentHTML('beforeend',`<style id="v8636css">
      #v8636{position:fixed;inset:0;z-index:9500;background:#000b;display:flex;align-items:flex-end;justify-content:center}
      .v8636-log{display:flex;flex-direction:column;gap:8px;margin:6px 0 10px}
      .v8636-q{align-self:flex-end;max-width:85%;background:var(--green);color:var(--ink,#04130a);padding:8px 12px;border-radius:14px 14px 4px 14px;font-size:14px;font-weight:600}
      .v8636-a{align-self:flex-start;max-width:95%;background:var(--panel2);border:1px solid var(--line);padding:8px 12px;border-radius:14px 14px 14px 4px;font-size:13.5px;line-height:1.45}
      .v8636-a p{margin:0 0 6px}.v8636-a ul,.v8636-a ol{margin:4px 0 6px;padding-left:18px}.v8636-a .ai-sec h3{font-size:13.5px;margin:6px 0 2px}
      .v8636-in{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:10px;align-items:end}.v8636-in textarea{margin:0;resize:none;font-size:15px}.v8636-in button{margin:0;height:44px}
      .v8636-a .ai-intro,.v8636-a .ai-sec{border:0;padding:0;margin:0;background:none;box-shadow:none}
      .v8636-clr{width:100%;margin-top:8px}.v8636-card{display:flex;align-items:center;gap:12px}.v8636-card .ic{font-size:26px}.v8636-card>div{flex:1}.v8636-card button{margin:0}
      .v8636-ask{width:100%;margin-top:8px}
    </style>`);
    const _rf8636=renderFood;
    renderFood=function(){
      _rf8636();const host=$('#foodBody');if(!host||host.querySelector('.v8636-card'))return;
      const ref=host.querySelector('.v8633-card');
      const html=`<div class="card v8636-card"><span class="ic">✦</span><div><b>Pregúntale a la IA</b><div class="small">¿Dudas? Qué pedir, con qué cambiar algo, si te puedes comer algo…</div></div><button class="primary" data-v8636-open>Preguntar</button></div>`;
      if(ref)ref.insertAdjacentHTML('afterend',html);else host.insertAdjacentHTML('afterbegin',html);
    };
    const _h8636=v8633Html;
    v8633Html=function(){const h=_h8636();return h.replace('<div class="v8633-add">','<button class="secondary v8636-ask" data-v8636-pesar>✦ Preguntarle a la IA sobre esta comida</button><div class="v8633-add">').replace('<div class="row v8633-act"><button class="secondary" data-v8633-restoff>','<button class="secondary v8636-ask" data-v8636-pesar>✦ Preguntarle a la IA qué pedir</button><div class="row v8633-act"><button class="secondary" data-v8633-restoff>')};
    document.addEventListener('click',e=>{
      const t=e.target;
      if(t.closest('[data-v8636-open]')){v8636Open(false);return}
      if(t.closest('[data-v8636-pesar]')){v8636Open(true);return}
      const o=t.closest('#v8636');if(!o||!v8636St)return;
      if(t===o||t.closest('[data-v8636-close]')){o.remove();v8636St=null;return}
      const qq=t.closest('[data-v8636-q]');if(qq){v8636Send(qq.dataset.v8636Q);return}
      if(t.closest('[data-v8636-send]')){v8636Send($('#v8636T')?.value);return}
      if(t.closest('[data-v8636-clear]')){if(confirm('¿Borrar la conversación con la IA?')){v8636Cfg().chat=[];persist(true);v8636Render()}return}
    });
    document.addEventListener('input',e=>{if(e.target.id==='v8636T'&&v8636St)v8636St.draft=e.target.value});
  }
