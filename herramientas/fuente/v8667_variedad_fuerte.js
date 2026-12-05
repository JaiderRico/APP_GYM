  /* ===================== v8.6.67 · Variedad de verdad en la semana que viene ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8666). Necesita v8664/v8665.
  // En 8.6.64 el castigo por repetir era pequeño frente al de «no gastar lo que tienes», y la semana salía con lo de la despensa
  // repetido (cerdo en trozos ×3). Ahora window.v8664Var castiga mucho más: repetir un plato +15 por vez, una misma carne en
  // más de 2 comidas +6 c/u; un mismo animal en más de 4 +5 c/u; sin res en la semana +8, sin pescado/atún/sardina +4. Borra una vez (settings.v8664.v8667) el plan guardado de la semana que viene para
  // que se rearme con estas reglas.
  if(V8661_ON){
    const MEAT=['pollopierna','pollo','pollomolido','molida','res','cerdo','piernacerdo','espinazo','pescado','costilla','chorizo','atun','sardina'];
    const base=window.v8664Var;
    window.v8664Var=function(pick,need){
      let C=base(pick,need);
      const cnt={},mc={};
      for(const id of pick){if(!id)continue;cnt[id]=(cnt[id]||0)+1;
        try{for(const f of v8633Cena(id).foods)if(MEAT.includes(f))mc[f]=(mc[f]||0)+1}catch{}}
      for(const k in cnt)if(cnt[k]>1)C+=(cnt[k]-1)*12; // + los 3 de v8664 = 15
      for(const k in mc)if(mc[k]>2)C+=(mc[k]-2)*6;
      const AN={pollo:['pollopierna','pollo','pollomolido'],cerdo:['cerdo','piernacerdo','espinazo','costilla','chorizo'],res:['res','molida'],mar:['pescado','atun','sardina']},an={};
      for(const k in mc)for(const g in AN)if(AN[g].includes(k))an[g]=(an[g]||0)+mc[k];
      for(const g in an)if(an[g]>4)C+=(an[g]-4)*5;
      if(!an.res)C+=8;if(!an.mar)C+=4;
      return C;
    };
    try{const c=data.settings.v8664=data.settings.v8664||{};if(!c.v8667){c.v8667=1;delete c.next;persist(true)}}catch(e){console.error(e)}
  }
