  /* ===================== v8.6.59 · La rutina carga en el orden de la rutina ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8643).
  // Antes, al cargar una rutina se usaba data.settings.routineOrder[día], que se reescribía al empezar y al terminar cada
  // entreno con el orden en que hizo los ejercicios (p. ej. Aductores antes por máquina ocupada), así que la semana
  // siguiente salía ese orden y no el de la rutina. Ahora manda SIEMPRE el orden de la rutina (Mis rutinas / Mi semana).
  // Subir/Bajar antes de empezar o «Hacer ahora» solo cambian esa sesión. routineOrder se deja en los datos (no se usa).
  orderByRoutine=function(items){return Array.isArray(items)?items.slice():items};
  saveRoutineOrder=function(){};
