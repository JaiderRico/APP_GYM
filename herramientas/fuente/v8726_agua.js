  /* ===================== v8.7.22 · Agua: cuánta tomar y recordatorios durante el día ===================== */
  // Apps de Jaider y de Ella (mismo bloque). Va al final, justo antes de `initV7();`.
  // Meta de líquidos para beber: 30 ml por kg, mínimo 2 L hombre / 1,6 L mujer (EFSA 2010: 2,5 / 2,0 L de agua total, 80 % de bebidas), máximo 3 L;
  // +500 ml si hoy entrena y +250 ml si caminó 20 min o más; tope 3,5 L. Se puede fijar a mano.
  // Recordatorios (8.7.28, `plan()`): la meta se reparte pareja entre la primera y la última hora. El siguiente aviso sale de lo que FALTA y del tiempo que
  // queda: al día = cada N horas; adelantado = espera a que el ritmo lo alcance; atrasado = cada vez más seguido, sin bajar de `piso()` (N/2 horas, mínimo
  // 40 min) para no hacerlo tomar de golpe; meta cumplida = ninguno hasta mañana. El plan sale de la última anotación, no de cuándo se abre la app (abrirla no
  // corre los avisos). Los ids (`idAgua`) son distintos pero con el mismo hashCode de Java ("Aa" = "BB"): Reminders.code() da el mismo número de
  // notificación y cada aviso de agua REEMPLAZA al anterior en vez de amontonarse. Hoy y mañana van sueltos; desde pasado mañana, cada N horas con `repeat`.
  // Datos: settings.agua {on, desde, hasta, cada, fija, d:{fecha:[ml,…]}, hs:{d,t:[ms de cada anotación de hoy]}} (60 días). Acción del aviso: `agua:250`.
  // 8.7.26: botellas de 400 ml (`BOT`, `botellas()`): la meta automática se redondea a botellas completas (máximo 8 = 3,2 L) y cada una se llena con lo anotado.
  // En la de Ella depende de settings.e87.agua (cuestionario y Ajustes).
  {
    const ELLA=typeof MP_APK_IS_ELLA!=='undefined'&&MP_APK_IS_ELLA;
    const cfg=()=>{const s=data.settings,c=s.agua=Object.assign({on:true,desde:6,hasta:19,cada:2,fija:0,d:{}},s.agua||{});if(!c.d||typeof c.d!=='object')c.d={};return c};
    const activa=()=>!ELLA||!!data.settings.e87?.agua;
    const tomada=(d=today())=>(cfg().d[d]||[]).reduce((n,x)=>n+x,0);
    const BOT=400,nB=ml=>(ml/BOT).toLocaleString('es-CO',{maximumFractionDigits:1});
    const L=ml=>(ml/1000).toLocaleString('es-CO',{maximumFractionDigits:2})+' L';
    function meta(){
      const c=cfg();if(c.fija>0)return {ml:c.fija,por:'la pusiste tú'};
      const kg=Number(lastWeight())||(ELLA?60:66),min=ELLA&&data.settings.e87?.sexo!=='h'?1600:2000,t=today();
      let ml=Math.min(3000,Math.max(min,Math.round(kg*30/100)*100));const mas=[];
      const entrena=(data.workouts||[]).some(w=>w.date===t)||(ROUTINES[dayOf(t)]?.items||[]).length>0;
      if(entrena){ml+=500;mas.push('hoy entrenas')}
      if((data.walks||[]).filter(w=>w.date===t).reduce((n,w)=>n+(Number(w.min)||0),0)>=20){ml+=250;mas.push('caminaste')}
      return {ml:Math.min(8,Math.round(ml/BOT))*BOT,por:mas.length?`por tu peso y porque ${mas.join(' y ')}`:'por tu peso'};
    }
    const horas=()=>{const c=cfg(),o=[];for(let h=Number(c.desde);h<=Number(c.hasta);h+=Math.max(1,Number(c.cada)))o.push(h);return o};
    // ---- Ritmo del día, en horas decimales (6,5 = 6:30)
    const ritmo=()=>{const H=horas(),n=Math.max(1,H.length),cada=Math.max(1,Number(cfg().cada)),m=meta().ml;return {m,n,cada,un:m/n,ini:Number(cfg().desde)-cada,fin:H.length?H[H.length-1]:Number(cfg().desde)}};
    const debeYa=x=>{const R=ritmo();return Math.max(0,Math.min(R.m,(x-R.ini)/R.cada*R.un))};
    const piso=()=>Math.max(40/60,Number(cfg().cada)/2),ahora=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
    const marcas=()=>{const c=cfg(),t=today();if(!c.hs||c.hs.d!==t||!Array.isArray(c.hs.t))c.hs={d:t,t:[]};return c.hs.t};
    // Horas de aviso de un día si no anota nada más. v = lo que lleva; ult = hora de la última anotación
    function plan(v,ultH){
      const R=ritmo(),o=[],falta=R.m-v;if(falta<=50)return o;
      const nec=Math.max(1,falta/R.un);let x=Math.max(ultH??R.ini,R.ini+v/R.un*R.cada);
      for(let i=0;i<20;i++){x+=Math.max(piso(),(R.fin-x)/nec);if(x>Number(cfg().hasta)+.01)break;if(x>=Number(cfg().desde)-.01)o.push(Math.round(x*60)/60)}
      return o;
    }
    const planHoy=()=>{const T=marcas(),u=T.length?new Date(T[T.length-1]):null;return plan(tomada(),u?u.getHours()+u.getMinutes()/60:undefined).filter(x=>x>ahora()+.01)};
    const hTxt=x=>{const M=Math.round(x*60),H=Math.floor(M/60);return `${H%12||12}:${String(M%60).padStart(2,'0')} ${H<12?'a. m.':'p. m.'}`};
    const idAgua=i=>'agua_'+[0,1,2,3,4,5].map(b=>i>>b&1?'BB':'Aa').join('');
    function proximo(){
      if(!cfg().on)return '';if(tomada()>=meta().ml-50)return '🔕 Ya cumpliste: hoy no te aviso más.';
      const P=planHoy();if(!P.length)return '🔕 Por hoy no hay más avisos.';
      const seguido=debeYa(ahora())-tomada()>=ritmo().un*1.25&&ahora()>=Number(cfg().desde);
      return `🔔 Próximo aviso: <b>${hTxt(P[0])}</b>${seguido?' · más seguido, porque vas atrasado':''}`;
    }
    function sumar(ml){
      const c=cfg(),t=today();marcas().push(Date.now());c.d[t]=(c.d[t]||[]).concat(ml);const lim=addDaysStr(t,-60);for(const k of Object.keys(c.d))if(k<lim)delete c.d[k];
      const antes=tomada()-ml,m=meta().ml;persist(true);pintar();try{pushReminders()}catch{}
      toast(antes<m&&tomada()>=m?'💧 ¡Meta de agua cumplida!':`💧 Llevas ${L(tomada())} de ${L(m)}`);
    }
    // Botella de vidrio traslúcido: q = qué tan llena (0 a 1)
    let ult=0;
    function botella(i,q,nueva){
      const y=74-q*56,id='ag'+i,F='M12 3h10v7c0 3 7 6 7 13v46a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6V23c0-7 7-10 7-13z';
      return `<svg viewBox="0 0 34 78" class="${nueva?'nueva':''}" aria-hidden="true"><defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9adcff" stop-opacity=".6"/><stop offset="1" stop-color="#2b8fe0" stop-opacity=".78"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfeaff" stop-opacity=".3"/><stop offset=".35" stop-color="#cfeaff" stop-opacity=".05"/><stop offset="1" stop-color="#cfeaff" stop-opacity=".18"/></linearGradient><clipPath id="${id}c"><path d="${F}"/></clipPath></defs>
        <path d="${F}" fill="url(#${id}g)"/>${q>0?`<g clip-path="url(#${id}c)"><g class="w"><path d="M-6 ${y}q5.500-2.600 11.500 0t11.500 0 11.500 0 11.500 0V80H-6z" fill="url(#${id}w)"/><path d="M-6 ${y}q5.500-2.600 11.500 0t11.500 0 11.500 0 11.500 0" fill="none" stroke="#e6f7ff" stroke-opacity=".8"/></g></g>`:''}
        <path d="${F}" fill="none" stroke="#bfe4ff" stroke-opacity=".5" stroke-width="1.2"/><path d="M9.500 27v34" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/><rect x="11" y="0" width="12" height="5" rx="1.800" fill="#7cc8f8" fill-opacity=".75"/></svg>`;
    }
    function botellas(v,ml){const n=Math.min(10,Math.ceil(ml/BOT)),a=ult;ult=v;return `<div class="agua-bs" role="img" aria-label="${nB(v)} de ${n} botellas de 400 ml">${Array.from({length:n},(_,i)=>botella(i,Math.max(0,Math.min(1,v/BOT-i)),v>a&&v/BOT>i&&a/BOT<i+1)).join('')}</div>`}
    function html(){
      const m=meta(),v=tomada(),h=new Date().getHours(),falta=Math.max(0,m.ml-v),atras=debeYa(ahora())-v,D=[];
      for(let i=6;i>=1;i--){const x=addDaysStr(today(),-i);if(cfg().d[x])D.push(tomada(x))}
      // Nunca pide ponerse al día de golpe, y menos de noche
      const est=v>=m.ml?'Meta cumplida. No hace falta tomar más por tomar.':h>=Number(cfg().hasta)+1?'Por hoy está bien así: no intentes completarla de golpe antes de dormir. Mañana empieza temprano.':atras>=ritmo().un*1.25&&h>=Number(cfg().desde)?'Vas corto para esta hora: toma media botella ahora y sigue de a poco.':`Te faltan ${L(falta)}. Vas bien.`;
      return `<div class="agua-h"><strong>💧 Agua</strong><b>${L(v)} <small>de ${L(m.ml)}</small></b></div>${botellas(v,m.ml)}
        <div class="small"><b>${nB(v)} de ${nB(m.ml)} botellas.</b> ${est}</div>${proximo()?`<div class="small agua-p">${proximo()}</div>`:''}<div class="agua-r"><button type="button" class="agua-m" data-agua="400">+ Botella<small>400 ml</small></button><button type="button" class="secondary" data-agua="200">+ Media<small>200 ml</small></button><button type="button" class="secondary" data-agua-otro>+ Otra<small>cantidad</small></button></div>
        <details class="agua-d"><summary>Más</summary><p class="small">La meta sale ${m.por}. Cuenta agua, té y otras bebidas. Si tienes un problema de riñón o de corazón, pregunta primero a tu médico.</p>
        ${D.length>1?`<p class="small">Promedio de los últimos días anotados: <b>${L(D.reduce((a,b)=>a+b,0)/D.length)}</b>.</p>`:''}
        <div class="agua-r">${v?'<button type="button" class="secondary" data-agua-un>↩ Quitar la última</button>':''}<button type="button" class="secondary" data-agua-meta>✎ Cambiar la meta</button></div>${avisos()}</details>`;
    }
    const op=(k,a,f)=>`<select data-agua-c="${k}">${a.map(n=>`<option value="${n}" ${Number(cfg()[k])===n?'selected':''}>${f(n)}</option>`).join('')}</select>`,hh=n=>`${n%12||12} ${n<12?'a. m.':'p. m.'}`;
    const avisos=()=>`<label class="rem-row"><span><b>Recordarme tomar agua</b></span><input type="checkbox" data-agua-on ${cfg().on?'checked':''}></label>${cfg().on?`<div class="rem-row"><span>Desde</span>${op('desde',[4,5,6,7,8,9,10],hh)}</div><div class="rem-row"><span>Hasta</span>${op('hasta',[16,17,18,19,20,21,22],hh)}</div><div class="rem-row"><span>Cada (si vas al día)</span>${op('cada',[1,2,3],n=>n+(n===1?' hora':' horas'))}</div><p class="small">El agua se reparte pareja en ese horario. Si te atrasas, te aviso cada vez más seguido (mínimo cada ${Math.round(piso()*60)} min); si vas adelantado, espero; y si ya la completaste, no te aviso más ese día.</p>`:''}`;
    function pintar(){
      let c=$('#aguaCard');if(!activa()){c?.remove();return}
      const at=ELLA?($('#herTop')||$('#streakBox')):$('#todayBox');if(!at)return;
      const ab=c?.querySelector('details')?.open;
      if(!c){c=document.createElement('div');c.id='aguaCard';c.className='card her-keep';at.after(c)}
      c.innerHTML=html();if(ab)c.querySelector('details').open=true;
    }
    const _rem=buildReminders;
    buildReminders=function(){
      const out=_rem.apply(this,arguments);
      try{
        if(!activa()||!cfg().on)return out;
        const t=today(),un=Math.round(ritmo().un/50)*50,v=tomada(),m=meta().ml,corto=Math.min(400,un);let k=0;
        const pon=(fecha,x,lleva,rep)=>{const M=Math.round(x*60),hm=`${String(Math.floor(M/60)).padStart(2,'0')}:${String(M%60).padStart(2,'0')}`,at=tsAt(fecha,hm);if(!(at>Date.now())||k>=64)return;
          const mal=!rep&&debeYa(x)-lleva>=ritmo().un*1.6;
          out.push({id:idAgua(k++),at,...(rep?{repeat:864e5}:{}),maxLate:45*6e4,title:mal?'💧 Vas atrasado con el agua':'💧 Toma agua',text:rep?`Unos ${corto} ml de tu botella y sigues al día.`:`${lleva?`Llevas ${L(lleva)} de ${L(m)}.`:`Hoy todavía no anotas agua (meta: ${L(m)}).`} ${mal?`Toma unos ${Math.min(300,corto)} ml ahora, con calma; te aviso más seguido hasta que te pongas al día.`:`Unos ${corto} ml y sigues al día.`}`,action:'agua:400',button:'Anotar botella'})};
        planHoy().forEach(x=>pon(t,x,v));
        plan(0).forEach(x=>pon(addDaysStr(t,1),x,0));
        horas().forEach(h=>pon(addDaysStr(t,2),h,0,true));
      }catch(e){console.error(e)}
      return out;
    };
    const _run=runNativeAction;
    runNativeAction=function(a){const m=/^agua:(\d+)$/.exec(String(a||''));if(m&&activa()){go('home');sumar(Number(m[1]));return}return _run.apply(this,arguments)};
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-agua],[data-agua-otro],[data-agua-un],[data-agua-meta]');if(!t)return;
      if(t.dataset.agua)return sumar(Number(t.dataset.agua));
      if(t.matches('[data-agua-un]')){const d=cfg().d[today()];if(d?.length){d.pop();marcas().pop();persist(true);pintar();try{pushReminders()}catch{}}return}
      const pide=(q,def)=>{const x=prompt(q,def);return x===null?null:Math.round(Number(String(x).replace(',','.')))};
      if(t.matches('[data-agua-otro]')){const n=pide('¿Cuántos ml tomaste?','330');if(n===null)return;if(!(n>=20&&n<=2000))return toast('Escribe entre 20 y 2000 ml.');return sumar(n)}
      const n=pide('Meta en ml (0 = que la calcule la app)',String(cfg().fija||0));if(n===null)return;
      if(n!==0&&!(n>=1000&&n<=4000))return toast('Pon una meta entre 1000 y 4000 ml.');cfg().fija=n;persist(true);pintar();try{pushReminders()}catch{}
    });
    document.addEventListener('change',e=>{
      const t=e.target;if(t.matches?.('[data-agua-on]'))cfg().on=t.checked;else if(t.dataset?.aguaC)cfg()[t.dataset.aguaC]=Number(t.value);else return;
      persist(true);pintar();try{pushReminders()}catch{}
    });
    window.aguaPintar=pintar;
    const _go=go;go=function(s){const r=_go.apply(this,arguments);if(s==='home')try{pintar()}catch(e){console.error(e)}return r};
    const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{pintar()}catch(e){console.error(e)}return r};
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')try{pintar()}catch{}});
    document.head.insertAdjacentHTML('beforeend',`<style id="aguacss">
      .agua-h{display:flex;justify-content:space-between;align-items:baseline}.agua-h b{font-size:18px}.agua-h small{font-size:13px;color:var(--muted);font-weight:400}
      #aguaCard{background:linear-gradient(160deg,color-mix(in srgb,#4fb3f5 17%,transparent),color-mix(in srgb,var(--panel) 62%,transparent) 65%);border-color:color-mix(in srgb,#7cc8f8 32%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
      .agua-bs{display:flex;justify-content:center;gap:clamp(3px,1.6vw,9px);margin:14px 0 12px}.agua-bs svg{flex:0 1 38px;min-width:0;height:auto;overflow:visible}
      .agua-bs .nueva .w{animation:aguaS .8s cubic-bezier(.2,.8,.3,1) both}@keyframes aguaS{from{transform:translateY(40px)}to{transform:none}}@media (prefers-reduced-motion:reduce){.agua-bs .w{animation:none!important}}
      .agua-r .agua-m{border:1px solid #7cc8f866;background:color-mix(in srgb,#38a5e8 32%,transparent);color:var(--text);border-radius:14px;font-weight:700}
      .agua-r{display:flex;gap:8px;margin-top:10px}.agua-r button{flex:1;margin:0;padding:10px 4px;min-width:0}.agua-r small{display:block;font-size:12px;opacity:.75;font-weight:400}
      .agua-p{margin-top:6px;color:var(--muted)}.agua-p b{color:var(--text)}
      .agua-d{margin-top:8px}.agua-d>summary{color:var(--muted);font-size:14px;padding:6px 0}#aguaCard select{width:auto}#aguaCard .rem-row input{width:22px;height:22px;flex:none;margin:0 0 0 auto}
    </style>`);
    setTimeout(()=>{try{pintar();pushReminders()}catch(e){console.error(e)}},1200);
  }
