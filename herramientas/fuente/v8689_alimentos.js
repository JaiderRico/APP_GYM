  /* ===================== v8.6.89 · Lista amplia de alimentos + buscar con la IA ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();`, después de v8688. Necesita v8633 y aiAsk.
  // Valores aproximados por 100 g como se come (cocido si aplica): kcal, proteína, carbohidrato, grasa.
  if(typeof v8633Open==='function'&&V8633_ON){
    const L=`brocoli|Brócoli (broccoli)|35|2.4|7|0.4|V
coliflor|Coliflor cocida|23|1.8|4|0.5|V
zanahoria|Zanahoria|36|0.8|8|0.2|V
habichuela|Habichuela cocida|35|1.9|8|0.3|V
espinaca|Espinaca cocida|23|3|4|0.3|V
lechuga|Lechuga|15|1.4|3|0.2|V
tomate|Tomate|18|0.9|4|0.2|V
pepino|Pepino|15|0.7|4|0.1|V
cebolla|Cebolla|40|1.1|9|0.1|V
repollo|Repollo|25|1.3|6|0.1|V
pimenton|Pimentón|28|1|6|0.3|V
remolacha|Remolacha cocida|44|1.7|10|0.2|V
ahuyama|Ahuyama cocida|30|1|7|0.1|V
calabacin|Calabacín (zucchini)|17|1.2|3|0.3|V
champinon|Champiñones|28|2.5|5|0.4|V
arveja|Arvejas verdes cocidas|84|5.4|16|0.2|C
mazorca|Mazorca / maíz tierno|96|3.4|21|1.5|C
arrozint|Arroz integral cocido|123|2.7|26|1|C
quinua|Quinua cocida|120|4.4|21|1.9|C
pure|Puré de papa (con leche y mantequilla)|110|2|16|4|C
papacasco|Papa en cascos al horno|130|2.6|24|3|C
tajadas|Tajadas de maduro fritas|230|1.3|38|9|C
garbanzo|Garbanzos cocidos|164|8.9|27|2.6|C
blanquillo|Fríjol blanco cocido|139|9.7|25|0.4|C
arepaqueso|Arepa con queso|260|8|34|10|C
almojabana|Almojábana|330|9|40|15|C
bunuelo|Buñuelo|400|9|40|22|C
empanada|Empanada de carne|290|8|30|15|C
panesito|Pan de sal / francés|280|9|55|2|C
galletas|Galletas de soda|430|9|70|12|C
granola|Granola|450|10|65|17|C
pina|Piña|50|0.5|13|0.1|C
naranja|Naranja|47|0.9|12|0.1|C
pera|Pera|57|0.4|15|0.1|C
mango|Mango|60|0.8|15|0.4|C
fresa|Fresas|32|0.7|8|0.3|C
sandia|Sandía|30|0.6|8|0.2|C
melon|Melón|34|0.8|8|0.2|C
guayaba|Guayaba|68|2.6|14|1|C
higado|Hígado de res|175|27|5|5|P
lomocerdo|Chuleta de cerdo (asada)|230|27|0|13|P
chicharron|Chicharrón|540|30|0|46|P
carnedesm|Carne desmechada|220|28|2|11|P
albondigas|Albóndigas de res|230|18|8|14|P
hamburguesa|Carne de hamburguesa|260|24|2|17|P
pechugapl|Pechuga de pollo apanada|260|24|12|13|P
muslopiel|Pollo con piel asado|240|25|0|15|P
salmon|Salmón|208|22|0|13|P
camaron|Camarones cocidos|99|24|0|0.3|P
salchicha|Salchicha|290|12|4|25|F
salchichon|Salchichón|300|14|3|26|F
jamon|Jamón|120|18|2|4|F
mortadela|Mortadela|300|12|3|27|F
morcilla|Morcilla / rellena|300|10|12|23|F
quesocrema|Queso crema|340|6|4|34|G
cuajada|Cuajada|170|13|4|11|P
lecheentera|Leche entera (ml)|61|3.2|4.8|3.3|F
lechedesl|Leche deslactosada (ml)|46|3.2|4.8|1.6|F
kumis|Kumis (ml)|75|2.8|12|1.8|F
yogurbeb|Yogur bebible (ml)|80|2.8|13|1.8|F
cafeleche|Café con leche (ml)|40|2|4|1.6|F
gaseosa|Gaseosa (ml)|42|0|11|0|F
chocoleche|Chocolate con leche (ml)|80|3|11|2.8|F
mantequilla|Mantequilla / margarina|720|0.5|0|80|G
mayonesa|Mayonesa|680|1|1|75|G
salsatom|Salsa de tomate|110|1.2|26|0.2|G
crema|Crema de leche|200|2.5|4|20|G
mani2|Maní|590|25|20|49|G
almendras|Almendras|580|21|22|50|G
bocadillo|Bocadillo de guayaba|300|0.4|75|0.1|F
arequipe|Arequipe|320|6|57|8|F
panela|Panela|380|0.5|95|0|F
azucar|Azúcar|390|0|100|0|F
torta|Torta / ponqué|370|5|52|16|F
helado|Helado|200|3.5|24|11|F
pizza|Pizza (porción)|270|11|33|10|F
papasfritas|Papas a la francesa|310|3.4|41|15|C`;
    const DG={F:60,G:15},ML={lecheentera:250,lechedesl:250,kumis:200,yogurbeb:200,cafeleche:200,gaseosa:300,chocoleche:250};
    const ya=new Set(V8633_DB.map(x=>x.id));
    for(const line of L.split('\n')){
      const [id,n,k,p,c,f,r]=line.split('|');if(ya.has(id))continue;
      V8633_DB.push({id,n,k:+k,p:+p,c:+c,f:+f,r,u:'',ug:0,dg:ML[id]||DG[r]||0,mx:400});
    }

    // Lo que no esté en la lista: la IA estima sus valores, se guarda en «mis alimentos» y entra a la comida.
    let busy=false;
    async function v89Buscar(name){
      if(busy||!name)return;busy=true;
      const b=document.querySelector('[data-v89-ai]');if(b){b.disabled=true;b.textContent='Buscando…'}
      try{
        const a=await aiAsk({json:true,maxTokens:700,
          system:'Eres una tabla de composición de alimentos (USDA e ICBF Colombia). Responde SOLO JSON: {"nombre":string,"kcal":number,"proteina":number,"rol":"P"|"C"|"V"|"G"|"F","porcion":number} con valores por 100 g tal como se come (cocido si aplica). porcion: gramos de una porción normal. rol: P proteína, C acompañante con almidón (arroz, papa, granos, pan), V verdura, G grasa o salsa, F fruta, dulce, bebida o producto de porción fija. Si no es un alimento, {"error":true}.',
          user:name});
        const j=typeof a==='string'?JSON.parse(a.slice(a.indexOf('{'),a.lastIndexOf('}')+1)):a;
        const k=Math.round(Number(j?.kcal)),p=Math.round(Number(j?.proteina)*10)/10||0;
        if(!j||j.error||!(k>0&&k<=900)||p<0||p>100){toast('La IA no reconoció ese alimento. Revisa el nombre.');return}
        const r=['P','C','V','G','F'].includes(j.rol)?j.rol:'C',n=String(j.nombre||name).slice(0,40),id=uid();
        v8633Cfg().mine[id]={n,k,p,r,dg:(r==='F'||r==='G')?Math.min(400,Math.max(5,Math.round(Number(j.porcion)||DG[r]))):0,ia:true};persist(true);
        const S=v8633St;if(S){S.q='';v8633Redist(()=>S.rows.push({id:'m_'+id,g:0}),'m_'+id,'add');v8633Render()}
        toast(`${n}: ${k} kcal y ${p} g de proteína por 100 g (estimado por la IA) ✓`);
      }catch(e){console.error(e);toast('No pude buscar: '+(e.message||'revisa el internet'))}
      finally{busy=false;const x=document.querySelector('[data-v89-ai]');if(x){x.disabled=false;x.textContent='✦ Buscar con la IA'}}
    }
    const _render89=v8633Render;
    v8633Render=function(){
      const r=_render89.apply(this,arguments);
      try{const S=v8633St,q=(S?.q||'').trim(),box=document.querySelector('#v8633 .v8633-add .v8633-chips');
        if(q.length>2&&box&&!document.querySelector('#v8633 [data-v89-ai]')){
          box.insertAdjacentHTML('afterend',`<button type="button" class="secondary" data-v89-ai style="width:100%;margin:8px 0">✦ Buscar «${esc(q)}» con la IA</button>`);
          // si no hay nada parecido, el formulario manual queda cerrado: primero la IA
          if(!box.querySelector('[data-v8633-add]')){const d=document.querySelector('#v8633 .v8633-new');if(d)d.open=false}
        }
      }catch(e){console.error(e)}
      return r;
    };
    document.addEventListener('click',e=>{if(e.target.closest?.('[data-v89-ai]')){e.preventDefault();e.stopPropagation();v89Buscar((v8633St?.q||'').trim())}},true);
  }
