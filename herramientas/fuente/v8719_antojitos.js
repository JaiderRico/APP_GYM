  /* ===================== v8.7.21 · Antojitos: ¿cuánto puedo comer de lo que se me antojó? ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();` (después de v8716, antes de v8720). Necesita v8633, v8639, v8677 y v8721 (al usarse).
  // Comida → «🍟 Antojitos»: escribe la comida que quiere hacer («papa con atún en torticas y un poquito de mozzarella adentro»), elige
  // almuerzo o cena, y la app le dice si es viable, cuántos gramos de cada cosa y qué sumar (proteína) para que esa sea SU comida.
  // No es comida fuera del plan. Si escribe cantidades («300 g de papa, 1 lata de atún») las respeta y opina sobre ellas.
  // Los ingredientes los reconoce el teléfono; si algo no lo conoce, le pregunta a la IA. Los gramos SIEMPRE los calcula la app.
  // (8.7.19 era una lista de antojos; quedan como «guardados».) Datos: settings.v8719.items [{id,n,nota?,at,done?,by?}] (textos guardados).
  // 8.7.26 (pedido de Jaider): (a) «Más comida» / «Más proteína» (settings.v8719.modo 'cant'|'prot', por defecto cant): con las mismas kcal, la mayor cantidad
  // de comida: la carne baja hasta cubrir la proteína (85 % de la que le toca), la verdura sube y el acompañante se lleva el resto. (b) «👨‍🍳 Cómo hacerlo»: pasos en
  // el teléfono (`pasosLocal`) y, con internet, receta de la IA con esos mismos gramos (`recetaIA`); queda en items[].rec {t,n,p,tip,gr} para verla después.
  // (c) kcal por 100 g de cada cosa; si el alimento está en la tabla de la app (v8633/v8689) se usan esos valores y no los de la IA. `molidamagra` es nueva.
  // Órdenes de Claude (igual que antes): {"id":"…","tipo":"antojo","accion":"agregar|quitar|comido","nombre":"…","nota":"…"}
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const cfg=()=>{const c=data.settings.v8719=data.settings.v8719||{};if(!Array.isArray(c.items))c.items=[];return c};
    const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
    const find=n=>cfg().items.find(x=>N(x.n)===N(n));
    function add(n,nota,by){
      n=String(n||'').trim().slice(0,200);nota=String(nota||'').trim().slice(0,160);if(!n)return null;
      let it=find(n);
      if(it){if(nota)it.nota=nota;if(it.done){it.done=false;delete it.doneAt}return it}
      it={id:uid(),n,at:today()};if(nota)it.nota=nota;if(by)it.by=by;cfg().items.push(it);return it;
    }
    function list(c){return Array.isArray(c.items)&&c.items.length?c.items:[{nombre:c.nombre||c.n||c.texto,nota:c.nota}]}
    function orden(c){
      const acc=c.accion||'agregar',out=[];
      for(const x of list(c)){
        const nom=String(x.nombre||x.n||x.texto||'').trim();if(!nom)continue;
        if(acc==='agregar'){const it=add(nom,x.nota,'claude');if(it)out.push(it.n)}
        else{const it=find(nom);if(!it){out.push(nom+' (no estaba)');continue}
          if(acc==='quitar'){cfg().items.splice(cfg().items.indexOf(it),1);out.push(it.n)}
          else if(acc==='comido'){it.done=true;it.doneAt=today();out.push(it.n)}
          else throw new Error('acción desconocida: '+acc)}
      }
      if(!out.length)throw new Error('antojo sin nombre');
      return `antojitos (${acc}): ${out.join(', ')}`;
    }
    if(window.v8677Run)window.v8677Run.antojo=orden;
    // ---------- Reconocer ----------
    if(!V8633_DB.some(f=>f.id==='molidamagra')){const b=V8633_DB.find(f=>f.id==='molida');if(b)V8633_DB.push({...b,id:'molidamagra',n:'Carne molida magra (90/10) cocida',k:230,p:28,c:0,f:12})}
    const RAW={molidamagra:1.45,res:1.3,cerdo:1.3,piernacerdo:1.4,pollo:1.35,pollomolido:1.3,molida:1.3,pescado:1.2,espinazo:2.5,pollopierna:1.6,arroz:1/2.8,arrozint:1/2.8}; // arroz: 100 g crudo ≈ 280 g cocido (8.7.31)
    const LATA={atun:156,atunac:156,sardina:200};
    const KW=[['mozzarella',/mozz?arell?a|mozarela|quesillo/],['quesocrema',/queso crema/],['cuajada',/cuajada/],['arepaqueso',/arepas? (con|de) queso/],['atunac',/atun(es)? en aceite/],['atun',/atun/],['sardina',/sardina/],
      ['papacriolla',/criolla/],['pure',/pure\b/],['papasfritas',/papas? (a la )?francesas?|papas? fritas?/],['papaaire',/papas? .*(freidora|airfryer|horno)/],['papa',/papas?\b/],
      ['pataconaire',/patacon|platanos? verdes?/],['platano',/platano|maduro/],['yuca',/yuca/],['arrozint',/arroz integral/],['arroz',/arroz/],['pasta',/pasta|espagueti|macarron/],['lentejas',/lenteja/],['frijolant',/frijol/],['arepa',/arepa/],['avena',/avena/],['panint',/pan integral/],['pan',/\bpan\b/],['mazorca',/mazorca|maiz/],
      ['pollomolido',/pollo molido/],['pollopierna',/pierna de pollo|contramuslo|muslo|alitas?/],['pollo',/pechuga( de pollo)?|(carne de )?\bpollo/],['piernacerdo',/pierna de cerdo|pernil/],['costilla',/costilla/],['chicharron',/chicharron/],['cerdo',/(carne de )?cerdo/],['molidamagra',/(carne )?molida (de res )?(magra|especial|sin grasa)/],['molida',/(carne )?molida( de res| corriente)?/],['hamburguesa',/carne de hamburguesa/],['res',/\bres\b|carne|bistec/],['pescado',/pescado|tilapia|bagre|trucha/],['salmon',/salmon/],['camaron',/camaron/],
      ['huevofrito',/huevos? (frito|revuelto|perico)/],['huevo',/huevo/],['carve',/\bcarve\b|soya/],['salchicha',/salchicha/],['chorizo',/chorizo/],['jamon',/jamon/],['queso',/queso/],
      ['brocoli',/brocoli/],['zanahoria',/zanahoria/],['tomate',/tomate/],['cebolla',/cebolla/],['lechuga',/lechuga/],['pepino',/pepino/],['repollo',/repollo/],['pimenton',/pimenton/],['habichuela',/habichuela/],['arveja',/arveja/],['champinon',/champinon/],['calabacin',/calabacin|zucchini/],['espinaca',/espinaca/],['coliflor',/coliflor/],['ahuyama',/ahuyama|auyama/],['remolacha',/remolacha/],['garbanzo',/garbanzo/],['ensalada',/ensalada/],['verduras',/verdura/],['aguacate',/aguacate|guacamole/],['mantequilla',/mantequilla/],['mayonesa',/mayonesa/],['crema',/crema de leche/],['aceite',/aceite/],['leche',/leche/],['banano',/banano/]];
    // Platos cuyos ingredientes no vienen dichos: eso lo sabe la IA
    const PLATO=/hamburguesa|pizza|perro caliente|salchipapa|lasana|empanada|burrito|taco|sandwich|sanduche|sushi|wrap|quesadilla|pancake|panqueque|crepe|ramen|nugget|ceviche|bandeja|sancocho|croqueta/;
    // Palabras que no son ingredientes
    const FILL=new Set('a al la las lo los el un una unos unas y e o u de del con sin en por para que se me mi le te eso esa ese esto esta este ahi como asi pues tipo quiero quisiera quiera comer comerme hacer hacerme preparar antoja antojo antojaron antoje antojan antojito hoy almuerzo cena comida va hey oye ve creo entonces ademas tambien mas poco poquito poquitico pedacito pedazo trozo trozos bastante algo adentro dentro encima arriba relleno rellena rellenas rellenos torta tortas tortica torticas tortita tortitas bolita bolitas freidora aire airfryer horno asado asada asadas asados sudado frito frita fritas fritos cocido cocida cocidas cocinada plancha sarten sal limon ajo pimienta especias agua lata latas gramo gramos gr g kg libra unidad unidades medio media tajada tajadas cucharada cucharadas y/o unas junto juntos mezclado mezclada mezclar todo rico cosa cosas casero casera puedo podria vaso huevos huevo crudo cruda crudos crudas'.split(' '));
    const NUM={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,media:.5,medio:.5};
    // El mismo alimento en la tabla de la app (no los que puso la IA)
    const deTabla=n=>{const Z=x=>N(x).replace(/ones\b/g,'on').replace(/s\b/g,''),q=Z(n);return q?v8633Foods().find(f=>!f.ia&&!String(f.id).startsWith('m_')&&Z(nm(f))===q)?.id||null:null};
    function qty(c,id){
      const f=v8633Food(id),s=N(c);let m=s.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilos?|gramos?|grs?|g|ml)\b/);
      if(m){let g=Number(m[1].replace(',','.'))*(/^k/.test(m[2])?1000:1);if(RAW[id]&&/crud/.test(s))g/=RAW[id];return g}
      m=s.match(/\b(\d+(?:[.,]\d+)?|un|una|uno|dos|tres|cuatro|cinco|seis|media|medio)\s+(latas?|huevos?|tajadas?|vasos?|lonchas?|cucharadas?|arepas?|chorizos?|salchichas?)\b/);
      if(!m)return 0;
      const n=NUM[m[1]]||Number(m[1].replace(',','.')),u=m[2];
      if(/^lata/.test(u))return LATA[id]?n*LATA[id]:0;
      if(/^huevo/.test(u))return /^huevo/.test(id)?n*50:0;
      if(/^cuchar/.test(u))return n*(f?.r==='G'?13:15);
      if(/^salch/.test(u))return n*45;
      return f?.ug?n*f.ug:/^(tajada|loncha)/.test(u)?n*25:/^vaso/.test(u)?n*250:0;
    }
    function local(text){
      const s=N(text),rows=[],unk=[];
      const parts=s.split(/[,;\n+]|\.(?!\d)|\s+(?:y|e|con|mas|ademas)\s+/).map(x=>x.trim()).filter(Boolean);
      for(const c of parts){
        let rest=c,hit=null;
        for(let i=0;i<4;i++){
          const k=KW.find(([id,rx])=>rx.test(rest)&&v8633Food(id));if(!k)break;
          const id=k[0];hit=id;rest=rest.replace(k[1],' ');
          if(!rows.some(r=>r.id===id))rows.push({id,g:Math.round(qty(c,id))||0,u:qty(c,id)>0});
        }
        const left=rest.replace(/\d+(?:[.,]\d+)?/g,' ').split(/[^a-zñ]+/).filter(w=>w.length>2&&!FILL.has(w)&&!NUM[w]);
        if(!hit&&left.length){
          const f=v8633Foods().find(f=>N(f.n).split(/[^a-zñ]+/)[0]===left[0]||N(f.n)===left.join(' '));
          if(f){if(!rows.some(r=>r.id===f.id)){const g=Math.round(qty(c,f.id));rows.push({id:f.id,g:g||0,u:g>0})}continue}
        }
        unk.push(...left);
      }
      return {rows,unk,plato:PLATO.test(s)};
    }
    async function conIA(text){
      const cat=v8633Foods().map(f=>`${f.id}=${f.n.replace(/\s*\(.*\)$/,'')}`).join('; ');
      const a=await aiAsk({json:true,maxTokens:1200,
        system:`Te dictan una comida casera que alguien quiere hacer (Colombia). Di SOLO sus ingredientes con calorías; no calcules porciones ni opines. Si nombra un plato (hamburguesa, pizza casera…) pon sus ingredientes básicos. No agregues acompañantes que no nombró. Responde SOLO JSON {"items":[{"id":string|null,"nombre":string,"g":number|null,"kcal":number,"proteina":number,"rol":"P"|"C"|"V"|"G"|"F","porcion":number}]}. id: uno de la lista si es el mismo alimento, si no null. g: solo si la persona dijo la cantidad, si no null. kcal y proteina por 100 g como se come. rol: P proteína, C acompañante con almidón, V verdura, G grasa o salsa, F otro de porción fija. porcion: gramos normales por persona. Si no es comida, {"items":[]}. Lista: ${cat}`,
        user:text});
      const j=typeof a==='string'?JSON.parse(a.slice(a.indexOf('{'),a.lastIndexOf('}')+1)):a,rows=[];
      const dijo=/\d|\b(un|una|dos|tres|cuatro|media|medio)\b/.test(N(text));
      for(const x of (Array.isArray(j?.items)?j.items:[]).slice(0,12)){
        let id=x.id&&v8633Food(x.id)?x.id:null;
        if(!id||v8633Food(id)?.ia)id=deTabla(id?v8633Food(id).n:x.nombre)||id;
        if(!id){
          const n=String(x.nombre||'').trim().slice(0,40),k=Math.round(Number(x.kcal)),p=Math.round(Number(x.proteina)*10)/10||0;
          if(!n||!(k>0&&k<=900)||p<0||p>100||p*4>k*1.15)continue;
          const mine=v8633Cfg().mine,old=Object.keys(mine).find(q=>N(mine[q].n)===N(n));
          if(old)id='m_'+old;
          else{const q=uid(),r=['P','C','V','G','F'].includes(x.rol)?x.rol:'F';mine[q]={n,k,p,r,dg:'GF'.includes(r)?Math.min(300,Math.max(5,Math.round(Number(x.porcion)||50))):0,ia:true};id='m_'+q}
        }
        const g=dijo?Math.round(Number(x.g)||0):0;
        if(!rows.some(r=>r.id===id))rows.push({id,g:g>0&&g<1500?g:0,u:g>0&&g<1500});
      }
      return rows;
    }
    // ---------- Calcular ----------
    const r5=g=>Math.max(0,Math.round(g/5)*5);
    const nm=f=>String(f.n).replace(/\s*\(.*\)$/,'').replace(/\s+cocid[oa]s?\b/i,'');
    const POCO=['mozzarella','queso','cuajada','quesocrema'];
    const isTuber=id=>/^(papa|yuca|pure)/.test(id),isEgg=id=>/^huevo/.test(id);
    const modo=()=>cfg().modo==='prot'?'prot':'cant';
    const cls=f=>POCO.includes(f.id)?'poco':isEgg(f.id)?'huevo':f.r==='P'?'prot':f.r==='C'?'carb':f.r==='V'?'veg':'fijo';
    const val=(id,g)=>v8633Of(v8633Food(id),g||0);
    const tot=L=>L.reduce((s,r)=>{const o=val(r.id,r.g);return {k:s.k+o.k,p:s.p+o.p}},{k:0,p:0});
    let st={text:'',type:'',res:null,busy:false,err:'',free:false};
    // Deja en r.g lo que puede comer de cada cosa. u = cantidad que puso él (no se mueve salvo que pida ajustar).
    function calc(){
      const R=st.res;if(!R)return;
      const B=v8633Budget(st.type,foodDate),rows=R.rows;R.B=B;R.extra=[];
      const X=rows.map(r=>({r,f:v8633Food(r.id)})).filter(x=>x.f);X.forEach(x=>{x.c=cls(x.f)});
      const free=X.filter(x=>!x.r.u),of=c=>free.filter(x=>x.c===c);
      const pr=X.filter(x=>x.c==='prot').length||1,metaP=Math.min(60,Math.max(25,B.p));
      for(const x of of('prot')){const id=x.f.id;x.r.g=RAW[id]?Math.round(200/RAW[id]/pr):LATA[id]?(pr===1?LATA[id]:r5(LATA[id]/pr)):id==='carve'?r5(100/pr):r5(Math.min(250,metaP/pr/(x.f.p/100)))}
      for(const x of of('poco'))x.r.g=x.f.id==='quesocrema'?20:30;
      for(const x of of('veg'))x.r.g=Math.round(150/Math.max(1,X.filter(y=>y.c==='veg').length)/10)*10;
      for(const x of of('fijo'))x.r.g=x.f.dg||x.f.ug||(x.f.r==='G'?15:60);
      for(const x of of('huevo')){const o=tot(X.filter(y=>y!==x&&y.c!=='carb').map(y=>y.r));x.r.g=50*Math.min(3,Math.max(1,Math.round((metaP-6-o.p)/6.5)))}
      // el acompañante parte de su porción fija y se mueve para cerrar la comida
      const cs=of('carb');
      const carb=()=>{const left=B.k-tot(R.extra).k-tot(X.filter(x=>!cs.includes(x)).map(x=>x.r)).k;
        for(const x of cs){const base=(isTuber(x.f.id)?300:250)/cs.length;let g=Math.max(0,left)/cs.length/(x.f.k/100);g=Math.min(base*1.15,Math.max(base*.4,g));
          x.r.g=x.f.ug&&!isTuber(x.f.id)?Math.max(1,Math.round(g/x.f.ug))*x.f.ug:r5(g)}};
      // sin una proteína de verdad: se aparta espacio para sumar carne
      const sinP=metaP-tot(X.filter(x=>x.c!=='carb').map(x=>x.r)).p-6;
      if(sinP>=14&&!X.some(x=>x.c==='prot'))R.extra=[{id:'pollo',g:r5(Math.min(185,sinP/.31))}];
      carb();
      // si aun así se pasa, bajan la proteína (hasta la mitad) y lo de porción fija
      let over=tot([...rows,...R.extra]).k-B.k;
      if(over>60)for(const x of [...of('prot'),...of('fijo')]){if(over<=0)break;const g=Math.max(x.r.g*.5,x.r.g-over/(x.f.k/100));over-=(x.r.g-g)*x.f.k/100;x.r.g=r5(g)}
      // Más comida con las mismas kcal: menos de lo que trae muchas kcal por gramo, más verdura y más acompañante
      const pesadas=of('prot').filter(x=>!LATA[x.f.id]&&x.f.id!=='carve'&&cs.length&&x.f.k>Math.max(...cs.map(c=>c.f.k)));
      if(modo()==='cant'){
        const vs=of('veg');for(const x of vs)x.r.g=Math.max(x.r.g,vs.length>1?Math.min(100,r5(350/vs.length)):200);
        if(cs.length){
          const piso=Math.max(30,metaP*.85),libre=()=>{const left=B.k-tot(X.filter(x=>!cs.includes(x)).map(x=>x.r)).k-tot(R.extra).k;
            for(const x of cs){const g=Math.max(0,left)/cs.length/(x.f.k/100),max=(isTuber(x.f.id)?550:400)/cs.length;x.r.g=x.f.ug&&!isTuber(x.f.id)?Math.max(1,Math.floor(Math.min(g,max)/x.f.ug+.15))*x.f.ug:Math.floor(Math.min(g,max)/5)*5}};
          libre();
          for(let v=0;v<40&&pesadas.length;v++){
            if(tot([...rows,...R.extra]).p<=piso+1||!pesadas.some(x=>x.r.g>70))break;
            for(const x of pesadas)if(x.r.g>70)x.r.g-=5/pesadas.length;libre();
          }
          for(const x of pesadas)x.r.g=Math.round(x.r.g);
        }
      }
      // Sin acompañante: el espacio que queda es para arroz (es lo que más le gusta)
      if(modo()==='cant'&&!X.some(x=>x.c==='carb')&&!R.extra.length){const l=B.k-tot(rows).k;if(l>=90)R.extra.push({id:'arroz',g:Math.min(350,Math.floor(l/v8633Food('arroz').k*20)*5)})}
      const T=tot([...rows,...R.extra]),k=B.k-T.k,p=(modo()==='cant'?metaP*.85:metaP)-T.p;
      if(k>=90&&window.v8721Extra)R.extra.push(...window.v8721Extra(rows,k,p>=8&&!R.extra.length?p:0,X.some(x=>x.c==='carb')).filter(x=>x.g>0));
      else if(p>=12&&k>=20){const n=Math.min(3,Math.round(p/6.5),Math.floor(k/78+.5));if(n>0&&!rows.some(r=>isEgg(r.id)))R.extra.push({id:'huevo',g:n*50})}
    }
    function linea(id,g){
      const f=v8633Food(id);g=Math.round(g||0);
      if(/^arroz/.test(id))return `${r5(g*RAW[id])} g crudo (≈ ${g} g cocido)`;
      if(RAW[id])return `${r5(g*RAW[id])} g cruda`;
      if(LATA[id]&&Math.abs(g/LATA[id]-Math.round(g/LATA[id]))<.04)return `${Math.round(g/LATA[id])} lata${g>LATA[id]*1.5?'s':''} (${g} g escurrida)`;
      if(isEgg(id))return `${Math.round(g/50)} unidad${g>74?'es':''}`;
      if(id==='carve')return `${g} g secos`;
      if(id==='arepa'||id==='pan')return `${Math.round(g/f.ug)} ${f.u}${g>f.ug*1.5?'s':''} (${g} g)`;
      return `${g} ${/\(ml\)/.test(f.n)?'ml':'g'}`;
    }
    const comida=()=>String(MEAL_TYPES[st.type]||'comida').toLowerCase();
    function resHtml(){
      const R=st.res;if(!R)return '';const B=R.B,base=tot(R.rows),all=tot([...R.rows,...R.extra]),d=Math.round(all.k-B.k),mios=R.rows.some(r=>r.u);
      const metaP=Math.min(60,Math.max(25,B.p)),q=st.type==='almuerzo'?'tu almuerzo':'tu cena';
      const v=R.unk?.length?['ov','🟡 No estoy seguro','Hay algo que no reconocí, así que la cuenta puede quedar corta.']:d>90?['ov','🟡 Se puede, pero te pasas',`Así son ${d} kcal más de lo que le toca a ${q}.`]
        :all.p<metaP-14?['ov','🟡 Se puede, pero le falta proteína',`Quedaría en ${Math.round(all.p)} g y lo ideal son unos ${Math.round(metaP)} g.`]
        :['ok',`✅ Sí es viable para ${q}`,mios?(R.extra.length?'Tus cantidades te sirven; más abajo está lo que falta.':'Con esas cantidades te cuadra.'):'Usa estas cantidades:'];
      const ya=mealsOn(foodDate).some(m=>m.type===st.type);
      const row=(r,ex)=>{const f=v8633Food(r.id),o=val(r.id,r.g);return `<div class="v8719-row"><div class="v8719-t"><b>${esc(nm(f))}</b><small>${Math.round(o.k)} kcal · ${Math.round(o.p)} g de proteína</small><small>${Math.round(RAW[r.id]?f.k/RAW[r.id]:f.k)} kcal por 100 g${RAW[r.id]?(/^arroz/.test(r.id)?' crudo':' cruda'):''}${f.ia?' · estimado por la IA':''}</small></div><span class="v8719-g">${esc(linea(r.id,r.g))}</span><button type="button" class="secondary mini" data-v8719-x="${esc(r.id)}" data-ex="${ex?1:''}" aria-label="Quitar ${esc(nm(f))}">✕</button></div>`};
      const rest=Math.round(B.remK-all.k),peso=[...R.rows,...R.extra].reduce((n,r)=>n+(r.g||0),0),mol=R.rows.find(r=>r.id==='molida'&&!r.u);
      return `<div class="v8719-res"><div class="v8719-v ${v[0]}"><b>${v[1]}</b><span>${v[2]}</span></div>
        ${mios?'':`<div class="seg2 v8719-s">${[['cant','🍚 Más comida'],['prot','🥩 Más proteína']].map(([k,l])=>`<button type="button" class="${modo()===k?'on':''}" data-v8719-modo="${k}">${l}</button>`).join('')}</div>`}
        ${R.rows.map(r=>row(r)).join('')}
        ${R.extra.length?`<div class="v8719-h">➕ Además, para completar ${q}</div>${R.extra.map(r=>row(r,1)).join('')}`:''}
        <div class="v8719-tot"><b>Total: ${Math.round(all.k)} kcal · ${Math.round(all.p)} g de proteína</b><b>≈ ${Math.round(peso/10)*10} g de comida servida</b><small>A ${q} le tocan ${B.k} kcal. Después de comer esto te quedan ${Math.max(0,rest)} kcal para el resto del día.</small></div>
        ${mol?'<button type="button" class="secondary v8719-w" data-v8719-magra>¿Tu molida es magra? Te cabe más comida</button>':''}
        ${recHtml(R.rec,R.recB)}
        ${R.unk?.length?`<p class="small">No reconocí: ${esc(R.unk.join(', '))}. Si lleva calorías, escríbelo con otro nombre.</p>`:''}
        ${ya?`<p class="small">Ojo: ya tienes ${st.type==='almuerzo'?'un almuerzo':'una cena'} de este día. Si guardas esto, se suma.</p>`:''}
        ${mios&&(d>90||d<-90||v[0]==='ov')?'<button type="button" class="secondary v8719-w" data-v8719-fit>↕ Ajústame las cantidades</button>':''}
        <button type="button" class="primary v8719-w" data-v8719-save>✓ Guardar como ${comida()}</button>
        <button type="button" class="secondary v8719-w" data-v8719-pesar>⚖️ Cambiar los gramos</button></div>`;
    }
    // ---------- Cómo hacerlo ----------
    const todos=()=>{const L=[];for(const r of [...st.res.rows,...st.res.extra]){const x=L.find(y=>y.id===r.id);if(x)x.g+=r.g;else if(r.g>0)L.push({id:r.id,g:r.g})}return L};
    const clave=()=>todos().map(r=>r.id+Math.round(r.g)).join('|')+'|'+N(st.text);
    function pasosLocal(){
      const L=todos(),s=N(st.text),P=[],q=id=>L.find(r=>r.id===id),li=r=>`${linea(r.id,r.g)} de ${nm(v8633Food(r.id)).toLowerCase()}`,junta=A=>A.length>1?A.slice(0,-1).join(', ')+' y '+A.at(-1):A[0];
      const carbs=L.filter(r=>cls(v8633Food(r.id))==='carb'),prot=L.filter(r=>cls(v8633Food(r.id))==='prot'),veg=L.filter(r=>cls(v8633Food(r.id))==='veg'),hue=L.filter(r=>isEgg(r.id)),q2=L.filter(r=>cls(v8633Food(r.id))==='poco'),otros=L.filter(r=>cls(v8633Food(r.id))==='fijo');
      const tub=carbs.find(r=>isTuber(r.id)&&r.id!=='papasfritas'),torta=/tort|croqueta|bolita|bunuel/.test(s)&&tub;
      if(torta){
        const n=Math.max(2,Math.round(tub.g/90)),lat=prot.filter(r=>LATA[r.id]),cr=prot.filter(r=>!LATA[r.id]);
        P.push(`Pela y cocina ${li(tub)} en agua con sal unos 20 min, hasta que el tenedor entre fácil. Escúrrela muy bien, písala y déjala enfriar 10 min: caliente no arma.`);
        for(const r of cr)P.push(prep(r));
        P.push(`Mezcla el puré con ${junta([...lat,...cr].map(r=>nm(v8633Food(r.id)).toLowerCase()+(LATA[r.id]?' bien escurrido':' ya cocinado')).concat('sal, pimienta y ajo'))}.`);
        P.push(`Divide en ${n} partes y arma las tortas${q2.length?`, con ${junta(q2.map(li))} repartido adentro. Ciérralas bien para que no se salga`:''}.`);
        P.push('Freidora de aire a 200 °C, 15 min, dándoles la vuelta a la mitad; o sartén antiadherente 4 min por lado.');
        for(const r of carbs)if(r!==tub)P.push(prep(r));
      }else{
        for(const r of carbs)P.push(prep(r));
        if(veg.length){const crudo=veg.every(r=>/lechuga|tomate|pepino|ensalada|repollo/.test(r.id));P.push(crudo?`Pica ${junta(veg.map(li))} con limón y sal.`:`Pica ${junta(veg.map(li))}. Saltéalas a fuego alto 5–7 min, primero las duras (zanahoria, habichuela) con un chorrito de agua. Resérvalas.`)}
        for(const r of prot)P.push(prep(r));
        if(/arroz/.test(s)&&q('arroz')&&veg.length&&prot.length)P.push('Junta todo en la sartén con el arroz ya hecho, prueba de sal y revuelve 2–3 min.');
      }
      if(torta&&veg.length)P.push(`Aparte, pica ${junta(veg.map(li))} con limón y sal.`);
      for(const r of hue)P.push(prep(r));
      if(q2.length&&!torta)P.push(`Pon encima ${junta(q2.map(li))} y tapa 1–2 min para que se derrita.`);
      if(otros.length)P.push(`Sirve con ${junta(otros.map(li))}.`);
      return {p:P,gr:L.map(li)};
    }
    function prep(r){
      const n=nm(v8633Food(r.id)).toLowerCase();
      if(LATA[r.id])return `Escurre ${linea(r.id,r.g)} de ${n} y mézclalo con limón, sal y pimienta.`;
      if(r.id==='molidamagra'||r.id==='molida')return `Dora ${linea(r.id,r.g)} de ${n} en la sartén caliente, sin aceite, con ajo, sal y pimienta. Desbarátala y cocínala 8–10 min, hasta que no quede nada rosado.`;
      try{const f=V8635_PREP[r.id];if(f)return String(f[1](r.g)).replace(/<[^>]*>/g,' ')}catch{}
      return `Prepara ${linea(r.id,r.g)} de ${n}.`;
    }
    let recT=0;
    async function recetaIA(){
      const R=st.res;if(!R||R.unk?.length&&!R.rows.length)return;const k=clave();if(R.recK===k)return;R.recK=k;R.rec=pasosLocal();
      const it=find(st.text);
      if(it?.rec?.k===k){R.rec=it.rec;return apply()}
      const guarda=()=>{const x=find(st.text)||it;if(x){x.rec={...R.rec,k};persist(true)}};
      if(!aiCfg().key){guarda();return apply()}
      R.recB=true;apply();
      try{
        const L=R.rec.gr,a=await aiAsk({json:true,maxTokens:1100,system:`Eres cocinero casero en Colombia. Explica cómo preparar EXACTAMENTE lo que pide la persona, con los ingredientes y gramos dados (no los cambies ni los sumes distinto). No agregues nada con calorías: solo agua, sal, limón, ajo, hierbas, especias y, si hace falta, unas gotas de aceite. Tiene estufa, sartén antiadherente, olla y freidora de aire. Los ingredientes que no van en el plato ponlos como acompañante. Carnes, pollo y huevo siempre bien cocidos. Pasos cortos y concretos: fuego, temperatura, minutos y cómo saber que ya está. Di los gramos dentro del paso donde se usan. Responde SOLO JSON {"tiempo":string,"pasos":[string],"tip":string}. Entre 4 y 8 pasos, sin numerarlos.`,user:`Quiere: ${st.text}\nIngredientes para una persona: ${L.join('; ')}`});
        const j=typeof a==='string'?JSON.parse(a.slice(a.indexOf('{'),a.lastIndexOf('}')+1)):a,p=(Array.isArray(j?.pasos)?j.pasos:[]).map(x=>String(x?.texto||x||'').replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean).slice(0,10);
        if(p.length>=2&&st.res===R&&R.recK===k)R.rec={t:String(j.tiempo||'').slice(0,40),p:p.map(x=>x.slice(0,500)),tip:String(j.tip||'').slice(0,240),gr:L,ia:true};
      }catch(e){console.warn('antojitos receta',e)}
      R.recB=false;if(st.res===R&&R.recK===k){guarda();apply()}
    }
    const pideRec=()=>{clearTimeout(recT);if(st.res){st.res.rec=pasosLocal();st.res.recB=false;st.res.recK='';recT=setTimeout(recetaIA,900)}};
    const recHtml=(r,b)=>!r?.p?.length?'':`<div class="v8719-rec"><div class="v8719-h">👨‍🍳 Cómo hacerlo${r.t?` <small>· ${esc(r.t)}</small>`:''}</div><ol>${r.p.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${r.tip?`<p class="small">💡 ${esc(r.tip)}</p>`:''}${b?'<p class="small">✦ Afinando la receta para tu plato…</p>':''}</div>`;
    async function calcular(){
      const text=($('#v8719T')?.value||st.text||'').trim();st.text=text;if(!text){toast('Escribe qué quieres comer');return}
      if(st.busy)return;st.err='';st.res=null;
      const L=local(text);let rows=L.rows,unk=[...new Set(L.unk)];
      if(L.plato||unk.length||!rows.length){
        if(aiCfg().key){
          st.busy=true;apply();
          try{const r=await conIA(text);if(r.length){rows=r;unk=[]}}catch(e){console.warn('antojitos IA',e)}
          st.busy=false;
        }
        if(L.plato&&rows===L.rows){st.err='Para ese plato necesito internet. Si no tienes, escríbeme los ingredientes separados por comas.';apply();return}
      }
      if(!rows.length){st.err='No reconocí los ingredientes. Escríbelos separados por comas, por ejemplo: papa, atún, mozzarella.';apply();return}
      st.res={rows,unk,extra:[]};calc();add(text,'');persist(true);st.res.rec=pasosLocal();apply();recetaIA();
      try{$('.v8719-res')?.scrollIntoView({block:'nearest',behavior:'smooth'})}catch{}
    }
    // Pestaña
    let on=false,ver='';
    function cardHtml(){
      if(!st.type){const t=autoMealType(foodDate);st.type=t==='cena'?'cena':t==='almuerzo'?'almuerzo':mealsOn(foodDate).some(m=>m.type==='almuerzo')?'cena':'almuerzo'}
      const L=cfg().items.slice().reverse().slice(0,8);
      return `<div class="card v8719-card" id="v8719Card"><strong>🍟 ¿Qué se te antoja?</strong>
        <p class="small">Escribe lo que quieres hacer y te digo si te sirve de comida, cuánto usar de cada cosa y cómo prepararlo.</p>
        <div class="seg2 v8719-s">${['almuerzo','cena'].map(t=>`<button type="button" class="${st.type===t?'on':''}" data-v8719-type="${t}">${MEAL_TYPES[t]}</button>`).join('')}</div>
        <textarea id="v8719T" rows="3" maxlength="200" placeholder="Ej: torticas de papa con atún y un poquito de mozzarella adentro">${esc(st.text)}</textarea>
        <button type="button" class="primary v8719-w" data-v8719-calc ${st.busy?'disabled':''}>${st.busy?'Pensando…':'¿Cuánto puedo comer y cómo lo hago?'}</button>
        ${st.err?`<p class="v8719-err">${esc(st.err)}</p>`:''}${resHtml()}
        ${L.length?`<div class="v8719-h">Tus antojos</div>${L.map(x=>`<div class="v8719-row"><button type="button" class="v8719-use" data-v8719-use="${esc(x.id)}">${esc(x.n)}</button>${x.rec?.p?`<button type="button" class="secondary mini" data-v8719-ver="${esc(x.id)}" aria-label="Ver la receta">👨‍🍳</button>`:''}<button type="button" class="secondary mini" data-v8719-del="${esc(x.id)}" aria-label="Borrar">✕</button></div>${ver===x.id&&x.rec?.p?`<div class="v8719-old"><p class="small">${esc((x.rec.gr||[]).join(' · '))}</p>${recHtml(x.rec)}</div>`:''}`).join('')}`:''}</div>`;
    }
    function apply(){
      const host=$('#foodBody'),nav=$('#v8639Tabs');if(!host)return;
      $('#v8719Card')?.remove();
      if(nav){
        nav.querySelector('[data-v8719-tab]')?.remove();
        nav.insertAdjacentHTML('beforeend',`<button type="button" role="tab" data-v8719-tab class="${on?'on':''}"><span>🍟</span>Antojitos</button>`);
        if(on)nav.querySelectorAll('[data-v8639-tab]').forEach(b=>b.classList.remove('on'));
      }
      host.classList.toggle('v8719-on',on);
      if(on)host.insertAdjacentHTML('afterbegin',cardHtml());
    }
    const refresh=()=>{if(document.activeElement?.id!=='v8719T')apply()};
    document.addEventListener('input',e=>{if(e.target?.id==='v8719T')st.text=e.target.value},true);
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v8719-tab],[data-v8719-calc],[data-v8719-type],[data-v8719-x],[data-v8719-fit],[data-v8719-save],[data-v8719-pesar],[data-v8719-use],[data-v8719-del],[data-v8719-modo],[data-v8719-magra],[data-v8719-ver],[data-v8639-tab]');if(!t)return;
      if(t.matches('[data-v8639-tab]')){on=false;setTimeout(apply,0);return}   // v8639 ya cambió de pestaña (su escucha va antes)
      e.preventDefault();e.stopPropagation();const D=t.dataset,R=st.res;
      if(t.matches('[data-v8719-tab]')){on=true;apply();try{window.scrollTo(0,0)}catch{}return}
      if(t.matches('[data-v8719-calc]'))return void calcular();
      if(D.v8719Type){st.type=D.v8719Type;calc();pideRec();return apply()}
      if(D.v8719Ver){ver=ver===D.v8719Ver?'':D.v8719Ver;return apply()}
      if(D.v8719Modo){cfg().modo=D.v8719Modo;persist(true);calc();pideRec();return apply()}
      if(D.v8719Use){st.text=cfg().items.find(x=>x.id===D.v8719Use)?.n||'';const i=$('#v8719T');if(i)i.value=st.text;return void calcular()}
      if(D.v8719Del){cfg().items=cfg().items.filter(x=>x.id!==D.v8719Del);persist(true);return apply()}
      if(!R)return;
      if(D.v8719X){
        if(D.ex)R.extra=R.extra.filter(x=>x.id!==D.v8719X);
        else{R.rows=R.rows.filter(x=>x.id!==D.v8719X);if(R.rows.length)calc();else st.res=null}
        pideRec();return apply();
      }
      if(t.matches('[data-v8719-fit]')){R.rows.forEach(r=>{r.u=false});calc();pideRec();return apply()}
      if(t.matches('[data-v8719-magra]')){const m=R.rows.find(r=>r.id==='molida');if(m)m.id='molidamagra';calc();pideRec();return apply()}
      const L=[];for(const r of [...R.rows,...R.extra]){const x=L.find(y=>y.id===r.id);if(x)x.g+=r.g;else if(r.g>0)L.push({id:r.id,g:Math.round(r.g)})}
      if(t.matches('[data-v8719-save]')){
        window.v8677Run.comida({fecha:foodDate,comida:st.type,items:L,nota:'Antojito: '+st.text});delete data.meals[data.meals.length-1].claude;
        const n=MEAL_TYPES[st.type],k=Math.round(tot(L).k);st={text:'',type:'',res:null,busy:false,err:''};
        persist(true);renderFood();try{renderToday()}catch{}toast(`${n} guardado ✓ · ${k} kcal`);return;
      }
      // Pesar con estas cantidades ya puestas
      v8633Open(st.type,null,{date:foodDate,foods:L.map(x=>x.id)});
      const S=v8633St;if(S){S.restOff=true;S.rows=L.map(x=>({...x,manual:true}));S.fix=true;S.recv=null;S.msg='';v8633Recalc()}
    },true);
    const _rf=renderFood;
    renderFood=function(){const r=_rf.apply(this,arguments);try{apply()}catch(err){console.error(err)}return r};
    const _go=go;
    go=function(s){const was=$('#food')?.classList.contains('active');if(s==='food'&&!was){on=false;st.type=''}return _go.apply(this,arguments)};
    // Claude ve la lista
    const _gas=gas;
    gas=async function(action,extra){
      if(action==='claude_estado'&&extra&&extra.payload){try{extra.payload.antojitos=cfg().items.map(x=>({id:x.id,n:x.n,nota:x.nota||undefined,hecho:x.done?true:undefined,desde:x.at}))}catch(err){console.warn('v8719 estado',err)}}
      return _gas.apply(this,arguments);
    };
    window.v8719Api={cfg,add,orden,refresh};
    document.head.insertAdjacentHTML('beforeend',`<style id="v8719css">
      #foodBody.v8719-on>:not(#v8719Card){display:none!important}
      .v8719-card>strong{display:block;margin-bottom:4px;font-size:18px}
      .v8719-card textarea{width:100%;margin:10px 0;font-size:16px;resize:vertical}
      .v8719-w{width:100%;margin:8px 0 0}
      .v8719-err{color:var(--orange,#f59e0b)}
      .v8719-res{margin-top:14px}
      .v8719-v{display:flex;flex-direction:column;gap:3px;padding:11px 13px;border-radius:14px;border:1px solid var(--green);margin-bottom:4px}
      .v8719-v b{font-size:16px}.v8719-v.ov{border-color:var(--orange,#f59e0b)}
      .v8719-h{margin:16px 0 4px;font-weight:700}
      .v8719-g{font-weight:700;text-align:right;max-width:42%}
      .v8719-tot{padding:12px 0;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:3px}.v8719-tot small{color:var(--muted)}
      .v8719-use{flex:1;min-width:0;text-align:left;margin:0;padding:8px 0;background:transparent;border:0;color:var(--text);font-weight:400;overflow-wrap:anywhere}
      #v8639Tabs:has([data-v8719-tab]){grid-template-columns:repeat(4,1fr);gap:6px}
      #v8639Tabs:has([data-v8719-tab]) button{padding-left:4px;padding-right:4px;font-size:13px}
      .v8719-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line,rgba(127,127,127,.18))}
      .v8719-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}
      .v8719-t small{color:var(--muted);font-size:12px}
      .v8719-row .mini{min-width:40px}
      .v8719-rec{margin-top:6px}.v8719-rec ol{margin:6px 0 0;padding-left:24px}.v8719-rec li{margin:0 0 9px;line-height:1.45}.v8719-rec li::marker{color:var(--green);font-weight:800}.v8719-h small{color:var(--muted);font-weight:400}.v8719-old{padding:2px 0 8px}
    </style>`);
  }
