  /* ===================== v8.6.78 · Ideas de openGym (análisis, texto, edición, chequeo) ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8677). Ideas tomadas de openGym (AGPL) pero
  // escritas desde cero para esta app (no se copió su código).
  // (1) Mapa del cuerpo en «Series por músculo» (envuelve muscleHtml): silueta frente/espalda coloreada con las mismas
  //     cuentas (muscleSetsDone/MUSCLE_RANGE) y modo «Descanso» (días desde que entrenaste cada músculo).
  // (2) Historial → «✍️ Escribir un entreno pasado»: una línea por ejercicio («Press banca 60x8, 60x8, 62,5x6», «Sentadilla
  //     100kg 5x5», «Dominadas pc 3x8», «r2» = RIR 2, «lb», «por lado»). Vista previa por línea; guarda `written:true`.
  // (3) Editar entreno: «＋ Serie», «⧉» copiar, «✕» quitar serie, «Quitar ejercicio», «＋ Agregar ejercicio», ↩ Deshacer, y
  //     deslizar una serie (izq. = quitar, der. = copiar). Si cierras sin guardar, todo vuelve como estaba (copia v78EB).
  // (4) «💡 Por qué este peso» bajo la referencia de cada serie efectiva (envuelve seriesGuidance).
  // (5) Logros → «📅 Tu año»: mapa de calor por día (series efectivas).
  // (6) Resumen → Tu actividad: comparación con el periodo anterior a la misma altura, volumen y músculo más/menos trabajado.
  // (7) Fotos: «Deslizar» al comparar dos (antes/después con barra).
  // (8) Logros → «💪 Fuerza relativa»: 1RM estimado (Epley, ≤12 reps, últimos 90 días) ÷ peso corporal de ese día
  //     (interpolado entre pesajes, máx. 30 días) y total levantado.
  // (9) Entrenar (antes de empezar) → «¿Cómo llegas hoy?»: sueño, energía y dolor en `data.settings.v78.check[fecha]`
  //     {s:'mal|ok|bien', e:'baja|normal|alta', d:'nada|algo|mucho'} o {skip:true}; ajusta el aviso de fatiga y sale en Historial.
  if(typeof V88_APP==='undefined'||V88_APP==='j'){
    const V78_LB=0.45359237;
    const v78Cfg=()=>{const s=data.settings;s.v78=s.v78&&typeof s.v78==='object'?s.v78:{};s.v78.check=s.v78.check||{};return s.v78};
    const v78Norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ñ/g,'n').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    const v78Eff=st=>isEffectiveSet(st)&&(Number(st.solo)>0||Number(st.assisted)>0);
    const v78Num=x=>Math.round(x).toLocaleString('es-CO');
    function v78Kg(st,eq){if(!st)return 0;const u=st.unit||'kg';if(u==='plates')return 0;if(loadMode(st,eq||'')==='assistance')return 0;const v=totalLoad(st,eq||'');return u==='lb'?v*V78_LB:v}
    function v78Vol(ws){let v=0;for(const w of ws)for(const e of w.exercises||[])for(const st of e.sets||[]){if(!v78Eff(st))continue;const eq=setEquipment(st,e.equipment||'');v+=v78Kg(st,eq)*(Number(st.solo)||0);for(const d of st.drops||[])v+=v78Kg({...st,...d},eq)*(Number(d.reps)||0);for(const r of st.restPauses||[])v+=v78Kg({...st,...r},eq)*(Number(r.reps)||0)}return v}
    const v78Sets=ws=>ws.reduce((n,w)=>n+(w.exercises||[]).reduce((m,e)=>m+(e.sets||[]).filter(v78Eff).length,0),0);
    function v78BodyKg(date){
      const ws=(data.bodyWeights||[]).filter(x=>x&&x.date&&Number(x.kg)>0).map(x=>({d:String(x.date).slice(0,10),kg:Number(x.kg)})).sort((a,b)=>a.d.localeCompare(b.d));if(!ws.length)return null;
      const t=parseD(date).getTime(),day=864e5;let a=null,b=null;for(const x of ws){if(x.d<=date)a=x;else{b=x;break}}
      const da=a?(t-parseD(a.d).getTime())/day:1e9,db=b?(parseD(b.d).getTime()-t)/day:1e9;
      if(a&&b&&da<=30&&db<=30){const f=da/(da+db);return a.kg+(b.kg-a.kg)*f}
      if(a&&da<=30)return a.kg;if(b&&db<=30)return b.kg;return null;
    }

    /* ---------- (1) Mapa del cuerpo ---------- */
    let v78MapMode='sets';
    // 8.7.26: silueta redibujada. Cada trazo es la mitad derecha (x desde el centro); v78Par lo pone en su figura y lo refleja.
    const v78Par=(cx,L)=>[1,-1].map(k=>`<g transform="translate(${cx} 4) scale(${k} 1)">${L.map(d=>`<path d="${d}"/>`).join('')}</g>`);
    const V78_DELT='M17 37C25 37.500 29.500 43 30 53C26.500 53.500 24 51 22.500 47.500C21 43.500 19.500 40 17 37Z';
    const V78_SHAPES={
      'Hombro':v78Par(60,[V78_DELT]),
      'Pecho':v78Par(60,['M1 40.500C6 37.500 13 37 17 39.500C20 43 21.500 47 21 51C18 57.500 8 59.500 1 56Z']),
      'Bíceps':v78Par(60,['M24.500 55C27.500 55.500 30.500 56 31 60C32.300 66 33 71 32 75.500C29.500 76.500 27.500 74.500 26.500 70C25.300 65 24.300 60 24.500 55Z']),
      'Abdomen':v78Par(60,['M1 60C4.500 61 7.500 61 9.500 60.500V68H1Z','M1 69.500H9.500V77.500H1Z','M1 79H9.500C9.500 83 9.300 85 9 87H1Z','M1 88.500H8.800C8 98 5 105 1 109Z','M12 60.500C16 59.500 18.500 58 20.500 56C20 66 17.500 74 17 84C17 89 17.300 92 17.800 95C15 95 12.500 92 12 88Z']),
      'Cuádriceps':v78Par(60,['M11 106C15 112 16.500 128 14.500 142C13 147 10.500 146 9.500 141C7 130 6.500 118 11 106Z','M17.500 104C21.500 108 22.500 126 20 143C18.500 147 16.500 147 16.300 143C18 128 17 115 17.500 104Z','M7.800 132C8.500 138 9 143 11 148C9.500 151 7.500 149 7.300 146C6.900 141 6.800 136 7.800 132Z']),
      'Aductores':v78Par(60,['M2.500 116C6 113 8 110 9 108C7 116 6.300 123 6.800 131C5 128 3.500 123 2.500 116Z']),
      'Hombro posterior':v78Par(180,[V78_DELT]),
      'Espalda':v78Par(180,['M1 26H5C5.500 32 8 34.500 15 37C12 42 7 49 1 61Z','M8.500 49C11 43.500 14 40.500 17 39.500C19 42 20.500 46 21 50.500C16 47 12 46.500 8.500 49Z','M5.500 57C10 50 15 49.500 21 53C21.500 64 18.500 73 16.500 81C11 80 5.500 74 2.500 65Z','M1 67C3 74 7 79.500 14 83.500C11 89 6 92.500 1 94Z']),
      'Tríceps':v78Par(180,['M24.500 55C27.500 54.500 30.500 55 31 59C33 66 33.500 73 32.500 78C30 77 27.500 75 26.500 70C25.300 65 24.300 60 24.500 55Z']),
      'Glúteo':v78Par(180,['M1 97C7 92 16 94 20 101C22.500 108 22 114 18 117C11 120 4 119 1 114Z']),
      'Femoral':v78Par(180,['M4 122C7 121.500 10 121.500 12 121C12.500 131 12 141 10.500 150C8 149 7.500 147 7.500 143C6.500 135 5 128 4 122Z','M14 121C17 120.500 20 119 22 117C23 129 21.500 141 19 150C16.500 151 14 150.500 13 149C14.500 140 14.500 130 14 121Z']),
      'Pantorrilla':[...v78Par(60,['M18.500 158C20 166 19 177 16.500 186C15 178 15.800 166 18.500 158Z','M8.500 158C7.800 167 9 177 11 186C12 176 11 165 8.500 158Z']),...v78Par(180,['M8 156C10.500 154.500 12.500 155 13.300 157C13.800 166 13 175 11.500 182C8.500 177 7 166 8 156Z','M14.700 157C16.500 154.500 19 155 20 157.500C21 166 19 176 16 183C14.600 175 14.300 166 14.700 157Z'])]
    };
    const v78Base=cx=>`<g class="v78-base"><ellipse cx="${cx}" cy="15" rx="8.500" ry="10.500"/>${v78Par(cx,['M0 20H5C5.500 29 7 32 13 34C21 36.500 28 38 30 46C32 54 33 62 34.500 70C37 80 39.500 90 41 101C42 106 42 111 40 114C38 116 35.500 114 35 110C33 99 29 91 27 82C25 74 24 66 22.700 57C21.500 68 19.500 76 18.500 84C18 92 20.500 99 22.300 108C24.300 122 23.300 138 21 150C22 163 21 176 17.500 192C16.800 199 17.300 204 20 210C21 213.500 17 215 12 214.500C9 214 9 208 9.500 201C8 188 6.300 176 6.700 162C6.300 148 4.500 134 2 118L0 116Z']).join('')}</g>`;
    function v78LastTrained(){const r={};for(const w of data.workouts||[])for(const e of w.exercises||[]){if(!(e.sets||[]).some(v78Eff))continue;for(const m of musclesOf(e.name))if(!r[m]||w.date>r[m])r[m]=w.date}return r}
    function v78BodySvg(){
      const ws=muscleWeek||weekOf(today()),done=muscleSetsDone(ws),last=v78LastTrained(),t=today();
      const col=m=>{if(v78MapMode==='rest'){const d=last[m];if(!d)return 'var(--v78-none)';const n=Math.round((parseD(t)-parseD(d))/864e5);return n<=1?'#e5534b':n<=3?'#e0a030':n<=7?'var(--green)':'var(--v78-none)'}const v=done[m]||0,[lo,hi]=MUSCLE_RANGE(m);return !v?'var(--v78-none)':v<lo?'#e0a030':v>hi?'#4aa3ff':'var(--green)'};
      const tip=m=>{if(v78MapMode==='rest'){const d=last[m];if(!d)return `${m}: sin registros`;const n=Math.round((parseD(t)-parseD(d))/864e5);return `${m}: ${n===0?'hoy':n===1?'ayer':'hace '+n+' días'}`}const [lo,hi]=MUSCLE_RANGE(m);return `${m}: ${done[m]||0} series (meta ${lo}–${hi})`};
      const shapes=Object.entries(V78_SHAPES).map(([m,arr])=>`<g class="v78-m" data-v78-m="${esc(m)}" fill="${col(m)}"><title>${esc(tip(m))}</title>${arr.join('')}</g>`).join('');
      const legend=v78MapMode==='rest'?'<span><i style="background:#e5534b"></i>0–1 días</span><span><i style="background:#e0a030"></i>2–3</span><span><i style="background:var(--green)"></i>4–7 · listo</span><span><i style="background:var(--v78-none)"></i>+7 o nunca</span>':'<span><i style="background:#e0a030"></i>Corto</span><span><i style="background:var(--green)"></i>En rango</span><span><i style="background:#4aa3ff"></i>De más</span><span><i style="background:var(--v78-none)"></i>Nada</span>';
      const forgot=v78MapMode==='rest'?MUSCLE_ORDER.filter(m=>{const d=last[m];return !d||(parseD(t)-parseD(d))/864e5>7}):[];
      return `<div class="v78-body"><div class="v78-seg"><button class="${v78MapMode==='sets'?'on':''}" data-v78-map="sets">Series</button><button class="${v78MapMode==='rest'?'on':''}" data-v78-map="rest">Descanso</button></div><svg viewBox="0 0 240 234" role="img" aria-label="Mapa del cuerpo por músculo">${v78Base(60)}${v78Base(180)}${shapes}<text x="60" y="232" text-anchor="middle">Frente</text><text x="180" y="232" text-anchor="middle">Espalda</text></svg><div class="v78-legend">${legend}</div><div class="small v78-mtip" id="v78MTip">Toca un músculo para ver el detalle.</div>${forgot.length?`<p class="small">Más de una semana sin entrenar: ${esc(forgot.join(', '))}.</p>`:''}</div>`;
    }
    const _mh78=muscleHtml;
    muscleHtml=function(){const h=_mh78.apply(this,arguments);try{return h.replace('<div class="mlist">',v78BodySvg()+'<div class="mlist">')}catch(e){console.error(e);return h}};
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-v78-map]');if(b){v78MapMode=b.dataset.v78Map;try{renderAchExtras()}catch(err){console.error(err)}return}
      const m=e.target.closest('[data-v78-m]');if(m){const t=m.querySelector('title')?.textContent||'';const tip=$('#v78MTip');if(tip)tip.textContent=t;m.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));m.classList.add('on')}
    });

    /* ---------- (2) Escribir un entreno pasado ---------- */
    let v78TxtPick={};
    function v78Names(){const s=new Set();for(const x of EXERCISE_CATALOG)s.add(x.name);for(const x of data.customExercises||[])if(x?.name)s.add(x.name);for(const w of data.workouts||[])for(const e of w.exercises||[])if(e.name)s.add(e.name);return [...s]}
    function v78Match(q){
      const n=v78Norm(q);if(!n)return null;const qt=n.split(' ').filter(w=>w.length>1);let best=null,bs=0,s2=0;
      const freq={};for(const w of data.workouts||[])for(const e of w.exercises||[])freq[e.name]=(freq[e.name]||0)+1;
      for(const name of v78Names()){const c=v78Norm(name);let sc=freq[name]?Math.min(6,1+freq[name]/4):0;if(c===n)sc+=100;else if(c.startsWith(n)||n.startsWith(c))sc+=85-Math.abs(c.length-n.length)/4;else if(c.includes(n)||n.includes(c))sc+=75-Math.abs(c.length-n.length)/4;else{const ct=c.split(' ');const hit=qt.filter(w=>ct.some(x=>x===w||(w.length>3&&x.startsWith(w.slice(0,Math.max(4,w.length-1)))))).length;sc=qt.length&&hit?sc+hit/Math.max(qt.length,ct.length)*70:0}if(sc>bs){s2=bs;bs=sc;best=name}else if(sc>s2)s2=sc}
      if(bs<45)return null;return {name:best,unsure:bs<100&&bs-s2<3};
    }
    function v78LastSet(name){for(const w of sorted()){const e=(w.exercises||[]).find(x=>x.name===name);if(!e)continue;const st=[...(e.sets||[])].reverse().find(v78Eff);if(st)return {e,st}}return null}
    function v78ParseLine(line){
      let s=' '+String(line).replace(/\t/g,' ').trim()+' ';
      if(!s.trim())return null;
      s=s.replace(/(?<![x×*]\s*\d*)(\d+),(\d+)(?=\s*(?:kg|kilos?|lbs?|libras?)?\s*(?:por lado|c\/l|pl)?\s*[x×*])/gi,'$1.$2');
      const m=s.search(/\s(\d+(?:\.\d+)?\s*(?:kg|kilos?|lbs?|libras?)?\s+\d+\s*[x×*]\s*\d|\d+(?:\.\d+)?\s*(?:kg|kilos?|lbs?|libras?)?\s*(?:por lado|c\/l|pl)?\s*[x×*]\s*\d|(?:pc|bw|peso corporal)\b)/i);
      if(m<0)return {name:s.trim(),err:'No veo series: escribe peso x reps (ej. 60x8).'};
      const name=s.slice(0,m).trim();let rest=s.slice(m).trim();
      if(!name)return {name:'',err:'Falta el nombre del ejercicio.'};
      if(/\d\s*(s|seg|min)\b/i.test(rest))return {name,err:'La app no guarda tiempos: escríbelo como reps.'};
      const lower=rest.toLowerCase(),unit=/\b(lbs?|libras?)\b/.test(lower)?'lb':'kg',perSide=/por lado|c\/l|\bpl\b/.test(lower),bw=/\b(pc|bw|peso corporal)\b/.test(lower);
      let rirAll=null;const ra=lower.match(/(?:^|\s)(?:@\s*)?(?:rir\s*|r)(\d)\s*$/);if(ra){rirAll=Number(ra[1]);rest=rest.slice(0,ra.index)}
      rest=rest.replace(/(\d)\s*(?:kg|kilos?|lbs?|libras?)\b/gi,'$1 ').replace(/por lado|c\/l|\bpl\b|\b(?:pc|bw|peso corporal)\b|\b(?:kg|kilos?|lbs?|libras?)\b/gi,' ').replace(/\s+/g,' ').trim();
      const sets=[];const push=(load,reps,rir)=>{if(!(reps>0)||reps>100)return false;sets.push({load:bw?0:load,reps,rir:rir!=null?rir:rirAll});return true};
      const big=rest.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*[x×*]\s*(\d+)$/);
      if(big&&!bw){const n=Number(big[2]);if(n>20)return {name,err:'Demasiadas series en una línea.'};for(let i=0;i<n;i++)push(Number(big[1]),Number(big[3]))}
      else{
        for(let ch of rest.split(/[,;]|\s+(?=\d+(?:\.\d+)?\s*[x×*])/).map(x=>x.trim()).filter(Boolean)){
          let rir=null;const rr=ch.match(/(?:@\s*)?(?:rir\s*|r)(\d)$/i);if(rr){rir=Number(rr[1]);ch=ch.slice(0,rr.index).trim()}
          const nums=ch.split(/\s*[x×*]\s*/).map(Number);if(!nums.length||nums.some(x=>!Number.isFinite(x)))return {name,err:`No entiendo «${ch}».`};
          if(bw){if(nums.length===1)push(0,nums[0],rir);else if(nums.length===2){if(nums[0]>20)return {name,err:'Demasiadas series.'};for(let i=0;i<nums[0];i++)push(0,nums[1],rir)}else return {name,err:`No entiendo «${ch}».`}}
          else if(nums.length===2)push(nums[0],nums[1],rir);
          else if(nums.length===3){if(nums[2]>20)return {name,err:'Demasiadas series.'};for(let i=0;i<nums[2];i++)push(nums[0],nums[1],rir)}
          else return {name,err:`«${ch}»: escribe peso x reps (o peso x reps x series).`};
        }
      }
      if(!sets.length)return {name,err:'No encontré series válidas.'};
      return {name,sets,unit,perSide,bw};
    }
    function v78ParseAll(){
      const lines=($('#v78TxtArea')?.value||'').split('\n');const out=[];
      lines.forEach((ln,i)=>{if(!ln.trim())return;const r=v78ParseLine(ln);if(!r)return;r.idx=i;r.raw=ln;const pk=v78TxtPick[ln.trim()],mt=pk?null:(r.name?v78Match(r.name):null);r.ex=pk||mt?.name||null;if(!r.err&&!r.ex)r.err=`No sé qué ejercicio es «${r.name}»: elígelo.`;else if(!r.err&&mt?.unsure)r.err=`Hay varios parecidos a «${r.name}»: elige cuál.`;out.push(r)});
      return out;
    }
    function v78SetFor(r,s){
      const ref=v78LastSet(r.ex),cat=catalogEntry(r.ex),eqDef=ref?setEquipment(ref.st,ref.e.equipment||''):(cat.equipment||'');
      const eq=r.bw?'Peso corporal':eqDef;
      const mode=r.perSide?'per_side':(r.bw?'total':(ref?loadMode(ref.st,eqDef):(cat.loadMode||defaultLoadMode(eq,cat.execution))));
      const unit=r.unit==='lb'?'lb':(ref&&!r.bw&&ref.st.unit==='lb'&&!/kg/i.test(r.raw)?'lb':'kg');
      return {id:uid(),load:s.load,unit,equipment:eq,station:ref?.st.station||'',execution:ref?.st.execution||cat.execution||'bilateral',solo:s.reps,assisted:0,rir:s.rir==null?null:s.rir,type:'normal',loadMode:mode,startedAt:null,completedAt:null,actualRestSeconds:null,targetRestSeconds:null,restExcludedMs:0,drops:[],restPauses:[]};
    }
    function v78TxtPreview(){
      const box=$('#v78TxtPrev');if(!box)return;const rs=v78ParseAll();
      box.innerHTML=rs.length?rs.map(r=>{const sets=r.sets?r.sets.map(s=>`${r.bw?'PC':s.load+' '+(r.unit==='lb'?'lb':'kg')+(r.perSide?' c/l':'')} × ${s.reps}${s.rir!=null?' · RIR '+s.rir:''}`).join(' · '):'';
        return `<div class="v78-pl ${r.err?'bad':'ok'}"><div class="row between" style="gap:6px"><strong>${r.err?'⚠️':'✓'} ${esc(r.ex||r.name||'—')}</strong><select data-v78-pick="${esc(r.raw.trim())}" aria-label="Elegir ejercicio">${'<option value="">Cambiar…</option>'+v78Names().sort((a,b)=>a.localeCompare(b,'es')).map(n=>`<option value="${esc(n)}" ${n===r.ex?'selected':''}>${esc(n)}</option>`).join('')}</select></div><div class="small">${r.err?esc(r.err):esc(sets)}</div></div>`}).join(''):'<p class="small">Escribe una línea por ejercicio y aquí ves cómo la entendí.</p>';
      const ok=rs.length&&rs.every(r=>!r.err);const b=$('#v78TxtSave');if(b){b.disabled=!ok;b.textContent=ok?`Guardar entreno (${rs.length} ejercicio${rs.length===1?'':'s'})`:'Guardar entreno'}
    }
    function v78OpenTxt(){
      v78TxtPick={};const y=addDaysStr(today(),-1);
      openFoodModal('✍️ Escribir un entreno pasado',`<div class="workout-head"><div class="field"><label>Fecha</label><input type="date" id="v78TxtDate" value="${y}" max="${today()}"></div><div class="field"><label>Nombre</label><input id="v78TxtTitle" placeholder="Ej. Lunes · Push"></div></div><div class="field" style="margin-top:8px"><label>Una línea por ejercicio</label><textarea id="v78TxtArea" rows="6" placeholder="Press banca 60x8, 60x8, 62,5x6&#10;Sentadilla 100kg 5x5&#10;Dominadas pc 3x8&#10;Curl martillo 12 por lado x10 r1"></textarea></div><p class="small">peso x reps, separadas por coma · «100 5x5» = 5 series de 5 · «pc» = peso corporal · «lb» · «por lado» · «r2» = RIR 2. Si no dices kg/lb ni por lado, uso lo de la última vez de ese ejercicio.</p><div id="v78TxtPrev"></div><div class="modal-actions"><button class="primary" id="v78TxtSave" disabled>Guardar entreno</button></div>`);
      v78TxtPreview();setTimeout(()=>$('#v78TxtArea')?.focus(),60);
    }
    function v78SaveTxt(){
      const rs=v78ParseAll();if(!rs.length||rs.some(r=>r.err)){toast('Revisa las líneas marcadas con ⚠️.');return}
      const date=$('#v78TxtDate')?.value;if(!date||date>today()){toast('Elige una fecha válida (hoy o antes).');return}
      const exs=[];for(const r of rs){let ex=exs.find(x=>x.name===r.ex&&!r.bw===(x.equipment!=='Peso corporal'));const sets=r.sets.map(s=>v78SetFor(r,s));if(ex){ex.sets.push(...sets);ex.plannedSets=ex.sets.length;continue}const ref=v78LastSet(r.ex);exs.push({id:uid(),catalogId:catalogEntry(r.ex).id,name:r.ex,equipment:r.bw?'Peso corporal':(ref?ref.e.equipment||'':catalogEntry(r.ex).equipment||''),station:ref?.e.station||'',note:'',plannedSets:sets.length,sets})}
      const w={id:uid(),date,title:($('#v78TxtTitle')?.value||'').trim()||'Entreno escrito',schemaVersion:SCHEMA_VERSION,createdAt:Date.now(),written:true,planSnapshot:exs.map(e=>({id:e.id,name:e.name,plannedSets:e.sets.length,completedSets:e.sets.length,skipped:false})),exercises:exs};
      data.workouts.push(w);rebuildPRs();closeM('foodModal');persist();toast(`Entreno del ${dateLabel(date)} guardado ✓`);
    }
    document.addEventListener('input',e=>{if(e.target.id==='v78TxtArea')v78TxtPreview()});
    document.addEventListener('change',e=>{const s=e.target.closest?.('[data-v78-pick]');if(s){if(s.value)v78TxtPick[s.dataset.v78Pick]=s.value;else delete v78TxtPick[s.dataset.v78Pick];v78TxtPreview()}});
    document.addEventListener('click',e=>{if(e.target.closest('#v78TxtSave')){v78SaveTxt();return}if(e.target.closest('[data-v78-txt]'))v78OpenTxt()});

    /* ---------- (3) Editar entreno: agregar, copiar y quitar ---------- */
    let v78EB=null,v78Saving=false,v78Undo=[];
    const v78Put=(w,o)=>{for(const k of Object.keys(w))delete w[k];Object.assign(w,o)};
    const v78EW=()=>v78EB?data.workouts.find(x=>x.id===v78EB.id):null;
    const _oew78=openEditWorkout,_sew78=saveEditedWorkout;
    openEditWorkout=function(id){if(!v78EB||v78EB.id!==id){const w=data.workouts.find(x=>x.id===id);v78EB=w?{id,json:JSON.stringify(w)}:null;v78Undo=[]}const r=_oew78.apply(this,arguments);try{v78DecorEdit()}catch(e){console.error(e)}return r};
    function v78ApplyEdit(){const sv={p:persist,c:closeEdit,t:toast,r:rebuildPRs};persist=()=>{};closeEdit=()=>{};toast=()=>{};rebuildPRs=()=>{};try{_sew78()}finally{persist=sv.p;closeEdit=sv.c;toast=sv.t;rebuildPRs=sv.r}}
    function v78EditOp(fn,msg){const w=v78EW();if(!w)return;const sc=$('#editModal .modal-panel')?.scrollTop||0;v78ApplyEdit();v78Undo.push(JSON.stringify(w));if(v78Undo.length>30)v78Undo.shift();if(fn(w)===false){v78Undo.pop();return}openEditWorkout(w.id);const p=$('#editModal .modal-panel');if(p)p.scrollTop=sc;if(msg)toast(msg)}
    function v78DecorEdit(){
      const w=v78EW(),root=$('#editContent');if(!w||!root)return;
      if(v78Undo.length)root.insertAdjacentHTML('afterbegin',`<div class="v78-undo"><span class="small">Cambios sin guardar</span><button class="secondary mini" data-v78-undo>↩ Deshacer</button></div>`);
      root.querySelectorAll('[data-edit-ex]').forEach(exEl=>{const ei=Number(exEl.dataset.editEx);
        exEl.querySelectorAll('[data-edit-set]').forEach(setEl=>{const si=Number(setEl.dataset.editSet);setEl.classList.add('v78-sw');setEl.insertAdjacentHTML('beforeend',`<span class="v78-sa"><button class="secondary mini" data-v78-cp="${ei}:${si}" title="Copiar serie" aria-label="Copiar serie">⧉</button><button class="secondary mini danger" data-v78-rm="${ei}:${si}" title="Quitar serie" aria-label="Quitar serie">✕</button></span>`)});
        exEl.insertAdjacentHTML('beforeend',`<div class="v78-exa"><button class="secondary mini" data-v78-add="${ei}">＋ Serie</button><button class="secondary mini danger" data-v78-rmex="${ei}">Quitar ejercicio</button></div>`)});
      root.insertAdjacentHTML('beforeend',`<div class="card v78-addex"><strong>＋ Agregar ejercicio</strong><div class="row" style="gap:6px;margin-top:6px"><select id="v78AddEx" style="flex:1">${catalogOptions('')}</select><button class="secondary" data-v78-addex>Agregar</button></div><p class="small">Desliza el número de la serie (S1, S2…) a la izquierda para quitarla o a la derecha para copiarla; ⧉ y ✕ están al final de cada fila. Nada se guarda hasta «Guardar cambios».</p></div>`);
    }
    const v78RmSet=(ei,si)=>v78EditOp(w=>{const ex=w.exercises[ei];if(!ex)return false;if(ex.sets.length<=1){if(w.exercises.length<=1){toast('Es la única serie. Para borrar el entreno usa 🗑 en el Historial.');return false}w.exercises.splice(ei,1);return}ex.sets.splice(si,1);ex.plannedSets=ex.sets.filter(isEffectiveSet).length||ex.sets.length},'Serie quitada · ↩ Deshacer arriba');
    const v78CpSet=(ei,si)=>v78EditOp(w=>{const ex=w.exercises[ei],st=ex?.sets?.[si];if(!st)return false;const c=JSON.parse(JSON.stringify(st));c.id=uid();ex.sets.splice(si+1,0,c);ex.plannedSets=ex.sets.filter(isEffectiveSet).length},'Serie copiada');
    document.addEventListener('click',e=>{
      if(!e.target.closest('#editModal'))return;let b;
      if(e.target.closest('[data-v78-undo]')){const w=v78EW(),j=v78Undo.pop();if(w&&j){v78Put(w,JSON.parse(j));openEditWorkout(w.id);toast('Deshecho')}return}
      if((b=e.target.closest('[data-v78-rm]'))){const [ei,si]=b.dataset.v78Rm.split(':').map(Number);v78RmSet(ei,si);return}
      if((b=e.target.closest('[data-v78-cp]'))){const [ei,si]=b.dataset.v78Cp.split(':').map(Number);v78CpSet(ei,si);return}
      if((b=e.target.closest('[data-v78-add]'))){const ei=Number(b.dataset.v78Add);v78EditOp(w=>{const ex=w.exercises[ei];if(!ex)return false;const last=[...ex.sets].reverse().find(isEffectiveSet)||ex.sets.at(-1);const c=last?JSON.parse(JSON.stringify(last)):{load:0,unit:'kg',solo:0,assisted:0,rir:null,type:'normal'};c.id=uid();c.type=c.type==='warmup'?'normal':c.type;ex.sets.push(c);ex.plannedSets=ex.sets.filter(isEffectiveSet).length},'Serie agregada (copia de la última)');return}
      if((b=e.target.closest('[data-v78-rmex]'))){const ei=Number(b.dataset.v78Rmex);v78EditOp(w=>{if(w.exercises.length<=1){toast('Es el único ejercicio. Para borrar el entreno usa 🗑 en el Historial.');return false}w.exercises.splice(ei,1)},'Ejercicio quitado · ↩ Deshacer arriba');return}
      if(e.target.closest('[data-v78-addex]')){const name=$('#v78AddEx')?.value;if(!name){toast('Elige un ejercicio.');return}v78EditOp(w=>{const ref=v78LastSet(name),cat=catalogEntry(name),eq=ref?ref.e.equipment||'':cat.equipment||'';const st=ref?{...JSON.parse(JSON.stringify(ref.st)),solo:0,rir:null,type:'normal'}:{load:0,unit:cat.unit==='lb'?'lb':'kg',equipment:eq,station:'',execution:cat.execution||'bilateral',solo:0,assisted:0,rir:null,type:'normal',loadMode:cat.loadMode||defaultLoadMode(eq,cat.execution),drops:[],restPauses:[]};st.id=uid();w.exercises.push({id:uid(),catalogId:cat.id,name,equipment:eq,station:ref?.e.station||'',note:'',plannedSets:1,sets:[st]})},'Ejercicio agregado: llena peso y reps');return}
    },true);
    const v78SaveBtn=$('#saveEdit');if(v78SaveBtn)v78SaveBtn.addEventListener('click',()=>{v78Saving=true;setTimeout(()=>{v78Saving=false},0)},true);
    try{new MutationObserver(()=>{const m=$('#editModal');if(!m||!m.classList.contains('hidden')||!v78EB)return;if(!v78Saving){const w=v78EW();if(w&&JSON.stringify(w)!==v78EB.json)v78Put(w,JSON.parse(v78EB.json))}v78EB=null;v78Undo=[]}).observe($('#editModal'),{attributes:true,attributeFilter:['class']})}catch(e){console.error(e)}
    // Deslizar series en el editor
    (()=>{let sw=null;
      document.addEventListener('touchstart',e=>{const lab=e.target.closest?.('#editModal .v78-sw > span.small'),row=lab?.parentElement;if(!row||e.touches.length!==1){sw=null;return}sw={row,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,lock:null}},{passive:true});
      document.addEventListener('touchmove',e=>{if(!sw)return;const dx=e.touches[0].clientX-sw.x,dy=e.touches[0].clientY-sw.y;if(sw.lock===null&&(Math.abs(dx)>10||Math.abs(dy)>10))sw.lock=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y';if(sw.lock!=='x')return;sw.dx=dx;sw.row.style.transform=`translateX(${dx}px)`;sw.row.style.background=dx<-70?'rgba(229,83,75,.25)':dx>70?'rgba(74,163,255,.22)':''},{passive:true});
      document.addEventListener('touchend',()=>{if(!sw)return;const {row,dx,lock}=sw;sw=null;row.style.transform='';row.style.background='';if(lock!=='x'||Math.abs(dx)<80)return;const exEl=row.closest('[data-edit-ex]'),ei=Number(exEl?.dataset.editEx),si=Number(row.dataset.editSet);if(!Number.isFinite(ei)||!Number.isFinite(si))return;if(dx<0)v78RmSet(ei,si);else v78CpSet(ei,si)});
    })();

    /* ---------- (4) Por qué este peso ---------- */
    function v78Range(txt){const m=String(txt||'').match(/(\d+)\s*[–\-a]+\s*(\d+)/);if(m)return [Number(m[1]),Number(m[2])];const n=String(txt||'').match(/\d+/);return n?[Number(n[0]),Number(n[0])]:null}
    function v78Why(ex,index){
      const st=ex.sets[index];if(!st||!isEffectiveSet(st))return '';
      const tg=(ex.targets||[]).filter(isEffectiveSet).filter(x=>Number(x.solo)>0),rg=v78Range(ex.plannedReps),rirTxt=ex.plannedRir||'1–2',inc=Number(catalogProfile(ex.name).increment)||0;
      const lines=[];
      if(!tg.length){lines.push(`No hay una sesión anterior de este ejercicio con este implemento. Elige un peso con el que llegues a ${rg?rg[0]+'–'+rg[1]:'tu rango de'} reps dejando RIR ${esc(rirTxt)}.`)}
      else{
        const eq=ex.equipment||'',ref=targetForSet(ex,index)||tg[0];
        lines.push(`La vez pasada (${esc(dateLabel(ex.previousDate))}): ${tg.map(x=>`${esc(loadText(x,setEquipment(x,eq)))} × ${Number(x.solo)}${x.rir!=null&&x.rir!==''?' (RIR '+esc(rirText(x.rir))+')':''}`).join(' · ')}.`);
        if(Number(st.load)>0&&ref&&Number(st.load)!==Number(ref.load))lines.push(`Hoy tienes ${esc(loadText(st,setEquipment(st,eq)))}: distinto a esa serie (${esc(loadText(ref,setEquipment(ref,eq)))}).`);
        else lines.push('La app te deja el mismo peso de esa serie para que compares contra ti mismo.');
        if(rg){const [lo,hi]=rg,reps=tg.map(x=>Number(x.solo)),lastRir=tg.map(x=>x.rir).filter(x=>x!=null&&x!=='').map(Number);
          if(reps.every(r=>r>=hi))lines.push(`<b>Toca subir:</b> llegaste al tope del rango (${hi}) en todas las series. Sube ${inc?'+'+inc+' '+esc(unitName(ref?.unit||'kg')):'al siguiente peso disponible'} y vuelve a buscar ${lo}+ reps.`);
          else if(reps.some(r=>r<lo))lines.push(`<b>Repite el peso:</b> en alguna serie quedaste por debajo de ${lo} reps. Cuando todas lleguen a ${lo} o más, sigues sumando reps.`);
          else lines.push(`<b>Repite el peso y suma reps:</b> estás dentro del rango ${lo}–${hi}. Cuando hagas ${hi} en todas, sube el peso.`);
          if(lastRir.length&&Math.min(...lastRir)>=3)lines.push('Te quedó margen (RIR 3 o más): puedes subir antes.');
        }
      }
      return `<details class="v78-why"><summary>💡 Por qué este peso</summary>${lines.map(l=>`<p class="small">${l}</p>`).join('')}</details>`;
    }
    const _sg78=seriesGuidance;
    seriesGuidance=function(ex,index){const h=_sg78.apply(this,arguments);try{return h+v78Why(ex,index)}catch(e){console.error(e);return h}};

    /* ---------- (5) Tu año (mapa de calor) + (8) Fuerza relativa, en Logros ---------- */
    let v78Year=null,v78HeatDay=null;
    function v78DayStats(){const r={};for(const w of data.workouts||[]){const d=String(w.date).slice(0,10);const x=r[d]||(r[d]={sets:0,titles:[]});x.sets+=(w.exercises||[]).reduce((n,e)=>n+(e.sets||[]).filter(v78Eff).length,0);x.titles.push(w.title||'Entrenamiento')}return r}
    function v78HeatHtml(){
      const st=v78DayStats(),years=[...new Set(Object.keys(st).map(d=>d.slice(0,4)))].sort(),cy=today().slice(0,4);if(!years.includes(cy))years.push(cy);
      const y=v78Year&&years.includes(v78Year)?v78Year:cy;const start=v78MondayStr(`${y}-01-01`),end=y===cy?today():`${y}-12-31`;
      let cells='',d=start,col=0,count=0,setsY=0;const months=[];
      while(d<=end||parseD(d).getDay()!==1){
        if(parseD(d).getDay()===1){if(col)cells+='</div>';cells+='<div class="v78-hc">';col++;const dd=parseD(d);if(dd.getDate()<=7&&d.slice(0,4)===y)months.push([col,dd.toLocaleDateString('es-CO',{month:'short'})])}
        const inY=d.slice(0,4)===y&&d<=end,x=st[d],n=x?x.sets:0;if(inY&&x){count++;setsY+=n}
        const lvl=!inY?'out':!x?'0':n>=20?'4':n>=14?'3':n>=8?'2':'1';
        cells+=`<i class="l${lvl}${d===v78HeatDay?' sel':''}" ${inY?`data-v78-day="${d}"`:''}></i>`;
        d=addDaysStr(d,1);if(d>end&&parseD(d).getDay()===1)break;
      }
      cells+='</div>';
      const sel=v78HeatDay&&st[v78HeatDay]?`${dateLabel(v78HeatDay)} · ${esc(st[v78HeatDay].titles.join(' + '))} · ${st[v78HeatDay].sets} series`:v78HeatDay?`${dateLabel(v78HeatDay)} · descanso`:'Toca un día para ver qué hiciste.';
      return `<div class="sectionhead"><div><h2>📅 Tu año</h2><p>Cada cuadro es un día; más oscuro = más series.</p></div></div><div class="card"><div class="v78-seg">${years.map(x=>`<button class="${x===y?'on':''}" data-v78-year="${x}">${x}</button>`).join('')}</div><div class="v78-heat" id="v78Heat"><div class="v78-hm">${months.map(([c,m])=>`<span style="grid-column:${c}">${esc(m)}</span>`).join('')}</div><div class="v78-hg">${cells}</div></div><div class="v78-legend"><span>Menos</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>Más</span></div><p class="small" id="v78HeatSel">${sel}</p><p class="small">${count} día${count===1?'':'s'} entrenados en ${y} · ${v78Num(setsY)} series efectivas.</p></div>`;
    }
    function v78MondayStr(s){const d=parseD(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return dstr(d)}
    function v78StrengthHtml(){
      const from=addDaysStr(today(),-90),best=new Map();let total=0;
      for(const w of data.workouts||[])for(const e of w.exercises||[])for(const st of e.sets||[]){
        if(!v78Eff(st))continue;const eq=setEquipment(st,e.equipment||'');const kg=v78Kg(st,eq),reps=Number(st.solo)||0;total+=kg*reps;
        if(w.date<from||!(kg>0)||reps<1||reps>12||eq==='Peso corporal'||st.loadOk===false)continue;
        const e1=kg*(1+reps/30),cur=best.get(e.name);if(!cur||e1>cur.e1)best.set(e.name,{e1,date:w.date,kg,reps,st,eq})}
      const rows=[...best.entries()].sort((a,b)=>b[1].e1-a[1].e1).slice(0,10);
      const anyBw=(data.bodyWeights||[]).some(x=>Number(x.kg)>0);
      const list=rows.length?rows.map(([n,x])=>{const bw=v78BodyKg(x.date),r=bw?x.e1/bw:null;return `<div class="v78-sr"><div><strong>${esc(n)}</strong><div class="small">${esc(loadText(x.st,x.eq))} × ${x.reps} · ${esc(dateLabel(x.date).replace(/ de \d{4}$/,''))}${bw?` · pesabas ${bw.toFixed(1)} kg`:''}</div></div><div class="v78-sv"><b>${r?r.toFixed(2)+'×':'—'}</b><small>1RM ≈ ${Math.round(x.e1)} kg</small></div></div>`}).join(''):'<p class="small">Aún no hay series con peso en los últimos 90 días.</p>';
      return `<div class="sectionhead"><div><h2>💪 Fuerza relativa</h2><p>Tu 1RM estimado dividido por lo que pesabas ese día.</p></div></div><div class="card">${list}<p class="small">${anyBw?'El peso del día sale de tus pesajes (entre el anterior y el siguiente, máximo 30 días).':'Registra tu peso en Cuerpo para ver cuántas veces tu peso levantas.'} 1RM estimado con la fórmula de Epley usando series de 12 reps o menos de los últimos 90 días. Con mancuernas «por lado» cuenta las dos.</p><div class="v78-total">🏋️ En total has levantado <b>${v78Num(total)} kg</b> (${(total/1000).toLocaleString('es-CO',{maximumFractionDigits:1})} toneladas) en series efectivas.</div></div>`;
    }
    const _rae78=renderAchExtras;
    renderAchExtras=function(){const r=_rae78.apply(this,arguments);try{let h=$('#v78Ach');const host=$('#achWeekly');if(!host)return r;if(!h){h=document.createElement('div');h.id='v78Ach';host.after(h)}h.innerHTML=v78HeatHtml()+v78StrengthHtml();const hm=$('#v78Heat');if(hm&&!v78HeatDay)hm.scrollLeft=hm.scrollWidth}catch(e){console.error(e)}return r};
    document.addEventListener('click',e=>{
      let b;if((b=e.target.closest('[data-v78-year]'))){v78Year=b.dataset.v78Year;v78HeatDay=null;renderAchExtras();return}
      if((b=e.target.closest('[data-v78-day]'))){v78HeatDay=b.dataset.v78Day;const st=v78DayStats()[v78HeatDay],p=$('#v78HeatSel');$$('#v78Heat i.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');if(p)p.textContent=st?`${dateLabel(v78HeatDay)} · ${st.titles.join(' + ')} · ${st.sets} series`:`${dateLabel(v78HeatDay)} · descanso`}
    });

    /* ---------- (6) Tu actividad: comparación ---------- */
    function v78Range2(period){const t=today();if(period==='week'){const s=weekOf(t),n=Math.round((parseD(t)-parseD(s))/864e5),ps=addDaysStr(s,-7);return {cur:[s,t],prev:[ps,addDaysStr(ps,n)],lbl:'la semana pasada a esta altura'}}if(period==='month'){const s=t.slice(0,8)+'01',pd=parseD(s);pd.setMonth(pd.getMonth()-1);const ps=dstr(pd),day=Number(t.slice(8,10)),last=new Date(pd.getFullYear(),pd.getMonth()+1,0).getDate();return {cur:[s,t],prev:[ps,ps.slice(0,8)+String(Math.min(day,last)).padStart(2,'0')],lbl:'el mes pasado a esta altura'}}return null}
    const v78In=([a,b])=>(data.workouts||[]).filter(w=>w.date>=a&&w.date<=b);
    function v78Delta(c,p,fmt=v78Num){if(!p&&!c)return '<small class="v78-d">=</small>';if(!p)return '<small class="v78-d up">nuevo</small>';const d=c-p,pct=Math.round(d/p*100);return `<small class="v78-d ${d>0?'up':d<0?'down':''}">${d>0?'▲':d<0?'▼':'='} ${d?Math.abs(pct)+'%':''}</small>`}
    const _ran78=renderAnalytics;
    renderAnalytics=function(){const r=_ran78.apply(this,arguments);v78Cmp();return r};
    document.addEventListener('change',e=>{if(e.target.id==='statsPeriod')setTimeout(v78Cmp,0)});
    function v78Cmp(){const r=undefined;try{
      let box=$('#v78Cmp');const grid=$('#analyticsGrid');if(!grid)return r;if(!box){box=document.createElement('div');box.id='v78Cmp';grid.after(box)}
      const period=$('#statsPeriod')?.value||'week',R=v78Range2(period);if(!R){box.innerHTML='';return r}
      const c=v78In(R.cur),p=v78In(R.prev),cv=v78Vol(c),pv=v78Vol(p),cs=v78Sets(c),ps=v78Sets(p),cr=c.reduce((n,w)=>n+(w.prs?.length||0),0),pr=p.reduce((n,w)=>n+(w.prs?.length||0),0);
      const mus={};for(const w of c)for(const e of w.exercises||[]){const n=(e.sets||[]).filter(v78Eff).length;if(n)for(const m of musclesOf(e.name))mus[m]=(mus[m]||0)+n}
      const ms=MUSCLE_ORDER.map(m=>[m,mus[m]||0]).sort((a,b)=>b[1]-a[1]),top=ms[0]&&ms[0][1]?ms[0]:null,low=ms.filter(x=>x[1]>0).at(-1),zero=ms.filter(x=>!x[1]).map(x=>x[0]);
      box.innerHTML=`<div class="v78-cmp"><div><span>Sesiones</span><b>${c.length}</b>${v78Delta(c.length,p.length)}</div><div><span>Series</span><b>${cs}</b>${v78Delta(cs,ps)}</div><div><span>Volumen</span><b>${v78Num(cv)} kg</b>${v78Delta(cv,pv)}</div><div><span>Récords</span><b>${cr}</b>${v78Delta(cr,pr)}</div></div><p class="small">Comparado con ${R.lbl} (${p.length} ${p.length===1?'sesión':'sesiones'}, ${v78Num(pv)} kg). Volumen = peso × reps de las series efectivas.${top?` Más trabajado: <b>${esc(top[0])}</b> (${top[1]} series)${low&&low[0]!==top[0]?` · menos: ${esc(low[0])} (${low[1]})`:''}.`:''}${zero.length&&c.length?` Sin series: ${esc(zero.join(', '))}.`:''}</p>`;
    }catch(e){console.error(e)}}

    /* ---------- (7) Fotos: antes/después deslizando ---------- */
    const _opv78=openPhotoView;
    openPhotoView=function(ids){const r=_opv78.apply(this,arguments);try{
      if(!Array.isArray(ids)||ids.length!==2)return r;const view=$('#foodModalBody .ph-view.two');if(!view)return r;
      const ps=ids.map(id=>photoList().find(p=>p.id===id)).filter(Boolean);if(ps.length!==2)return r;
      const [a,b]=[...ps].sort((x,y)=>String(x.date).localeCompare(String(y.date))),src=p=>photoGet(p.id)||photoGet(p.id+'_t');
      view.insertAdjacentHTML('beforebegin',`<div class="v78-seg" style="margin-bottom:8px"><button data-v78-ph="side">Lado a lado</button><button class="on" data-v78-ph="slide">Deslizar</button></div><div class="v78-ba" id="v78BA"><img src="${src(b)}" alt="Después"><div class="v78-baTop" id="v78BATop"><img src="${src(a)}" alt="Antes"></div><div class="v78-baLine" id="v78BALine"></div><span class="v78-baL">Antes · ${esc(dateLabel(a.date).replace(/ de \d{4}$/,''))}</span><span class="v78-baR">Después · ${esc(dateLabel(b.date).replace(/ de \d{4}$/,''))}</span><input type="range" min="0" max="100" value="50" id="v78BARange" aria-label="Mover la línea entre antes y después"></div>`);
      view.classList.add('hidden');v78BASet(50);
    }catch(e){console.error(e)}return r};
    function v78BASet(v){const t=$('#v78BATop'),l=$('#v78BALine');if(t)t.style.clipPath=`inset(0 ${100-v}% 0 0)`;if(l)l.style.left=v+'%'}
    document.addEventListener('input',e=>{if(e.target.id==='v78BARange')v78BASet(Number(e.target.value))});
    document.addEventListener('click',e=>{const b=e.target.closest('[data-v78-ph]');if(!b)return;const slide=b.dataset.v78Ph==='slide';$('#v78BA')?.classList.toggle('hidden',!slide);$('#foodModalBody .ph-view.two')?.classList.toggle('hidden',slide);$$('[data-v78-ph]').forEach(x=>x.classList.toggle('on',x===b))});

    /* ---------- (9) ¿Cómo llegas hoy? ---------- */
    const V78_Q=[['s','😴 Sueño',[['mal','Mal'],['ok','Regular'],['bien','Bien']]],['e','⚡ Energía',[['baja','Baja'],['normal','Normal'],['alta','Alta']]],['d','🦵 Dolor muscular',[['nada','Nada'],['algo','Algo'],['mucho','Mucho']]]];
    const v78Lbl=(k,v)=>{const q=V78_Q.find(x=>x[0]===k);return q?.[2].find(x=>x[0]===v)?.[1]||''};
    function v78CheckBad(c){return !!c&&!c.skip&&(c.s==='mal'||c.e==='baja'||c.d==='mucho')}
    function v78CheckHtml(){
      const cfg=v78Cfg(),t=today(),c=cfg.check[t]||{},full=c.s&&c.e&&c.d;
      if(c.skip)return '';
      if(full&&!c.edit)return `<div class="v78-ck done"><span>Hoy: 😴 ${esc(v78Lbl('s',c.s))} · ⚡ ${esc(v78Lbl('e',c.e))} · 🦵 ${esc(v78Lbl('d',c.d))}${v78CheckBad(c)?' · <b>sin buscar récords hoy</b>':''}</span><button class="secondary mini" data-v78-ckedit>Cambiar</button></div>`;
      return `<div class="card v78-ck"><div class="row between"><strong>¿Cómo llegas hoy?</strong><button class="secondary mini" data-v78-ckskip>Saltar</button></div>${V78_Q.map(([k,l,ops])=>`<div class="v78-ckr"><span>${l}</span><div class="v78-seg">${ops.map(([v,t2])=>`<button class="${c[k]===v?'on':''}" data-v78-ck="${k}:${v}">${t2}</button>`).join('')}</div></div>`).join('')}</div>`;
    }
    const _rte78=renderTrainExtras;
    renderTrainExtras=function(){const r=_rte78.apply(this,arguments);try{const h=$('#trainExtras');if(h&&flowPhase==='setup')h.insertAdjacentHTML('afterbegin',v78CheckHtml())}catch(e){console.error(e)}return r};
    function v78CheckSave(fn){const cfg=v78Cfg(),t=today();cfg.check[t]=cfg.check[t]||{};fn(cfg.check[t]);const ks=Object.keys(cfg.check).sort();while(ks.length>120)delete cfg.check[ks.shift()];persist(true);try{renderTrainExtras();renderFatigue()}catch(e){console.error(e)}}
    document.addEventListener('click',e=>{let b;
      if((b=e.target.closest('[data-v78-ck]'))){const [k,v]=b.dataset.v78Ck.split(':');v78CheckSave(c=>{c[k]=v;c.at=Date.now();if(c.s&&c.e&&c.d){delete c.edit;if(v78CheckBad(c))toast('Anotado. Hoy entrena con RIR 2–3 y sin buscar récords.');else toast('Anotado ✓')}});return}
      if(e.target.closest('[data-v78-ckskip]')){v78CheckSave(c=>{c.skip=true});return}
      if(e.target.closest('[data-v78-ckedit]')){v78CheckSave(c=>{c.edit=true})}
    });
    const _fa78=fatigueAssessment;
    fatigueAssessment=function(){const f=_fa78.apply(this,arguments);try{const c=v78Cfg().check[today()];if(f&&v78CheckBad(c)){const why=[c.s==='mal'?'dormiste mal':'',c.e==='baja'?'tienes poca energía':'',c.d==='mucho'?'tienes mucho dolor muscular':''].filter(Boolean).join(', ');const o={...f};if(o.level==='low'||o.level==='unknown'){o.level='medium';o.title='Hoy, con cuidado'}o.text=f.level==='unknown'?`Hoy ${why}.`:`${o.text} · Hoy ${why}.`;o.advice='Haz tu plan con RIR 2–3, sin fallo ni récords. Mantén tus descansos completos.';return o}}catch(e){console.error(e)}return f};
    const _rh78=renderHistory;
    renderHistory=function(){const r=_rh78.apply(this,arguments);try{
      const list=$('#historyList');if(!list)return r;
      if(!$('#v78TxtBtn'))list.insertAdjacentHTML('beforebegin','<button class="secondary" id="v78TxtBtn" data-v78-txt style="width:100%;margin-bottom:10px">✍️ Escribir un entreno pasado</button>');
      const ck=v78Cfg().check;
      $$('#historyList [data-edit-workout]').forEach(b=>{const card=b.closest('.card'),w=(data.workouts||[]).find(x=>x.id===b.dataset.editWorkout);if(!card||!w||card.querySelector('.v78-hck'))return;const c=ck[w.date];const tags=[];if(w.written)tags.push('✍️ escrito');if(c&&!c.skip&&c.s)tags.push(`😴 ${v78Lbl('s',c.s)} · ⚡ ${v78Lbl('e',c.e)} · 🦵 ${v78Lbl('d',c.d)}`);if(tags.length)card.querySelector('.row')?.insertAdjacentHTML('afterend',`<div class="small v78-hck">${esc(tags.join(' · '))}</div>`)});
    }catch(e){console.error(e)}return r};

    document.head.insertAdjacentHTML('beforeend',`<style>
      :root{--v78-none:rgba(140,150,160,.28)}
      .v78-body{margin:8px 0 12px;text-align:center}.v78-body svg{width:100%;max-width:340px;height:auto;display:block;margin:6px auto 0}
      .v78-body .v78-base{fill:var(--panel2);stroke:var(--line);stroke-width:1}.v78-body .v78-m{stroke:rgba(0,0,0,.25);stroke-width:.6;cursor:pointer}
      .v78-body text{font-size:9px;fill:var(--muted)}
      .v78-seg{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}.v78-seg button{flex:1;min-width:0;padding:6px 8px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--muted);font-size:13px}
      .v78-seg button.on{background:var(--green);color:var(--ink,#06130c);border-color:var(--green);font-weight:700}
      .v78-legend{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:6px;align-items:center}
      .v78-legend span i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
      .v78-mtip{margin-top:4px;min-height:1.2em}
      .v78-heat{overflow-x:auto;margin-top:10px;padding-bottom:4px}.v78-hg{display:flex;gap:3px;width:max-content}.v78-hc{display:flex;flex-direction:column;gap:3px}
      .v78-hm{display:grid;grid-auto-flow:column;grid-auto-columns:14px;font-size:10px;color:var(--muted);width:max-content;height:14px}.v78-hm span{white-space:nowrap}
      .v78-heat i,.v78-legend>i{display:block;width:11px;height:11px;border-radius:3px}
      .l0{background:var(--v78-none)}.lout{background:transparent}.l1{background:color-mix(in srgb,var(--green) 30%,transparent)}.l2{background:color-mix(in srgb,var(--green) 55%,transparent)}.l3{background:color-mix(in srgb,var(--green) 78%,transparent)}.l4{background:var(--green)}
      .v78-heat i.sel{outline:2px solid var(--text);outline-offset:1px}
      .v78-sr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.v78-sv{text-align:right;white-space:nowrap}.v78-sv b{display:block;font-size:18px;color:var(--green)}.v78-sv small{color:var(--muted)}
      .v78-total{margin-top:10px;padding:10px;border-radius:12px;background:var(--panel2)}
      .v78-cmp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.v78-cmp>div{background:var(--panel2);border-radius:12px;padding:8px 10px}.v78-cmp span{display:block;font-size:12px;color:var(--muted)}.v78-cmp b{font-size:17px;margin-right:6px}
      .v78-d{font-size:12px;color:var(--muted)}.v78-d.up{color:var(--green)}.v78-d.down{color:#e0a030}
      .v78-why{margin-top:8px}.v78-why summary{cursor:pointer;font-size:13px;color:var(--muted)}.v78-why p{margin:6px 0 0}
      .v78-pl{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-top:8px}.v78-pl.bad{border-color:#e0a030}.v78-pl select{max-width:46%;font-size:12px}
      .v78-sa{display:inline-flex;gap:4px}.v78-sw{transition:transform .15s,background .15s}.v78-sw>span.small{touch-action:pan-y;padding:10px 0;border-radius:8px;background:var(--panel2)}
      .edit-set.v78-sw{grid-template-columns:44px 105px 105px minmax(60px,1fr) 64px 88px 58px 58px 62px 76px}@media(max-width:520px){.edit-set.v78-sw{grid-template-columns:31px 78px 78px minmax(48px,1fr) 54px 70px 45px 45px 52px 70px}}
      .v78-exa{display:flex;gap:6px;margin:8px 0 4px;flex-wrap:wrap}.v78-addex{margin-top:12px}
      .v78-undo{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin-bottom:8px;border-radius:12px;background:var(--panel2)}
      .v78-ba{position:relative;overflow:hidden;border-radius:12px;background:#000;touch-action:pan-y}.v78-ba img{display:block;width:100%;height:auto}
      .v78-baTop{position:absolute;inset:0}.v78-baTop img{width:100%;height:100%;object-fit:cover}
      .v78-baLine{position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.6);pointer-events:none}
      .v78-baL,.v78-baR{position:absolute;top:8px;font-size:11px;background:rgba(0,0,0,.55);color:#fff;padding:3px 7px;border-radius:8px}.v78-baL{left:8px}.v78-baR{right:8px}
      .v78-ba input[type=range]{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:ew-resize}
      .v78-ck{margin-bottom:10px}.v78-ckr{display:flex;align-items:center;gap:8px;margin-top:8px}.v78-ckr>span{width:120px;font-size:13px}.v78-ckr .v78-seg{flex:1}
      .v78-ck.done{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--muted);padding:4px 2px 10px}
      .v78-hck{margin-top:4px}
    </style>`);
  }
