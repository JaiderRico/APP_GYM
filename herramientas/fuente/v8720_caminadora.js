  /* ===================== v8.7.20 · Caminadora (anotar lo que marca la pantalla) ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();`, al final (después de v8719). Necesita v8615 (pestaña Cuerpo → Caminar).
  // Tarjeta «🏃 Caminadora» arriba de Cuerpo → Caminar: al terminar anota lo que marcó la pantalla (tiempo, velocidad, distancia
  // y calorías). Guarda en `data.walks` (la misma lista de v8615, con place:'cinta'), así cuenta en «Esta semana» y en el gasto
  // del día. Campos nuevos opcionales: `cal` (calorías de la pantalla, solo de referencia) y `src:'cam'`.
  // No toca la lista ni el formulario de v8615: son otra tarjeta; al guardar se vuelve a dibujar la pestaña con un clic en ella.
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
    const sig=()=>camList().map(w=>[w.id,w.date,w.min,w.kmh||'',w.km||'',w.cal||''].join('~')).join('|');
    function html(){
      const all=camList(),[a,b]=weekRange(),wk=all.filter(w=>w.date>=a&&w.date<=b),last=all[0];
      const s=wk.reduce((x,w)=>({min:x.min+(Number(w.min)||0),km:x.km+kmOf(w),cal:x.cal+(Number(w.cal)||0)}),{min:0,km:0,cal:0});
      const stat=(v,l)=>`<div class="cp-stat"><strong>${v}</strong><span>${l}</span></div>`;
      const rows=all.slice(0,5).map(w=>`<div class="cp-row"><div><strong>${esc(dateLabel(w.date))}</strong><div class="small">${esc(w.min)} min${w.kmh?` · ${N(w.kmh)} km/h`:''}${kmOf(w)?` · ${N(kmOf(w),2)} km`:''}${w.cal?` · ${N(w.cal,0)} kcal (pantalla)`:''}</div></div><button type="button" class="secondary mini danger" data-v20-del="${esc(w.id)}" aria-label="Eliminar">🗑</button></div>`).join('');
      return `<div class="card" id="v8720card"><strong>🏃 Caminadora</strong>
<p class="small" style="margin:4px 0 8px">Al terminar, anota lo que marca la pantalla (en la caminadora no se guarda nada). Tiempo y nada más es suficiente; lo demás es opcional.</p>
<div class="cp-grid"><div class="field"><label for="v20Date">Fecha</label><input type="date" id="v20Date" value="${today()}"></div>
<div class="field"><label for="v20Min">Tiempo (min o mm:ss)</label><input id="v20Min" inputmode="text" placeholder="30 ó 30:15"></div>
<div class="field"><label for="v20Kmh">Velocidad (km/h)</label><input type="number" id="v20Kmh" min="0" max="10" step="0.1" inputmode="decimal" placeholder="${last&&last.kmh?esc(last.kmh):'4.0'}"></div>
<div class="field"><label for="v20Km">Distancia (km)</label><input type="number" id="v20Km" min="0" step="0.01" inputmode="decimal" placeholder="opcional"></div>
<div class="field"><label for="v20Cal">Calorías (pantalla)</label><input type="number" id="v20Cal" min="0" step="1" inputmode="numeric" placeholder="opcional"></div></div>
<button type="button" class="primary" data-v20-save style="width:100%;margin-top:10px">Guardar caminata en caminadora</button>
<div class="cp-stats" style="margin-top:12px">${stat(wk.length,'esta semana')}${stat(s.min,'minutos')}${stat(N(s.km),'km')}${stat(s.cal?N(s.cal,0):'—','kcal pantalla')}</div>
${rows?`<div class="cp-list" style="margin-top:8px">${rows}</div>`:''}</div>`;
    }
    function render(){const c=$('#v8720');if(!c)return;c.innerHTML=html();c.dataset.sig=sig()}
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
      if(t.closest('[data-v20-save]')){save();return}
      const d=t.closest('[data-v20-del]');
      if(d){if(!confirm('¿Eliminar esta caminata?'))return;data.walks=walks().filter(w=>w.id!==d.dataset.v20Del);persist(true);render();
        try{document.querySelector('#cpTabs [data-cp="caminar"]')?.click()}catch(err){console.error(err)}toast('Caminata eliminada.')}
    });
    setInterval(()=>{try{mount()}catch(e){console.error(e)}},800);
    setTimeout(()=>{try{mount()}catch(e){console.error(e)}},600);
  }
