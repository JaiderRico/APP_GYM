  /* ===================== v8.7.26 · Crear y editar rutinas, de nuevo desde cero ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8730). Reemplaza `renderRoutineModal` (menos la vista de IA) y
  // `saveRoutineDraft`; sigue usando `rDraft`/`routineView` ('list' | 'edit' | 'add' | 'ai') y guarda en `data.customRoutines` igual que siempre.
  // - Lista por días de la semana, con «▶ Usar», duplicar y borrar con Deshacer. - Editor: días en botones, series con − y ＋, reps y RIR en botones,
  //   arrastrar por ≡ para ordenar, cambiar un ejercicio por otro y agregar varios seguidos con buscador y músculos.
  // - Lo que se está editando se guarda solo en `localStorage mp_rdraft_v1`: si se cierra sin guardar, la lista ofrece seguir.
  // - Súper series: `customRoutines[id].ss {ejercicio: grupo}` (siempre seguidos en la lista). Al cargar la rutina pasan a `draft[].superset` (marca `ssR`; si las
  //   separa en el entreno, se respeta). Con `ss` guardado manda eso y no la pareja automática Prensa + Pantorrilla de v8714 (que el editor muestra ya unida).
  // Arreglos: (a) dos rutinas con el mismo día: la app solo cargaba una y la otra «desaparecía»; ahora la otra queda sin día. (b) El descanso elegido se
  // subía solo a 3 min; ahora va a `settings.restCustom` (vale para ese ejercicio en todas). (c) `prescription[n].mano=true` = reps/RIR puestos a mano:
  // v8730 ya no los pisa.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const KEY='mp_rdraft_v1',DS=['','L','M','M','J','V','S','D'],PRE=/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s*[·:-]\s*/i;
    const REPS=['5–8','6–10','8–12','10–15','12–20'],RIR=['0','1','1–2','2','3'],RESTS=[60,90,120,150,180,240,300];
    let open31=null,q31='',grp31='',rep31=null,undo31=null,snap='';
    const body=()=>$('#routineModalBody'),clone=x=>JSON.parse(JSON.stringify(x));
    const restOf=n=>rDraft.rest?.[n]||restRule(n,rDraft.prescription[n]?.rest);
    const mmss=s=>s%60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:`${s/60}`;
    const sig=()=>rDraft?JSON.stringify([rDraft.title,rDraft.day,rDraft.items,rDraft.prescription,rDraft.rest||{},rDraft.items.map(n=>rDraft.ss?.[n]||'')]):'';
    const dirty=()=>!!rDraft&&sig()!==snap;
    const pend=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};
    const keep=()=>{try{if(dirty())localStorage.setItem(KEY,JSON.stringify({d:rDraft,snap}))}catch{}};
    const drop=()=>{try{localStorage.removeItem(KEY)}catch{}};
    const setsOf=(r,n)=>Number(r.prescription?.[n]?.sets)||3;
    const ssOf=(r,n)=>r.ss?.[n]||'';
    // En súper serie el descanso va una vez por vuelta (el mayor de los que la forman)
    const mins=r=>{const R=n=>r===rDraft?restOf(n):restRule(n,r.prescription?.[n]?.rest),seen=new Set();let s=0;for(const n of r.items||[]){const g=ssOf(r,n);s+=setsOf(r,n)*45;if(!g)s+=setsOf(r,n)*R(n);else if(!seen.has(g)){seen.add(g);const m=r.items.filter(x=>ssOf(r,x)===g);s+=Math.max(...m.map(x=>setsOf(r,x)))*Math.max(...m.map(R))}}return Math.round(s/300)*5};
    // Deja cada súper serie seguida: lo que cae en medio entra, lo que sale queda suelto
    function fixSS(){
      const d=rDraft,I=d.items,S=d.ss=d.ss||{};for(const n of Object.keys(S))if(!I.includes(n))delete S[n];
      I.forEach((n,i)=>{const a=S[I[i-1]],b=S[I[i+1]];if(i&&a&&a===b&&S[n]!==a)S[n]=a});
      const runs=[];I.forEach((n,i)=>{const g=S[n];if(!g)return;const l=runs.at(-1);if(l&&l.g===g&&l.end===i-1){l.m.push(n);l.end=i}else runs.push({g,m:[n],end:i})});
      const best={};for(const x of runs)if(!best[x.g]||x.m.length>best[x.g].m.length)best[x.g]=x;for(const x of runs)if(best[x.g]!==x||x.m.length<2)x.m.forEach(n=>delete S[n]);
    }
    const autoSS=items=>{const i=items.indexOf('Prensa');return i>=0&&items[i+1]==='Pantorrilla'?{Prensa:'pp',Pantorrilla:'pp'}:{}};
    const total=r=>(r.items||[]).reduce((n,x)=>n+setsOf(r,x),0);
    const info=r=>`${r.items.length} ejercicio${r.items.length===1?'':'s'} · ${total(r)} series · ≈ ${mins(r)} min`;
    const sinDia=t=>String(t||'').replace(PRE,'');
    function start(d){rDraft=d;rDraft.rest=rDraft.rest||{};rDraft.ss=d.ss?{...d.ss}:autoSS(d.items);for(const n of d.items)d.prescription[n]=d.prescription[n]||newPrescription(n);snap=sig();if(d.isNew)snap='';open31=null;routineView='edit';renderRoutineModal();body().scrollTop=0}
    /* ---------- Lista ---------- */
    function listHtml(){
      const C=Object.entries(data.customRoutines||{}).filter(([,r])=>r&&Array.isArray(r.items)),hide=!!data.settings.hideBuiltinRoutines,hoy=dayOf(today()),p=pend();
      const card=(id,r,built)=>`<div class="v31-c"><button type="button" class="v31-o" ${built?`data-v31-copy="${esc(id)}"`:`data-v31-edit="${esc(id)}"`}><b>${esc(sinDia(r.title)||'Rutina')}</b><small>${info(r)}</small><small class="v31-n">${esc(r.items.slice(0,4).join(', '))}${r.items.length>4?` y ${r.items.length-4} más`:''}</small>${Object.keys(r.ss||{}).length?`<small class="v31-n">🔗 ${[...new Set(Object.values(r.ss))].map(g=>r.items.filter(n=>r.ss[n]===g).map(esc).join(' + ')).join(' · ')}</small>`:''}</button>
        <div class="v31-a"><button type="button" class="primary" data-v31-use="${esc(built?id:Number(r.day)?String(r.day):'c:'+id)}">▶ Usar</button><button type="button" class="secondary" ${built?`data-v31-copy="${esc(id)}"`:`data-v31-edit="${esc(id)}"`}>✎ Editar</button>${built?'':`<button type="button" class="secondary" data-v31-dup="${esc(id)}" aria-label="Duplicar ${esc(r.title)}">⧉</button><button type="button" class="secondary danger" data-v31-del="${esc(id)}" aria-label="Borrar ${esc(r.title)}">🗑</button>`}</div></div>`;
      const days=[1,2,3,4,5,6,7].map(d=>{
        const mine=C.filter(([,r])=>Number(r.day)===d),b=!mine.length&&!hide?BUILTIN_ROUTINES[d]:null;
        const has=mine.length||b?.items?.length;
        return `<div class="v31-d ${d===hoy?'hoy':''}"><span class="v31-l">${DAY_NAMES[d]}${d===hoy?' · hoy':''}</span>${has?mine.map(([id,r])=>card(id,r)).join('')||card(String(d),b,true):`<div class="v31-e"><span>Descanso</span><button type="button" class="secondary mini" data-v31-new="${d}">＋ Crear</button></div>`}</div>`}).join('');
      const libres=C.filter(([,r])=>!(Number(r.day)>=1&&Number(r.day)<=7));
      return `${p?`<div class="v31-p"><span><b>Quedó una rutina sin guardar</b><small>${esc(p.d?.title||'Sin nombre')} · ${p.d?.items?.length||0} ejercicios</small></span><button type="button" class="primary" data-v31-resume>Seguir</button><button type="button" class="secondary" data-v31-discard>Descartar</button></div>`:''}
        ${undo31?`<div class="v31-p"><span><b>Borraste «${esc(undo31.r.title)}»</b></span><button type="button" class="primary" data-v31-undo>↩ Deshacer</button></div>`:''}
        <div class="aibar"><button type="button" class="primary" data-v31-new="">＋ Nueva rutina</button><button type="button" class="secondary" data-r-ai>✦ Crear con IA</button></div>
        <h3>Tu semana</h3>${days}
        ${libres.length?`<h3>Sin día fijo</h3>${libres.map(([id,r])=>card(id,r)).join('')}`:''}
        <details class="note-details"><summary>Más opciones</summary><label class="toggle-row"><input type="checkbox" data-r-hide ${hide?'checked':''}><span><strong>Ocultar la rutina de ejemplo</strong><br><span class="small">Solo se ven las rutinas que tú creaste.</span></span></label>${C.length?'<button type="button" class="secondary danger" data-v31-clear style="width:100%;margin-top:8px">🗑 Borrar todas mis rutinas</button>':''}</details>`;
    }
    /* ---------- Editor ---------- */
    const chips=(L,cur,attr)=>{const A=L.includes(String(cur))||cur===''||cur==null?L:[String(cur),...L];return `<div class="v31-ch">${A.map(x=>`<button type="button" class="${String(cur)===x?'on':''}" ${attr}="${esc(x)}">${esc(x)}</button>`).join('')}</div>`};
    function rowHtml(n,i){
      const p=rDraft.prescription[n],o=open31===n,r=restOf(n),L=rDraft.items.length;
      return `<div class="v31-x ${o?'open':''} ${ssOf(rDraft,n)?'ss':''}" data-i="${i}"><div class="v31-h"><span class="v31-g" data-v31-drag aria-hidden="true">≡</span><button type="button" class="v31-t" data-v31-open="${esc(n)}" aria-expanded="${o}"><b>${esc(n)}</b><small>${esc(p.sets)} × ${esc(p.reps)} · RIR ${esc(p.rir)} · ${mmss(r)} min</small></button><span class="v31-s"><button type="button" data-v31-set="-1" data-n="${esc(n)}" aria-label="Una serie menos">−</button><b>${esc(p.sets)}</b><button type="button" data-v31-set="1" data-n="${esc(n)}" aria-label="Una serie más">＋</button></span></div>
      ${o?`<div class="v31-b" data-n="${esc(n)}"><label>Repeticiones</label>${chips(REPS,p.reps,'data-v31-reps')}<input data-v31-repsin value="${esc(p.reps)}" aria-label="Otras repeticiones" placeholder="Otro rango, ej. 6–8">
        <label>RIR (las que te guardas)</label>${chips(RIR,p.rir,'data-v31-rir')}
        <label>Descanso (min) · vale para este ejercicio en todas tus rutinas</label><div class="v31-ch">${[...new Set([...RESTS,r])].sort((a,b)=>a-b).map(s=>`<button type="button" class="${s===r?'on':''}" data-v31-rest="${s}">${mmss(s)}</button>`).join('')}</div>
        <div class="v31-a"><button type="button" class="secondary" data-v31-mv="-1" ${i?'':'disabled'} aria-label="Subir">↑</button><button type="button" class="secondary" data-v31-mv="1" ${i<L-1?'':'disabled'} aria-label="Bajar">↓</button><button type="button" class="secondary" data-v31-swap>⇄ Cambiar</button><button type="button" class="secondary danger" data-v31-rm>🗑 Quitar</button></div></div>`:''}</div>`;
    }
    function linkHtml(i){const I=rDraft.items;if(i>=I.length-1)return '';const g=ssOf(rDraft,I[i]),on=g&&g===ssOf(rDraft,I[i+1]);return `<button type="button" class="v31-k ${on?'on':''}" data-v31-link="${i}" aria-pressed="${!!on}">${on?'🔗 Súper serie · tocar para separar':'🔗 Unir en súper serie'}</button>`}
    function sumHtml(){
      const by={};for(const n of rDraft.items)for(const m of musclesOf(n))by[m]=(by[m]||0)+(Number(rDraft.prescription[n]?.sets)||0);
      return rDraft.items.length?`<div class="v31-m"><b>${info(rDraft)}</b><p>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([m,v])=>`<span>${esc(m)} <b>${v}</b></span>`).join('')}</p></div>`:'';
    }
    function editHtml(){
      fixSS();const d=rDraft,otra=Number(d.day)?Object.entries(data.customRoutines||{}).find(([id,r])=>id!==d.id&&Number(r?.day)===Number(d.day))?.[1]:null;
      return `<div class="field"><label for="v31T">Nombre</label><input id="v31T" value="${esc(d.title)}" maxlength="60" autocomplete="off" placeholder="Ej. Torso A (si lo dejas vacío, se lo pongo yo)"></div>
        <div class="v31-w" role="group" aria-label="Día fijo">${[1,2,3,4,5,6,7].map(n=>`<button type="button" class="${Number(d.day)===n?'on':''}" data-v31-day="${n}" aria-label="${DAY_NAMES[n]}">${DS[n]}</button>`).join('')}<button type="button" class="${Number(d.day)?'':'on'}" data-v31-day="">Sin día</button></div>
        ${otra?`<p class="small v31-o2">El ${DAY_NAMES[d.day].toLowerCase()} ya tienes «${esc(sinDia(otra.title))}». Al guardar, esa queda sin día fijo (no se borra).</p>`:''}
        <div id="v31Sum">${sumHtml()}</div>
        ${d.undo?`<div class="v31-p"><span><b>Quitaste ${esc(d.undo.n)}</b></span><button type="button" class="secondary" data-v31-unrm>↩ Deshacer</button></div>`:''}
        <div id="v31L">${d.items.map((n,i)=>rowHtml(n,i)+linkHtml(i)).join('')||'<div class="card empty">Todavía no tiene ejercicios. Agrégalos con el botón de abajo.</div>'}</div>
        ${d.items.length>1?'<p class="small">Toca un ejercicio para cambiarlo. Arrastra ≡ para ordenar. En súper serie los haces seguidos y descansas al final.</p>':''}
        <button type="button" class="secondary v31-add" data-v31-add>＋ Agregar ejercicios</button>
        <div class="modal-actions"><button type="button" class="primary" data-v31-save ${d.items.length?'':'disabled'}>✓ Guardar rutina</button></div>`;
    }
    /* ---------- Agregar / cambiar ---------- */
    function uso(){const c={};for(const w of data.workouts||[])for(const e of w.exercises||[])c[e.name]=(c[e.name]||0)+1;return c}
    function foundHtml(){
      const Q=normName(q31).split(' ').filter(Boolean),U=uso(),sub=rep31?new Set(SUBSTITUTIONS[rep31]||[]):null,g0=rep31?musclesOf(rep31):[];
      const pts=x=>(sub?.has(x.name)?1e4:0)+(g0.some(m=>musclesOf(x.name).includes(m))?1e3:0)+(U[x.name]||0);
      const L=EXERCISE_CATALOG.filter(x=>(!grp31||musclesOf(x.name).includes(grp31))&&Q.every(w=>normName(`${x.name} ${x.group} ${x.equipment}`).includes(w))&&x.name!==rep31).sort((a,b)=>pts(b)-pts(a)||a.name.localeCompare(b.name,'es'));
      const exact=q31.trim()&&!EXERCISE_CATALOG.some(x=>normName(x.name)===normName(q31));
      return `${L.slice(0,80).map(x=>{const on=rDraft.items.includes(x.name);return `<button type="button" class="v31-f ${on?'on':''}" data-v31-pick="${esc(x.name)}" ${rep31&&on?'disabled':''} aria-pressed="${on}"><span><b>${esc(x.name)}</b><small>${esc([x.group,x.equipment,U[x.name]?`lo has hecho ${U[x.name]} ${U[x.name]===1?'vez':'veces'}`:''].filter(Boolean).join(' · '))}</small></span><i>${on?'✓':'＋'}</i></button>`}).join('')}
        ${exact?`<div class="v31-nw"><b>¿No está? Créalo</b><small>«${esc(q31.trim())}»</small><div class="food-two"><select id="v31G" aria-label="Músculo">${groupOptions()}</select><select id="v31E" aria-label="Implemento">${equipmentOptions('')}</select></div><button type="button" class="primary" data-v31-mk>＋ Crear y ${rep31?'poner':'agregar'}</button></div>`:L.length?'':'<div class="card empty">Nada con ese nombre.</div>'}`;
    }
    function addHtml(){
      const G=MUSCLE_ORDER.filter(m=>EXERCISE_CATALOG.some(x=>musclesOf(x.name).includes(m)));
      return `<div class="v31-q">${rep31?`<p class="small">Cambiar <b>${esc(rep31)}</b> por:</p>`:''}<input id="v31Q" type="search" placeholder="🔎 Buscar ejercicio o músculo" value="${esc(q31)}" autocomplete="off"><div class="v31-gs"><button type="button" class="${grp31?'':'on'}" data-v31-grp="">Todos</button>${G.map(m=>`<button type="button" class="${grp31===m?'on':''}" data-v31-grp="${esc(m)}">${esc(m)}</button>`).join('')}</div></div>
        <div id="v31R">${foundHtml()}</div>${rep31?'':`<div class="modal-actions"><button type="button" class="primary" data-v31-done>${doneTxt()}</button></div>`}`;
    }
    const doneTxt=()=>`Listo · ${rDraft.items.length} ejercicio${rDraft.items.length===1?'':'s'}`;
    /* ---------- Dibujar ---------- */
    const _r31=renderRoutineModal;
    renderRoutineModal=function(){
      const b=body(),h=$('#routineModal .modal-head .small'),x=$('#closeRoutine');if(!b)return;
      if(!rDraft&&(routineView==='edit'||routineView==='add'))routineView='list';
      if(h)h.textContent=routineView==='list'?'Toca una para editarla.':routineView==='add'?'Toca los que quieras.':routineView==='edit'?'Se va guardando un borrador mientras editas.':'';
      if(x)x.textContent=routineView==='list'?'Cerrar':'Volver';
      if(routineView==='ai')return _r31.apply(this,arguments);
      const top=b.dataset.v===routineView?b.scrollTop:0;b.dataset.v=routineView;
      $('#routineModalTitle').textContent=routineView==='add'?(rep31?'Cambiar ejercicio':'Agregar ejercicios'):routineView==='edit'?(rDraft.isNew?'Nueva rutina':'Editar rutina'):'Mis rutinas';
      b.innerHTML=routineView==='edit'?editHtml():routineView==='add'?addHtml():listHtml();b.scrollTop=top;
      if(routineView==='edit')keep();
    };
    const _open31=openRoutineModal;
    openRoutineModal=function(){undo31=null;return _open31.apply(this,arguments)};
    /* ---------- Guardar ---------- */
    function autoName(d){const m={};for(const n of d.items)for(const g of musclesOf(n))m[g]=(m[g]||0)+setsOf(d,n);const t=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(' y ')||'Rutina';return (Number(d.day)?DAY_NAMES[d.day]+' · ':'')+t}
    const keyOf=(id,day)=>Number(day)?String(Number(day)):'c:'+id;
    saveRoutineDraft=function(){
      const d=rDraft;if(!d?.items.length){toast('Agrega al menos un ejercicio.');return false}
      fixSS();
      const t=(d.title||'').trim()||autoName(d),prescription={},old=data.customRoutines[d.id]?.prescription||{};
      data.settings.restCustom=data.settings.restCustom||{};
      for(const n of d.items){
        const p=d.prescription[n]||newPrescription(n),reps=String(p.reps||'').trim()||'8–12',rir=String(p.rir??'1');let rest=Number(p.rest)||120;
        const v=Number(d.rest?.[n]);if(v>=15){rest=v;if(v8611RestBase(n,v)===v)delete data.settings.restCustom[n];else data.settings.restCustom[n]=v}
        prescription[n]={...p,sets:Math.min(10,Math.max(1,Math.round(Number(p.sets))||3)),reps,rir,rest};
        if(old[n]&&(String(old[n].reps)!==reps||String(old[n].rir)!==rir)||(d.isNew&&p.mano))prescription[n].mano=true;
      }
      if(Number(d.day))for(const [id,r] of Object.entries(data.customRoutines))if(id!==d.id&&Number(r?.day)===Number(d.day)){r.day='';r.title=sinDia(r.title)||r.title}
      data.customRoutines[d.id]={...(data.customRoutines[d.id]||{}),title:t.slice(0,60),day:d.day?String(d.day):'',items:[...d.items],prescription,ss:{...d.ss},ai:!!d.ai};
      rebuildRoutines();persist();return true;
    };
    function usar(k,ask){
      const r=ROUTINES[k];if(!r?.items?.length)return false;
      if(flowPhase!=='setup'){toast('Termina el entreno en curso y después cargas esta.');return false}
      if(draft.length&&ask&&!confirm('¿Cambiar los ejercicios que ya tienes en pantalla por esta rutina?'))return false;
      draft.splice(0);const T=$('#workoutTitle');if(T)T.value='';const S=$('#routineDay');S.value=k;updateRoutineDescription();$('#loadRoutine').click();return true;
    }
    function guardar(){
      const d=rDraft,antes=data.customRoutines[d.id]?keyOf(d.id,data.customRoutines[d.id].day):'',cargada=flowPhase==='setup'&&draft.length>0&&antes&&$('#routineDay')?.value===antes;
      if(!saveRoutineDraft())return;
      drop();const k=keyOf(d.id,d.day);rDraft=null;snap='';routineView='list';renderRoutineModal();
      if(cargada&&confirm('Esta rutina ya está cargada en Entrenar. ¿La actualizo con los cambios?')){usar(k,false)}
      toast('✓ Rutina guardada.');
    }
    const volver=()=>{if(routineView==='add'){routineView='edit';rep31=null}else{keep();if(!dirty())drop();rDraft=null;routineView='list'}renderRoutineModal()};
    /* ---------- Súper series al cargar ---------- */
    const _rd31=renderDraft;
    renderDraft=function(){
      try{
        const nue=draft.filter(e=>!e.ssR),ss=nue.length?data.customRoutines[ROUTINES[$('#routineDay')?.value]?.customId]?.ss:null;
        if(ss){const G={};for(const e of nue){e.ssR=e.ssAuto=true;if(ss[e.name]&&!e.superset)(G[ss[e.name]]=G[ss[e.name]]||[]).push(e)}for(const L of Object.values(G))if(L.length>1){const id=uid();L.forEach(e=>{e.superset=id})}}
      }catch(e){console.error(e)}
      return _rd31.apply(this,arguments);
    };
    /* ---------- Toques ---------- */
    document.addEventListener('click',e=>{
      const x=e.target.closest?.('#closeRoutine');if(x&&routineView!=='list'){e.preventDefault();e.stopImmediatePropagation();volver();return}
      const t=e.target.closest?.('#routineModalBody button');if(!t)return;const D=t.dataset,has=k=>D[k]!==undefined;
      if(!Object.keys(D).some(k=>k.startsWith('v31')))return;
      e.preventDefault();e.stopImmediatePropagation();
      const R=data.customRoutines;
      if(has('v31New'))return start({isNew:true,id:uid(),title:'',day:D.v31New,items:[],prescription:{}});
      if(has('v31Edit')){const r=R[D.v31Edit];if(r)start({isNew:false,id:D.v31Edit,title:r.title,day:r.day||'',items:[...r.items],prescription:clone(r.prescription||{}),ss:r.ss,ai:r.ai});return}
      if(has('v31Copy')){const r=BUILTIN_ROUTINES[D.v31Copy];if(r)start({isNew:true,id:uid(),title:r.title,day:D.v31Copy,items:[...r.items],prescription:clone(r.prescription||{})});return}
      if(has('v31Dup')){const r=R[D.v31Dup];if(r)start({isNew:true,id:uid(),title:(sinDia(r.title)+' (copia)').slice(0,60),day:'',items:[...r.items],prescription:clone(r.prescription||{}),ss:r.ss,ai:r.ai});return}
      if(has('v31Del')){const id=D.v31Del,r=R[id];if(!r)return;undo31={id,r};delete R[id];rebuildRoutines();persist();renderRoutineModal();body().scrollTop=0;return}
      if(has('v31Undo')){const {id,r}=undo31;for(const o of Object.values(R))if(Number(r.day)&&Number(o.day)===Number(r.day))r.day='';R[id]=r;undo31=null;rebuildRoutines();persist();return renderRoutineModal()}
      if(has('v31Clear')){const n=Object.keys(R).length;if(!n||!confirm(`¿Borrar tus ${n} rutinas? Tus entrenos guardados no se tocan.`))return;try{saveBackupVersion('Antes de borrar las rutinas')}catch{}data.customRoutines={};rebuildRoutines();persist();return renderRoutineModal()}
      if(has('v31Resume')){const p=pend();if(p?.d){rDraft=p.d;snap=p.snap||'';open31=null;routineView='edit';renderRoutineModal()}return}
      if(has('v31Discard')){drop();return renderRoutineModal()}
      if(has('v31Use')){if(usar(D.v31Use,true)){closeM('routineModal');go('train')}return}
      const d=rDraft;if(!d)return;const n=D.n||t.closest('.v31-b')?.dataset.n,p=n&&d.prescription[n];
      if(has('v31Day')){d.day=D.v31Day;const base=sinDia(d.title);if(PRE.test(d.title))d.title=d.day?`${DAY_NAMES[d.day]} · ${base}`:base;return renderRoutineModal()}
      if(has('v31Open')){open31=open31===D.v31Open?null:D.v31Open;return renderRoutineModal()}
      if(has('v31Set')){p.sets=Math.min(10,Math.max(1,(Number(p.sets)||3)+Number(D.v31Set)));return renderRoutineModal()}
      if(has('v31Reps')){p.reps=D.v31Reps;p.mano=true;return renderRoutineModal()}
      if(has('v31Rir')){p.rir=D.v31Rir;p.mano=true;return renderRoutineModal()}
      if(has('v31Rest')){d.rest[n]=Number(D.v31Rest);return renderRoutineModal()}
      if(has('v31Mv')){const i=d.items.indexOf(n),j=i+Number(D.v31Mv);if(j>=0&&j<d.items.length){[d.items[i],d.items[j]]=[d.items[j],d.items[i]]}return renderRoutineModal()}
      if(has('v31Rm')){const i=d.items.indexOf(n);d.undo={n,i,p,g:d.ss[n]};d.items.splice(i,1);delete d.prescription[n];open31=null;return renderRoutineModal()}
      if(has('v31Unrm')){const u=d.undo;if(u&&!d.items.includes(u.n)){d.items.splice(u.i,0,u.n);d.prescription[u.n]=u.p;if(u.g)d.ss[u.n]=u.g}delete d.undo;return renderRoutineModal()}
      if(has('v31Link')){
        const i=Number(D.v31Link),a=d.items[i],b=d.items[i+1],S=d.ss,g=S[a];
        if(g&&g===S[b]){const nid=uid();for(let k=i+1;k<d.items.length&&S[d.items[k]]===g;k++)S[d.items[k]]=nid}
        else{const id=g||S[b]||uid(),h=S[b];S[a]=S[b]=id;if(h&&h!==id)for(const n of d.items)if(S[n]===h)S[n]=id}
        return renderRoutineModal();
      }
      if(has('v31Swap')){rep31=n;q31='';grp31='';routineView='add';return renderRoutineModal()}
      if(has('v31Add')){rep31=null;q31='';grp31='';delete d.undo;routineView='add';return renderRoutineModal()}
      if(has('v31Grp')){grp31=D.v31Grp;$$('.v31-gs button').forEach(b=>b.classList.toggle('on',b===t));$('#v31R').innerHTML=foundHtml();body().scrollTop=0;return}
      if(has('v31Pick')||has('v31Mk')){
        let nm=D.v31Pick;
        if(has('v31Mk')){nm=createCustomExercise(q31.trim(),$('#v31G')?.value,$('#v31E')?.value);if(!nm)return;persist(true);q31='';const Q=$('#v31Q');if(Q)Q.value=''}
        if(rep31){
          if(d.items.includes(nm))return toast('Ese ya está en la rutina.');
          const i=d.items.indexOf(rep31),v=d.prescription[rep31]||{};d.items[i]=nm;d.prescription[nm]={...newPrescription(nm),sets:v.sets||3,reps:v.reps||'8–12',rir:v.rir??'1'};delete d.prescription[rep31];if(d.ss[rep31]){d.ss[nm]=d.ss[rep31];delete d.ss[rep31]}open31=nm;rep31=null;routineView='edit';return renderRoutineModal();
        }
        if(d.items.includes(nm)){if(!has('v31Mk')){d.items.splice(d.items.indexOf(nm),1);delete d.prescription[nm]}}else{d.items.push(nm);d.prescription[nm]=newPrescription(nm)}
        try{navigator.vibrate?.(12)}catch{}
        const s=body().scrollTop;$('#v31R').innerHTML=foundHtml();body().scrollTop=s;const b=$('[data-v31-done]');if(b)b.textContent=doneTxt();keep();return;
      }
      if(has('v31Done')){routineView='edit';return renderRoutineModal()}
      if(has('v31Save'))return guardar();
    },true);
    document.addEventListener('input',e=>{
      const t=e.target;if(!rDraft)return;
      if(t.id==='v31T'){rDraft.title=t.value;keep()}
      else if(t.id==='v31Q'){q31=t.value;$('#v31R').innerHTML=foundHtml()}
      else if(t.matches?.('[data-v31-repsin]')){const n=t.closest('.v31-b').dataset.n,p=rDraft.prescription[n];p.reps=t.value.trim();p.mano=true;const r=t.closest('.v31-x');r.querySelector('.v31-t small').textContent=`${p.sets} × ${p.reps} · RIR ${p.rir} · ${mmss(restOf(n))} min`;r.querySelectorAll('[data-v31-reps]').forEach(b=>b.classList.toggle('on',b.dataset.v31Reps===p.reps));keep()}
    });
    /* ---------- Arrastrar ---------- */
    let dr=null;
    document.addEventListener('pointerdown',e=>{
      const g=e.target.closest?.('[data-v31-drag]');if(!g||!rDraft||rDraft.items.length<2)return;
      if(open31){open31=null;const i=Number(g.closest('.v31-x').dataset.i);renderRoutineModal();dr={el:$(`#v31L .v31-x[data-i="${i}"]`)}}else dr={el:g.closest('.v31-x')};
      e.preventDefault();dr.y=e.clientY;dr.id=e.pointerId;dr.el.classList.add('drag');$('#v31L').querySelectorAll('.v31-k').forEach(x=>x.remove());try{navigator.vibrate?.(15)}catch{}
    });
    document.addEventListener('pointermove',e=>{
      if(!dr||e.pointerId!==dr.id)return;e.preventDefault();const el=dr.el,L=el.parentNode,b=body(),R=b.getBoundingClientRect();
      if(e.clientY<R.top+60)b.scrollTop-=10;else if(e.clientY>R.bottom-110)b.scrollTop+=10;
      const o=[...L.children].filter(x=>x!==el),n=o.find(x=>{const r=x.getBoundingClientRect();return e.clientY<r.top+r.height/2});
      if(n){if(el.nextElementSibling!==n)L.insertBefore(el,n)}else if(L.lastElementChild!==el)L.append(el);
    },{passive:false});
    const suelta=e=>{if(!dr||e.pointerId!==dr.id)return;const it=[...dr.el.parentNode.children].map(x=>rDraft.items[Number(x.dataset.i)]);dr=null;rDraft.items=it;renderRoutineModal()};
    document.addEventListener('pointerup',suelta);document.addEventListener('pointercancel',suelta);
    document.head.insertAdjacentHTML('beforeend',`<style id="v8731css">
      .v31-d{display:grid;gap:6px;margin-bottom:12px}.v31-l{font-size:13px;color:var(--muted);font-weight:700}.v31-d.hoy .v31-l{color:var(--green)}
      .v31-c{border:1px solid var(--line);border-radius:18px;background:var(--panel2);padding:12px;margin-bottom:8px}.v31-d .v31-c{margin:0}.v31-d.hoy .v31-c{border-color:var(--green)}
      .v31-o{display:block;width:100%;text-align:left;background:transparent;border:0;padding:2px 2px 10px;margin:0;color:var(--text)}.v31-o b{display:block;font-size:17px}.v31-o small{display:block;color:var(--muted);font-size:13px;margin-top:2px;font-weight:400}.v31-o .v31-n{font-size:12.5px;opacity:.8}
      .v31-a{display:flex;gap:7px}.v31-a button{flex:1;margin:0;min-height:44px;padding:8px 6px;font-size:14px}.v31-a [aria-label]{flex:0 0 46px}
      .v31-e{display:flex;justify-content:space-between;align-items:center;border:1px dashed var(--line);border-radius:14px;padding:7px 8px 7px 14px;color:var(--muted);font-size:14px}.v31-e button{margin:0}
      .v31-p{display:flex;gap:8px;align-items:center;border:1px solid var(--orange);border-radius:16px;padding:10px 12px;margin-bottom:10px}.v31-p span{flex:1;min-width:0}.v31-p small{display:block;color:var(--muted);font-size:12.5px}.v31-p button{margin:0;padding:9px 12px;font-size:14px}
      .v31-w{display:grid;grid-template-columns:repeat(7,1fr) 1.7fr;gap:5px;margin:12px 0}.v31-w button{margin:0;padding:0;min-height:42px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--text);font-weight:700;font-size:13.5px}
      .v31-w .on,.v31-ch .on,.v31-gs .on{background:var(--green)!important;color:var(--ink,#06110b)!important;border-color:transparent!important}.v31-o2{color:var(--orange)!important;margin:-4px 0 10px}
      .v31-m{padding:2px 2px 10px}.v31-m p{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.v31-m p span{font-size:12.5px;padding:4px 9px;border-radius:99px;background:var(--panel2);color:var(--muted)}.v31-m p b{color:var(--text)}
      .v31-x{border:1px solid var(--line);border-radius:16px;background:var(--panel2);margin-bottom:8px;overflow:hidden}.v31-x.open{border-color:var(--green)}.v31-x.drag{box-shadow:0 10px 28px #0008;border-color:var(--green);opacity:.95}
      .v31-k{display:block;margin:-3px auto 5px;padding:4px 14px;min-height:32px;border:0;border-radius:99px;background:transparent;color:var(--muted);font-size:12.5px;font-weight:600}.v31-k.on{color:var(--green);background:color-mix(in srgb,var(--green) 14%,transparent)}.v31-x.ss{border-left:4px solid var(--green)}
      .v31-h{display:flex;align-items:center}.v31-g{flex:0 0 40px;align-self:stretch;display:grid;place-items:center;font-size:22px;color:var(--muted);touch-action:none;user-select:none;-webkit-user-select:none}
      .v31-t{flex:1;min-width:0;text-align:left;background:transparent;border:0;margin:0;padding:12px 4px;color:var(--text)}.v31-t b{display:block;font-size:15px;line-height:1.25}.v31-t small{display:block;color:var(--muted);font-size:12.5px;font-weight:400;margin-top:3px}
      .v31-s{display:flex;align-items:center;padding-right:8px}.v31-s b{min-width:20px;text-align:center;font-size:17px}.v31-s button{width:38px;height:44px;min-height:0;margin:0;padding:0;border:0;background:transparent;color:var(--green);font-size:20px;font-weight:800}
      .v31-b{padding:2px 12px 12px;border-top:1px solid var(--line)}.v31-b label{display:block;font-size:12.5px;color:var(--muted);margin:11px 0 6px}.v31-b .v31-a{margin-top:14px}.v31-b input{margin-top:7px;padding:9px 11px}
      .v31-ch{display:flex;gap:5px}.v31-ch button{flex:1 1 auto;min-width:0;min-height:42px;margin:0;padding:6px 2px;white-space:nowrap;border-radius:11px;border:1px solid var(--line);background:var(--panel);color:var(--text);font-size:13.5px;font-weight:700}
      #routineModal .modal-panel{display:flex;flex-direction:column;overflow:hidden}#routineModal .modal-head{flex-shrink:0}#routineModalBody{padding-bottom:0!important}#routineModalBody .modal-actions{background:#181b1f;bottom:0!important;margin:0!important;padding:10px 0 2px!important}html.hyp-themed #routineModalBody .modal-actions{background:color-mix(in srgb,var(--panel) 88%,#000)}
      .v31-add{width:100%;border-style:dashed!important;margin:4px 0 12px;min-height:50px}
      .v31-q{position:sticky;top:0;z-index:2;background:var(--panel);padding-bottom:8px}.v31-gs{display:flex;gap:6px;overflow-x:auto;padding:9px 0 2px;scrollbar-width:none}.v31-gs::-webkit-scrollbar{display:none}.v31-gs button{flex:0 0 auto;margin:0;min-height:36px;padding:5px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel2);color:var(--text);font-size:13px}
      .v31-f{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:0 0 6px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--panel2);color:var(--text)}.v31-f span{flex:1;min-width:0}.v31-f b{display:block;font-size:15px}.v31-f small{display:block;color:var(--muted);font-size:12.5px;font-weight:400}.v31-f i{font-style:normal;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--panel);font-weight:800}.v31-f.on{border-color:var(--green)}.v31-f.on i{background:var(--green);color:var(--ink,#06110b)}
      .v31-nw{border:1px dashed var(--line);border-radius:14px;padding:12px;margin:8px 0;display:grid;gap:8px}.v31-nw small{color:var(--muted)}
    </style>`);
  }
