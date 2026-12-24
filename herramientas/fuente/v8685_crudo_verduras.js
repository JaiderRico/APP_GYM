  /* ===================== v8.6.85 · Carne cruda, verduras con nombre y receta escondida ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8684). Necesita v8641, v8664/v8670.
  // Jaider pidió: (1) no mostrar cómo preparar cada comida (ya sabe); la receta queda escondida («¿No sabes cómo hacerlo?»);
  // (2) las carnes en peso CRUDO (desde 8.7.31 también el arroz; la ensalada cruda); (3) que las verduras digan cuáles
  // (brócoli, habichuela…), rotando las de la semana (`v8664Mix`, que pone primero lo que hay en «Lo que tengo»).
  // En v8641 (fuente e index) se editaron: la receta de «Por registrar» (ya no va abierta) y las dos listas de alimentos
  // (fila de «Por registrar» y de la semana), que llaman a `window.v8685Row(id,g,nombre,clave,nombrePrimero)`.
  // Los gramos guardados y las kcal NO cambian (siguen siendo cocidos); es solo cómo se muestran. Pesar sigue en cocido.
  if(V8661_ON){
    try{
      // factor crudo = cocido × f (mismas cifras de V8641_RAW / V8633_RAW)
      const RAW={res:[1.3],cerdo:[1.3],piernacerdo:[1.4],pollo:[1.35],pollomolido:[1.3],molida:[1.3],pescado:[1.2],
        espinazo:[2.5,' con hueso'],pollopierna:[1.6,' con hueso'],arroz:[1/2.8],arrozint:[1/2.8]};
      const r5=g=>Math.max(5,Math.round(g/5)*5);
      const E=s=>(typeof esc==='function'?esc(s):String(s));
      const dayN=key=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(key||'');return m?Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5):0};
      window.v8685Row=function(id,g,name,key,nameFirst){
        try{
          const nm=String(name||'').replace(/\s*\(.*\)$/,'').replace(/\s*cocid[oa]s?\b/i,'').trim();
          const lo=nameFirst?nm:nm.toLowerCase(),put=(n,gg)=>nameFirst?`${E(n)} ${gg} g`:`${gg} g ${E(n.toLowerCase())}`;
          if(RAW[id]){
            return put(`${lo} (crudo${RAW[id][1]||''})`,r5(g*RAW[id][0]));
          }
          if(id==='verduras'&&typeof window.v8664Mix==='function'){
            const L=window.v8664Mix('verduras');if(!L||L.length<2)return null;
            const a=(dayN(key)*2+(/cena/.test(key||'')?1:0))%L.length,P=[L[a],L[(a+1)%L.length]],tot=P.reduce((s,x)=>s+x[1],0)||1;
            return P.map(x=>put(x[0],r5(g*x[1]/tot))).join(' + ');
          }
          if(id==='ensalada'&&typeof window.v8664Mix==='function'){
            const L=window.v8664Mix('ensalada');if(!L||!L.length)return null;
            const tot=L.reduce((s,x)=>s+x[1],0)||1;
            return put('ensalada',r5(g))+' ('+L.map(x=>E(x[0].toLowerCase())+' '+r5(g*x[1]/tot)+' g').join(', ')+')';
          }
        }catch(e){console.warn('v8685Row',e)}
        return null;
      };
    }catch(e){console.error(e)}
  }
