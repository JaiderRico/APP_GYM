  /* ===================== v8.7.33 · Hoy no hubo desayuno ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8737). Necesita v8633 y v8721.
  // En Comida → Hoy, la fila «Desayuno» trae «🚫 Hoy no hubo desayuno». Se guarda en `data.mealSkips[fecha]` (la misma clave de v940).
  // Ese día el desayuno sale del reparto: sus kcal y proteína pasan al almuerzo, la cena y el snack. Como las porciones son fijas,
  // Pesar → Almuerzo y Cena dicen qué sumar (tarjeta de v8721). Si después registra un desayuno, la marca no cuenta.
  if(typeof V8661_ON!=='undefined'&&V8661_ON&&V8633_ON){
    const sk=d=>(data.mealSkips&&data.mealSkips[d])||[];
    const sin=d=>sk(d).includes('desayuno')&&!mealsOn(d).some(m=>m.type==='desayuno');
    window.v8738Sin=sin;
    const _b38=v8633Budget;
    v8633Budget=function(type,date,skipId){
      const d=date||today();
      if(type==='desayuno'||!sin(d))return _b38.apply(this,arguments);
      // comida vacía solo mientras se calcula: así el desayuno no queda como pendiente
      const no={id:'v8738no',date:d,type:'desayuno',items:[],text:'',kcal:0.001,protein:0.001};
      data.meals.push(no);
      try{const B=_b38.apply(this,arguments);B.ms=B.ms.filter(m=>m.id!==no.id);return B}
      finally{const i=data.meals.indexOf(no);if(i>=0)data.meals.splice(i,1)}
    };
    const _rf38=renderFood;
    renderFood=function(){
      const r=_rf38.apply(this,arguments);
      try{
        const host=$('#foodBody'),d=foodDate,pc=host?.querySelector('.pend-card');
        const row=pc?.querySelector('[data-meal-tab="desayuno"]')?.closest('.pend-row');
        if(row&&!row.querySelector('[data-v8738]')){
          if(sin(d)){
            row.querySelector('.small').textContent='No hubo: sus calorías van al almuerzo y la cena.';
            row.querySelector('.pend-btns').innerHTML='<button type="button" class="secondary" data-v8738="0">↩ Deshacer</button>';
          }else row.querySelector('.pend-btns').insertAdjacentHTML('beforeend','<button type="button" class="secondary" data-v8738="1">🚫 Hoy no hubo desayuno</button>');
        }
      }catch(e){console.error(e)}
      return r;
    };
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-v8738]');if(!b)return;
      e.preventDefault();e.stopPropagation();
      const d=foodDate,si=b.dataset.v8738==='1';
      if(!data.mealSkips||typeof data.mealSkips!=='object')data.mealSkips={};
      const L=sk(d).filter(x=>x!=='desayuno');if(si)L.push('desayuno');
      if(L.length)data.mealSkips[d]=L;else delete data.mealSkips[d];
      persist(true);renderFood();try{renderToday()}catch{}
      toast(si?'Listo: el desayuno se reparte en las otras comidas ✓':'El desayuno vuelve a contar.');
    },true);
    try{renderFood()}catch{}
  }
