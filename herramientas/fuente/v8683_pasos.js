  /* ===================== v8.6.83 · Pasos del día ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8681).
  // Anotación a mano de los pasos, en una tarjeta debajo del peso (#v8683). No cambia las calorías (su meta es fija).
  // Datos: data.settings.v8683 = {goal:8000, days:{'AAAA-MM-DD':pasos}}. Los respaldos viejos no la tienen: se crea sola.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    const v8683Cfg=()=>{data.settings=data.settings||{};const c=data.settings.v8683=data.settings.v8683||{};c.days=c.days||{};c.goal=c.goal||8000;return c};
    const v8683N=n=>Number(n).toLocaleString('es-CO');
    // Últimos 7 días del calendario (hoy incluido); el promedio cuenta solo los días anotados
    const v8683Week=()=>{const c=v8683Cfg(),out=[];for(let i=0;i<7;i++){const d=new Date(today()+'T12:00:00');d.setDate(d.getDate()-i);const k=d.toLocaleDateString('en-CA');if(c.days[k])out.push([k,c.days[k]])}return out};
    function v8683Fill(){
      const box=$('#v8683Sum');if(!box)return;const c=v8683Cfg(),w=v8683Week();
      const avg=w.length?Math.round(w.reduce((a,x)=>a+x[1],0)/w.length):0;
      box.innerHTML=(w.length?`<p><b>Promedio: ${v8683N(avg)}</b> <span class="small">en ${w.length} ${w.length===1?'día anotado':'días anotados'} (últimos 7) · meta ${v8683N(c.goal)}</span></p>`
        +w.map(([k,n])=>`<div class="v8683-r"><span>${dateLabel(k)}</span><b class="${n>=c.goal?'ok':''}">${v8683N(n)}${n>=c.goal?' ✅':''}</b><button type="button" class="secondary mini" data-v8683-del="${k}" aria-label="Borrar">✕</button></div>`).join('')
        :`<p class="small">Anota los pasos que marque tu celular o reloj. Meta: ${v8683N(c.goal)} al día.</p>`)
        +`<button type="button" class="secondary mini" data-v8683-goal>Cambiar meta</button>`;
    }
    function v8683Mount(){
      if($('#v8683')){v8683Fill();return}
      const card=$('#saveWeight')?.closest('.card');if(!card)return;
      card.insertAdjacentHTML('afterend',`<div class="card" id="v8683"><h3 class="v8683-h">👟 Pasos del día</h3>
        <div class="weight-entry"><div class="field"><label for="v8683Date">Fecha</label><input type="date" id="v8683Date" value="${today()}"></div>
        <div class="field"><label for="v8683Steps">Pasos</label><input type="number" id="v8683Steps" min="1" step="1" inputmode="numeric" placeholder="8000"></div>
        <button type="button" class="primary" id="v8683Save">Guardar</button></div><div id="v8683Sum"></div></div>`);
      v8683Fill();
    }
    document.addEventListener('click',e=>{
      if(e.target.closest?.('#v8683Save')){
        const n=Math.round(Number($('#v8683Steps')?.value)),d=$('#v8683Date')?.value||today();
        if(!n||n<1||n>100000){toast('Escribe un número de pasos válido.');return}
        v8683Cfg().days[d]=n;persist(true);$('#v8683Steps').value='';v8683Fill();toast('Pasos guardados');return;
      }
      const del=e.target.closest?.('[data-v8683-del]');
      if(del){if(confirm('¿Borrar los pasos de ese día?')){delete v8683Cfg().days[del.dataset.v8683Del];persist(true);v8683Fill()}return}
      if(e.target.closest?.('[data-v8683-goal]')){
        const n=Math.round(Number(prompt('Meta de pasos al día',v8683Cfg().goal)));
        if(n>=1000&&n<=50000){v8683Cfg().goal=n;persist(true);v8683Fill()}
      }
    });
    {const _rh8683=renderHome;renderHome=function(){const r=_rh8683.apply(this,arguments);try{v8683Mount()}catch(err){console.error(err)}return r}}
    v8683Mount();setTimeout(v8683Mount,600);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8683css">
      #v8683{margin-top:10px}.v8683-h{margin:0 0 10px}.v8683-r{display:flex;align-items:center;gap:10px;padding:5px 0;border-top:1px solid #ffffff14}
      .v8683-r span{flex:1}.v8683-r b.ok{color:var(--green)}.v8683-r button{margin:0;padding:3px 9px}
    </style>`);
  }
