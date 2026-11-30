  /* ===================== v8.6.41 · Lo que tengo (despensa), almuerzos en casa y compras por grupos ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8639). Necesita v8633, v8635 y v8639.
  // settings.v8641 = {home:{1..7:{a,c}}, pan:{at:'AAAA-MM-DD', items:[{id,g}]}, lw:{ws,d:{día:idPlato}}}
  //  - home: qué comidas hace en casa (por defecto cena todos los días y almuerzo mié/sáb/dom; el resto es el restaurante).
  //  - pan: lo que tiene comprado, en gramos crudos/como se compra (huevos, arepas, queso: unidades × ug). Se «asienta» al
  //    editarlo: lo que se comieron las comidas del plan desde `at` hasta ayer se descuenta y `at` pasa a hoy.
  //  - lw: plan de almuerzos en casa (mismos platos de V8633_CENAS; presupuesto del 35 % del día).
  // Reemplaza v8633WeekHtml (almuerzo + cena por día, ✅/◐/🛒 según lo que tiene, receta) y v8633ShopHtml (por grupos, sin lo que
  // ya tiene, con «✓ Ya lo compré»). Agrega espinazo, pierna de cerdo y papa criolla a V8633_DB y 3 platos con ellos.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    // Alimentos nuevos (cocidos, por 100 g) y cuánto se compra crudo
    [['espinazo','Espinazo de cerdo (la carne) cocido',250,24,0,17,'P',null,null,0,250],
     ['piernacerdo','Pierna de cerdo cocida',210,27,0,11,'P',null,null,0,250],
     ['papacriolla','Papa criolla cocida',90,2,20,.1,'C','papita',30,0,450]]
      .forEach(a=>{if(!V8633_DB.some(x=>x.id===a[0]))V8633_DB.push({id:a[0],n:a[1],k:a[2],p:a[3],c:a[4],f:a[5],r:a[6],u:a[7]||'',ug:a[8]||0,dg:a[9]||0,mx:a[10]||400})});
    const V8641_RAW={espinazo:[2.5,'g de espinazo con hueso'],piernacerdo:[1.4,'g de pierna de cerdo cruda'],papacriolla:[1,'g de papa criolla'],cerdo:[1.3,'g de cerdo crudo'],res:[1.3,'g de carne cruda'],pescado:[1.2,'g de filete crudo'],pollo:[1.35,'g de pechuga cruda']};
    const v8641Raw=id=>V8641_RAW[id]||V8633_RAW[id]||null;
    const v8641F=id=>{const r=v8641Raw(id);return r?r[0]:1};
    // Platos nuevos (sirven de almuerzo o de cena)
    [{id:'espinazo',n:'Sudado de espinazo con papa criolla y arroz',foods:['espinazo','papacriolla','arroz'],why:'El espinazo da mucho sabor y es barato; el sudado con papa criolla queda como almuerzo de casa.'},
     {id:'cerdocriolla',n:'Pierna de cerdo con papa criolla y ensalada',foods:['piernacerdo','papacriolla','ensalada'],why:'La pierna es de los cortes de cerdo más magros; la papa criolla se hace en la misma freidora.'},
     {id:'cerdoarroz',n:'Cerdo en trozos con arroz y verduras',foods:['piernacerdo','arroz','verduras'],why:'Rinde mucho: 500 g de pierna alcanzan para unas 2 comidas.'}]
      .forEach(x=>{if(!V8633_CENAS.some(y=>y.id===x.id))V8633_CENAS.push(x)});
    try{
      V8635_PREP.espinazo=[1,g=>`≈ ${v8635g(g*2.5)} g de espinazo con hueso (dan ${Math.round(g)} g de carne). Sazona con sal, ajo, comino y color; sofríe con cebolla y tomate, cubre con agua y cocina 35–40 min (olla a presión: 20 min) hasta que la carne se suelte del hueso.`];
      V8635_PREP.piernacerdo=[2,g=>`≈ ${v8635g(g*1.4)} g de pierna de cerdo cruda en trozos o filetes. Sazona (sal, ajo, comino) y freidora a 200 °C 18–20 min, o sartén caliente 6 min por lado.`];
      V8635_PREP.papacriolla=[2,g=>`${Math.round(g)} g de papa criolla lavada, con cáscara: 15 min en agua con sal, o partida a la mitad en la freidora a 200 °C 15–18 min.`];
      V8635_REC.espinazo=G=>[`Sazona ≈ ${v8635g((G.espinazo||0)*2.5)} g de espinazo (sal, ajo, comino, color) y sofríelo 5 min con cebolla y tomate picados.`,`Cubre con agua y cocina 35–40 min (o 20 min en olla a presión). Los últimos 15 min agrega ${Math.round(G.papacriolla||0)} g de papa criolla entera.`,`Mientras, haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Sirve ${Math.round(G.arroz||0)} g de arroz, las papas y pesa ${Math.round(G.espinazo||0)} g de carne ya sin hueso. El caldo del sudado no suma casi nada.`,`Truco: cocina todo el espinazo de una vez; lo que sobre dura 3 días en la nevera.`];
      V8635_REC.cerdocriolla=G=>[`Sazona ≈ ${v8635g((G.piernacerdo||0)*1.4)} g de pierna de cerdo en filetes (sal, ajo, comino).`,`Parte ${Math.round(G.papacriolla||0)} g de papa criolla a la mitad con una cucharadita de aceite y sal.`,`Freidora a 200 °C: la papa 18 min y el cerdo 18–20 min (juntos si caben; vuelta a la mitad).`,`Sirve con la ensalada.`];
      V8635_REC.cerdoarroz=G=>[`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Corta ≈ ${v8635g((G.piernacerdo||0)*1.4)} g de pierna de cerdo en cubos, sazona y dóralos en la sartén 8–10 min con cebolla y ajo.`,`Agrega ${Math.round(G.verduras||0)} g de verduras picadas (zanahoria, habichuela) y cocina 6 min más.`,`Sirve ${Math.round(G.arroz||0)} g de arroz con el cerdo y las verduras.`];
    }catch(e){console.error(e)}

    const V8641_GRP=[
      ['carnes','🥩 Carnes',['pollopierna','pollo','pollomolido','molida','res','cerdo','piernacerdo','espinazo','pescado','costilla','chorizo']],
      ['granos','🌾 Granos y harinas',['arroz','lentejas','frijol','frijolant','pasta','arepa','avena','pan','panint','fideos']],
      ['verduras','🥬 Verduras y tubérculos',['ensalada','verduras','papa','papaaire','papacriolla','yuca','platano','aguacate','caldo']],
    ];
    const v8641Grp=id=>(V8641_GRP.find(g=>g[2].includes(id))||['otros'])[0];
    const V8641_DAYS=[1,2,3,4,5,6,7];
    function v8641Cfg(){
      data.settings=data.settings||{};const c=data.settings.v8641=data.settings.v8641||{};
      if(!c.home){c.home={};V8641_DAYS.forEach(d=>c.home[d]={a:[3,6,7].includes(d),c:true})}
      c.pan=c.pan||{at:today(),items:[]};c.pan.items=c.pan.items||[];
      return c;
    }
    const v8641Name=id=>{const f=v8633Food(id);return f?f.n.replace(/\s*\(.*\)/,'').replace(/\s+cocid[oa]s?$/i,''):id};
    // Plan de almuerzos en casa de la semana
    function v8641Lunch(ws){
      const c=v8641Cfg(),W=v8633WeekPlan();ws=ws||W.ws;
      if(c.lw?.ws===ws&&c.lw.d)return c.lw;
      let seed=(Number(ws.replace(/-/g,''))*7+3)%2147483647;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
      const pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>rnd()-.5),d={};let i=0;
      for(const day of V8641_DAYS){let n=pool[i++%pool.length];if(n===W.d[day])n=pool[i++%pool.length];d[day]=n}
      c.lw={ws,d};try{persist(true)}catch{}
      return c.lw;
    }
    // Comidas en casa de esta semana: [{day,date,type,id}]
    function v8641Slots(){
      const c=v8641Cfg(),W=v8633WeekPlan(),L=v8641Lunch(W.ws),out=[];
      for(const day of V8641_DAYS){const date=addDaysStr(W.ws,day-1),h=c.home[day]||{};
        if(h.a)out.push({day,date,type:'almuerzo',id:L.d[day]});
        if(h.c!==false)out.push({day,date,type:'cena',id:W.d[day]});
      }
      return out;
    }
    function v8641Plan(s){
      if(s.type==='cena')return v8633CenaPlan(s.id,s.date);
      const C=v8633Cena(s.id),G=goals(),K=G.kcal||v8633Calc().kcal,P=G.protein||v8633Calc().protein;
      const B=s.date<=today()?v8633Budget('almuerzo',s.date):{k:Math.round(K*.35),p:Math.round(P*.35)};
      return v8633PlanRows(C.foods.map(id=>({id,g:0})),B);
    }
    // Reparte lo que tiene entre las comidas, en orden (desde pan.at). Devuelve cada comida con lo que le falta y lo que sobra.
    function v8641Alloc(){
      const c=v8641Cfg(),ws=v8633WeekPlan().ws,from=c.pan.at>ws?c.pan.at:ws,left={};
      c.pan.items.forEach(x=>{left[x.id]=(left[x.id]||0)+(Number(x.g)||0)});
      const meals=v8641Slots().filter(s=>s.date>=from).map(s=>{
        const R=v8641Plan(s),cov=[];
        for(const r of R.rows){const f=v8633Food(r.id);if(!f||!(r.g>0))continue;
          const need=r.g*v8641F(r.id),take=Math.min(need,left[r.id]||0);left[r.id]=(left[r.id]||0)-take;
          cov.push({id:r.id,role:f.r,g:r.g,need,take});}
        const main=cov.filter(x=>x.role==='P'||x.role==='C');
        const st=main.every(x=>x.take>=x.need*.9)?'ok':main.some(x=>x.take>0)?'half':'buy';
        return {...s,R,cov,st};
      });
      return {meals,left};
    }
    function v8641Settle(){
      const c=v8641Cfg(),t=today();if(c.pan.at>=t)return;
      const {left}=v8641AllocUntil(t);
      c.pan.items=Object.entries(left).filter(([,g])=>g>4).map(([id,g])=>({id,g:Math.round(g)}));c.pan.at=t;
    }
    function v8641AllocUntil(t){
      const c=v8641Cfg(),ws=v8633WeekPlan().ws,from=c.pan.at>ws?c.pan.at:ws,left={};
      c.pan.items.forEach(x=>{left[x.id]=(left[x.id]||0)+(Number(x.g)||0)});
      for(const s of v8641Slots().filter(s=>s.date>=from&&s.date<t))for(const r of v8641Plan(s).rows){if(!(r.g>0))continue;left[r.id]=Math.max(0,(left[r.id]||0)-r.g*v8641F(r.id))}
      return {left};
    }
    function v8641Amt(id,g){
      const f=v8633Food(id)||{},raw=v8641Raw(id);
      if(id==='caldo')return 'cebolla larga, ajo y cilantro';
      if(id==='sardina')return `${Math.max(1,Math.ceil(g/425))} lata${g>425?'s':''} grande${g>425?'s':''} (425 g)`;
      if(f.ug&&!raw){const n=Math.ceil(g/f.ug-.15);return `${Math.max(1,n)} ${f.u}${n===1?'':(/[aeiou]$/.test(f.u)?'s':'es')}`}
      const lb=['carnes','granos'].includes(v8641Grp(id))&&g>=350?` (≈ ${String(Math.round(g/500*2)/2).replace('.',',')} lb)`:'';
      return `≈ ${v8633R5(g)} ${raw?raw[1]:'g'}${lb}`;
    }
    const v8641Tip=(s,full)=>{
      if(!v8641Cfg().pan.items.length||s.date<today())return '';
      if(s.st==='ok')return `<small class="v8641-st ok">✅ Lo tienes todo</small>`;
      const miss=s.cov.filter(x=>(x.role==='P'||x.role==='C')&&x.take<x.need*.9).map(x=>`${esc(v8641Name(x.id).toLowerCase())}${full?` ${esc(v8641Amt(x.id,x.need-x.take).replace(/^≈ /,''))}`:''}`);
      return `<small class="v8641-st ${s.st}">${s.st==='half'?'🟡 Te falta':'🛒 Comprar'}: ${miss.join(', ')}</small>`;
    };
    // ---------- Semana: almuerzo + cena ----------
    v8633WeekHtml=function(full){
      const t=today(),A=v8641Alloc(),byKey={};A.meals.forEach(m=>byKey[m.date+m.type]=m);
      const rows=v8641Slots().map((s,i,arr)=>{
        const m=byKey[s.date+s.type]||{...s,R:v8641Plan(s),cov:[],st:''},C=v8633Cena(s.id),R=m.R,first=!i||arr[i-1].day!==s.day,al=s.type==='almuerzo';
        const gr=R.rows.map(r=>{const f=v8633Food(r.id);return `${esc(f.n.replace(/\s*\(.*\)$/,''))} ${Math.round(r.g)} g${esc(v8633Units(f,r.g))}`}).join(' · ');
        const G={};R.rows.forEach(r=>G[r.id]=r.g||0);
        const rec=full&&V8635_REC[s.id]?`<div class="v8635-wr"><details class="v8633-why v8635"><summary>👨‍🍳 Receta</summary><div><ol>${V8635_REC[s.id](G).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div></details></div>`:'';
        return `<div class="v8633-wd${s.date===t?' hoy':''}${s.date<t?' past':''}${first?'':' v8641-cont'}"><div class="dn">${first?`${DAY_SHORT[s.day]}<small>${s.date.slice(8)}</small>`:''}</div><div class="ds"><span class="v8641-tp ${al?'a':'c'}">${al?'☀️ Almuerzo':'🌙 Cena'}</span><b>${esc(C.n)}</b><small>~${R.k} kcal · ${R.p} g prot</small>${v8641Tip(m,full)}${full?`<small class="gr">${gr}</small><small class="wy">${esc(C.why)}</small>`:''}</div>
          <div class="bt"><button class="secondary" ${al?`data-v8641-aswap="${s.day}"`:`data-v8633-wswap="${s.day}"`} aria-label="Cambiar">🔄</button><button class="secondary" ${al?`data-v8641-apesar="${s.day}"`:`data-v8633-wpesar="${s.day}"`} aria-label="Pesar">⚖️</button></div>${rec}</div>`}).join('');
      return `${rows||'<p class="small">No marcaste comidas en casa esta semana.</p>'}${v8633Det('__wy','¿Por qué estas comidas?',`<p>Son platos baratos con lo que normalmente hay en casa. Cada uno trae una proteína, un carbohidrato y casi siempre verdura; los gramos salen del 35 % de tu meta del día en el almuerzo y del 30 % en la cena. Los días ya pasados o el de hoy se ajustan con lo que de verdad comiste.</p><p>Solo salen las comidas que haces en casa (las demás son del restaurante); se cambian en «🧺 Lo que tengo» → «🏠 Qué comidas hago en casa».</p>`)}
        <div class="row v8633-act"><button class="secondary" data-v8633-wnew>🔀 Otra semana</button><button class="primary" data-v8633-wshop>🛒 Lista de compras</button></div>`;
    };
    // ---------- Lista de compras por grupos ----------
    function v8641Need(){
      const A=v8641Alloc(),t=today(),tot={};
      for(const m of A.meals){if(m.date<t)continue;for(const x of m.cov){const g=x.need-x.take;if(g>1)tot[x.id]=(tot[x.id]||0)+g}}
      return tot;
    }
    v8633ShopHtml=function(){
      const tot=v8641Need(),has=v8641Cfg().pan.items.length;
      const grp=[...V8641_GRP.map(g=>[g[0],g[1]]),['otros','🥚 Huevos, lácteos y enlatados']].map(([k,n])=>{
        const L=Object.entries(tot).filter(([id])=>v8641Grp(id)===k).sort((a,b)=>b[1]-a[1]).map(([id,g])=>`<div class="v8633-rr"><span>${esc(v8641Name(id))}</span><span>${esc(v8641Amt(id,g))}</span></div>`);
        return L.length?`<h4 class="v8641-gh">${n}</h4><div class="v8633-rl">${L.join('')}</div>`:'';}).join('');
      const nA=v8641Slots().filter(s=>s.date>=today()&&s.type==='almuerzo').length,nC=v8641Slots().filter(s=>s.date>=today()&&s.type==='cena').length;
      return `<p class="small">Lo que falta para ${nA?`${nA} almuerzo${nA===1?'':'s'} y `:''}${nC} cena${nC===1?'':'s'} en casa que quedan esta semana${has?', descontando lo que ya tienes':''}. Desayuno fijo aparte.</p>${grp||'<p class="small">✅ Con lo que tienes te alcanza para todo lo que queda.</p>'}
        ${grp?'<button class="secondary" data-v8641-bought style="width:100%;margin-top:10px">✓ Ya lo compré (pasarlo a «Lo que tengo»)</button>':''}
        <p class="small">Para gastar menos: el huevo por cubeta, el arroz y las lentejas por libra/kilo, la carne en bandeja familiar y la sardina en lata grande.</p>`;
    };
    // ---------- Tarjeta «🧺 Lo que tengo» (pestaña Semana) ----------
    function v8641PanHtml(){
      const c=v8641Cfg(),t=today();
      const items=c.pan.items.map((x,i)=>`<div class="v8633-rr"><span>${esc(v8641Name(x.id))}</span><span>${esc(v8641Unit(x.id)==='g'?`${Math.round(x.g)} g`:v8641Amt(x.id,x.g))} <button class="secondary mini" data-v8641-del="${i}" aria-label="Quitar">✕</button></span></div>`).join('');
      const opts=v8633Foods().filter(f=>'PCV'.includes(f.r)).sort((a,b)=>a.n.localeCompare(b.n)).map(f=>`<option value="${esc(f.id)}">${esc(f.n.replace(/\s*\(.*\)$/,''))}</option>`).join('');
      let cov='';
      if(c.pan.items.length){
        const A=v8641Alloc(),fut=A.meals.filter(m=>m.date>=t),ok=fut.filter(m=>m.st==='ok');
        cov=`<div class="v8641-cov"><b>Con esto cubres ${ok.length} de ${fut.length} comidas:</b>${fut.map(m=>`<div class="v8641-ci ${m.st}"><span>${m.st==='ok'?'✅':m.st==='half'?'🟡':'🛒'} ${DAY_SHORT[m.day]} ${m.type==='almuerzo'?'almuerzo':'cena'}</span><small>${esc(v8633Cena(m.id).n)}</small></div>`).join('')}</div>
          <button class="secondary" data-v8641-fit style="width:100%;margin-top:8px">🧺 Armar la semana con lo que tengo</button>`;
      }
      const home=V8641_DAYS.map(d=>{const h=c.home[d]||{};return `<div class="v8641-hd"><span>${DAY_SHORT[d]}</span><button type="button" class="${h.a?'on':''}" data-v8641-home="${d}:a">☀️ Almuerzo</button><button type="button" class="${h.c!==false?'on':''}" data-v8641-home="${d}:c">🌙 Cena</button></div>`}).join('');
      return `<div class="card v8641-pan"><strong>🧺 Lo que tengo</strong><p class="small">Anota lo que ya compraste (crudo, como viene) y te digo qué comidas cubre y qué te falta.</p>
        ${items?`<div class="v8633-rl">${items}</div>`:'<p class="small">Aún no anotas nada.</p>'}
        <div class="v8641-add"><select id="v8641Sel">${opts}</select><input id="v8641G" type="number" inputmode="decimal" min="0" placeholder="g"><button class="primary" data-v8641-add>＋</button></div>
        <small class="small" id="v8641U">En gramos (crudo). Huevos, arepas y queso: en unidades.</small>
        ${cov}
        <details class="v8633-why"><summary>🏠 Qué comidas hago en casa</summary><div><p class="small">Lo que no marques es del restaurante y no entra en el plan ni en la lista de compras.</p>${home}</div></details>
        <button class="primary" data-v8633-wshop style="width:100%;margin-top:10px">🛒 Lista de compras</button></div>`;
    }
    const v8641Unit=id=>{const f=v8633Food(id);return f&&f.ug&&!v8641Raw(id)?f.u+'s':'g'};
    function v8641Refresh(){try{if($('#v8633w'))v8633RenderWeek()}catch{}try{renderFood()}catch{}}
    document.addEventListener('change',e=>{if(e.target.id==='v8641Sel'){const i=$('#v8641G');if(i)i.placeholder=v8641Unit(e.target.value)}});
    document.addEventListener('click',e=>{
      const t=e.target;let b;
      if((b=t.closest('[data-v8641-aswap]'))){e.preventDefault();e.stopPropagation();
        const day=Number(b.dataset.v8641Aswap),L=v8641Lunch(),W=v8633WeekPlan(),opts=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo'),cur=L.d[day];
        let i=opts.indexOf(cur),n=opts[(i+1)%opts.length];for(let k=1;k<opts.length&&(n===W.d[day]||Object.values(L.d).includes(n));k++)n=opts[(i+1+k)%opts.length];
        L.d[day]=n;persist(true);v8641Refresh();return}
      if((b=t.closest('[data-v8641-apesar]'))){e.preventDefault();e.stopPropagation();
        const day=Number(b.dataset.v8641Apesar),L=v8641Lunch(),dt=addDaysStr(L.ws,day-1);$('#v8633w')?.remove();v8633Week=null;
        v8633Open('almuerzo',null,{date:dt,foods:v8633Cena(L.d[day]).foods,cena:L.d[day]});
        if(v8633St){v8633St.restOff=true;v8633Recalc()}return}
      if((b=t.closest('[data-v8641-home]'))){e.preventDefault();e.stopPropagation();const [d,k]=b.dataset.v8641Home.split(':'),c=v8641Cfg();v8641Settle();
        const h=c.home[d]=c.home[d]||{a:false,c:true};h[k]=k==='c'?h.c===false:!h.a;persist(true);v8641Refresh();
        setTimeout(()=>{const x=$('.v8641-pan details');if(x)x.open=true},0);return}
      if((b=t.closest('[data-v8641-add]'))){e.preventDefault();e.stopPropagation();
        const id=$('#v8641Sel')?.value,n=Number(String($('#v8641G')?.value||'').replace(',','.'));if(!id||!(n>0)){toast('Pon cuánto tienes.');return}
        const f=v8633Food(id),g=f&&f.ug&&!v8641Raw(id)?n*f.ug:n,c=v8641Cfg();v8641Settle();
        const it=c.pan.items.find(x=>x.id===id);if(it)it.g=Math.round(it.g+g);else c.pan.items.push({id,g:Math.round(g)});
        persist(true);v8641Refresh();toast(`${v8641Name(id)} anotado ✓`);return}
      if((b=t.closest('[data-v8641-del]'))){e.preventDefault();e.stopPropagation();const c=v8641Cfg();v8641Settle();c.pan.items.splice(Number(b.dataset.v8641Del),1);persist(true);v8641Refresh();return}
      if((b=t.closest('[data-v8641-bought]'))){e.preventDefault();e.stopPropagation();const tot=v8641Need(),c=v8641Cfg();v8641Settle();
        for(const [id,g] of Object.entries(tot)){if(id==='caldo')continue;const f=v8633Food(id),gg=id==='sardina'?Math.max(1,Math.ceil(g/425))*425:f&&f.ug&&!v8641Raw(id)?Math.max(1,Math.ceil(g/f.ug-.15))*f.ug:v8633R5(g);
          const it=c.pan.items.find(x=>x.id===id);if(it)it.g=Math.round(it.g+gg);else c.pan.items.push({id,g:Math.round(gg)})}
        persist(true);v8641Refresh();toast('Listo: quedó en «Lo que tengo» ✓');return}
      if((b=t.closest('[data-v8641-fit]'))){e.preventDefault();e.stopPropagation();const n=v8641Fit();persist(true);v8641Refresh();
        toast(n?`Cambié ${n} comida${n===1?'':'s'} para usar lo que tienes ✓`:'El plan ya usa lo que tienes');return}
    },true);
    // Arma las comidas que faltan prefiriendo platos que usen lo que tiene (proteína pesa doble)
    function v8641Fit(){
      v8641Settle();
      const c=v8641Cfg(),W=v8633WeekPlan(),L=v8641Lunch(W.ws),t=today(),left={};let n=0;
      c.pan.items.forEach(x=>{left[x.id]=(left[x.id]||0)+(Number(x.g)||0)});
      const score=(s,id)=>{const R=v8641Plan({...s,id});let w=0,h=0;for(const r of R.rows){const f=v8633Food(r.id);if(!f||!(r.g>0)||!'PC'.includes(f.r))continue;const k=f.r==='P'?2:1,need=r.g*v8641F(r.id);w+=k;h+=k*Math.min(1,(left[r.id]||0)/need)}return {sc:w?h/w:0,R}};
      for(const s of v8641Slots().filter(s=>s.date>=t)){
        if(s.id==='caldo')continue;const pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo');
        const cur=score(s,s.id);let best={id:s.id,...cur};
        for(const id of pool){const x=score(s,id);if(x.sc>=.6&&x.sc>best.sc+.25&&(best.id===s.id||x.sc>best.sc))best={id,...x}}
        if(best.id!==s.id){(s.type==='cena'?W.d:L.d)[s.day]=best.id;n++}
        for(const r of best.R.rows)if(r.g>0)left[r.id]=Math.max(0,(left[r.id]||0)-r.g*v8641F(r.id));
      }
      v8633Cfg().week=W;c.lw=L;return n;
    }
    // Comida: la tarjeta de la semana se llama «Comidas de la semana» y «🧺 Lo que tengo» va después
    const _rf8641=renderFood;
    renderFood=function(){
      const r=_rf8641.apply(this,arguments);
      try{
        const host=$('#foodBody'),wk=host?.querySelector('details.v8633-wk');
        if(wk){const s=wk.querySelector('summary strong');if(s)s.textContent='🗓️ Comidas de la semana';
          const d=typeof foodDate!=='undefined'?foodDate:today(),hoy=v8641Slots().filter(x=>x.date===d);
          const sm=wk.querySelector('summary .small');if(sm)sm.textContent=hoy.length?hoy.map(x=>`${x.type==='almuerzo'?'☀️':'🌙'} ${v8633Cena(x.id).n}`).join(' · '):'Hoy no comes en casa';
          if(!host.querySelector('.v8641-pan')){wk.insertAdjacentHTML('afterend',v8641PanHtml());const pc=host.querySelector('.v8641-pan'),on=$('#v8639Tabs .on')?.dataset.v8639Tab;if(pc){pc.dataset.v8639='semana';if(on)pc.classList.toggle('v8639-off',on!=='semana')}}}
      }catch(e){console.error(e)}
      return r;
    };
    const _rw8641=v8633RenderWeek;
    v8633RenderWeek=function(){const r=_rw8641.apply(this,arguments);try{const h=$('#v8633w h2');if(h&&/Cenas de esta semana/.test(h.textContent))h.textContent='🗓️ Comidas de esta semana'}catch{}return r};
    // «Otra semana» también cambia los almuerzos que faltan
    const _wn8641=v8633WeekNew;
    v8633WeekNew=function(){const r=_wn8641.apply(this,arguments);try{const L=v8641Lunch(),t=today(),pool=V8633_CENAS.map(x=>x.id).filter(x=>x!=='caldo').sort(()=>Math.random()-.5);let i=0;for(const day of V8641_DAYS){if(addDaysStr(L.ws,day-1)<t)continue;L.d[day]=pool[i++%pool.length]}persist(true)}catch(e){console.error(e)}return r};
    try{v8641Cfg()}catch{}
    document.head.insertAdjacentHTML('beforeend',`<style id="v8641css">
      .v8641-tp{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:9px;margin-bottom:2px;background:rgba(127,127,127,.15)}
      .v8641-tp.a{color:#f5b942}.v8641-tp.c{color:#8fb3ff}
      .v8633-wd.v8641-cont{border-top:0;padding-top:2px}
      .v8641-st{font-style:normal!important;font-weight:600}.v8641-st.ok{color:var(--green)!important}.v8641-st.half{color:#f5b942!important}.v8641-st.buy{color:#ff8a7a!important}
      .v8641-gh{margin:14px 0 4px;font-size:14px}
      .v8641-add{display:grid;grid-template-columns:1fr 74px 44px;gap:6px;margin-top:10px}.v8641-add select,.v8641-add input{margin:0;min-width:0}.v8641-add button{margin:0;padding:0}
      .v8641-pan .v8633-rr span:last-child{white-space:nowrap}.v8641-pan .v8633-rr button.mini{margin:0 0 0 6px;padding:2px 8px;min-width:0}
      .v8641-cov{margin-top:12px;font-size:13.5px}.v8641-ci{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.18))}
      .v8641-ci small{color:var(--muted);text-align:right}
      .v8641-hd{display:grid;grid-template-columns:40px 1fr 1fr;gap:6px;align-items:center;margin:5px 0}.v8641-hd span{font-weight:700;font-size:13px}
      .v8641-hd button{margin:0;padding:7px 4px;font-size:12.5px;opacity:.55}.v8641-hd button.on{opacity:1;border-color:var(--green);color:var(--green)}
    </style>`);
  }
