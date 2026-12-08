  /* ===================== Mi Progreso para iPhone (web app) — 2026-12-08 =====================
     Solo va en web/index.html (lo pega herramientas/web_iphone.py justo antes de initV7(), después de publica.js).
     1) Cuestionario completo al iniciar: datos (sexo, edad, estatura, peso), objetivo, experiencia, su rutina
        (la escribe día por día o la app le arma una), tiempo por sesión, molestias y ejercicios que no quiere,
        qué secciones usar y creatina. Todo en data.settings.publica (+ campos mw*).
     2) Tutorial "Cómo se usa" (al terminar el cuestionario y en Ajustes).
     3) iPhone: sin actualizaciones por APK, widgets, música, recordatorios nativos ni ventana flotante. */
  const MW_ON=!!window.MP_WEB;
  if(MW_ON){
    document.body.classList.add('mp-web');
    const mwNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
    const MW_DAYS=[1,2,3,4,5,6,7];
    const MW_SEC=[
      ['food','🍽','Comida','Registrar lo que comes y metas de calorías y proteína'],
      ['body','⚖️','Peso y medidas','Anotar tu peso y medidas del cuerpo'],
      ['photos','📷','Fotos de progreso','Fotos para comparar antes y después'],
      ['prs','🏆','Celebrar récords','Confeti y sonido cuando superas una marca'],
      ['warmup','🔥','Calentamiento automático','Series de calentamiento antes de los ejercicios pesados'],
      ['tips','💡','Consejo del día','Un consejo corto en el Resumen'],
      ['screen','🔆','Pantalla encendida','Que no se apague mientras entrenas (para oír el descanso)']
    ];
    const MW_AVOID={rodilla:['🦵','Rodilla',['cuad2']],espalda:['🔙','Espalda baja',['bisagra']],hombro:['💪','Hombro',['hombro']],muneca:['✋','Codo o muñeca',[]]};
    const MW_TIME={30:['⏱️','30 minutos',4],45:['⏱️','45 minutos',5],60:['⏱️','1 hora',6],90:['⏱️','1 hora y media o más',8]};
    function mwSecs(){const p=pubPrefs();const s=Object.assign({food:true,body:true,photos:true,prs:true,warmup:true,tips:true,screen:true},p.mwSec||{});return s}

    /* ---------- Descansos libres: el mínimo de 3 min (4 en prensa) es solo de la app de Jaider ----------
       Manda, en orden: el descanso propio (restCustom), el que pidió (Ajustes fijos por ejercicio, rutina), y si no hay nada,
       el de la app. Antes restRule subía todo a 180 s y por eso «se volvía a poner en 3 minutos». */
    const _restMw=restRule;
    restRule=function(name,requested=0){
      const o=Number(data?.settings?.restCustom?.[name]);if(o>=15)return o;
      const r=Number(requested)||0;if(r>=15)return r;
      return _restMw(name,0);
    };
    try{normalizeRoutineRests()}catch{}

    /* ---------- Comida sin restaurante: la base traía el menú del restaurante de Jaider (octubre) y sus días ----------
       Se borra el menú y los días de restaurante, menuDay nunca devuelve menú y se esconden los botones/avisos del menú. */
    if(data.restaurantMenu||(data.settings.menuMeals||[]).length){delete data.restaurantMenu;data.settings.menuMeals=[];persist(true)}
    menuDay=function(){return null};
    openMenuEditor=function(){toast('Esta versión no usa menú de restaurante.')};

    if(!data.settings.mwRest120){
      let n=0;const propia=pubPrefs().mwRutina==='propia';
      for(const [id,r] of Object.entries(data.customRoutines||{})){if(!r||!(id.startsWith('mw')||(r.pub&&propia)))continue;
        for(const [nm,q] of Object.entries(r.prescription||{}))if(q&&Number(q.rest)===180&&!(Number(data.settings?.restCustom?.[nm])>=15)){q.rest=120;n++}}
      data.settings.mwRest120=true;persist(true);if(n)setTimeout(()=>{try{rebuildRoutines()}catch{}},0);
    }

    /* ---------- Pasos del cuestionario ---------- */
    PUB_STEPS.splice(0,PUB_STEPS.length,'hi','name','perfil','actividad','goal','level','rutina','mirutina','days','place','prio','tiempo','evitar','secciones','creatina','done');
    function mwSkip(k){const a=pubOn.a||{};if(k==='mirutina')return a.rutina!=='propia';if(['days','place','prio','tiempo'].includes(k))return a.rutina==='propia';return false}
    const _pubShow=pubShowOnboarding;
    pubShowOnboarding=function(){
      _pubShow.apply(this,arguments);const p=pubPrefs();
      Object.assign(pubOn.a,{sexo:p.mwSexo||'',edad:p.mwEdad||'',talla:p.mwTalla||'',peso:p.mwPeso||'',trabajo:p.mwTrabajo||'',camMin:p.mwCamMin||'',camDias:p.mwCamDias||'',rutina:p.mwRutina||'',
        mr:JSON.parse(JSON.stringify(p.mwMr||{})),tiempo:p.mwTiempo||0,avoid:(p.mwAvoid||[]).slice(),noEx:p.mwNoEx||'',sec:Object.assign({},mwSecs())});
      pubRender();
    };
    function mwField(id,label,val,ph,mode,extra){return `<div class="field" style="text-align:left;margin-bottom:10px"><label for="${id}">${label}</label><input id="${id}" value="${esc(val||'')}" placeholder="${ph}" inputmode="${mode}" autocomplete="off" ${extra||''}></div>`}
    function mwMrHtml(){
      const mr=pubOn.a.mr;
      return MW_DAYS.map(d=>{const r=mr[d]||{};return `<div class="mw-day ${r.on?'on':''}"><button class="mw-dayhd" data-mw-day="${d}"><b>${esc(DAY_NAMES[d])}</b><span>${r.on?'Entreno ✓':'Descanso'}</span></button>${r.on?`<input data-mw-rt="${d}" value="${esc(r.title||'')}" placeholder="Nombre (ej. Pecho y tríceps)" autocomplete="off"><textarea data-mw-rx="${d}" rows="5" placeholder="Un ejercicio por línea. Si quieres, series x reps:\nPress de banca 4x8-10\nAperturas 3x12\nFondos">${esc(r.text||'')}</textarea>`:''}</div>`}).join('');
    }
    function mwSecHtml(sec){return `<div class="mw-secs">${MW_SEC.map(([k,ic,t,s])=>`<button data-mw-sec="${k}" class="${sec[k]?'on':''}"><span class="ic">${ic}</span><span class="tx"><b>${esc(t)}</b><span>${esc(s)}</span></span><span class="sw">${sec[k]?'Sí':'No'}</span></button>`).join('')}</div>`}
    function mwSave(){
      const a=pubOn.a;if(!a)return;const v=id=>($('#'+id)?.value||'').trim();
      if($('#mwEdad')){a.edad=v('mwEdad');a.talla=v('mwTalla');a.peso=v('mwPeso').replace(',','.')}
      if($('#mwCamMin')){a.camMin=v('mwCamMin');a.camDias=v('mwCamDias')}
      document.querySelectorAll('[data-mw-rt]').forEach(i=>{const d=i.dataset.mwRt;(a.mr[d]=a.mr[d]||{}).title=i.value.trim().slice(0,40)});
      document.querySelectorAll('[data-mw-rx]').forEach(i=>{const d=i.dataset.mwRx;(a.mr[d]=a.mr[d]||{}).text=i.value});
      if($('#mwNoEx'))a.noEx=$('#mwNoEx').value;
    }
    const _pubRender=pubRender;
    pubRender=function(){
      const k=PUB_STEPS[pubOn.i],a=pubOn.a;
      const mine={hi:1,perfil:1,actividad:1,rutina:1,mirutina:1,tiempo:1,evitar:1,secciones:1,done:1};
      if(!mine[k])return _pubRender.apply(this,arguments);
      const vis=PUB_STEPS.filter(x=>!mwSkip(x)),pos=vis.indexOf(k);
      const dots=`<div class="pub-dots">${vis.map((_,i)=>`<i class="${i<=pos?'on':''}"></i>`).join('')}</div>`;
      let h='';
      if(k==='hi')h=`<div class="pub-q">💪</div><h1>Bienvenido${pubGateName()?', '+esc(pubGateName()):''}</h1><p>Te hago unas preguntas para dejar la app a tu medida: tus datos, tu rutina, lo que no quieres hacer y qué partes de la app vas a usar. Toma unos 3 minutos y lo puedes cambiar después en Ajustes ⚙.</p><button class="pub-btn" data-pub-next>Empezar</button>`;
      if(k==='perfil')h=`<div class="pub-q">🧍</div><h1>Tus datos</h1><p>Sirven para calcular tus metas de comida y seguir tu progreso. Solo quedan en tu teléfono.</p>
        <div class="pub-opts row2">${[['hombre','👨','Hombre'],['mujer','👩','Mujer']].map(([v,ic,t])=>`<button data-mw-pick="sexo" data-v="${v}" class="${a.sexo===v?'on':''}"><span style="font-size:22px">${ic}</span><span><b>${t}</b></span></button>`).join('')}</div>
        ${mwField('mwEdad','Edad (años)',a.edad,'25','numeric','maxlength="3"')}${mwField('mwTalla','Estatura (cm)',a.talla,'170','numeric','maxlength="3"')}${mwField('mwPeso','Peso (kg)',a.peso,'70','decimal','maxlength="5"')}
        <p class="small" id="mwErr" style="color:#ffb4a2;min-height:18px;margin:0 0 6px"></p><button class="pub-btn" data-mw-perfil>Continuar</button>`;
      if(k==='actividad')h=`<div class="pub-q">🚶</div><h1>Tu día a día</h1><p>Con esto calculo cuántas calorías gastas y ajusto tus metas de comida.</p>${mwActHtml(a.trabajo)}
        <div class="mw-two">${mwField('mwCamMin','Caminas al día (min)',a.camMin,'30','numeric','maxlength="3"')}${mwField('mwCamDias','¿Cuántos días a la semana?',a.camDias,'5','numeric','maxlength="1"')}</div>
        <p class="small" style="margin:0 0 8px">Cuenta solo caminatas seguidas (ir al trabajo, al metro, al gym). Si no caminas, déjalo vacío.</p>
        <p class="small" id="mwErr" style="color:#ffb4a2;min-height:18px;margin:0 0 6px"></p><button class="pub-btn" data-mw-act>Continuar</button>`;
      if(k==='rutina')h=`<div class="pub-q">📋</div><h1>¿Ya tienes una rutina?</h1><p>Si ya sabes qué haces cada día, escríbela y la app la usa tal cual. Si no, te armo una.</p>${pubOpts('rutina',{propia:['✍️','Sí, tengo mi rutina','La escribo día por día'],app:['✨','No, ármame una','Con tu objetivo, días y lugar']})}`;
      if(k==='mirutina')h=`<div class="pub-q">✍️</div><h1>Tu rutina</h1><p>Toca los días que entrenas y escribe los ejercicios, o tómale foto a tu rutina (papel, pantallazo, tablero del gym) y la leo. Si un ejercicio no está en la lista de la app, lo crea.</p><button class="secondary" data-mw-txt-open style="display:block;width:100%;margin:0 0 8px">📋 Pegar toda la rutina (texto o .txt)</button>${mwFotoHtml()}${mwMrHtml()}<p class="small" id="mwErr" style="color:#ffb4a2;min-height:18px;margin:6px 0"></p><button class="pub-btn" data-mw-mr>Continuar</button>`;
      if(k==='tiempo')h=`<div class="pub-q">⏱️</div><h1>¿Cuánto tiempo tienes por entreno?</h1><p>Así no te armo más ejercicios de los que alcanzas a hacer.</p>${pubOpts('tiempo',Object.fromEntries(Object.entries(MW_TIME).map(([m,[ic,t,n]])=>[m,[ic,t,`Unos ${n} ejercicios`]])))}`;
      if(k==='evitar')h=`<div class="pub-q">🩹</div><h1>¿Algo que quieras evitar?</h1><p>Marca si tienes molestias en alguna zona (opcional).</p><div class="pub-chips">${Object.entries(MW_AVOID).map(([v,[ic,t]])=>`<button data-mw-avoid="${v}" class="${a.avoid.includes(v)?'on':''}">${ic} ${esc(t)}</button>`).join('')}</div>
        <div class="field" style="text-align:left;margin-top:12px"><label for="mwNoEx">Ejercicios que no quieres hacer</label><textarea id="mwNoEx" rows="3" placeholder="Ej.: sentadilla libre, peso muerto">${esc(a.noEx||'')}</textarea></div>
        ${a.rutina==='propia'?'<p class="small">Tu rutina no se cambia: esto lo usa la app para sugerirte cambios cuando sustituyes un ejercicio.</p>':'<p class="small">Los quito de la rutina que te armo.</p>'}<button class="pub-btn" data-pub-next>${a.avoid.length||String(a.noEx||'').trim()?'Continuar':'Nada que evitar'}</button>`;
      if(k==='secciones')h=`<div class="pub-q">🧩</div><h1>¿Qué quieres usar?</h1><p>Apaga lo que no te sirva: la app queda más simple. Registrar tus entrenos (series, peso, reps y descansos) siempre está.</p>${mwSecHtml(a.sec)}<button class="pub-btn" data-pub-next>Continuar</button>`;
      if(k==='done'){
        const plan=pubBuildPlan(a);const nEx=plan.reduce((s,r)=>s+r.items.length,0);
        h=`<div class="pub-q">✨</div><h1>${a.name?esc(a.name)+', tu':'Tu'} app está lista</h1><p>${esc(PUB_GOALS[a.goal]?.[1]||'')}${a.rutina==='propia'?' · tu rutina':` · ${a.days} días · ${esc(PUB_PLACES[a.place]?.[1]||'')}`}</p>
          ${plan.filter(r=>r.items.length).map(r=>`<div class="pub-plan"><b>${esc(r.title)}</b><span>${r.items.map(esc).join(' · ')}</span></div>`).join('')||'<p class="small">Aún no hay ejercicios: los puedes agregar en Entrenar → “Crear o editar mis rutinas”.</p>'}
          ${nEx?`<p class="small" style="margin-top:10px">Usarás: ${MW_SEC.filter(([s])=>a.sec[s]).map(([,ic,t])=>ic+' '+esc(t)).join(' · ')||'solo el registro de entrenos'}.</p>`:''}
          <p class="small">Después te muestro en 1 minuto cómo se usa.</p><button class="pub-btn" data-pub-finish>¡Listo! 💪</button>`;
      }
      pubGateEl().innerHTML=`<div class="pub-card">${dots}${h}${pubOn.i>0?'<button class="pub-ghost" data-pub-back>Atrás</button>':(pubPrefs().done?'<button class="pub-ghost" data-pub-cancel>Cancelar</button>':'')}</div>`;
    };
    function pubGateName(){try{return (window.__mpWebGate?.estado()||{}).name||''}catch{return ''}}
    const _pubNext=pubNext;
    pubNext=function(){mwSave();_pubNext.apply(this,arguments);let g=0;while(mwSkip(PUB_STEPS[pubOn.i])&&pubOn.i<PUB_STEPS.length-1&&g++<20)pubOn.i++;pubRender()};
    function mwBack(){mwSave();pubOn.i=Math.max(0,pubOn.i-1);let g=0;while(mwSkip(PUB_STEPS[pubOn.i])&&pubOn.i>0&&g++<20)pubOn.i--;pubRender();$('#pubGate')?.scrollTo(0,0)}
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest||!$('#pubGate'))return;
      if(t.closest('[data-pub-back]')){e.stopImmediatePropagation();mwBack();return}
      const pk=t.closest('[data-pub-pick]');
      if(pk&&['rutina','tiempo'].includes(pk.dataset.pubPick)){e.stopImmediatePropagation();const k=pk.dataset.pubPick;pubOn.a[k]=k==='tiempo'?Number(pk.dataset.v):pk.dataset.v;pubRender();setTimeout(pubNext,180);return}
      const mp=t.closest('[data-mw-pick]');if(mp){mwSave();pubOn.a[mp.dataset.mwPick]=mp.dataset.v;pubRender();return}
      if(t.closest('[data-mw-perfil]')){mwSave();const a=pubOn.a,E=$('#mwErr');const ed=Number(a.edad),ta=Number(a.talla),pe=Number(a.peso);
        if(!a.sexo){E.textContent='Elige hombre o mujer.';return}
        if(!(ed>=12&&ed<=90)){E.textContent='Escribe tu edad (entre 12 y 90).';return}
        if(!(ta>=120&&ta<=230)){E.textContent='Escribe tu estatura en centímetros (ej. 170).';return}
        if(!(pe>=30&&pe<=250)){E.textContent='Escribe tu peso en kg (ej. 70).';return}
        pubNext();return}
      if(t.closest('[data-mw-act]')){mwSave();const a=pubOn.a,E=$('#mwErr');if(!a.trabajo){E.textContent='Elige cómo es tu trabajo o tu día.';return}
        const m=Number(a.camMin)||0,d=Number(a.camDias)||0;if(m<0||m>300){E.textContent='Escribe los minutos de caminata (0 a 300).';return}if(m&&!(d>=1&&d<=7)){E.textContent='¿Cuántos días a la semana caminas? (1 a 7)';return}
        pubNext();return}
      const dy=t.closest('[data-mw-day]');if(dy){mwSave();const d=dy.dataset.mwDay,r=pubOn.a.mr[d]=pubOn.a.mr[d]||{};r.on=!r.on;pubRender();if(r.on)setTimeout(()=>$(`[data-mw-rt="${d}"]`)?.focus(),50);return}
      if(t.closest('[data-mw-mr]')){mwSave();const on=MW_DAYS.filter(d=>pubOn.a.mr[d]?.on);
        if(!on.length){$('#mwErr').textContent='Toca al menos un día que entrenes.';return}
        const vac=on.filter(d=>!mwParse(pubOn.a.mr[d].text).length);if(vac.length){$('#mwErr').textContent=`Escribe los ejercicios del ${vac.map(d=>DAY_NAMES[d]).join(', ')}.`;return}
        pubNext();return}
      const av=t.closest('[data-mw-avoid]');if(av){mwSave();const L=pubOn.a.avoid,v=av.dataset.mwAvoid,i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v);pubRender();return}
      const sc=t.closest('[data-mw-sec]');if(sc&&!t.closest('#mwSecModal')){mwSave();const k=sc.dataset.mwSec;pubOn.a.sec[k]=!pubOn.a.sec[k];pubRender();return}
    },true);

    /* ---------- Rutina desde fotos (IA por el servidor; necesita el permiso «IA» del código) ---------- */
    function mwIaOn(){try{const s=JSON.parse(localStorage.getItem('mp_pro_v1')||'{}');return !!(s.persona&&s.code&&s.perms&&s.perms.ia)}catch{return false}}
    function mwAiSync(){try{const on=mwIaOn(),k=aiCfg().key||'';if(on&&!k)pubProKeys({});else if(!on&&k==='gsk_servidor')pubProKeys(null)}catch(e){console.warn(e)}}
    mwAiSync();
    let mwFotoBusy=false,mwFotoMsg='';
    function mwFotoHtml(){
      if(!mwIaOn())return `<p class="small mw-fotomsg">📷 Para leer tu rutina desde fotos, pídele a Jaider que active la <b>IA</b> en tu código. Mientras tanto, escríbela abajo.</p>`;
      return `<label class="pub-btn mw-foto ${mwFotoBusy?'busy':''}" style="display:block;text-align:center;margin:0 0 6px">${mwFotoBusy?'⏳ Leyendo la foto…':'📷 Leer mi rutina de una foto'}<input type="file" accept="image/*" multiple id="mwFotoIn" style="display:none" ${mwFotoBusy?'disabled':''}></label><p class="small mw-fotomsg" style="min-height:18px;margin:0 0 10px">${mwFotoMsg||'Puedes elegir varias fotos. Luego revisa y corrige lo que haga falta.'}</p>`;
    }
    const MW_DIA={lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6,domingo:7};
    const MW_FOTO_SYS='Lees rutinas de gimnasio en fotos (hojas, pantallazos, tableros). Respondes solo JSON válido, sin comentarios.';
    const MW_FOTO_PROMPT='Pasa la rutina de esta foto a JSON con este formato exacto: {"dias":[{"dia":"lunes|martes|miercoles|jueves|viernes|sabado|domingo|null","titulo":"nombre corto del día, ej. Pecho y tríceps","ejercicios":[{"nombre":"nombre del ejercicio en español","series":4,"reps":"8-10"}]}]}. Reglas: un objeto por cada día o bloque (Día 1, Día A, Lunes…); "dia" solo si la foto dice el día de la semana, si no null; series y reps solo si aparecen (si no, null); no inventes ejercicios; corrige ortografía obvia; ignora calentamiento y cardio si están aparte.';
    function mwFotoJson(out){const s=String(out||'');const i=s.indexOf('{'),j=s.lastIndexOf('}');if(i<0||j<i)throw new Error('No entendí la foto.');return JSON.parse(s.slice(i,j+1))}
    async function mwFotoLeer(files){
      if(mwFotoBusy||!files.length)return;mwSave();mwFotoBusy=true;mwFotoMsg='';pubRender();
      const a=pubOn.a,leidos=[];let err='';
      try{
        for(const f of files){
          try{const url=await readImage(f,1800,.85);const j=mwFotoJson(await aiVision(MW_FOTO_SYS,MW_FOTO_PROMPT,url));for(const d of (j.dias||[]))if(d&&Array.isArray(d.ejercicios)&&d.ejercicios.length)leidos.push(d)}
          catch(e){err=e.message||String(e)}
        }
        if(!leidos.length)throw new Error(err||'No encontré ejercicios en la foto.');
        // Días: el que diga la foto; si no, el siguiente libre (lun, mié, vie… si son ≤3; seguidos si son más)
        const sinDia=leidos.filter(d=>!MW_DIA[mwNorm(d.dia)]).length,orden=sinDia<=3?[1,3,5,2,4,6,7]:[1,2,3,4,5,6,7];
        const usados=new Set(leidos.map(d=>MW_DIA[mwNorm(d.dia)]).filter(Boolean));
        for(const d of leidos){
          let n=MW_DIA[mwNorm(d.dia)];if(!n){n=orden.find(x=>!usados.has(x));if(!n)continue;usados.add(n)}
          const lin=d.ejercicios.map(e=>{const nm=String(e?.nombre||'').trim();if(!nm)return '';const s=Number(e.series),r=String(e.reps??'').trim();return nm+(s>0?` ${s}x${r&&r!=='null'?r:'10'}`:'')}).filter(Boolean);
          const r=a.mr[n]=a.mr[n]||{};r.on=true;r.title=String(d.titulo||r.title||'').slice(0,40);r.text=lin.join('\n');
        }
        mwFotoMsg=`✓ Leí ${leidos.length} día${leidos.length>1?'s':''}. Revisa los días y corrige lo que esté mal.`+(err?' (Una foto no se pudo leer.)':'');
      }catch(e){mwFotoMsg='⚠ '+(e.message||'No se pudo leer la foto.')+' Intenta con una foto más clara o escríbela.'}
      finally{mwFotoBusy=false;pubRender()}
    }
    document.addEventListener('change',e=>{if(e.target&&e.target.id==='mwFotoIn'){const fs=[...(e.target.files||[])].slice(0,6);e.target.value='';mwFotoLeer(fs)}});

    /* ---------- Rutina propia: "Press de banca 4x8-10" ---------- */
    function mwParse(text){
      return String(text||'').split(/\n|;/).map(l=>l.replace(/^[\s\-•*\d.)]+(?=\D)/,'').trim()).filter(Boolean).map(l=>{
        let name=l,sets=3,reps='8–12';
        const m=l.match(/^(.*?)[\s:,\-–]*(\d{1,2})\s*[x×*]\s*(\d{1,3}(?:\s*[-–a]\s*\d{1,3})?)\s*(?:reps?|repeticiones)?\s*$/i);
        if(m&&m[1].trim()){name=m[1].trim();sets=Math.min(10,Math.max(1,Number(m[2])));reps=m[3].replace(/\s*(-|a)\s*/,'–').replace(/\s/g,'')}
        else{const m2=l.match(/^(.*?)[\s:,\-–]*(\d{1,2})\s*(?:series|sets)\s*(?:de\s*)?(\d{1,3}(?:\s*[-–a]\s*\d{1,3})?)?/i);if(m2&&m2[1].trim()){name=m2[1].trim();sets=Math.min(10,Math.max(1,Number(m2[2])));if(m2[3])reps=m2[3].replace(/\s*(-|a)\s*/,'–').replace(/\s/g,'')}}
        name=name.replace(/[\s:,\-–]+$/,'').slice(0,60);name=name.charAt(0).toUpperCase()+name.slice(1);
        return name?{name,sets,reps}:null;
      }).filter(Boolean);
    }
    function mwFind(name){
      // Solo igual (sin tildes/mayúsculas, sin plural final): "Sentadilla" NO es "Sentadilla Smith".
      const k=s=>mwNorm(s).replace(/(es|s)\b/g,'');const n=k(name);const hit=EXERCISE_CATALOG.find(x=>k(x.name)===n);return hit?hit.name:null;
    }
    function mwOwnPlan(a,create){
      return MW_DAYS.filter(d=>a.mr?.[d]?.on).map(d=>{
        const r=a.mr[d],items=[],presc={};
        for(const x of mwParse(r.text)){
          let nm=mwFind(x.name);if(!nm)nm=create?(createCustomExercise(x.name,'',a.place==='casa'?'Mancuernas':'')||x.name):x.name;
          if(items.includes(nm))continue;items.push(nm);
          // Descanso: el que tenga fijo ese ejercicio (Ajustes), o el elegido al cargar la rutina (2 min por defecto).
          const own=Number(data.settings?.restCustom?.[nm])||Number(data.settings?.profiles?.[nm]?.rest)||0;
          presc[nm]={sets:x.sets,reps:x.reps,rir:pubOn.a?.level==='nuevo'?'2–3':'1–2',rest:own>=15?own:(Number(a.desc)||Number(pubPrefs().mwDesc)||120)};
        }
        return {day:d,title:`${DAY_NAMES[d]} · ${r.title||'Entreno'}`,items,prescription:presc};
      });
    }
    function mwAvoidSet(a){return new Set((a.avoid||a.mwAvoid||[]).flatMap(v=>MW_AVOID[v]?.[2]||[]))}
    function mwNoEx(a){return String(a.noEx??a.mwNoEx??'').split(/[\n,;]/).map(mwNorm).filter(x=>x.length>2)}
    const _pubBuild=pubBuildPlan;
    pubBuildPlan=function(a){
      if((a.rutina||a.mwRutina)==='propia')return mwOwnPlan({...a,mr:a.mr||a.mwMr},false);
      // Molestias: quita esos huecos antes de armar; tiempo: tope de ejercicios por día; y los que no quiere.
      const av=mwAvoidSet(a),no=mwNoEx(a),max=MW_TIME[a.tiempo||a.mwTiempo]?.[2]||99;
      const plan=_pubBuild.call(this,a),lib=PUB_EX[a.place]||PUB_EX.gym;
      const slotOf=n=>Object.keys(lib).find(s=>lib[s][0]===n);
      plan.forEach(r=>{
        r.items=r.items.filter(n=>!av.has(slotOf(n))&&!no.some(x=>mwNorm(n).includes(x)||x.includes(mwNorm(n)))).slice(0,max);
        for(const n of Object.keys(r.prescription))if(!r.items.includes(n))delete r.prescription[n];
        if((a.avoid||a.mwAvoid||[]).includes('muneca'))for(const n of r.items){const q=r.prescription[n];if(q&&/barra|fondos|flexiones/i.test(n))q.note='Cuida la muñeca'}
      });
      return plan;
    };
    const _pubApply=pubApplyPlan;
    pubApplyPlan=function(p){
      if(p.mwRutina!=='propia')return _pubApply.apply(this,arguments);
      const plan=mwOwnPlan({...p,mr:p.mwMr,rutina:'propia'},true);
      for(const [id,r] of Object.entries(data.customRoutines||{}))if(r&&r.pub)delete data.customRoutines[id];
      data.customRoutines=data.customRoutines||{};
      for(const d of MW_DAYS){const r=plan.find(x=>x.day===d);
        data.customRoutines['pub'+d]=r?{title:r.title,day:String(d),items:r.items,prescription:r.prescription,pub:true}:{title:`${DAY_NAMES[d]} · Descanso`,day:String(d),items:[],prescription:{},pub:true}}
      data.settings.hideBuiltinRoutines=true;rebuildRoutines();persist();
    };
    const _pubFinish=pubFinish;
    pubFinish=function(){
      mwSave();const a=pubOn.a,p=pubPrefs();
      Object.assign(p,{mwSexo:a.sexo,mwEdad:Number(a.edad)||0,mwTalla:Number(a.talla)||0,mwPeso:Number(a.peso)||0,mwTrabajo:a.trabajo||'',mwCamMin:Number(a.camMin)||0,mwCamDias:Number(a.camDias)||0,mwRutina:a.rutina||'app',mwMr:a.mr,mwTiempo:a.tiempo||0,mwAvoid:a.avoid,mwNoEx:a.noEx,mwSec:a.sec});
      if(a.rutina==='propia'){a.days=MW_DAYS.filter(d=>a.mr[d]?.on).length;a.place=a.place||'gym'}
      for(const k of ['sexo','edad','talla','peso','trabajo','camMin','camDias','rutina','mr','tiempo','avoid','noEx','sec'])delete a[k];
      // Peso de hoy y metas de comida (si no tenía)
      const kg=Number(p.mwPeso);data.bodyWeights=Array.isArray(data.bodyWeights)?data.bodyWeights:[];
      if(kg&&!data.bodyWeights.some(w=>w.date===today()))data.bodyWeights.push({id:uid(),date:today(),kg:Number(kg.toFixed(1))});
      const g=data.settings.nutritionGoals||{};if(!(Number(g.kcal)>0)||p.mwGoalsAuto){const m=mwMetas(p);if(m){data.settings.nutritionGoals=m;p.mwGoalsAuto=true}}
      const r=_pubFinish.apply(this,arguments);
      mwApply();setTimeout(()=>{if(!localStorage.getItem('mw_tuto_v1'))mwTuto(0)},700);
      return r;
    };
    // Mifflin-St Jeor × actividad por días de entreno; objetivo ajusta calorías y proteína.
    // Gasto del día = Mifflin-St Jeor × base del trabajo + gimnasio (MET 5, neto 4) + caminatas (5 km/h ≈ 0,042 kcal/kg/min neto),
    // promediados en la semana. Objetivo: músculo +7 %/2 g·kg, fuerza +5 %/1,8, grasa −15 %/2,2, salud 0 %/1,6.
    const MW_TRAB={sentado:['🪑','Sentado casi todo el día','Oficina, estudio, conducir',1.2],pie:['🧍','De pie o moviéndome','Tienda, enseñar, atender',1.35],fisico:['🏗️','Trabajo físico','Cargar, construcción, mensajería a pie',1.5]};
    function mwActHtml(sel){return `<div class="pub-opts">${Object.entries(MW_TRAB).map(([k,[ic,t,s]])=>`<button data-mw-pick="trabajo" data-v="${k}" class="${sel===k?'on':''}"><span style="font-size:22px">${ic}</span><span><b>${esc(t)}</b><span>${esc(s)}</span></span></button>`).join('')}</div>`}
    function mwPesoActual(p){const w=(data.bodyWeights||[]).filter(x=>x&&Number(x.kg)>0).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];return Number(w?.kg)||Number(p.mwPeso)||0}
    function mwCalc(p,kg){
      kg=Number(kg)||mwPesoActual(p);const cm=Number(p.mwTalla),ed=Number(p.mwEdad);if(!kg||!cm||!ed)return null;
      const bmr=10*kg+6.25*cm-5*ed+(p.mwSexo==='mujer'?-161:5),base=(MW_TRAB[p.mwTrabajo]||[])[3]||1.25;
      const diasGym=Object.values(data.customRoutines||{}).filter(r=>r&&Number(r.day)>=1&&(r.items||[]).length).length||Number(p.days)||3;
      const minGym=Number(p.mwTiempo)||60,gym=diasGym*4*kg*minGym/60/7;
      const walk=(Number(p.mwCamMin)||0)*(Number(p.mwCamDias)||0)/7*kg*0.042;
      const tdee=bmr*base+gym+walk,f={musculo:1.07,fuerza:1.05,grasa:0.85,salud:1}[p.goal]||1,pr={musculo:2,fuerza:1.8,grasa:2.2,salud:1.6}[p.goal]||1.8;
      return {kg,bmr,base,body:bmr*base,gym,diasGym,minGym,walk,tdee,f,kcal:Math.round(tdee*f/10)*10,protein:Math.round(kg*pr/5)*5};
    }
    function mwMetas(p){const c=mwCalc(p,Number(p.mwPeso));return c?{kcal:c.kcal,protein:c.protein}:null}
    function mwWhy(c,p){if(!c)return '';const r=x=>Math.round(x).toLocaleString('es-CO');const pct=Math.round((c.f-1)*100);
      return `Cuerpo y día a día ${r(c.body)} + 🏋️ gimnasio ${r(c.gym)} (${c.diasGym} días × ${c.minGym} min) + 🚶 caminatas ${r(c.walk)} = <b>${r(c.tdee)} kcal</b> que gastas en promedio. ${esc(PUB_GOALS[p.goal]?.[1]||'Tu objetivo')}: ${pct>0?'+':''}${pct} % → <b>${r(c.kcal)} kcal</b> y <b>${c.protein} g</b> de proteína (${c.kg} kg).`}
    // Metas automáticas: se recalculan con el último peso (y si cambian sus días de gym). Guardar «Metas diarias» a mano las deja fijas.
    function mwAutoGoals(){const p=pubPrefs();if(!p.mwGoalsAuto)return;const c=mwCalc(p);if(!c)return;const g=data.settings.nutritionGoals||{};
      if(Number(g.kcal)!==c.kcal||Number(g.protein)!==c.protein){data.settings.nutritionGoals={kcal:c.kcal,protein:c.protein};persist(true)}}
    const _rfMw=renderFood;renderFood=function(){try{mwAutoGoals()}catch{}return _rfMw.apply(this,arguments)};
    document.addEventListener('click',e=>{if(e.target.closest?.('[data-goals-save]')){const p=pubPrefs();if(p.mwGoalsAuto){p.mwGoalsAuto=false;setTimeout(()=>toast('Metas fijas. Para volver a las automáticas: Ajustes → Mis datos y metas.'),900)}}},true);

    /* ---------- Ajustes → «🧍 Mis datos y metas» ---------- */
    function mwDatosOpen(){
      const p=pubPrefs();$('#mwDatos')?.remove();
      const st={sexo:p.mwSexo||'',trabajo:p.mwTrabajo||'',goal:p.goal||'musculo',auto:p.mwGoalsAuto!==false};
      document.body.insertAdjacentHTML('beforeend',`<div class="pub-gate" id="mwDatos" role="dialog" aria-modal="true" style="z-index:9600"><div class="pub-card"><div class="pub-q">🧍</div><h1>Mis datos y metas</h1><p>Cámbialos cuando quieras: tus metas de comida se ajustan a esto.</p>
        ${mwField('mwdNombre','Nombre',p.name,'Tu nombre','text','maxlength="30"')}
        <div class="pub-opts row2" id="mwdSexo"></div>
        <div class="mw-two">${mwField('mwdEdad','Edad',p.mwEdad,'25','numeric','maxlength="3"')}${mwField('mwdTalla','Estatura (cm)',p.mwTalla,'170','numeric','maxlength="3"')}</div>
        ${mwField('mwdPeso','Peso (kg)',mwPesoActual(p)||'','70','decimal','maxlength="5"')}
        <p class="small" style="margin:-4px 0 10px">Si cambias el peso, se anota como el peso de hoy.</p>
        <div id="mwdTrab"></div>
        <div class="mw-two">${mwField('mwdCamMin','Caminas al día (min)',p.mwCamMin||'','30','numeric','maxlength="3"')}${mwField('mwdCamDias','Días a la semana',p.mwCamDias||'','5','numeric','maxlength="1"')}</div>
        <div class="field" style="text-align:left;margin-bottom:10px"><label for="mwdGoal">Objetivo</label><select id="mwdGoal">${Object.entries(PUB_GOALS).map(([k,[ic,t]])=>`<option value="${k}">${ic} ${esc(t)}</option>`).join('')}</select></div>
        <label class="toggle-row" style="text-align:left;margin:4px 0 8px"><input type="checkbox" id="mwdAuto"> <span><b>Calcular mis metas de comida con esto</b><br><span class="small">Si lo apagas, quedan las que pongas a mano en Comida.</span></span></label>
        <div class="card mw-why" id="mwdWhy" style="text-align:left;font-size:13px;margin:6px 0 10px"></div>
        <p class="small" id="mwdErr" style="color:#ffb4a2;min-height:18px;margin:0 0 6px"></p>
        <button class="pub-btn" data-mwd-save>Guardar</button><button class="pub-ghost" data-mwd-close>Cancelar</button></div></div>`);
      const M=$('#mwDatos');M.__st=st;$('#mwdGoal').value=st.goal;$('#mwdAuto').checked=st.auto;mwDatosPaint();
    }
    function mwDatosVals(){const M=$('#mwDatos'),st=M.__st,v=id=>($('#'+id)?.value||'').trim();
      return {name:v('mwdNombre').slice(0,30),mwSexo:st.sexo,mwEdad:Number(v('mwdEdad'))||0,mwTalla:Number(v('mwdTalla'))||0,peso:Number(v('mwdPeso').replace(',','.'))||0,
        mwTrabajo:st.trabajo,mwCamMin:Number(v('mwdCamMin'))||0,mwCamDias:Number(v('mwdCamDias'))||0,goal:$('#mwdGoal').value,auto:$('#mwdAuto').checked}}
    function mwDatosPaint(){
      const M=$('#mwDatos');if(!M)return;const st=M.__st;
      $('#mwdSexo').innerHTML=[['hombre','👨','Hombre'],['mujer','👩','Mujer']].map(([v,ic,t])=>`<button data-mwd-sexo="${v}" class="${st.sexo===v?'on':''}"><span style="font-size:22px">${ic}</span><span><b>${t}</b></span></button>`).join('');
      $('#mwdTrab').innerHTML=mwActHtml(st.trabajo).replace(/data-mw-pick="trabajo"/g,'data-mwd-trab');
      mwDatosWhy();
    }
    // Solo el recuadro del cálculo (al escribir no se redibujan los botones: si no, se pierde el toque que sigue)
    function mwDatosWhy(){
      if(!$('#mwDatos'))return;const x=mwDatosVals(),p={...pubPrefs(),...x,days:pubPrefs().days};const c=mwCalc(p,x.peso);
      $('#mwdWhy').innerHTML=c?(x.auto?'🎯 '+mwWhy(c,p):`Con tus datos serían <b>${c.kcal} kcal</b> y <b>${c.protein} g</b> de proteína, pero tienes las metas a mano.`):'Completa edad, estatura y peso para calcular tus metas.';
    }
    document.addEventListener('input',e=>{if(e.target.closest?.('#mwDatos'))mwDatosWhy()});
    document.addEventListener('change',e=>{if(e.target.closest?.('#mwDatos'))mwDatosWhy()});
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest)return;
      if(t.closest('[data-mw-datos]')){try{closeM('settingsModal')}catch{}mwDatosOpen();return}
      const M=t.closest('#mwDatos');if(!M)return;
      const sx=t.closest('[data-mwd-sexo]');if(sx){M.__st.sexo=sx.dataset.mwdSexo;mwDatosPaint();return}
      const tb=t.closest('[data-mwd-trab]');if(tb){M.__st.trabajo=tb.dataset.v;mwDatosPaint();return}
      if(t.closest('[data-mwd-close]')){M.remove();return}
      if(t.closest('[data-mwd-save]')){
        const x=mwDatosVals(),E=$('#mwdErr');
        if(!(x.mwEdad>=12&&x.mwEdad<=90)){E.textContent='Escribe tu edad (12 a 90).';return}
        if(!(x.mwTalla>=120&&x.mwTalla<=230)){E.textContent='Escribe tu estatura en cm (ej. 170).';return}
        if(!(x.peso>=30&&x.peso<=250)){E.textContent='Escribe tu peso en kg (ej. 70).';return}
        if(x.mwCamMin&&!(x.mwCamDias>=1&&x.mwCamDias<=7)){E.textContent='¿Cuántos días a la semana caminas? (1 a 7)';return}
        const p=pubPrefs(),antes=mwPesoActual(p);
        Object.assign(p,{name:x.name,mwSexo:x.mwSexo,mwEdad:x.mwEdad,mwTalla:x.mwTalla,mwPeso:x.peso,mwTrabajo:x.mwTrabajo,mwCamMin:x.mwCamMin,mwCamDias:x.mwCamDias,goal:x.goal,mwGoalsAuto:x.auto});
        if(Math.abs(x.peso-antes)>=0.05){data.bodyWeights=Array.isArray(data.bodyWeights)?data.bodyWeights:[];const w=data.bodyWeights.find(b=>b.date===today());if(w)w.kg=Number(x.peso.toFixed(1));else data.bodyWeights.push({id:uid(),date:today(),kg:Number(x.peso.toFixed(1))})}
        if(x.auto){const c=mwCalc(p);if(c)data.settings.nutritionGoals={kcal:c.kcal,protein:c.protein}}
        persist();M.remove();try{renderFood()}catch{}try{pubHome()}catch{}
        toast(x.auto&&data.settings.nutritionGoals?`✓ Guardado · meta ${data.settings.nutritionGoals.kcal} kcal y ${data.settings.nutritionGoals.protein} g de proteína`:'✓ Guardado');return}
    });

    /* ---------- Secciones que usa (se aplica en cada arranque) ---------- */
    function mwApply(){
      const s=mwSecs(),b=document.body;
      for(const [k] of MW_SEC)b.classList.toggle('mw-no-'+k,!s[k]);b.classList.toggle('mw-no-crea',!pubPrefs().creatina);
      try{localStorage.setItem(WARMUP_PREF_KEY,s.warmup?'1':'0');const w=$('#autoWarmup');if(w)w.checked=!!s.warmup}catch{}
      if(data.settings.screen!==!!s.screen){data.settings.screen=!!s.screen;persist(true)}
      const nav=$('.navin');if(nav)nav.style.gridTemplateColumns=`repeat(${[...nav.children].filter(x=>getComputedStyle(x).display!=='none').length},1fr)`;
      // Peso y medidas: el título de la sección y su tarjeta
      document.querySelectorAll('.sectionhead').forEach(h=>{const t=h.querySelector('h2')?.textContent||'';const card=h.nextElementSibling;
        if(/peso|medida/i.test(t)){h.classList.toggle('mw-hide',!s.body);card?.classList.toggle('mw-hide',!s.body)}});
      if(!s.food&&$('#food')?.classList.contains('active'))go('home');
      try{const r=s81().reminders;const want=!!(s.body||s.photos);if(r&&r.photos!==want){r.photos=want;persist(true)}}catch{}
      try{renderToday()}catch{}try{pubHome()}catch{}
    }
    const _celeb=celebrate;celebrate=function(){if(!mwSecs().prs)return;return _celeb.apply(this,arguments)};
    const _rtMw=renderToday;
    renderToday=function(){
      const r=_rtMw.apply(this,arguments);
      try{const s=mwSecs(),host=$('#todayBox');if(host){if(!s.food){host.querySelectorAll('.today-item').forEach(x=>{if(!x.querySelector('[data-creatine-day]')&&!/creatina/i.test(x.textContent))x.remove()});
        const sp=host.querySelector('.today-card .row .small');if(sp)sp.textContent='';}
        host.classList.toggle('mw-hide',!s.food&&!pubPrefs().creatina)}}catch{}
      return r;
    };
    const _phMw=pubHome;pubHome=function(){const r=_phMw.apply(this,arguments);if(!mwSecs().tips)$('#pubTipCard')?.remove();return r};
    const _goMw=go;go=function(s){if(s==='food'&&!mwSecs().food)s='home';return _goMw.call(this,s)};

    /* ---------- Pegar toda la rutina (texto o .txt): «Lunes · Pecho» y debajo un ejercicio por línea ---------- */
    const MW_HDR=/^[\s*#>_\-•]*(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b[\s*_]*[·:\-–—,.]?\s*(.*)$/i;
    function mwTxtParse(txt){
      const out={};let cur=null;
      for(let l of String(txt||'').replace(/\r/g,'').split('\n')){
        l=l.replace(/`+/g,'').trim();if(!l)continue;
        const h=l.match(MW_HDR);
        if(h&&!/\d\s*[x×]\s*\d/i.test(l)){cur=MW_DIA[mwNorm(h[1])];const tt=h[2].replace(/\*+/g,'').replace(/\(.*?\)/g,'').replace(/^[·:\-–—\s]+|[·:\-–—\s]+$/g,'').trim();
          out[cur]={on:true,title:tt.slice(0,40),text:''};continue}
        if(!cur||/^(\*\*)?(superseries?|nota|notas|dudas?)\b/i.test(l))continue;
        if(/^\*\*.*\*\*$/.test(l))continue;
        out[cur].text+=(out[cur].text?'\n':'')+l.replace(/^[-•*]\s*/,'');
      }
      for(const d of Object.keys(out))if(!mwParse(out[d].text).length)delete out[d];
      return out;
    }
    function mwTxtOpen(fromOnb){
      $('#mwTxt')?.remove();
      document.body.insertAdjacentHTML('beforeend',`<div class="pub-gate" id="mwTxt" role="dialog" aria-modal="true" style="z-index:9600" data-onb="${fromOnb?1:''}"><div class="pub-card"><div class="pub-q">📋</div><h1>Pegar tu rutina</h1><p>Pega toda la rutina o elige el archivo .txt. Cada día empieza con su nombre (<b>Lunes · Pecho</b>) y debajo va un ejercicio por línea (si quieres, con <b>3x10</b>).</p>
        <label class="secondary" style="display:block;text-align:center;padding:12px;border-radius:14px;margin:0 0 8px">📄 Elegir archivo .txt<input type="file" accept=".txt,text/plain" id="mwTxtFile" style="display:none"></label>
        <textarea id="mwTxtArea" rows="10" placeholder="Lunes · Pecho y bíceps\nPress plano con barra 4x8\nAperturas en pec deck\n\nMartes · Hombro\nPress militar 3x10"></textarea>
        <div class="field" style="text-align:left;margin-top:10px"><label for="mwTxtRest">Descanso entre series</label><select id="mwTxtRest">${[60,90,120,150,180,240].map(s=>`<option value="${s}" ${s===(Number(pubPrefs().mwDesc)||120)?'selected':''}>${timeLabel(s)}</option>`).join('')}</select></div>
        <p class="small" id="mwTxtMsg" style="min-height:18px;margin:8px 0"></p><button class="pub-btn" data-mw-txt-go>${fromOnb?'Usar esta rutina':'Crear las rutinas'}</button><button class="pub-ghost" data-mw-txt-close>Cancelar</button></div></div>`);
      const area=$('#mwTxtArea'),msg=$('#mwTxtMsg');
      const prev=()=>{const r=mwTxtParse(area.value),ds=Object.keys(r).map(Number).sort();msg.style.color='';msg.textContent=ds.length?'Encontré: '+ds.map(d=>`${DAY_NAMES[d]} (${mwParse(r[d].text).length})`).join(' · '):''};
      area.addEventListener('input',prev);
      $('#mwTxtFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{area.value=await f.text();prev()}catch{msg.textContent='No pude leer ese archivo.'}});
    }
    function mwTxtApply(mr){
      // Rutinas propias por día (no son «de la app»: el botón de borrar la de la app no las toca)
      const p=pubPrefs(),dias=Object.keys(mr).map(Number);
      const plan=mwOwnPlan({goal:p.goal,place:p.place,mr,desc:p.mwDesc},true);
      data.customRoutines=data.customRoutines||{};
      for(const [id,r] of Object.entries(data.customRoutines))if(r&&dias.includes(Number(r.day))&&!r.fromJaider)delete data.customRoutines[id];
      for(const r of plan)data.customRoutines['mw'+r.day]={title:r.title,day:String(r.day),items:r.items,prescription:r.prescription,createdAt:Date.now()};
      p.mwRutina='propia';p.mwMr=Object.assign({},p.mwMr||{},mr);
      data.settings.hideBuiltinRoutines=true;rebuildRoutines();persist();try{setRoutineForDate($('#workoutDate')?.value||today())}catch{}
      return plan.length;
    }
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest)return;
      if(t.closest('[data-mw-txt-open]')){e.preventDefault();e.stopImmediatePropagation();mwSave();mwTxtOpen(!!$('#pubGate'));return}
      const M=t.closest('#mwTxt');if(!M)return;
      if(t.closest('[data-mw-txt-close]')){M.remove();return}
      if(t.closest('[data-mw-txt-go]')){
        const mr=mwTxtParse($('#mwTxtArea').value),n=Object.keys(mr).length,msg=$('#mwTxtMsg');
        const desc=Number($('#mwTxtRest')?.value)||120;pubPrefs().mwDesc=desc;
        if(!n){msg.style.color='#ffb4a2';msg.textContent='No encontré días. Empieza cada día con su nombre, por ejemplo: Lunes · Pecho';return}
        if(M.dataset.onb&&$('#pubGate')&&pubOn.a){for(const d of MW_DAYS)pubOn.a.mr[d]=mr[d]||{...(pubOn.a.mr[d]||{}),on:false};M.remove();pubRender();toast(`✓ ${n} día${n>1?'s':''} cargado${n>1?'s':''}. Revisa y continúa.`);return}
        const ocup=Object.keys(mr).filter(d=>Object.values(data.customRoutines||{}).some(r=>r&&Number(r.day)===Number(d)&&(r.items||[]).length));
        if(ocup.length&&!confirm(`Esto reemplaza tu rutina de ${ocup.map(d=>DAY_NAMES[d]).join(', ')}. ¿Seguir?`))return;
        try{saveBackupVersion('Antes de pegar una rutina')}catch{}
        const k=mwTxtApply(mr);M.remove();try{renderRoutineModal()}catch{}toast(`✓ Creé ${k} rutina${k>1?'s':''}. Ya están en Entrenar.`);return}
    },true);

    /* ---------- Borrar de una vez la rutina que armó la app (pub1..pub7, incluidos los «Descanso») ---------- */
    function mwPubIds(){return Object.entries(data.customRoutines||{}).filter(([,r])=>r&&r.pub).map(([id])=>id)}
    function mwPubDel(){
      const ids=mwPubIds();if(!ids.length){toast('No hay rutinas armadas por la app.');return false}
      const n=ids.filter(id=>(data.customRoutines[id].items||[]).length).length;
      if(!confirm(`¿Borrar la rutina que armó la app (${n} día${n===1?'':'s'} de entreno)? Tus rutinas propias, las de Jaider y tu historial no se tocan.`))return false;
      try{saveBackupVersion('Antes de borrar la rutina de la app')}catch{}
      for(const id of ids)delete data.customRoutines[id];
      const p=pubPrefs();if(p.mwRutina!=='propia')p.mwRutina='ninguna';
      rebuildRoutines();persist();try{setRoutineForDate($('#workoutDate')?.value||today())}catch{}
      toast('🗑 Listo. Crea la tuya en Entrenar → “Crear o editar mis rutinas”.');return true;
    }
    const _rrmMw=renderRoutineModal;
    renderRoutineModal=function(){
      const r=_rrmMw.apply(this,arguments);
      try{const bar=$('#routineModalBody .aibar');if(bar&&!$('#mwTxtCard'))bar.insertAdjacentHTML('afterend',`<button class="secondary" id="mwTxtCard" data-mw-txt-open style="width:100%;margin:10px 0 0">📋 Pegar rutina (texto o .txt)</button>`)}catch{}
      try{const bar=$('#mwTxtCard')||$('#routineModalBody .aibar');const n=mwPubIds().length;
        if(bar&&n&&!$('#mwPubCard'))bar.insertAdjacentHTML('afterend',`<div class="card" id="mwPubCard" style="margin:10px 0;border-style:dashed"><strong>🤖 Rutina que armó la app</strong><p class="small" style="margin:4px 0 8px">Si no la vas a usar, bórrala completa (también los días de «Descanso»).</p><button class="secondary danger" data-mw-del-pub style="width:100%">🗑 Borrar la rutina de la app</button></div>`)}catch(e){console.warn(e)}
      return r;
    };

    /* ---------- Editor rápido de secciones (Ajustes) ---------- */
    function mwSecOpen(){
      $('#mwSecModal')?.remove();const sec=Object.assign({},mwSecs());
      document.body.insertAdjacentHTML('beforeend',`<div class="pub-gate" id="mwSecModal" role="dialog" aria-modal="true"><div class="pub-card"><div class="pub-q">🧩</div><h1>Qué secciones uso</h1><p>Apaga lo que no te sirva.</p><div id="mwSecBody">${mwSecHtml(sec)}</div><button class="pub-btn" data-mw-sec-save>Guardar</button><button class="pub-ghost" data-mw-sec-close>Cancelar</button></div></div>`);
      $('#mwSecModal').__sec=sec;
    }
    document.addEventListener('click',e=>{
      const t=e.target;if(!t.closest)return;const M=t.closest('#mwSecModal');
      if(M){const sc=t.closest('[data-mw-sec]');if(sc){const k=sc.dataset.mwSec;M.__sec[k]=!M.__sec[k];$('#mwSecBody').innerHTML=mwSecHtml(M.__sec);return}
        if(t.closest('[data-mw-sec-close]')){M.remove();return}
        if(t.closest('[data-mw-sec-save]')){pubPrefs().mwSec=M.__sec;persist(true);M.remove();mwApply();try{renderSettings()}catch{}toast('✓ Listo');return}}
      if(t.closest('[data-mw-del-pub]')){if(mwPubDel()){try{renderRoutineModal()}catch{}try{renderSettings()}catch{}}return}
      if(t.closest('[data-mw-sec-open]')){try{closeM('settingsModal')}catch{}mwSecOpen();return}
      if(t.closest('[data-mw-rut-open]')){try{closeM('settingsModal')}catch{}pubShowOnboarding();pubOn.a.rutina='propia';pubOn.i=PUB_STEPS.indexOf('mirutina');pubRender();return}
      if(t.closest('[data-mw-tuto]')){try{closeM('settingsModal')}catch{}mwTuto(0);return}
      if(t.closest('[data-mw-salir]')){if(confirm('¿Cerrar sesión en este teléfono? Tus datos se quedan guardados aquí; para volver a entrar necesitas tu código.')){try{localStorage.removeItem('mp_web_gate_v1')}catch{}location.reload()}return}
    });

    /* ---------- Tutorial ---------- */
    function mwTutoSlides(){
      const s=mwSecs(),p=pubPrefs(),L=[];
      L.push(['👋','Así funciona Mi Progreso','Abajo tienes las pestañas: <b>Resumen</b>, <b>Entrenar</b>'+(s.food?', <b>Comida</b>':'')+', <b>Logros</b> e <b>Historial</b>. Arriba a la derecha está <b>Ajustes ⚙</b>.']);
      L.push(['📅','Tu rutina de hoy',(p.mwRutina==='propia'?'La rutina que escribiste':'La rutina que te armé')+' ya está cargada por día. En <b>Entrenar</b> la app elige sola la de hoy; si quieres otra, cámbiala en la lista de arriba. Para cambiar ejercicios, series o reps: <b>Entrenar → “Crear o editar mis rutinas”</b>.']);
      L.push(['▶️','Empieza el entreno','Toca <b>Empezar entrenamiento</b>. Verás un ejercicio a la vez, con la serie que toca y lo que hiciste la vez pasada para que sepas qué peso usar.']);
      L.push(['✍️','Anota cada serie','Escribe el <b>peso</b> y las <b>repeticiones</b>, y elige el <b>RIR</b>: cuántas repeticiones más te quedaban antes de no poder (0 = al fallo, 1–2 = casi al fallo). Luego toca <b>Terminé esta serie</b>.']);
      L.push(['⏱️','Descanso','Al terminar una serie arranca el descanso con cuenta regresiva y suena al acabar. En iPhone el sonido funciona con la app abierta'+(s.screen?' (la pantalla se queda encendida mientras entrenas)':'')+': sube el volumen y quita el modo silencio.']);
      L.push(['🔁','Si algo cambia','¿Máquina ocupada? Usa <b>Posponer</b> o <b>Sustituir</b>. En <b>☰ Ejercicios</b> puedes cambiar el orden, quitar o agregar ejercicios en pleno entreno. Al final toca <b>Terminar</b> y queda guardado.']);
      if(s.food)L.push(['🍽','Comida','En <b>Comida</b> anotas lo que comes y ves cuánto llevas de calorías y proteína frente a tu meta'+(p.mwGoalsAuto?' (la calculé con tus datos; la cambias en Comida → Metas)':'')+'.']);
      if(s.body||s.photos)L.push(['⚖️','Tu cuerpo',[s.body&&'Anota tu peso y medidas cuando quieras',s.photos&&'agrega fotos para comparar el antes y el después'].filter(Boolean).join(' y ')+'. Pésate en ayunas para que sea comparable.']);
      L.push(['🏆','Logros e Historial','En <b>Logros</b> ves tus récords y cómo vas en cada ejercicio. En <b>Historial</b> están todos tus entrenos; puedes abrir uno y corregirlo.']);
      L.push(['💾','Guarda una copia','Tus datos viven en este teléfono. De vez en cuando toca <b>Exportar respaldo</b> (Historial, abajo) y guárdalo en Archivos o mándatelo. Si cambias de teléfono, lo importas y sigues igual.']);
      L.push(['⚙️','Cuando quieras','En <b>Ajustes</b>: rehacer el cuestionario, elegir qué secciones usar, ver este tutorial otra vez y cambiar los colores de la app. ¡A entrenar! 💪']);
      return L;
    }
    function mwTuto(i){
      const L=mwTutoSlides();i=Math.max(0,Math.min(L.length-1,i));const [ic,t,x]=L[i],last=i===L.length-1;
      $('#mwTuto')?.remove();
      document.body.insertAdjacentHTML('beforeend',`<div class="pub-gate" id="mwTuto" role="dialog" aria-modal="true" data-i="${i}"><div class="pub-card"><div class="pub-dots">${L.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><div class="pub-q">${ic}</div><h1>${t}</h1><p>${x}</p>
        <button class="pub-btn" data-mw-tn>${last?'Entendido 💪':'Siguiente'}</button>${i>0?'<button class="pub-ghost" data-mw-tp>Atrás</button>':''}${last?'':'<button class="pub-ghost" data-mw-tx>Saltar el tutorial</button>'}</div></div>`);
    }
    function mwTutoEnd(){try{localStorage.setItem('mw_tuto_v1','1')}catch{}$('#mwTuto')?.remove();go('train')}
    document.addEventListener('click',e=>{const T=e.target.closest&&e.target.closest('#mwTuto');if(!T)return;const i=Number(T.dataset.i)||0,n=mwTutoSlides().length;
      if(e.target.closest('[data-mw-tn]')){if(i>=n-1)mwTutoEnd();else mwTuto(i+1)}else if(e.target.closest('[data-mw-tp]'))mwTuto(i-1);else if(e.target.closest('[data-mw-tx]'))mwTutoEnd()});

    /* ---------- Ajustes: quitar lo de Android y agregar lo de iPhone ---------- */
    checkUpdate=async function(){};
    const _rsMw=renderSettings;
    renderSettings=function(){
      const r=_rsMw.apply(this,arguments);
      try{
        const box=$('#settingsContent');if(!box)return r;
        box.querySelectorAll('details.settings-group').forEach(d=>{const s=d.querySelector('summary')?.textContent||'';if(/actualizaci|widgets|m[uú]sica|recordatorios|ventana flotante/i.test(s))d.remove()});
        box.querySelectorAll('[data-configure-alarm],[data-open-native-alarm]').forEach(x=>x.remove());
        box.querySelectorAll('p.small').forEach(x=>{if(/APK Android|Alarma nativa/i.test(x.textContent))x.textContent='En iPhone el aviso del descanso suena con la app abierta. Sube el volumen y quita el modo silencio; deja la pantalla encendida mientras entrenas.'});
        const p=pubPrefs(),plan=[...box.querySelectorAll('details.settings-group')].find(d=>/mi plan/i.test(d.querySelector('summary')?.textContent||''));
        const sec=plan?.querySelector('.settings-section');
        if(sec&&!sec.querySelector('[data-mw-tuto]')){
          const dat=p.mwEdad?`<p class="small" style="margin:0 0 8px">${p.mwSexo==='mujer'?'Mujer':'Hombre'} · ${p.mwEdad} años · ${p.mwTalla} cm · ${p.mwPeso} kg${p.mwRutina==='propia'?' · rutina propia':''}${p.mwTiempo?` · ${MW_TIME[p.mwTiempo]?.[1]||''} por entreno`:''}${p.mwCamMin?` · camina ${p.mwCamMin} min × ${p.mwCamDias} días`:''}${p.mwGoalsAuto&&data.settings.nutritionGoals?` · meta ${data.settings.nutritionGoals.kcal} kcal`:''}</p>`:'';
          sec.insertAdjacentHTML('afterbegin',dat);
          sec.insertAdjacentHTML('beforeend',`<button class="secondary" data-mw-datos style="width:100%;margin-top:8px">🧍 Mis datos y metas</button><button class="secondary" data-mw-rut-open style="width:100%;margin-top:8px">✍️ Cambiar mi rutina (escrita o con fotos)</button>${mwPubIds().length?'<button class="secondary danger" data-mw-del-pub style="width:100%;margin-top:8px">🗑 Borrar la rutina que armó la app</button>':''}<button class="secondary" data-mw-sec-open style="width:100%;margin-top:8px">🧩 Qué secciones uso</button><button class="secondary" data-mw-tuto style="width:100%;margin-top:8px">📘 Cómo se usa la app</button>`);
        }
        const info=[...box.querySelectorAll('.version-chip')][0];
        if(info&&!box.querySelector('[data-mw-salir]')){const g=window.__mpWebGate?.estado()||{};info.insertAdjacentHTML('afterend',`<div class="settings-section" style="margin-top:10px"><p class="small" style="margin:0 0 8px">📱 Versión para iPhone${g.name?' · '+esc(g.name):''}. Se actualiza sola cuando abres la app con internet.</p><button class="secondary danger" data-mw-salir style="width:100%">Cerrar sesión en este teléfono</button></div>`)}
        // Pestañas de Ajustes que quedaron vacías
        try{document.querySelectorAll('#stgTabs button').forEach(b=>{if(/avisos/i.test(b.textContent))b.remove()})}catch{}
      }catch(e){console.error(e)}
      return r;
    };
    // Respaldo: en iPhone se comparte como archivo (Guardar en Archivos, WhatsApp, correo…)
    const mwShareBackup=async e=>{
      if(!(navigator.canShare&&window.File))return;
      const payload=JSON.stringify({...data,schemaVersion:SCHEMA_VERSION,backupCreated:new Date().toISOString()},null,2);
      const f=new File([payload],`respaldo_mi_progreso_${today()}.json`,{type:'application/json'});
      if(!navigator.canShare({files:[f]}))return;
      e.preventDefault();e.stopImmediatePropagation();
      try{await navigator.share({files:[f],title:'Respaldo Mi Progreso'});data.lastBackupAt=Date.now();persist(true);toast('✓ Respaldo listo')}catch(err){if(err&&err.name!=='AbortError')toast('No se pudo compartir el respaldo.')}
    };
    ['#exportBtn','#backupTop'].forEach(s=>$(s)?.addEventListener('click',mwShareBackup,true));

    // Primera vez: no mostrar la ventana de Novedades (son cambios de antes, no le dicen nada a alguien nuevo)
    try{if(!pubPrefs().done)localStorage.setItem('mp_nov_seen_v1',APP_VERSION)}catch{}
    // Novedades de la versión
    try{V88_NOV[0]?.i?.unshift(['l','📱 Ahora también para iPhone: se instala desde Safari (Compartir → Agregar a inicio), entra con tu código y te pregunta todo al empezar.'])}catch{}

    document.head.insertAdjacentHTML('beforeend',`<style>
      .mw-hide{display:none!important}
      #v8611SimCard{display:none!important}
      .mw-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      #mwDatos .pub-opts.row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
      #mwDatos .field label{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}
      #mwDatos input:not([type=checkbox]),#mwDatos select{width:100%;box-sizing:border-box}
      .mw-why b{color:var(--text)}
      [data-menu-edit],[data-menu-update],[data-menu-toggle],.menu-toggle,#menuPhotoBox,.nag-card:has([data-menu-update]){display:none!important}
      body.mw-no-food .navbtn[data-screen="food"],body.mw-no-food [data-go="food"]{display:none!important}
      body.mw-no-photos #achPhotos{display:none!important}
      body.mw-no-crea [data-creatine-day]{display:none!important}
      #pubGate .pub-opts.row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
      #pubGate .field label{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}
      #pubGate input,#pubGate textarea{width:100%;box-sizing:border-box}
      #pubGate textarea{font:inherit;padding:11px 12px;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--text);resize:vertical}
      .mw-day{border:1px solid var(--line);border-radius:16px;margin:0 0 8px;background:var(--panel);overflow:hidden;text-align:left}
      .mw-day.on{border-color:var(--green)}
      .mw-dayhd{width:100%;display:flex;justify-content:space-between;align-items:center;background:transparent;border:0;padding:12px 14px;margin:0}
      .mw-dayhd span{font-size:13px;color:var(--muted)}.mw-day.on .mw-dayhd span{color:var(--green)}
      .mw-day input,.mw-day textarea{display:block;width:calc(100% - 20px)!important;margin:0 10px 10px}
      .mw-secs{display:grid;gap:8px;margin:0 0 12px;text-align:left}
      .mw-secs button{display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:16px;border:1px solid var(--line);background:var(--panel);margin:0;text-align:left}
      .mw-secs .ic{font-size:22px}.mw-secs .tx{flex:1;display:grid}.mw-secs .tx span{font-size:12px;color:var(--muted)}
      .mw-secs .sw{font-size:12px;font-weight:800;padding:4px 10px;border-radius:99px;background:var(--panel2);color:var(--muted)}
      .mw-secs button.on{border-color:var(--green)}.mw-secs button.on .sw{background:var(--green);color:#15171a}
      #mwTuto p b{color:var(--text)}
    </style>`);
    setTimeout(mwApply,80);

    /* ---------- RIR: explicación la primera vez que entrena + botón de ayuda ---------- */
    function mwRirOpen(primera){
      $('#mwRir')?.remove();
      document.body.insertAdjacentHTML('beforeend',`<div class="pub-gate" id="mwRir" role="dialog" aria-modal="true" style="z-index:9700"><div class="pub-card"><div class="pub-q">🎯</div><h1>¿Qué es el RIR?</h1>
        <p>Es cuántas repeticiones <b>más</b> habrías podido hacer al terminar la serie, antes de no poder ni una más.</p>
        <p><b>0</b> = no podías ni una más (al fallo)<br><b>1</b> = te quedaba 1<br><b>2</b> = te quedaban 2<br><b>3 o más</b> = ibas muy cómodo</p>
        <p>Casi todas tus series de trabajo deben quedar en <b>0–2</b>. Si siempre marcas 3 o 4, no estás entrenando lo bastante duro: más series no lo arreglan, súbele intensidad y cuida la técnica.</p>
        <p>Cómo marcarlo: al terminar la serie escribe el peso y las repeticiones, elige el RIR y toca <b>Terminé esta serie</b>. Sé honesto: es para ti.</p>
        <button class="pub-btn" data-mw-rir-ok>${primera?'Entendido, a entrenar 💪':'Cerrar'}</button></div></div>`);
    }
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-mw-rir-ok]')){try{localStorage.setItem('mw_rir_v1','1')}catch{}$('#mwRir')?.remove();return}
      if(e.target.closest('#mwRirHelp'))mwRirOpen(false);
    });
    (function(){
      const fw=$('#focusWorkout');if(!fw)return;
      new MutationObserver(()=>{
        try{
          if(fw.classList.contains('hidden'))return;
          if(!$('#mwRirHelp')){const pb=$('#pauseWorkout');if(pb){const b=document.createElement('button');b.id='mwRirHelp';b.className='secondary';b.type='button';b.style.cssText='margin:0 0 8px';b.textContent='❓ ¿Qué es el RIR?';pb.after(b)}}
          if(!localStorage.getItem('mw_rir_v1')&&!$('#mwRir'))setTimeout(()=>{if(!$('#mwRir')&&!localStorage.getItem('mw_rir_v1'))mwRirOpen(true)},350);
        }catch{}
      }).observe(fw,{attributes:true,attributeFilter:['class']});
    })();

    /* ---------- Análisis con IA: directo con el volumen y sin forzar 3 min de descanso ---------- */
    (function(){
      const _ai=aiAsk;
      aiAsk=function(o){
        try{
          if(o&&typeof o.system==='string'&&o.system.includes('Analiza el registro de las últimas 5 semanas')){
            o=Object.assign({},o,{system:o.system
              .replace(/REGLAS FIJAS[\s\S]*$/,'')
              +`REGLAS PARA ESTE USUARIO, un hombre (lleva casi un año entrenando sin el progreso esperado; quien lo acompaña piensa que el problema es la intensidad y la técnica, no la falta de series): 1) VOLUMEN: sé estricto y directo. Cuenta las series de trabajo por sesión y por músculo/semana. Si pasa de unas 20–25 series por sesión o de unas 10–20 series por músculo a la semana, o repite músculos casi todos los días (hombro, bíceps, tríceps), dilo claro en «## ⚙️ Qué ajustar» con la frase «el volumen es demasiado alto» y por qué: más allá de eso casi no hay ganancia extra y se acumula cansancio que baja el rendimiento. Propón recortar a 2–3 ejercicios por músculo por sesión y quitar repetidos entre días, con ejercicios y series concretos. No suavices ni felicites el volumen alto. 2) INTENSIDAD Y TÉCNICA: mira el RIR registrado; si casi siempre es 3 o más, dilo sin rodeos: no se acerca lo bastante al fallo, y eso se arregla subiendo intensidad (RIR 0–2) y cuidando la técnica, no con más series. Si no hay RIR anotado, dile que lo anote. 3) NUNCA recomiendes aumentar volumen ni agregar series ni ejercicios. Prioriza doble progresión (más repeticiones y luego más carga). 4) DESCANSOS: respeta los descansos que él eligió (por ejemplo 2 min); no le exijas más ni menos salvo que los acorte en ejercicios pesados de piernas o espalda. 5) Los cambios deben ser concretos (ejercicio, carga, repeticiones o RIR). Tono: cercano pero firme, sin regaños.`});
          }
        }catch{}
        return _ai.call(this,o);
      };
    })();
  }
