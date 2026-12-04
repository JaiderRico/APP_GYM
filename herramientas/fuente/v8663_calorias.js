  /* ===================== v8.6.63 · Revisión de calorías de la base de alimentos ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8662). Corrige V8633_DB (por 100 g como se come)
  // tras revisar con USDA FoodData Central y etiquetas colombianas (dic 2026). Las comidas ya guardadas conservan sus kcal.
  //  - arepa: 220 → 150 (etiquetas colombianas de arepa de maíz blanco lista: 128–135; algunas marcas secas llegan a 220).
  //  - platano (maduro horno/freidora): 122 → 135 (USDA plátano maduro horneado ≈ 139).
  //  - yuca cocida: 130 → 150 (USDA ≈ 160, tablas UK 130, Australia 151).
  //  - papaaire: 93 (ya en v8662).
  if(V8661_ON){
    try{
      const FIX={arepa:{k:150,p:3,c:32,f:1},platano:{k:135,p:1.3,c:35,f:.3},yuca:{k:150,p:1.3,c:36,f:.3}};
      for(const f of V8633_DB)if(FIX[f.id])Object.assign(f,FIX[f.id]);
    }catch(e){console.error(e)}
  }
