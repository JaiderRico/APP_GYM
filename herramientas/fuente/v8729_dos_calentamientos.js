  /* ===================== v8.7.24 · Máximo dos series de calentamiento ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8728). De tres escalones (45, 65 y 82 %) quedan el primero y el último.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const _ws29=warmupScheme;
    warmupScheme=function(){const w=_ws29.apply(this,arguments);return Array.isArray(w)&&w.length>2?[w[0],w[w.length-1]]:w};
  }
