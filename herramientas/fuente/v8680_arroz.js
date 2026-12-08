  /* ===================== v8.6.80 · Arroz en las comidas ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8679).
  // Jaider ama el arroz y lo quiere siempre (pero con variedad en lo demás). Los platos nuevos (v8664–v8674) traían papa,
  // criolla, maduro o patacón sin arroz y el plan de la semana se quedó casi sin arroz.
  // (1) A cada plato de almuerzo/cena de V8633_CENAS que no lo trae se le agrega 'arroz' a `foods` (menos caldo, arepa y
  //     pasta): el reparto de v8633PlanRows divide las kcal de carbohidrato entre el acompañante y el arroz. El nombre pasa a
  //     «… con papa, arroz y ensalada» (v8641NameOf lo quita si ese día el arroz queda en < 40 g) y la receta empieza con
  //     «Haz el arroz (N g crudo)» (V8635_REC envuelto). Se marca `arroz80:true` en el plato.
  // (2) window.v8664Var envuelto: devuelve el castigo de v8670 por «arroz en más de la mitad» y castiga +3 cada plato sin arroz.
  // (3) Una vez (settings.v8680.ok): borra settings.v8641.adj (gramos fijados sin arroz), settings.v8664.next y opt, para que
  //     el plan se vuelva a ajustar con arroz; y pasa a ensalada lo de «Lo que tengo» que se leyó como pollo por decir
  //     «repollo» (V8641_KW de v8641 ahora usa /(?<!re)pollo/).
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    try{
      const SIN=new Set(['caldo','arepa','atun','molidapasta']);
      const v80Nombre=n=>{n=String(n||'');if(/arroz/i.test(n))return n;const i=n.lastIndexOf(' y ');return i>0?n.slice(0,i)+', arroz'+n.slice(i):n+' y arroz'};
      for(const C of V8633_CENAS){
        if(!C||!Array.isArray(C.foods)||SIN.has(C.id)||C.foods.includes('arroz')||C.foods.includes('pasta'))continue;
        const i=C.foods.findIndex(f=>{const x=v8633Food(f);return x&&x.r==='C'});
        if(i<0)continue;
        C.foods.splice(i+1,0,'arroz');C.n=v80Nombre(C.n);C.arroz80=true;
        const rec=V8635_REC[C.id];
        if(typeof rec==='function')V8635_REC[C.id]=G=>{const out=rec(G)||[];if((G&&G.arroz||0)>0&&!out.some(x=>/arroz/i.test(x)))out.unshift(`Haz el arroz (${v8635g((G.arroz||0)/2.8)} g crudo); sirve ${Math.round(G.arroz)} g.`);return out};
      }
    }catch(e){console.error(e)}
    try{
      const base=window.v8664Var;
      window.v8664Var=function(pick,need){
        let C=base?base(pick,need):0;
        try{
          const ids=pick.filter(Boolean);let a=0,sin=0;
          for(const id of ids){const fs=v8633Cena(id).foods;if(fs.includes('arroz'))a++;else if(id!=='caldo')sin++}
          const h=Math.ceil(ids.length/2);if(a>h)C-=(a-h)*2; // quita el castigo de v8670
          C+=sin*3;
        }catch(e){console.error(e)}
        return C;
      };
    }catch(e){console.error(e)}
    try{
      const s=data.settings;s.v8680=s.v8680&&typeof s.v8680==='object'?s.v8680:{};
      if(!s.v8680.ok){
        if(s.v8641&&typeof s.v8641==='object'){
          delete s.v8641.adj;delete s.v8641.opt;
          for(const x of (s.v8641.pan&&s.v8641.pan.items)||[])if(x&&x.id==='pollo'&&/repollo/i.test(x.t||'')&&!/pechuga|(^|[^e])pollo/i.test(String(x.t||'').replace(/repollo/ig,'')))x.id='ensalada';
        }
        if(s.v8664&&typeof s.v8664==='object')delete s.v8664.next;
        s.v8680.ok=1;
        persist(true);
      }
    }catch(e){console.error(e)}
  }
