  /* ===================== v8.6.84 · Porciones pequeñas del restaurante ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8683). Necesita v8633 (V8633_REST) y v8661.
  // Jaider: el almuerzo del restaurante del trabajo viene en porciones pequeñas (arroz ≈ una cucharada de servir ~80 g,
  // fríjoles un plato de sopa pequeño servido a la mitad, carne 60–70 g, maduro ~40 g, 3–4 rebanadas de tomate).
  // Cambia las porciones típicas de V8633_REST (g ya cocidos) y agrega chorizo. «Poquito/Normal/Bien servido» (0,8/1/1,25)
  // se aplica sobre estas porciones. Las comidas ya guardadas conservan sus kcal. Claude las lee en `claude_estado`
  // (`porcionesRestaurante`) para registrar los almuerzos del restaurante con las mismas porciones.
  if(V8661_ON){
    try{
      const G={sopa:200,pollo:90,pescado:100,molida:65,cerdo:70,res:70,frijol:120,lentejas:120,pasta:110,arroz:80,patacon:60,maduro:40,papa:80,yuca:80,arepa:50,ensalada:50,aguacate:30};
      for(const x of V8633_REST)if(G[x.id]!=null)x.g=G[x.id];
      if(!V8633_REST.some(x=>x.id==='chorizo')){
        const i=V8633_REST.findIndex(x=>x.id==='res');
        V8633_REST.splice(i<0?V8633_REST.length:i,0,{id:'chorizo',f:'chorizo',g:25,n:'Chorizo',kw:/chorizo/,grp:'Proteína'});
      }
      window.v8684Rest=()=>V8633_REST.map(x=>({id:x.id,alimento:x.f,n:x.n,g:x.g}));
      const _gas84=gas;
      gas=async function(action,extra){
        if(action==='claude_estado'&&extra&&extra.payload){try{extra.payload.porcionesRestaurante=window.v8684Rest()}catch(e){console.warn('v8684 estado',e)}}
        return _gas84.apply(this,arguments);
      };
    }catch(e){console.error(e)}
  }
