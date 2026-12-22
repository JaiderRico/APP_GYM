  /* ===================== v8.7.22 · Logros en pestañas, semana de Comida y letra más grande ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8726). Sale de la revisión que aprobó punto por punto.
  // (1) Logros: Ejercicios (#achMain) · Semana (#achWeekly + #achStats) · Año (#v78Ach). (2) Comida → Semana: `#v8727Sem`, kcal y proteína de cada día
  // contra la meta. (3) El aviso del menú vencido se puede apagar (settings.v8727.menuOff). (4) Textos de 9–11 px a 12 px o más.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    let tab='ej';const T=[['ej','🏋️','Ejercicios',['#achMain']],['sem','📆','Semana',['#achWeekly','#achStats']],['ano','🗓️','Año',['#v78Ach']]];
    function logros(){
      const s=$('#achievements'),m=$('#achMain');if(!s||!m)return;
      let n=$('#v8727Tabs');if(!n){n=document.createElement('div');n.id='v8727Tabs';n.className='stg-tabs';m.before(n)}
      n.innerHTML=T.map(([k,i,l])=>`<button type="button" data-v8727-tab="${k}" class="${k===tab?'on':''}"><span>${i}</span>${l}</button>`).join('');
      for(const [k,,,L] of T)for(const q of L)$(q)?.classList.toggle('v8727-off',k!==tab);
    }
    const _ra=renderAchievements;renderAchievements=function(){const r=_ra.apply(this,arguments);try{logros()}catch(e){console.error(e)}return r};
    const _go27=go;go=function(s){if(s==='achievements'&&!$('#achievements')?.classList.contains('active'))tab='ej';const r=_go27.apply(this,arguments);if(s==='achievements'){try{logros()}catch(e){console.error(e)}setTimeout(()=>{try{logros()}catch{}},400)}return r};
    function semHtml(){
      const G=goals(),K=G.kcal||v8633Calc().kcal,P=G.protein||v8633Calc().protein,ws=weekStartStr(foodDate),D=[];let nk=0,sk=0,sp=0;
      for(let i=0;i<7;i++){const d=addDaysStr(ws,i),ms=mealsOn(d),k=ms.reduce((n,m)=>n+(Number(m.kcal)||0),0),p=ms.reduce((n,m)=>n+(Number(m.protein)||0),0);if(k&&d<today()){nk++;sk+=k;sp+=p}D.push({d,k,p,n:ms.length,sin:ms.filter(m=>!(Number(m.kcal)>0)).length})}
      const N=x=>Math.round(x).toLocaleString('es-CO');
      return `<div class="card" id="v8727Sem" data-v8639="semana"><strong>📆 Tu semana frente a la meta</strong><p class="small">Meta: ${N(K)} kcal y ${N(P)} g de proteína al día.</p>
        ${D.map(x=>`<div class="v27-r${x.d===today()?' hoy':''}"><b>${DAY_SHORT[dayOf(x.d)]}</b><div><p><i style="width:${Math.min(100,x.k/K*100)}%"></i></p><p class="pr"><i style="width:${Math.min(100,x.p/P*100)}%"></i></p></div><span>${x.k?`${N(x.k)} kcal<small>${N(x.p)} g${x.sin?` · ${x.sin} sin kcal`:''}</small>`:x.n?'sin kcal':'—'}</span></div>`).join('')}
        <div class="v27-l"><span><i></i>Calorías</span><span><i class="pr"></i>Proteína</span></div>
        ${nk?`<p>Promedio de ${nk===1?'1 día completo':nk+' días completos'}: <b>${N(sk/nk)} kcal</b> y <b>${N(sp/nk)} g</b>. ${sk/nk<K*.9?`Te faltan unas ${N(K-sk/nk)} kcal al día.`:sk/nk>K*1.08?`Te pasas unas ${N(sk/nk-K)} kcal al día.`:'Vas en tu meta.'}</p>`:''}
        ${data.settings.v8727?.menuOff?'<button type="button" class="secondary mini" data-v8727-menu="1">🔔 Volver a avisarme cuando venza el menú</button>':''}</div>`;
    }
    function semana(){
      $('#v8727Sem')?.remove();const h=$('#foodBody');if(!h)return;const off=!!data.settings.v8727?.menuOff;
      for(const n of h.querySelectorAll('.nag-card'))if(/menú del restaurante/i.test(n.textContent)){n.classList.toggle('v8727-off',off);if(!n.querySelector('[data-v8727-menu]'))n.insertAdjacentHTML('beforeend','<button type="button" class="secondary" data-v8727-menu="0">No avisarme más</button>')}
      if($('#v8639Tabs [data-v8639-tab="semana"]')?.classList.contains('on'))h.insertAdjacentHTML('afterbegin',semHtml());
    }
    const _rf27=renderFood;renderFood=function(){const r=_rf27.apply(this,arguments);try{semana()}catch(e){console.error(e)}return r};
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v8727-tab],[data-v8727-menu],[data-v8639-tab],[data-v8719-tab]');if(!t)return;
      if(t.dataset.v8727Tab){tab=t.dataset.v8727Tab;logros();window.scrollTo(0,0);return}
      if(t.dataset.v8727Menu){(data.settings.v8727=data.settings.v8727||{}).menuOff=t.dataset.v8727Menu==='0';persist(true);semana();return}
      setTimeout(()=>{try{semana()}catch(err){console.error(err)}},0);
    },true);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8727css">
      .v8727-off{display:none!important}#v8727Tabs{margin:0 0 14px}
      .v27-r{display:grid;grid-template-columns:36px 1fr 92px;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.v27-r.hoy b{color:var(--green)}
      .v27-r p{height:8px;border-radius:8px;background:var(--panel2);overflow:hidden;margin:3px 0}.v27-r i{display:block;height:100%;background:var(--green)}.v27-r .pr i,.v27-l i.pr{background:#60a5fa}
      .v27-r span{text-align:right;font-size:14px}.v27-r small{display:block;color:var(--muted);font-size:12px}
      .v27-l{display:flex;gap:14px;font-size:13px;color:var(--muted);margin-top:8px}.v27-l i{display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--green);margin-right:5px}
      .today-item small,.streak span,.fatigue-level,.mval small,.cp-stat span,.hmonth small{font-size:12px!important}
      .nav .navbtn{font-size:12px!important}.food-strip button{font-size:12.5px!important}.food-strip button i{font-size:11.5px!important}
      .analytics-stat span,.help-line,.install-hint{font-size:12.5px!important}.cal-grid b{font-size:13px!important}
      #achievements svg text,#history svg text{font-size:12px!important}.v78-hm span{font-size:12px!important}
    </style>`);
  }
