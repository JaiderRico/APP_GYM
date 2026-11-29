  /* ===================== v8.6.34 · Sin aviso de exportar respaldo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8633). Jaider pidió quitar el aviso «Hace N días
  // que no exportas un respaldo» (tarjeta #backupNag y botón 💾 #backupTop) porque su progreso ya se guarda solo en la nube.
  // Exportar a mano sigue en Ajustes → Datos. (Comida desde el lunes 2026-11-30: está en v8626, V8634_FOOD_DESDE.)
  const V8634_ON=!(typeof MP_PUBLICA!=='undefined'&&MP_PUBLICA)&&(typeof V88_APP==='undefined'||V88_APP==='j');
  if(V8634_ON){
    renderBackupNag=function(){const b=$('#backupTop');if(b){b.classList.add('hidden');b.classList.remove('nag')}const h=$('#backupNag');if(h)h.innerHTML=''};
    try{renderBackupNag()}catch{}
  }
