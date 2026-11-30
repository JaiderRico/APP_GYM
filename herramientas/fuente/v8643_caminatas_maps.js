  /* ===================== v8.6.43 · Caminatas fijas: Desde/Hasta, Google Maps y las de Jaider ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8642). Necesita v8637.
  // Cada caminata fija (settings.v8637.routes) puede tener from/to (texto: «Estación Acevedo», «Smart Fit Bello»…). En el
  // editor: campos «Desde»/«Hasta» y «🗺️ Ver distancia en Maps» (abre Google Maps a pie con hypOpenUrl); él copia los km.
  // Si tiene km y no minutos, los minutos se estiman a 5 km/h (minEst:true) hasta que la mida con ⏱. En la lista, «🗺️» abre la
  // ruta. Botón «＋ Crear mis caminatas (metro y gym)» con las suyas: Lun/Mar/Jue/Vie casa→metro→trabajo, trabajo→metro→gym,
  // gym→casa (todos los días) y casa→gym mié/sáb/dom. Crea solo las que no existan por nombre.
  if((typeof V88_APP==='undefined'||V88_APP==='j')&&typeof V8637_ON!=='undefined'&&V8637_ON){
    const V8643_MIAS=[['Casa → Metro','Casa','Metro',[1,2,4,5]],['Metro → Trabajo','Metro','Trabajo',[1,2,4,5]],['Trabajo → Metro','Trabajo','Metro',[1,2,4,5]],
      ['Metro → Gym','Metro','Gym',[1,2,4,5]],['Gym → Casa','Gym','Casa',[1,2,3,4,5,6,7]],['Casa → Gym','Casa','Gym',[3,6,7]]];
    const v8643Url=(a,b)=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a)}&destination=${encodeURIComponent(b)}&travelmode=walking`;
    const v8643Open=(a,b)=>{try{hypOpenUrl(v8643Url(a,b))}catch{try{window.open(v8643Url(a,b),'_blank')}catch{}}};
    const _fh8643=v8637FixedHtml;
    v8637FixedHtml=function(){
      let h=_fh8643.apply(this,arguments);const c=v8637Cfg();
      try{
        const box=document.createElement('div');box.innerHTML=h;
        // Editor: Desde / Hasta / Maps
        const nm=box.querySelector('#v8637Name')?.closest('.field');
        if(nm){
          const r=v8637Edit&&v8637Edit!=='new'?c.routes.find(x=>x.id===v8637Edit):null;
          nm.insertAdjacentHTML('afterend',`<div class="field"><label for="v8643From">Desde</label><input id="v8643From" maxlength="80" placeholder="Ej.: Estación Acevedo" value="${esc(r?.from||'')}"></div>
            <div class="field"><label for="v8643To">Hasta</label><input id="v8643To" maxlength="80" placeholder="Ej.: Prebel El Poblado" value="${esc(r?.to||'')}"></div>`);
          box.querySelector('.v8637-days')?.insertAdjacentHTML('beforebegin',`<button type="button" class="secondary" data-v8643-maps style="width:100%;margin:8px 0 2px">🗺️ Ver distancia en Maps (a pie)</button><p class="small" style="margin:2px 0 6px">Escribe Desde y Hasta como los buscarías en Maps; abre la ruta a pie y copias los km en «Distancia». Con los km ya cuenta (a paso normal) aunque no tenga minutos.</p>`);
        }
        // Lista: botón 🗺️ en las que tienen Desde/Hasta, y «min estimados»
        box.querySelectorAll('[data-v8637-edit]').forEach(b=>{const r=c.routes.find(x=>x.id===b.dataset.v8637Edit);if(!r)return;
          if(r.from&&r.to)b.insertAdjacentHTML('beforebegin',`<button type="button" class="secondary mini" data-v8643-go="${esc(r.id)}" aria-label="Ver en Maps">🗺️</button>`);
          if(r.minEst){const s=b.closest('.v8637-route')?.querySelector('.small');if(s)s.innerHTML=s.innerHTML.replace(/(\d+) min/,'≈$1 min (por los km)')}
          if(!(Number(r.min)>0)&&!(Number(r.km)>0)){const s=b.closest('.v8637-route')?.querySelector('.small');if(s)s.innerHTML=s.innerHTML.replace('falta medirla','falta medirla o poner los km')}});
        const miss=V8643_MIAS.filter(m=>!c.routes.some(r=>r.name===m[0]));
        if(!v8637Edit&&miss.length)box.querySelector('#v8637Fixed')?.insertAdjacentHTML('beforeend',`<button type="button" class="primary" data-v8643-mias style="width:100%;margin-top:8px">＋ Crear mis caminatas (metro y gym)</button><p class="small" style="margin:4px 0 0">${miss.map(m=>esc(m[0])).join(' · ')}</p>`);
        box.querySelector('[data-v8637-pair]')?.remove();
        h=box.innerHTML;
      }catch(e){console.error(e)}
      return h;
    };
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest?.('#v8637Fixed'))return;let b;
      if(t.closest('[data-v8643-maps]')){e.preventDefault();e.stopPropagation();const a=($('#v8643From')?.value||'').trim(),z=($('#v8643To')?.value||'').trim();
        if(!a||!z){toast('Escribe Desde y Hasta (como los buscarías en Maps).');return}v8643Open(a+', Medellín',z+', Medellín');return}
      if((b=t.closest('[data-v8643-go]'))){e.preventDefault();e.stopPropagation();const r=v8637Cfg().routes.find(x=>x.id===b.dataset.v8643Go);if(r)v8643Open(r.from+', Medellín',r.to+', Medellín');return}
      if(t.closest('[data-v8643-mias]')){e.preventDefault();e.stopPropagation();const c=v8637Cfg(),s=today();let n=0;
        for(const [name,from,to,days] of V8643_MIAS)if(!c.routes.some(r=>r.name===name)){c.routes.push({id:'r'+uid(),name,from,to,min:'',km:'',days,since:s,samples:[]});n++}
        v8637Changed(`Listo: ${n} caminata${n===1?'':'s'}. Con ✏️ pon en Desde/Hasta tu estación y tu gym, y saca los km con 🗺️.`);return}
      if(t.closest('[data-v8637-save]')){
        const id=v8637Edit,oldMin=id&&id!=='new'?Number(v8637Cfg().routes.find(x=>x.id===id)?.min)||0:0,from=($('#v8643From')?.value||'').trim(),to=($('#v8643To')?.value||'').trim(),before=v8637Cfg().routes.length;
        setTimeout(()=>{try{const c=v8637Cfg(),r=id==='new'?(c.routes.length>before?c.routes[c.routes.length-1]:null):c.routes.find(x=>x.id===id);if(!r)return;
          r.from=from;r.to=to;
          const est=()=>{r.min=Math.max(1,Math.round(Number(r.km)/5*60));r.minEst=true;r.samples=[]};
          if(!(Number(r.min)>0)&&Number(r.km)>0)est();
          else if(r.minEst&&Number(r.min)!==oldMin)delete r.minEst;
          else if(r.minEst&&Number(r.km)>0)est();
          persist(true);try{v8633ApplyGoals()}catch{}v8637RenderFixed()}catch(err){console.error(err)}},0);
      }
      if(t.closest('[data-v8637-stop]')){const c=v8637Cfg(),id=c.meas?.id;setTimeout(()=>{const r=v8637Cfg().routes.find(x=>x.id===id);if(r&&r.minEst){delete r.minEst;persist(true);v8637RenderFixed()}},0)}
    },true);
  }
