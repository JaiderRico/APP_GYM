  /* ===================== v8.6.98 · Descanso el miércoles y prensa antes que extensión (solo Jaider) ===================== */
  // Va al final, justo antes de `initV7();` (después de v8697). Jaider trabaja desde casa el miércoles: ese día descansa y
  // Pierna A pasa al jueves. En las rutinas de pierna la Prensa va antes que la Extensión de cuádriceps.
  // Cambia el plan base (HYP_PLAN) y, una sola vez (settings.v8698), las rutinas propias de Mis rutinas.
  function v8698Title(t,from,to){return String(t||'').replace(from,to)}
  function v8698Orden(items){
    const p=items.indexOf('Prensa'),e=items.indexOf('Extensión de cuádriceps');
    if(p<0||e<0||p<e)return items;
    const out=items.filter(n=>n!=='Prensa');out.splice(e,0,'Prensa');return out;
  }
  const V8698_DESDE='2026-12-18'; // viernes: antes de esa fecha la semana sigue como estaba
  function v8698Apply(){
    try{
      const st=data.settings,mover=today()>=V8698_DESDE,list=Object.values(data.customRoutines||{}).filter(r=>r&&Array.isArray(r.items));
      let cambio=false;
      // El orden prensa -> extensión aplica de una vez
      if(!st.v8698o){
        if(list.length){try{saveBackupVersion('Antes de poner la prensa primero')}catch{}}
        for(const r of list)r.items=v8698Orden(r.items);
        st.v8698o=true;cambio=true;
      }
      if(mover){
        const a=HYP_PLAN[3],b=HYP_PLAN[4];
        if(a?.items.length&&!b?.items.length){
          HYP_PLAN[3]={title:'Miércoles · Descanso',items:[],prescription:{}};
          HYP_PLAN[4]={...a,title:v8698Title(a.title,'Miércoles','Jueves')};
          cambio=true;
        }
        if(!st.v8698){
          if(list.length){try{saveBackupVersion('Antes de pasar el descanso al miércoles')}catch{}}
          for(const r of list){
            const d=Number(r.day);
            if(d===3){r.day=4;r.title=v8698Title(r.title,'Miércoles','Jueves')}
            else if(d===4){r.day=3;r.title=v8698Title(r.title,'Jueves','Miércoles')}
          }
          st.v8698=true;cambio=true;
        }
      }
      if(cambio){rebuildRoutines();persist(true)}
      return cambio;
    }catch(e){console.error(e);return false}
  }
  if(HYP_ON&&V88_APP==='j'){
    v8698Apply();
    // Si la app quedó abierta desde antes del lunes, se revisa al volver a ella (nunca en pleno entreno)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&flowPhase==='setup'&&!data.settings.v8698&&v8698Apply()){try{renderScreen(document.querySelector('.screen.active')?.id)}catch{}}});
  }

