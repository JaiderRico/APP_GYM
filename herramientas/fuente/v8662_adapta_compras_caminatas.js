  /* ===================== v8.6.62 · Snack anotado sin kcal, compras de la semana que viene y caminatas en días libres ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8661). Necesita v8661 (v8661Api), v8633, v8637 y v8641.
  // (1) Un snack anotado sin kcal («palito de queso», «uvas») ya no cuenta como el 10 % del día (220 kcal): se estima con la lista de
  //     alimentos (cantidad escrita, unidad o porción normal) y, si no se reconoce, V8661_SNK (≈ 80 kcal). Solo dentro de v8633Budget
  //     (se pone y se quita m.kcal/m.protein a la comida mientras se calcula; no se guarda nada).
  // (2) «🛒 Compras de la semana que viene» (en Comidas de la semana y en la lista de compras): vista previa de solo lectura. Corre el
  //     mismo camino que el lunes (v8633WeekPlan → v8641Fit → v8633ShopHtml) sobre COPIAS de settings.v8633/v8641, con la fecha de
  //     hoy cambiada al lunes siguiente (Date falso, persist apagado) y lo restaura todo en un finally. La despensa descuenta lo que
  //     falta de esta semana (el mismo v8641SettleOldWeek del lunes).
  // (3) Días libres (festivo o «No trabajo hoy», v8661): las caminatas fijas son solo Casa→Gym y Gym→Casa si hoy hay entreno en el
  //     plan; si es de descanso, ninguna. Envuelve v8637RoutesOn (gasto del día y metas).
  // (5) Papa en freidora de aire sin aceite: 93 kcal / 100 g (USDA papa horneada; antes 125, que suponía aceite).
  //     Cambia V8633_DB y los objetos ya armados de v8633Food; las comidas guardadas conservan sus kcal.
  // (4) Meta fija: 2200 kcal y 150 g de proteína todos los días, camine o no (modo «manual» una sola vez; se cambia en 🎯 Metas diarias).
  if(V8661_ON){
    try{const c=v8633Cfg();if(!c.v8662fix){c.v8662fix=1;c.mode='manual';data.settings.nutritionGoals={kcal:2200,protein:150};persist(true)}}catch(e){console.error(e)}
    try{for(const L of [typeof V8633_DB!=='undefined'?V8633_DB:[]])for(const f of L)if(f&&f.id==='papaaire'){f.k=93;f.p=2.5;f.c=21;f.f=.1;f.n='Papa en freidora de aire (sin aceite)'}
      const pf=v8633Food('papaaire');if(pf){pf.k=93;pf.p=2.5;pf.c=21;pf.f=.1}}catch(e){console.error(e)}
    const v8662Norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    /* ---------- (1) Estimar kcal de un snack anotado sin kcal ---------- */
    function v8662Est(m){
      const items=(Array.isArray(m.items)&&m.items.length?m.items:String(m.text||'').split(',')).map(x=>String(x).trim()).filter(Boolean);
      const foods=v8633Foods();let k=0,p=0,hit=0;
      for(const it of items){
        const n=v8662Norm(it);
        const f=foods.find(x=>{const w=v8662Norm(x.n).split(/[\s(,\/]+/)[0].replace(/s$/,'');return w.length>=4&&n.includes(w)});
        if(!f)continue;
        const mg=n.match(/(\d+(?:[.,]\d+)?)\s*(?:g|gr|gramos|ml)\b/),mu=n.match(/^(\d+)\s/);
        const g=mg?Number(mg[1].replace(',','.')):(mu?Number(mu[1]):1)*(f.ug||f.dg||100);
        k+=f.k*g/100;p+=f.p*g/100;hit++;
      }
      return hit?{k:Math.round(k),p:Math.round(p*10)/10}:{k:80,p:2};
    }
    const _b8662=v8633Budget;
    v8633Budget=function(type,date,skipId){
      const tmp=[];
      try{for(const m of mealsOn(date||today())){if(m.id===skipId||m.type!=='snack'||Number(m.kcal)>0)continue;const e=v8662Est(m);tmp.push([m,m.kcal,m.protein]);m.kcal=e.k;if(!(Number(m.protein)>0))m.protein=e.p}}catch(e){console.error(e)}
      try{return _b8662.apply(this,arguments)}finally{for(const [m,k,p] of tmp){m.kcal=k;m.protein=p}}
    };

    /* ---------- (2) Compras de la semana que viene ---------- */
    let v8662Next=false;
    function v8662NextHtml(){
      const RD=Date,rp=persist,s33=data.settings.v8633,s41=data.settings.v8641,ws=addDaysStr(weekStartStr(today()),7);
      let html='';
      try{
        data.settings.v8633=structuredClone(s33||{});data.settings.v8641=structuredClone(s41||{});
        const fake=new RD(ws+'T12:00:00').getTime();
        window.Date=class extends RD{constructor(...a){if(a.length===0)super(fake);else super(...a)}static now(){return fake}};
        persist=function(){};
        const sv=window.v8664NextGet?window.v8664NextGet(ws):null;
        if(sv){data.settings.v8633.week={ws,d:{...sv.d}};data.settings.v8641.lw={ws,d:{...sv.l}};data.settings.v8641.opt=ws}
        else if(window.v8664Start)window.v8664Start(ws);
        v8633WeekPlan();if(!sv)v8641Fit();
        if(!sv&&window.v8664NextSet)window.v8664NextSet(ws,data.settings.v8633.week.d,data.settings.v8641.lw?.d||{});
        html=(window.v8664Dishes?window.v8664Dishes(ws):'')+_sh8662();
      }catch(e){console.error(e);html='<p class="small">No pude armar la lista de la semana que viene. Inténtalo el lunes.</p>'}
      finally{window.Date=RD;persist=rp;data.settings.v8633=s33;data.settings.v8641=s41;try{persist(true)}catch{}}
      const box=document.createElement('div');box.innerHTML=html;
      box.querySelectorAll('.v8641-ib,.v8641-swf,[data-v8641-bought],.v8641-hx').forEach(x=>{if(!x.closest('.v8664-nd'))x.remove()});
      box.querySelectorAll('p.small').forEach(x=>{if(/✓ = ya compré|que quedan esta semana|📦 Todo va/.test(x.textContent))x.remove()});
      return `<p class="small">📅 Vista previa de la semana del ${esc(ws.slice(8))}/${esc(ws.slice(5,7))}: lo que habría que comprar para las comidas en casa de esa semana, descontando lo que te sobra de esta. Si no te gustan los platos, toca «🔀 Cambiar platos de esa semana»: el lunes la semana arranca con lo que quede aquí.</p>${box.innerHTML}`;
    }
    const _sh8662=v8633ShopHtml;
    v8633ShopHtml=function(){
      if(v8662Next)return v8662NextHtml()+`<button class="secondary" data-v8662-nextoff style="width:100%;margin-top:10px">‹ Ver la lista de esta semana</button>`;
      return _sh8662.apply(this,arguments)+`<button class="secondary" data-v8662-next style="width:100%;margin-top:10px">📅 Compras de la semana que viene</button>`;
    };
    const _wh8662=v8633WeekHtml;
    v8633WeekHtml=function(){return _wh8662.apply(this,arguments)+`<button class="secondary" data-v8662-next style="width:100%;margin-top:8px">📅 Compras de la semana que viene</button>`};
    const _rw8662=v8633RenderWeek;
    v8633RenderWeek=function(){
      const r=_rw8662.apply(this,arguments);
      try{if(v8662Next){const h=$('#v8633w h2'),s=$('#v8633w .v8633-h .small');if(h)h.textContent='🛒 Compras · semana que viene';if(s)s.textContent='Vista previa'}}catch{}
      return r;
    };
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-v8662-next]')){
        e.preventDefault();e.stopPropagation();v8662Next=true;
        if(!$('#v8633w'))v8633OpenWeek('shop');else{v8633Week.view='shop';v8633RenderWeek()}
        return;
      }
      if(e.target.closest('[data-v8662-nextoff]')){e.preventDefault();e.stopPropagation();v8662Next=false;v8633RenderWeek();return}
      if(e.target.closest('[data-v8633-wclose],[data-v8633-wback]'))v8662Next=false;
    },true);

    /* ---------- (3) Caminatas inteligentes ---------- */
    // Día libre (festivo o «No trabajo hoy»): con entreno → solo Casa→Gym y Gym→Casa; sin entreno → ninguna.
    // Día de trabajo sin entreno (no estaba en el plan, o ya pasó y no hay entreno guardado): la ida al gym y la vuelta a casa
    // desde el gym se cambian por Metro→Casa (mismos minutos y km que Casa→Metro).
    const v8662Gym=d=>{
      const has=(data.workouts||[]).some(w=>w.date===d);
      if(has)return true;
      return d<today()?false:v8637PlanTrain(d);
    };
    const v8662Pt=r=>[v8662Norm(r.from),v8662Norm(r.to),v8662Norm(r.name)];
    const _r8662=v8637RoutesOn;
    v8637RoutesOn=function(d){
      const free=v8661Api.isFree(d),gym=v8662Gym(d);
      if(free){
        if(!gym)return [];
        const c=v8637Cfg(),sk=c.skips[d]||[];
        return c.routes.filter(r=>{
          if(!(Number(r.min)>0)||(r.since&&r.since>d))return false;
          const [f,t,n]=v8662Pt(r);
          return (f==='casa'&&t==='gym')||(f==='gym'&&t==='casa')||(!f&&!t&&/casa.*gym|gym.*casa/.test(n));
        }).map(r=>({r,skip:sk.includes(r.id)}));
      }
      const L=_r8662.apply(this,arguments);
      if(gym)return L;
      try{
        const isG=({r})=>{const [f,t,n]=v8662Pt(r);return f==='gym'||t==='gym'||(!f&&!t&&/gym/.test(n))};
        const hadGym=L.some(isG);
        const out=L.filter(x=>!isG(x));
        if(hadGym){
          const ida=out.find(({r})=>{const [f,t]=v8662Pt(r);return f==='casa'&&t==='metro'});
          if(ida&&!out.some(({r})=>r.id==='auto_metro_casa')){
            const c=v8637Cfg(),sk=c.skips[d]||[];
            out.push({r:{...ida.r,id:'auto_metro_casa',name:'Metro → Casa',from:'Metro',to:'Casa',samples:[]},skip:sk.includes('auto_metro_casa')});
          }
        }
        return out;
      }catch(e){console.error(e);return L}
    };
  }
