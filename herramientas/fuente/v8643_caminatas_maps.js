  /* ===================== v8.6.43 · Caminatas fijas: Desde/Hasta, Google Maps y las de Jaider ===================== */
  // (8.6.44 veces al día · 8.6.45 km con Maps vía backend v25 · 8.6.46 📍 Mis lugares en settings.v8643.places)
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
    const v8643Open=(a,b)=>{const A=v8643Addr(a)||a,B=v8643Addr(b)||b;a=/medell|bello|envigado|itag|sabaneta|antioquia|colombia/i.test(A)?A:A+', Medellín';b=/medell|bello|envigado|itag|sabaneta|antioquia|colombia/i.test(B)?B:B+', Medellín';try{hypOpenUrl(v8643Url(a,b))}catch{try{window.open(v8643Url(a,b),'_blank')}catch{}}};
    // 8.6.44: veces al día (r.times, por defecto 1): la misma caminata hecha 2 veces cuenta doble en el gasto.
    const v8643T=r=>Math.max(1,Math.min(6,Math.round(Number(r?.times)||1)));
    const _d8643=v8637Day;
    v8637Day=function(d){const D=_d8643.apply(this,arguments);try{const c=v8637Cfg();let fk=0;
      for(const f of D.fixed){const t=v8643T(c.routes.find(x=>x.id===f.id));f.times=t;if(t>1){f.kcal*=t;f.min*=t;if(t>1&&!/×/.test(f.name))f.name+=` ×${t}`}fk+=f.kcal}
      D.tdee=Math.round(D.tdee+fk-D.fk);D.fk=fk}catch(e){console.error(e)}return D};
    // 8.6.45: km automáticos con el backend v25 (walk_km usa el servicio Maps de Apps Script; sin API key en la app).
    // 8.6.46: Mis lugares (settings.v8643.places [{id,name,addr}]): en Desde/Hasta basta el nombre («Casa»); al calcular o
    // abrir Maps se usa la dirección guardada. Al cambiar la dirección de un lugar se recalculan los km de sus caminatas.
    const v8643N0=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    function v8643Cfg(){data.settings=data.settings||{};const c=data.settings.v8643=data.settings.v8643||{};
      if(!Array.isArray(c.places))c.places=['Casa','Metro','Trabajo','Gym'].map(n=>({id:'p'+uid(),name:n,addr:''}));return c}
    const v8643Place=x=>v8643Cfg().places.find(p=>v8643N0(p.name)===v8643N0(x));
    const v8643Addr=x=>{const p=v8643Place(x);return p?(p.addr||''):String(x||'').trim()};
    const v8643City=x=>/medell|bello|envigado|itag|sabaneta|antioquia|colombia/i.test(x)?x:x+', Medellín';
    async function v8643Km(a,z){
      const A=v8643Addr(a),Z=v8643Addr(z);
      if(!A||!Z)throw new Error(`Falta la dirección de «${!A?a:z}» en 📍 Mis lugares.`);
      const j=await gas('walk_km',{from:v8643City(A),to:v8643City(Z)});if(!(Number(j.km)>0))throw new Error('Maps no devolvió la distancia.');return j;
    }
    let v8643PlOpen=false;
    // Lee los campos de Mis lugares; devuelve los nombres (normalizados) cuya dirección cambió
    function v8643ReadPl(){const c=v8643Cfg(),ch=[];
      for(const p of c.places){const n=$(`[data-v8643-pn="${p.id}"]`),a=$(`[data-v8643-pa="${p.id}"]`);if(!n||!a)continue;
        const nn=n.value.trim()||p.name,aa=a.value.trim();if(aa!==(p.addr||'')||nn!==p.name)ch.push(v8643N0(nn),v8643N0(p.name));
        if(nn!==p.name)for(const r of v8637Cfg().routes){if(v8643N0(r.from)===v8643N0(p.name))r.from=nn;if(v8643N0(r.to)===v8643N0(p.name))r.to=nn}
        p.name=nn;p.addr=aa}
      return ch}
    async function v8643CalcAll(L){let ok=0;const bad=[];
      for(const r of L){try{const x=await v8643Km(r.from,r.to);r.km=x.km;if(!(Number(r.min)>0)||r.minEst){r.min=Math.max(1,Math.round(x.km/5*60));r.minEst=true;r.samples=[]}ok++}catch(err){bad.push(r.name)}}
      v8637Changed(ok?`Listo: km de ${ok} caminata${ok===1?'':'s'}${bad.length?`. No pude con: ${bad.join(', ')} (revisa la dirección)`:''}.`:`No pude calcular: ${bad.join(', ')}. Revisa las direcciones en 📍 Mis lugares.`)}
    const _fh8643=v8637FixedHtml;
    v8637FixedHtml=function(){
      let h=_fh8643.apply(this,arguments);const c=v8637Cfg();
      try{
        const box=document.createElement('div');box.innerHTML=h;
        // Editor: Desde / Hasta / Maps
        const nm=box.querySelector('#v8637Name')?.closest('.field');
        if(nm){
          const r=v8637Edit&&v8637Edit!=='new'?c.routes.find(x=>x.id===v8637Edit):null;
          nm.insertAdjacentHTML('afterend',`<div class="field"><label for="v8643From">Desde</label><input id="v8643From" list="v8643PL" maxlength="80" placeholder="Casa, Metro… o una dirección" value="${esc(r?.from||'')}"></div>
            <div class="field"><label for="v8643To">Hasta</label><input id="v8643To" list="v8643PL" maxlength="80" placeholder="Trabajo, Gym… o una dirección" value="${esc(r?.to||'')}"></div>`);
          box.querySelector('#v8637Km')?.closest('.field')?.insertAdjacentHTML('afterend',`<div class="field"><label for="v8643Times">Veces al día</label><input id="v8643Times" type="number" min="1" max="6" inputmode="numeric" value="${v8643T(r)}"></div>`);
          box.querySelector('.v8637-days')?.insertAdjacentHTML('beforebegin',`<div class="row" style="gap:6px;margin:8px 0 2px"><button type="button" class="primary" data-v8643-km style="flex:1">📏 Calcular km con Maps</button><button type="button" class="secondary" data-v8643-maps aria-label="Abrir en Maps">🗺️</button></div><p class="small" style="margin:2px 0 6px" id="v8643Res">En Desde y Hasta pon uno de 📍 Mis lugares (Casa, Metro…) o una dirección, y toca «📏»: pone los km solo. Con los km ya cuenta (a paso normal) aunque no tenga minutos.</p>`);
        }
        // Lista: botón 🗺️ en las que tienen Desde/Hasta, y «min estimados»
        box.querySelectorAll('[data-v8637-edit]').forEach(b=>{const r=c.routes.find(x=>x.id===b.dataset.v8637Edit);if(!r)return;
          const t=v8643T(r),rt=b.closest('.v8637-route'),st=rt?.querySelector('strong'),sm=rt?.querySelector('.small');
          if(t>1&&st)st.insertAdjacentHTML('beforeend',` <span class="v8643-x">×${t} al día</span>`);
          if(sm&&Number(r.min)>0){
            const mn=Number(r.min),kmh=v8637RouteKmh(r),km=Number(r.km)>0?Number(r.km):kmh*mn/60,k=v8637WalkNet(kmh,0,mn,v8637KgOn(today())),dd=(r.days||[]).length;
            sm.innerHTML=`<b>${v8637N(km)} km</b>${Number(r.km)>0?'':' (aprox.)'} · ${r.minEst?'≈':''}${mn} min · ≈${k} kcal${t>1?` cada vez (${k*t} al día)`:''} · ${(r.days||[]).map(i=>V8637_DL[i]).join(' ')||'ningún día'}${dd?`<br>${v8637N(Math.round(km*t*dd*10)/10)} km a la semana${t>1||dd>1?` (${v8637N(km)} × ${t>1?`${t} × `:''}${dd} día${dd===1?'':'s'})`:''}`:''}`;
          }
          if(r.from&&r.to)b.insertAdjacentHTML('beforebegin',`<button type="button" class="secondary mini" data-v8643-go="${esc(r.id)}" aria-label="Ver en Maps">🗺️</button>`);
          if(!(Number(r.min)>0)&&!(Number(r.km)>0)){const s=b.closest('.v8637-route')?.querySelector('.small');if(s)s.innerHTML=s.innerHTML.replace('falta medirla','falta medirla o poner los km')}});
        const P=v8643Cfg().places;
        box.querySelector('#v8637Fixed')?.insertAdjacentHTML('beforeend',`<datalist id="v8643PL">${P.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
          <details class="v8633-why v8643-pl"${v8643PlOpen?' open':''}><summary>📍 Mis lugares (${P.filter(p=>p.addr).length}/${P.length} con dirección)</summary><div>
          <p class="small">Guarda la dirección una vez y en las caminatas solo escribe el nombre. Sirve dirección, estación o lugar como lo buscarías en Maps.</p>
          ${P.map(p=>`<div class="v8643-pr"><input data-v8643-pn="${esc(p.id)}" value="${esc(p.name)}" maxlength="30" aria-label="Nombre"><input data-v8643-pa="${esc(p.id)}" value="${esc(p.addr||'')}" maxlength="150" placeholder="Dirección o lugar"><button type="button" class="secondary mini" data-v8643-pdel="${esc(p.id)}" aria-label="Quitar">✕</button></div>`).join('')}
          <div class="row" style="gap:6px;margin-top:6px"><button type="button" class="secondary" data-v8643-padd style="flex:1">＋ Otro lugar</button><button type="button" class="primary" data-v8643-psave style="flex:1">Guardar lugares</button></div></div></details>`);
        const sinKm=c.routes.filter(r=>r.from&&r.to&&!(Number(r.km)>0)&&v8643Addr(r.from)&&v8643Addr(r.to));
        if(!v8637Edit&&sinKm.length)box.querySelector('#v8637Fixed')?.insertAdjacentHTML('beforeend',`<button type="button" class="secondary" data-v8643-all style="width:100%;margin-top:8px">📏 Calcular los km de ${sinKm.length} caminata${sinKm.length===1?'':'s'} con Maps</button>`);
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
        if(!a||!z){toast('Escribe Desde y Hasta (como los buscarías en Maps).');return}v8643Open(a,z);return}
      if(t.closest('[data-v8643-km]')){e.preventDefault();e.stopPropagation();const a=($('#v8643From')?.value||'').trim(),z=($('#v8643To')?.value||'').trim();
        if(!a||!z){toast('Escribe Desde y Hasta.');return}const res=$('#v8643Res');if(res)res.textContent='Preguntándole a Maps…';
        v8643Km(a,z).then(x=>{const k=$('#v8637Km');if(k)k.value=String(x.km);if(res)res.innerHTML=`✅ <b>${v8637N(x.km)} km</b> a pie (Maps dice ~${x.min} min).<br><small>${esc(x.fromAddr)} → ${esc(x.toAddr)}</small><br>Revisa que sean los lugares correctos y toca Guardar.`})
          .catch(err=>{if(res)res.textContent='⚠️ '+(err.message||err)});return}
      if(t.closest('[data-v8643-padd]')){e.preventDefault();e.stopPropagation();v8643ReadPl();v8643Cfg().places.push({id:'p'+uid(),name:'Lugar',addr:''});v8643PlOpen=true;v8637RenderFixed();return}
      if((b=t.closest('[data-v8643-pdel]'))){e.preventDefault();e.stopPropagation();v8643ReadPl();const c=v8643Cfg();c.places=c.places.filter(p=>p.id!==b.dataset.v8643Pdel);v8643PlOpen=true;persist(true);v8637RenderFixed();return}
      if(t.closest('[data-v8643-psave]')){e.preventDefault();e.stopPropagation();const ch=v8643ReadPl();v8643PlOpen=false;persist(true);
        const c=v8637Cfg(),L=c.routes.filter(r=>(ch.includes(v8643N0(r.from))||ch.includes(v8643N0(r.to)))&&v8643Addr(r.from)&&v8643Addr(r.to));
        if(!L.length){v8637Changed('Lugares guardados ✓');return}
        toast('Lugares guardados. Calculando km con Maps…');v8643CalcAll(L);return}
      if(t.closest('[data-v8643-all]')){e.preventDefault();e.stopPropagation();const c=v8637Cfg(),L=c.routes.filter(r=>r.from&&r.to&&!(Number(r.km)>0));
        v8643CalcAll(L);toast('Preguntándole a Maps…');return}
      if((b=t.closest('[data-v8643-go]'))){e.preventDefault();e.stopPropagation();const r=v8637Cfg().routes.find(x=>x.id===b.dataset.v8643Go);if(r)v8643Open(r.from,r.to);return}
      if(t.closest('[data-v8643-mias]')){e.preventDefault();e.stopPropagation();const c=v8637Cfg(),s=today();let n=0;
        for(const [name,from,to,days] of V8643_MIAS)if(!c.routes.some(r=>r.name===name)){c.routes.push({id:'r'+uid(),name,from,to,min:'',km:'',days,since:s,samples:[]});n++}
        v8637Changed(`Listo: ${n} caminata${n===1?'':'s'}. Con ✏️ pon en Desde/Hasta tu estación y tu gym, y saca los km con 🗺️.`);return}
      if(t.closest('[data-v8637-save]')){
        const times=Math.max(1,Math.min(6,Math.round(Number($('#v8643Times')?.value)||1))),id=v8637Edit,oldMin=id&&id!=='new'?Number(v8637Cfg().routes.find(x=>x.id===id)?.min)||0:0,from=($('#v8643From')?.value||'').trim(),to=($('#v8643To')?.value||'').trim(),before=v8637Cfg().routes.length;
        setTimeout(()=>{try{const c=v8637Cfg(),r=id==='new'?(c.routes.length>before?c.routes[c.routes.length-1]:null):c.routes.find(x=>x.id===id);if(!r)return;
          r.from=from;r.to=to;r.times=times;
          const est=()=>{r.min=Math.max(1,Math.round(Number(r.km)/5*60));r.minEst=true;r.samples=[]};
          if(!(Number(r.min)>0)&&Number(r.km)>0)est();
          else if(r.minEst&&Number(r.min)!==oldMin)delete r.minEst;
          else if(r.minEst&&Number(r.km)>0)est();
          persist(true);try{v8633ApplyGoals()}catch{}v8637RenderFixed()}catch(err){console.error(err)}},0);
      }
      if(t.closest('[data-v8637-stop]')){const c=v8637Cfg(),id=c.meas?.id;setTimeout(()=>{const r=v8637Cfg().routes.find(x=>x.id===id);if(r&&r.minEst){delete r.minEst;persist(true);v8637RenderFixed()}},0)}
    },true);
    document.head.insertAdjacentHTML('beforeend','<style id="v8643css">.v8643-x{font-size:12px;font-weight:700;color:var(--green);margin-left:4px}.v8643-pl{margin-top:12px}.v8643-pr{display:grid;grid-template-columns:84px 1fr 34px;gap:6px;margin:6px 0}.v8643-pr input{margin:0;min-width:0}.v8643-pr button{margin:0;padding:0}</style>');
  }
