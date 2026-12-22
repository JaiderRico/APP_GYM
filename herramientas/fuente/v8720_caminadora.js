  /* ===================== v8.7.21 · Caminadora: temporizador en vivo y meta progresiva ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();` (después de v8719). Necesita v8615 (pestaña Cuerpo → Caminar).
  // Tarjeta «🏃 Caminadora» arriba de Cuerpo → Caminar. La caminadora no manda datos, así que la app hace de tablero: «▶ Empezar»,
  // y cada vez que Jaider sube o baja la velocidad en la máquina la cambia aquí; la app lleva tiempo, km y kcal por tramos.
  // En vivo: localStorage mp_cam_live_v1 {date,at,run,v,ms,km,kc,goal,said} (sigue contando con la app cerrada; tope 3 h).
  // Meta del día: settings.v8720 {min,kmh,ok,hard}. Dos caminatas cumplidas (o una «fácil») → +2 min hasta 40; luego +0,2 km/h y
  // vuelve a 34 min (tope 6,2 km/h: solo camina). Dos «duras» seguidas → baja. Los días de pierna: 20 min suaves y no mueven el nivel.
  // Guarda en `data.walks` (place:'cinta', src:'cam', meta, feel), así cuenta en «Esta semana» y en el gasto del día.
  // «Anotar una que ya hice» = el formulario de 8.7.20 (`cal` = calorías de la pantalla, solo de referencia).
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const walks=()=>(data.walks=Array.isArray(data.walks)?data.walks:[]);
    const isCam=w=>!!w&&w.place==='cinta';
    const N=(x,d=1)=>Number(x).toLocaleString('es-CO',{maximumFractionDigits:d});
    const kmOf=w=>{const k=Number(w.km);if(k>0)return k;const v=Number(w.kmh),m=Number(w.min);return v>0&&m>0?v*m/60:0};
    // Lunes a domingo de esta semana
    function weekRange(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));const a=d.toLocaleDateString('en-CA');d.setDate(d.getDate()+6);return [a,d.toLocaleDateString('en-CA')]}
    // «30» = 30 min; «30:15» = 30 min 15 s (como lo muestra la pantalla de la caminadora)
    function parseTime(s){s=String(s||'').trim().replace(',','.');if(!s)return 0;const m=s.match(/^(\d+):(\d{1,2})$/);if(m)return Number(m[1])+Number(m[2])/60;const v=parseFloat(s);return isFinite(v)&&v>0?v:0}
    const camList=()=>walks().filter(isCam).sort((a,b)=>String(b.date).localeCompare(String(a.date))||(b.at||0)-(a.at||0));
    const sig=()=>camList().map(w=>[w.id,w.date,w.min,w.kmh||'',w.km||'',w.cal||''].join('~')).join('|')+(L?'|L'+(L.run?1:0):'')+(fin?'|F':'');
    // ---------- Meta progresiva ----------
    const MAXV=6.2,r1=x=>Math.round(x*10)/10,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
    function lvl(){
      const c=data.settings.v8720=data.settings.v8720||{};
      if(!(c.min>0&&c.kmh>0)){
        const h=camList().filter(w=>Number(w.min)>=10&&kmOf(w)>0).slice(0,3),av=f=>h.reduce((n,w)=>n+f(w),0)/h.length;
        c.min=h.length?clamp(Math.round(av(w=>Number(w.min))),20,40):30;c.kmh=h.length?clamp(r1(av(w=>kmOf(w)/(Number(w.min)/60))),3.5,MAXV):4.8;c.ok=0;c.hard=0;
      }
      return c;
    }
    const isLeg=()=>{try{return /pierna/i.test(HYP_PLAN[dayOf(today())]?.title||'')}catch{return false}};
    function goal(){const c=lvl();return isLeg()?{min:20,kmh:Math.max(3.5,r1(c.kmh-.6)),leg:true}:{min:c.min,kmh:c.kmh}}
    function progress(w,g,feel){
      const c=lvl();if(g.leg)return 'Hoy era de pierna, así que tu meta sigue igual.';
      const avg=kmOf(w)/(w.min/60),done=w.min>=g.min*.9&&avg>=g.kmh-.35;
      if(feel==='dura'){c.ok=0;c.hard=(c.hard||0)+1;if(c.hard<2)return 'La próxima repites la misma meta.';c.hard=0;c.min>24?c.min-=4:c.kmh=Math.max(3.5,r1(c.kmh-.3));return 'Van dos duras seguidas: bajo un poco la meta.'}
      c.hard=0;if(!done){c.ok=0;return 'No llegaste a la meta de hoy; la próxima la repites.'}
      c.ok=(c.ok||0)+1;if(feel!=='facil'&&c.ok<2)return 'Meta cumplida. Una más así y sube.';
      c.ok=0;if(avg>c.kmh)c.kmh=clamp(r1(avg),3.5,MAXV);
      if(c.min<40)c.min=Math.min(40,c.min+2);else if(c.kmh<MAXV){c.kmh=Math.min(MAXV,r1(c.kmh+.2));c.min=34}
      return '¡Meta cumplida! La próxima sube.';
    }
    // ---------- En vivo ----------
    const LK='mp_cam_live_v1',TOPE=3*36e5;let L=null,fin=null;
    try{L=JSON.parse(localStorage.getItem(LK)||'null')}catch{}
    const store=()=>{try{L?localStorage.setItem(LK,JSON.stringify(L)):localStorage.removeItem(LK)}catch{}};
    const kcMin=v=>(.1*v*1000/60+3.5)*(Number(lastWeight())||70)/1000*5; // ACSM, caminar en plano
    function flush(){
      if(!L||!L.run)return;const n=Date.now();let d=Math.max(0,n-L.at);if(L.ms+d>=TOPE){d=Math.max(0,TOPE-L.ms);L.run=false}
      L.ms+=d;L.km+=L.v*d/36e5;L.kc+=L.v>0?kcMin(L.v)*d/6e4:0;L.at=n;
    }
    const clock=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),p=x=>String(x).padStart(2,'0');return (h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)};
    // Suave 3 min, meta, y los últimos 2 min suaves
    function phase(){
      const g=L.goal,m=L.ms/6e4,soft=Math.max(3,r1(g.kmh-1));
      if(m>=g.min)return {k:'fin',v:0,t:'✅ Meta cumplida. Termina o sigue si quieres.',say:'Cumpliste la meta de hoy.'};
      if(m>=g.min-2)return {k:'calma',v:soft,t:`Últimos 2 minutos: baja a ${N(soft)} km/h`,say:`Últimos dos minutos. Baja a ${N(soft)}.`};
      if(m>=3)return {k:'meta',v:g.kmh,t:`Ponla en ${N(g.kmh)} km/h`,say:`Sube a ${N(g.kmh)} kilómetros por hora.`};
      return {k:'suave',v:soft,t:`Empieza suave: ${N(soft)} km/h`,say:''};
    }
    function liveHtml(){
      const sp=(d,l)=>`<button type="button" class="secondary" data-v20-v="${d}">${l}</button>`;
      return `<div class="v20-tip" id="v20Tip"></div><div class="v20-clock" id="v20Clock"></div><div class="v20-bar"><i id="v20Bar"></i></div>
        <div class="v20-lab">Velocidad de la máquina (km/h)</div>
        <div class="v20-sp">${sp(-.5,'−0,5')}${sp(-.1,'−0,1')}<b id="v20V"></b>${sp(.1,'+0,1')}${sp(.5,'+0,5')}</div>
        <button type="button" class="secondary v20-w" data-v20-goalv id="v20G"></button>
        <div class="cp-stats"><div class="cp-stat"><strong id="v20K"></strong><span>km</span></div><div class="cp-stat"><strong id="v20C"></strong><span>kcal aprox.</span></div><div class="cp-stat"><strong id="v20A"></strong><span>km/h promedio</span></div></div>
        <div class="v20-2"><button type="button" class="secondary" data-v20-pause>${L.run?'⏸ Pausar':'▶ Seguir'}</button><button type="button" class="primary" data-v20-end>⏹ Terminar</button></div>`;
    }
    function paint(){
      if(!L||!$('#v20Clock'))return;const P=phase(),set=(id,x)=>{const e=$(id);if(e&&e.textContent!==x)e.textContent=x};
      set('#v20Clock',clock(L.ms));set('#v20V',N(L.v));set('#v20K',N(L.km,2));set('#v20C',String(Math.round(L.kc)));set('#v20A',L.ms>3e4?N(L.km/(L.ms/36e5)):'—');
      set('#v20Tip',L.run?P.t:'En pausa');$('#v20Bar').style.width=Math.min(100,L.ms/6e4/L.goal.min*100)+'%';
      const b=$('#v20G');b.classList.toggle('hidden',!P.v||Math.abs(P.v-L.v)<.25);set('#v20G',`Ya la puse en ${N(P.v)}`);
    }
    function tick(){
      if(!L)return;const was=L.run;flush();const P=phase();
      if(was&&L.said!==P.k){L.said=P.k;if(P.say){try{navigator.vibrate?.(300)}catch{}try{if(data.settings.restVoice?.on!==false)window.NativeStore?.savePhoto('__speak__','test:'+P.say)}catch{}}}
      store();if(was!==L.run)render();paint();
    }
    function finHtml(){
      const w=fin.w;return `<div class="v20-tip">${N(w.min,0)} min · ${N(w.km,2)} km · ${N(w.kmh)} km/h promedio · ≈${Math.round(fin.kc)} kcal</div>
        <div class="v20-lab">¿Cómo la sentiste?</div><div class="v20-3">${[['facil','Fácil'],['bien','Bien'],['dura','Dura']].map(([k,l])=>`<button type="button" class="${k==='bien'?'primary':'secondary'}" data-v20-feel="${k}">${l}</button>`).join('')}</div>
        <button type="button" class="secondary v20-w" data-v20-drop>No guardarla</button>`;
    }
    function goalHtml(){
      const g=goal(),hoy=camList().some(w=>w.date===today()&&w.src==='cam');
      return `${hoy?'<p class="small" style="margin:4px 0">✅ Ya caminaste hoy. Si haces otra, que sea opcional.</p>':''}<div class="v20-goal"><small>${g.leg?'Hoy, suave':hoy?'Tu próxima meta':'Tu meta de hoy'}</small><b>${g.min} min a ${N(g.kmh)} km/h</b>
        <span>${g.leg?'Es día de pierna: corta y suave para no quitarle fuerza al entreno.':'Los primeros 3 y los últimos 2 minutos van más suaves. Debes poder hablar sin ahogarte: así gastas grasa sin cansar las piernas para entrenar.'}</span></div>
        <button type="button" class="primary v20-w" data-v20-start>▶ Empezar caminata</button>`;
    }
    function act(t){
      const v=t.closest('[data-v20-v]');
      if(t.closest('[data-v20-start]')){const g=goal();L={date:today(),at:Date.now(),run:true,v:Math.max(3,r1(g.kmh-1)),ms:0,km:0,kc:0,goal:g,said:'suave'};store();render();return true}
      if(L){
        if(v){flush();L.v=clamp(r1(L.v+Number(v.dataset.v20V)),0,10);store();paint();return true}
        if(t.closest('[data-v20-goalv]')){flush();L.v=phase().v||L.v;store();paint();return true}
        if(t.closest('[data-v20-pause]')){if(L.run){flush();L.run=false}else{L.run=true;L.at=Date.now()}store();render();return true}
        if(t.closest('[data-v20-end]')){
          flush();if(L.ms<6e4||!(L.km>0)){if(confirm('Llevas menos de un minuto. ¿Descartarla?')){L=null;store();render()}return true}
          const min=Math.max(1,Math.round(L.ms/6e4));fin={g:L.goal,kc:L.kc,w:{id:uid(),at:Date.now(),date:L.date,min,place:'cinta',src:'cam',kmh:r1(L.km/(L.ms/36e5)),km:Math.round(L.km*100)/100,meta:{min:L.goal.min,kmh:L.goal.kmh}}};
          L.run=false;store();render();return true;
        }
      }
      const f=t.closest('[data-v20-feel]');
      if(f&&fin){const w=fin.w;w.feel=f.dataset.v20Feel;walks().push(w);const m=progress(w,fin.g,w.feel);fin=null;L=null;store();persist(true);render();try{document.querySelector('#cpTabs [data-cp="caminar"]')?.click()}catch{}toast('🏃 Guardada. '+m);return true}
      if(fin&&t.closest('[data-v20-drop]')){if(confirm('¿Borrar esta caminata sin guardarla?')){fin=null;L=null;store();render()}return true}
      return false;
    }
    function html(){
      const all=camList(),[a,b]=weekRange(),wk=all.filter(w=>w.date>=a&&w.date<=b),last=all[0];
      const s=wk.reduce((x,w)=>({min:x.min+(Number(w.min)||0),km:x.km+kmOf(w),cal:x.cal+(Number(w.cal)||(kmOf(w)>0?kcMin(kmOf(w)/(w.min/60))*w.min:0))}),{min:0,km:0,cal:0});
      const stat=(v,l)=>`<div class="cp-stat"><strong>${v}</strong><span>${l}</span></div>`;
      const rows=all.slice(0,5).map(w=>`<div class="cp-row"><div><strong>${esc(dateLabel(w.date))}</strong><div class="small">${esc(w.min)} min${w.kmh?` · ${N(w.kmh)} km/h`:''}${kmOf(w)?` · ${N(kmOf(w),2)} km`:''}${w.cal?` · ${N(w.cal,0)} kcal (pantalla)`:''}</div></div><button type="button" class="secondary mini danger" data-v20-del="${esc(w.id)}" aria-label="Eliminar">🗑</button></div>`).join('');
      return `<div class="card" id="v8720card"><strong>🏃 Caminadora</strong>
${fin?finHtml():L?liveHtml():goalHtml()}
<details class="v20-old"><summary>Anotar una que ya hice</summary><div class="cp-grid"><div class="field"><label for="v20Date">Fecha</label><input type="date" id="v20Date" value="${today()}"></div>
<div class="field"><label for="v20Min">Tiempo (min o mm:ss)</label><input id="v20Min" inputmode="text" placeholder="30 ó 30:15"></div>
<div class="field"><label for="v20Kmh">Velocidad (km/h)</label><input type="number" id="v20Kmh" min="0" max="10" step="0.1" inputmode="decimal" placeholder="${last&&last.kmh?esc(last.kmh):'4.0'}"></div>
<div class="field"><label for="v20Km">Distancia (km)</label><input type="number" id="v20Km" min="0" step="0.01" inputmode="decimal" placeholder="opcional"></div>
<div class="field"><label for="v20Cal">Calorías (pantalla)</label><input type="number" id="v20Cal" min="0" step="1" inputmode="numeric" placeholder="opcional"></div></div>
<button type="button" class="primary" data-v20-save style="width:100%;margin-top:10px">Guardar caminata</button></details>
<div class="cp-stats" style="margin-top:12px">${stat(wk.length,'esta semana')}${stat(s.min,'minutos')}${stat(N(s.km),'km')}${stat(s.cal?N(s.cal,0):'—','kcal aprox.')}</div>
${rows?`<div class="cp-list" style="margin-top:8px">${rows}</div>`:''}</div>`;
    }
    function render(){const c=$('#v8720');if(!c)return;c.innerHTML=html();c.dataset.sig=sig();paint()}
    function mount(){
      const pane=document.querySelector('#cuerpo [data-cp-pane="caminar"]');if(!pane)return;
      let c=$('#v8720');
      if(!c||c.parentNode!==pane){c=document.createElement('div');c.id='v8720';pane.insertBefore(c,pane.firstChild);render();return}
      // Solo se redibuja si cambiaron los datos y no está escribiendo
      if(c.dataset.sig!==sig()&&!c.contains(document.activeElement))render();
    }
    function save(){
      const num=id=>{const v=parseFloat(String($(id)?.value||'').replace(',','.'));return isFinite(v)?v:0};
      const date=$('#v20Date')?.value||today(),t=parseTime($('#v20Min')?.value),kmh=num('#v20Kmh'),dist=num('#v20Km'),cal=Math.round(num('#v20Cal'));
      if(!(t>0)){toast('Escribe el tiempo que marcó la pantalla.');$('#v20Min')?.focus();return}
      const min=Math.max(1,Math.round(t));
      if(min>600){toast('Revisa el tiempo.');return}
      if(kmh>10){toast('Esta caminadora llega máximo a 10 km/h. Revisa la velocidad.');return}
      const w={id:uid(),at:Date.now(),date,min,place:'cinta',src:'cam'};
      if(kmh>0)w.kmh=kmh;if(dist>0)w.km=dist;if(cal>0)w.cal=cal;
      walks().push(w);persist(true);render();
      try{document.querySelector('#cpTabs [data-cp="caminar"]')?.click()}catch(e){console.error(e)}
      toast('🏃 Caminata guardada.');
    }
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest?.('#v8720'))return;
      if(act(t))return;
      if(t.closest('[data-v20-save]')){save();return}
      const d=t.closest('[data-v20-del]');
      if(d){if(!confirm('¿Eliminar esta caminata?'))return;data.walks=walks().filter(w=>w.id!==d.dataset.v20Del);persist(true);render();
        try{document.querySelector('#cpTabs [data-cp="caminar"]')?.click()}catch(err){console.error(err)}toast('Caminata eliminada.')}
    });
    setInterval(()=>{try{tick()}catch(e){console.error(e)}},1000);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8720css">
      .v20-goal{display:flex;flex-direction:column;gap:3px;margin:8px 0}.v20-goal small,.v20-goal span{color:var(--muted);font-size:13px}.v20-goal b{font-size:24px}
      .v20-w{width:100%;margin:8px 0}.v20-tip{font-size:17px;font-weight:700;color:var(--green);margin:8px 0 0}
      .v20-clock{font-size:58px;line-height:1.1;font-weight:800;text-align:center;font-variant-numeric:tabular-nums;margin:6px 0}
      .v20-bar{height:8px;border-radius:8px;background:var(--panel2);overflow:hidden;margin-bottom:12px}.v20-bar i{display:block;height:100%;width:0;background:var(--green)}
      .v20-lab{font-size:13px;color:var(--muted);margin:8px 0 6px}
      .v20-sp{display:grid;grid-template-columns:1fr 1fr 1.2fr 1fr 1fr;gap:6px;align-items:center}.v20-sp button{margin:0;padding:14px 2px;font-size:15px;min-width:0}.v20-sp b{font-size:30px;text-align:center}
      .v20-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.v20-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.v20-2 button,.v20-3 button{margin:0;padding:14px 4px}
      .v20-old{margin-top:12px}.v20-old>summary{color:var(--muted);font-size:14px;padding:6px 0}
    </style>`);
    setInterval(()=>{try{mount()}catch(e){console.error(e)}},800);
    setTimeout(()=>{try{mount()}catch(e){console.error(e)}},600);
  }
