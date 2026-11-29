  /* ===================== v8.6.35 · Recetas: cómo preparar cada comida ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8634). Necesita v8633.
  // (1) Pesar (#v8633): debajo de los alimentos, «👨‍🍳 Cómo hacerlo» con la preparación de cada uno para los gramos que salen
  //     (V8635_PREP[id](g) → texto; crudo/compras calculado), en orden de lo que más demora. Si se abrió desde una cena de la
  //     semana (v8633St.cena) muestra la receta completa de esa cena (V8635_REC).
  // (2) Cenas de la semana (#v8633w): cada día trae «👨‍🍳 Receta» con los pasos y las cantidades de ese día.
  // Reemplaza (envolviendo) v8633Html y v8633WeekHtml. No hay claves de datos nuevas.
  const V8635_ON=typeof V8633_ON!=='undefined'&&V8633_ON;
  const v8635g=g=>Math.max(5,Math.round(g/5)*5);
  const v8635T=(g,per)=>{const t=Math.round(g/per*4)/4;return t<=.25?'¼':t===.5?'½':t===.75?'¾':String(t).replace('.25',' ¼').replace('.5',' ½').replace('.75',' ¾')};
  // Orden: 1 = lo que más demora (empieza por ahí)
  const V8635_PREP={
    arroz:[1,g=>`Mide ${v8635g(g/2.8)} g de arroz crudo (≈ ${v8635T(g/2.8,190)} taza) por los ${Math.round(g)} g cocidos. Lávalo, ponlo con el doble de agua, sal y una cucharadita de aceite. Cuando hierva y se seque el agua de encima, tapa y deja a fuego mínimo 15–18 min.`],
    lentejas:[1,g=>`${v8635g(g/2.5)} g de lentejas crudas (no hay que remojarlas): lávalas y ponlas con 3 veces su volumen de agua, cebolla, tomate, ajo, comino y sal. 25–30 min a fuego medio hasta que estén blandas.`],
    frijol:[1,g=>`${v8635g(g/2.3)} g de fríjol crudo: remójalo la noche anterior. En olla a presión con agua que lo cubra 3 dedos, 30–35 min desde que pita. Sal al final.`],
    frijolant:[1,g=>`${v8635g(g/2.3)} g de fríjol crudo: remójalo la noche anterior y cocínalo en olla a presión 30–35 min con un trozo de zanahoria. Al final agrégale hogao (tomate y cebolla sofritos) y sal. Si hay de la olla de la casa, solo pesa los ${Math.round(g)} g.`],
    pasta:[1,g=>`${v8635g(g/2.3)} g de pasta cruda en agua hirviendo con sal, 9–11 min (mira el paquete). Escúrrela.`],
    papa:[1,g=>`Pela y parte ${Math.round(g)} g de papa (≈ ${Math.max(1,Math.round(g/150))} papa${Math.round(g/150)>1?'s':''} mediana${Math.round(g/150)>1?'s':''}) y cocínala en agua con sal 20 min, hasta que el tenedor entre fácil.`],
    papaaire:[1,g=>`Corta ${v8635g(g*1.15)} g de papa cruda en bastones o cascos, échales una cucharadita de aceite, sal y pimienta. Freidora de aire a 200 °C, 18–22 min; sacude la canasta a la mitad.`],
    yuca:[1,g=>`${Math.round(g)} g de yuca pelada en agua con sal, 25–30 min hasta que se abra.`],
    pollopierna:[2,g=>`Compra/separa ≈ ${v8635g(g*1.6)} g de pierna-pernil con hueso (dan ${Math.round(g)} g de carne). Sazona con sal, ajo, comino y color. Freidora de aire a 200 °C, 25 min (dale la vuelta a los 12). Sin aceite: suelta su propia grasa.`],
    pollo:[2,g=>`≈ ${v8635g(g*1.35)} g de pechuga cruda. Ábrela en filetes delgados, sazona (sal, ajo, limón) y a la sartén bien caliente 5–6 min por lado, o freidora a 200 °C 15 min.`],
    pollomolido:[2,g=>`≈ ${v8635g(g*1.3)} g de pollo molido crudo. Sofríe cebolla, tomate y ajo picados 3 min, agrega el pollo y revuelve 8–10 min hasta que suelte. No necesita aceite extra.`],
    molida:[2,g=>`≈ ${v8635g(g*1.3)} g de carne molida cruda. Dórala en la sartén sin aceite (ella suelta grasa), agrega cebolla, tomate, ajo y sal, y cocina 10 min. Escurre la grasa que sobre.`],
    res:[2,g=>`≈ ${v8635g(g*1.3)} g de carne cruda en bistec delgado. Sazona (sal, ajo, pimienta) y a sartén muy caliente 3–4 min por lado.`],
    cerdo:[2,g=>`≈ ${v8635g(g*1.3)} g de lomo/filete crudo. Sazona y a sartén caliente 5 min por lado, o freidora 200 °C 15 min.`],
    pescado:[2,g=>`≈ ${v8635g(g*1.2)} g de filete crudo. Sal y limón, sartén con unas gotas de aceite 4 min por lado.`],
    huevo:[3,g=>`${Math.max(1,Math.round(g/50))} huevo${Math.round(g/50)===1?'':'s'}: al agua hirviendo 9–10 min y luego a agua fría para pelarlos fácil.`],
    huevofrito:[3,g=>`${Math.max(1,Math.round(g/50))} huevo${Math.round(g/50)===1?'':'s'}: sartén antiadherente con 1 cucharadita de aceite a fuego medio; revuelve 2–3 min. Con tomate y cebolla picados se ve más plato sin sumar casi nada.`],
    sardina:[3,g=>`${Math.max(1,Math.round(g/85))} sardina${Math.round(g/85)===1?'':'s'} (≈ ${Math.round(g)} g con su salsa): caliéntalas 3 min en una olla con cebolla picada, o cómelas frías. Lo que sobre de la lata va a la nevera tapado (dura 2 días).`],
    atun:[3,g=>`${v8635T(g,120)} lata${g>130?'s':''} de atún en agua, escurrida. Mézclalo con tomate y cebolla picados y limón.`],
    atunac:[3,g=>`${v8635T(g,120)} lata${g>130?'s':''} de atún en aceite, bien escurrida (el aceite suma calorías).`],
    queso:[3,g=>`${Math.max(1,Math.round(g/30))} tajada${Math.round(g/30)===1?'':'s'} de queso (≈ ${Math.round(g)} g).`],
    mozzarella:[3,g=>`${Math.max(1,Math.round(g/20))} tajada${Math.round(g/20)===1?'':'s'} de mozzarella.`],
    arepa:[3,g=>`${v8635T(g,90)} arepa${g>100?'s':''}: a la sartén o tostadora 3–4 min por lado hasta que dore.`],
    pan:[4,g=>`${Math.max(1,Math.round(g/27))} tajada${Math.round(g/27)===1?'':'s'} de pan, tal cual o tostado.`],
    panint:[4,g=>`${Math.max(1,Math.round(g/28))} tajada${Math.round(g/28)===1?'':'s'} de pan integral, tal cual o tostado.`],
    platano:[2,g=>`${Math.round(g)} g de maduro (≈ ${v8635T(g,180)} plátano) en tajadas: freidora de aire a 190 °C 12–14 min o al horno, sin aceite.`],
    caldo:[1,()=>`Para el caldo: 2 tazas de agua, cebolla larga, ajo, cilantro y sal. Hierve 10 min y ahí cocinas la papa (y el huevo si va adentro).`],
    ensalada:[5,g=>`${Math.round(g)} g de tomate, cebolla y lechuga o repollo picados, con limón y sal.`],
    verduras:[3,g=>`${Math.round(g)} g de zanahoria, habichuela o brócoli picados: al vapor o en poca agua 8–10 min (que queden firmes).`],
    chocolate:[4,()=>`Pastilla de chocolate en 1 taza de agua (o leche): hierve y bate hasta que espume.`],
    avena:[4,g=>`${Math.round(g)} g de avena con agua o leche, 5 min a fuego bajo revolviendo.`],
    leche:[5,g=>`${Math.round(g)} ml de leche (≈ ${v8635T(g,250)} vaso).`],
    whey:[5,g=>`${v8635T(g,30)} scoop en agua o leche, bien batido.`],
    aguacate:[5,g=>`${Math.round(g)} g de aguacate en tajadas (≈ ${v8635T(g,150)} aguacate pequeño).`],
    fideos:[1,()=>`Paquete de fideos: 3 min en agua hirviendo. Usa solo la mitad del sobre de sabor (es casi todo sal).`],
  };
  // Recetas completas de las cenas de la semana. G = gramos por alimento de ese día.
  const V8635_REC={
    arrozhuevo:G=>[`Pon a hacer el arroz (${v8635g((G.arroz||0)/2.8)} g crudo con el doble de agua, sal y una cucharadita de aceite).`,`Mientras, pica tomate y cebolla para la ensalada y un poco más para los huevos.`,`Cuando el arroz esté casi listo, sofríe 1 min tomate y cebolla en una cucharadita de aceite y agrega ${Math.round((G.huevofrito||0)/50)} huevos batidos con sal; revuelve 2–3 min.`,`Sirve ${Math.round(G.arroz||0)} g de arroz, los huevos y la ensalada con limón.`],
    lentejas:G=>[`Lava ${v8635g((G.lentejas||0)/2.5)} g de lentejas y ponlas con 3 veces su volumen de agua, cebolla, tomate, ajo, comino y sal: 25–30 min.`,`Al mismo tiempo haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo) y cocina ${Math.round((G.huevo||0)/50)} huevo${Math.round((G.huevo||0)/50)===1?'':'s'} 10 min.`,`Sirve ${Math.round(G.lentejas||0)} g de lentejas, ${Math.round(G.arroz||0)} g de arroz, el huevo partido encima y ensalada.`,`Truco: haz el doble de lentejas; duran 3 días en la nevera y te sirven para otra cena.`],
    sardina:G=>[`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`En una olla pequeña calienta ${Math.max(1,Math.round((G.sardina||0)/85))} sardinas con su salsa y cebolla picada, 3–4 min.`,`Sirve ${Math.round(G.arroz||0)} g de arroz con las sardinas encima y la ensalada.`,`Lo que sobre de la lata: a un recipiente tapado en la nevera para mañana.`],
    pierna:G=>[`Sazona ≈ ${v8635g((G.pollopierna||0)*1.6)} g de pierna-pernil con hueso: sal, ajo, comino y color.`,`Freidora de aire a 200 °C, 25 min (vuelta a los 12).`,`Corta ${v8635g((G.papaaire||0)*1.15)} g de papa en cascos con una cucharadita de aceite y sal; métela a la freidora cuando saques el pollo, 18–20 min (o juntos si caben).`,`Sirve con la ensalada. Pesa ${Math.round(G.pollopierna||0)} g de carne ya sin hueso.`],
    frijol:G=>[`Fríjoles: si hay de la olla de la casa, sirve ${Math.round(G.frijolant||0)} g. Si no, ${v8635g((G.frijolant||0)/2.3)} g crudos remojados la noche anterior, olla a presión 30–35 min y hogao al final.`,`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Cocina ${Math.round((G.huevo||0)/50)} huevo${Math.round((G.huevo||0)/50)===1?'':'s'} 10 min (o frito con una cucharadita de aceite).`,`Sirve todo junto. El fríjol también da proteína, por eso no van más huevos.`],
    atun:G=>[`Pon agua con sal a hervir y cocina ${v8635g((G.pasta||0)/2.3)} g de pasta 9–11 min.`,`Mientras, en la sartén sofríe tomate, cebolla y ajo picados 4 min con unas gotas de aceite.`,`Agrega ${v8635T(G.atun||0,120)} lata de atún escurrido y la pasta, revuelve 1 min y sal al gusto.`,`Ensalada aparte. Sirve ${Math.round(G.pasta||0)} g de pasta.`],
    molida:G=>[`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo).`,`Dora ≈ ${v8635g((G.molida||0)*1.3)} g de carne molida cruda en la sartén sin aceite; agrega cebolla, tomate, ajo y sal y cocina 10 min. Escurre la grasa que suelte.`,`Agrega las verduras picadas (zanahoria, habichuela) los últimos 6–8 min.`,`Sirve ${Math.round(G.arroz||0)} g de arroz con ${Math.round(G.molida||0)} g de carne (ya cocida).`],
    arepa:G=>[`Asa ${v8635T(G.arepa||0,90)} arepa${(G.arepa||0)>100?'s':''} en la sartén 3–4 min por lado.`,`Revuelve o cocina ${Math.round((G.huevo||0)/50)} huevo${Math.round((G.huevo||0)/50)===1?'':'s'} (cocido o en sartén antiadherente sin aceite).`,`Encima, ${Math.max(1,Math.round((G.queso||0)/30))} tajada${Math.round((G.queso||0)/30)===1?'':'s'} de queso. Listo en 10 min.`],
    caldo:G=>[`Hierve 2 tazas de agua con cebolla larga, ajo, cilantro y sal.`,`Agrega ${Math.round(G.papa||0)} g de papa en cuadros y cocina 15–20 min.`,`Los últimos 3 min, rompe ${Math.round((G.huevo||0)/50)} huevo${Math.round((G.huevo||0)/50)===1?'':'s'} dentro del caldo sin revolver (quedan como huevos pochados) o sírvelos cocidos aparte.`,`Cilantro picado encima.`],
    pollomol:G=>[`Corta ${v8635g((G.papaaire||0)*1.15)} g de papa con una cucharadita de aceite y sal: freidora a 200 °C, 18–22 min.`,`Mientras, sofríe cebolla, tomate y ajo y agrega ≈ ${v8635g((G.pollomolido||0)*1.3)} g de pollo molido crudo; revuelve 8–10 min con sal y comino.`,`Sirve con la ensalada.`],
  };
  function v8635PrepHtml(rows,cena){
    const G={};rows.forEach(r=>{G[r.id]=Number(r.g)||0});
    if(cena&&V8635_REC[cena]){const C=v8633Cena(cena);return `<details class="v8633-why v8635" open><summary>👨‍🍳 Cómo hacer: ${esc(C.n)}</summary><div><ol>${V8635_REC[cena](G).map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="small">Las cantidades crudas salen de los gramos de arriba: si los cambias, la receta cambia.</p></div></details>`}
    const L=rows.map(r=>({r,f:v8633Food(r.id),P:V8635_PREP[r.id]})).filter(x=>x.f&&(Number(x.r.g)||0)>0).sort((a,b)=>(a.P?.[0]||9)-(b.P?.[0]||9));
    if(!L.length)return '';
    return `<details class="v8633-why v8635" data-v8633-ow="__rc"${v8633St?.ow?.__rc?' open':''}><summary>👨‍🍳 Cómo hacerlo (en este orden)</summary><div><ol>${L.map(x=>`<li><b>${esc(x.f.n.replace(/\s*\(.*\)$/,''))}:</b> ${esc(x.P?x.P[1](Number(x.r.g)||0):'Sírvelo tal cual y pésalo.')}</li>`).join('')}</ol><p class="small">Empieza por lo que más demora; mientras se cocina, preparas lo demás.</p></div></details>`;
  }
  if(V8635_ON){
    document.head.insertAdjacentHTML('beforeend',`<style id="v8635css">
      .v8635{margin-top:10px}.v8635>summary{font-size:14px;font-weight:700}.v8635 ol{margin:0;padding-left:20px}.v8635 li{margin-bottom:7px;line-height:1.45}
      .v8635-wr{grid-column:1/-1}.v8635-wr .v8635{margin-top:2px}
    </style>`);
    const _h8635=v8633Html;
    v8633Html=function(){
      const html=_h8635(),S=v8633St;
      if(!S||v8633IsRest(S)||!S.rows.length)return html;
      const rec=v8635PrepHtml(S.rows,S.cena&&v8633Cena(S.cena).foods.every(id=>S.rows.some(r=>r.id===id))?S.cena:null);
      return html.replace('<div class="row v8633-act">',rec+'<div class="row v8633-act">');
    };
    const _w8635=v8633WeekHtml;
    v8633WeekHtml=function(full){
      const html=_w8635(full);if(!full)return html;
      const W=v8633WeekPlan(),box=document.createElement('div');box.innerHTML=html;
      box.querySelectorAll('.v8633-wd').forEach((row,i)=>{
        const day=i+1,d=addDaysStr(W.ws,day-1),id=W.d[day],R=v8633CenaPlan(id,d),G={};R.rows.forEach(r=>{G[r.id]=r.g||0});
        if(!V8635_REC[id])return;
        row.insertAdjacentHTML('beforeend',`<div class="v8635-wr"><details class="v8633-why v8635"><summary>👨‍🍳 Receta</summary><div><ol>${V8635_REC[id](G).map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div></details></div>`);
      });
      return box.innerHTML;
    };
  }
