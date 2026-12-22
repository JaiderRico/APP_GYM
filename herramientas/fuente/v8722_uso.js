  /* ===================== v8.7.21 · Qué uso de la app ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8721). Pedido de Jaider: medir en qué partes pasa más tiempo
  // para decidir qué quitar. Cada 2 s, con la app a la vista y tocada en el último minuto, suma tiempo al LUGAR (pantalla + pestaña o
  // ventana) y a la TARJETA que está en el centro. También cuenta visitas y toques. Nada sale del teléfono salvo el resumen `uso` en
  // `claude_estado` (el mismo archivo privado de siempre), para que Claude lo lea. No guarda lo que escribe, solo títulos.
  // Datos: localStorage mp_uso_v1 {since, p:{lugar:{s,n,t,l}}, c:{'lugar › tarjeta':{s,t,l}}} (s=segundos, n=visitas, t=toques, l=último día).
  // Ajustes → Datos → «📊 Qué uso de la app».
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const KEYU='mp_uso_v1',PASO=2,QUIETO=6e4;
    let U=null;try{U=JSON.parse(localStorage.getItem(KEYU)||'null')}catch{}
    if(!U||!U.p||!U.c)U={since:today(),p:{},c:{}};
    const PANT={home:'Resumen',train:'Entrenar',food:'Comida',achievements:'Logros',cuerpo:'Cuerpo',history:'Historial'};
    // Lugares que existen: así salen también los que nunca abre
    const TODOS=['Resumen','Entrenar','En pleno entreno','Comida · Hoy','Comida · Semana','Comida · Metas','Comida · Antojitos','Pesar comida','Logros','Cuerpo · Peso y medidas','Cuerpo · Fotos','Cuerpo · Caminatas','Historial','Ajustes','Modo sueño','IA'];
    const limpio=s=>String(s||'').replace(/[^\p{L}\p{N}\s¿?¡!]/gu,' ').replace(/\d+/g,' ').replace(/\s+/g,' ').trim().slice(0,38);
    const vis=e=>!!e&&!e.classList.contains('hidden')&&e.getClientRects().length>0;
    function lugar(){
      if(vis($('#v8633')))return 'Pesar comida';
      if(vis($('#v8690')))return 'Modo sueño';
      if(vis($('#v8636'))||vis($('#aiModal')))return 'IA';
      if(vis($('#settingsModal'))||vis($('#settingsContent')))return 'Ajustes';
      const m=[...document.querySelectorAll('.modal:not(.hidden)')].find(vis);
      if(m)return 'Ventana: '+(limpio(m.querySelector('h2,h3')?.textContent)||m.id);
      if(vis($('#focusWorkout')))return 'En pleno entreno';
      const s=document.querySelector('.screen.active'),n=PANT[s?.id];if(!n)return '';
      const sub=n==='Comida'?$('#v8639Tabs button.on'):n==='Cuerpo'?$('#cpTabs button.on'):null;
      return sub?`${n} · ${limpio(sub.textContent)}`:n;
    }
    function tarjeta(x,y){
      let e=document.elementFromPoint(x,y);e=e?.closest?.('.card,details,[class*="-card"]');if(!e||e.closest('nav'))return '';
      const h=e.querySelector('summary,h2,h3,strong,b');return limpio(h?.textContent);
    }
    const P=k=>U.p[k]=U.p[k]||{s:0,n:0,t:0},C=k=>U.c[k]=U.c[k]||{s:0,t:0};
    let tocado=Date.now(),antes='',sucio=false;
    const guardar=()=>{if(!sucio)return;sucio=false;
      const L=Object.keys(U.c);if(L.length>300)L.sort((a,b)=>U.c[a].s-U.c[b].s).slice(0,L.length-250).forEach(k=>delete U.c[k]);
      try{localStorage.setItem(KEYU,JSON.stringify(U))}catch{}};
    setInterval(()=>{
      try{
        if(document.visibilityState!=='visible'){antes='';return}
        if(Date.now()-tocado>QUIETO)return;
        const l=lugar();if(!l)return;const p=P(l);p.s+=PASO;p.l=today();if(l!==antes){p.n++;antes=l}
        const c=tarjeta(innerWidth/2,innerHeight*.45);if(c){const x=C(l+' › '+c);x.s+=PASO;x.l=today()}
        sucio=true;
      }catch(e){console.error(e)}
    },PASO*1000);
    setInterval(guardar,20000);document.addEventListener('visibilitychange',()=>{tocado=Date.now();if(document.visibilityState!=='visible')guardar()});
    for(const ev of ['pointerdown','scroll','keydown'])document.addEventListener(ev,e=>{
      tocado=Date.now();if(ev!=='pointerdown')return;
      try{const l=lugar();if(!l)return;P(l).t++;const c=tarjeta(e.clientX,e.clientY);if(c)C(l+' › '+c).t++;sucio=true}catch{}
    },{capture:true,passive:true});

    const dur=s=>s<60?`${s} s`:s<3600?`${Math.round(s/60)} min`:`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`;
    const dias=()=>Math.max(1,Math.round((parseD(today())-parseD(U.since))/864e5)+1);
    function usoHtml(){
      const L=Object.entries(U.p).sort((a,b)=>b[1].s-a[1].s),mx=L[0]?.[1].s||1,D=dias(),nunca=TODOS.filter(k=>!U.p[k]);
      const row=(k,x)=>`<div class="v22-r"><div><span>${esc(k)}</span><b>${dur(x.s)}</b></div><i style="width:${Math.max(1,x.s/mx*100)}%"></i><small>${x.n} ${x.n===1?'vez':'veces'} · ${x.t} toques</small></div>`;
      const T=Object.entries(U.c).sort((a,b)=>b[1].s-a[1].s).slice(0,10);
      return `<details class="card fold-card" id="v8722Set" data-stg-tab="datos"><summary><strong>📊 Qué uso de la app</strong></summary>
        <p class="small">Midiendo desde hace ${D} día${D===1?'':'s'}.${D<14?' Espera unas dos semanas antes de quitar algo, para que cuente todo lo que haces.':''}</p>
        ${L.map(([k,x])=>row(k,x)).join('')||'<p class="small">Todavía no hay datos.</p>'}
        ${nunca.length?`<h3>No lo has abierto</h3><p>${nunca.map(esc).join(' · ')}</p>`:''}
        ${T.length?`<h3>Lo que más miras</h3>${T.map(([k,x])=>`<div class="v22-c"><span>${esc(k)}</span><b>${dur(x.s)}</b></div>`).join('')}`:''}
        <button type="button" class="secondary" data-v22-reset style="width:100%;margin-top:12px">Empezar a medir de cero</button></details>`;
    }
    const _rs22=renderSettings;
    renderSettings=function(){const r=_rs22.apply(this,arguments);try{const h=$('#settingsContent');if(h){$('#v8722Set')?.remove();h.insertAdjacentHTML('beforeend',usoHtml());v8611Organize()}}catch(e){console.error(e)}return r};
    document.addEventListener('click',e=>{
      if(!e.target.closest?.('[data-v22-reset]')||!confirm('¿Borrar lo medido y empezar de cero?'))return;
      U={since:today(),p:{},c:{}};sucio=true;guardar();renderSettings();
    });
    const _g22=gas;
    gas=async function(a,x){
      if(a==='claude_estado'&&x&&x.payload){try{x.payload.uso={desde:U.since,dias:dias(),lugares:U.p,sinAbrir:TODOS.filter(k=>!U.p[k]),tarjetas:Object.fromEntries(Object.entries(U.c).sort((p,q)=>q[1].s-p[1].s).slice(0,80))}}catch(e){console.warn('uso',e)}}
      return _g22.apply(this,arguments);
    };
    document.head.insertAdjacentHTML('beforeend',`<style id="v8722css">
      .v22-r{padding:8px 0}.v22-r>div,.v22-c{display:flex;justify-content:space-between;gap:12px}.v22-r b,.v22-c b{white-space:nowrap}
      .v22-r i{display:block;height:6px;border-radius:6px;background:var(--green);margin:5px 0}.v22-r small{color:var(--muted)}
      .v22-c{padding:7px 0;border-top:1px solid var(--line);font-size:14px}#v8722Set h3{margin:16px 0 6px;font-size:16px}
    </style>`);
  }
