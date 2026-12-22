  /* ===================== v8.7.22 · Agua: cuánta tomar y recordatorios durante el día ===================== */
  // Apps de Jaider y de Ella (mismo bloque). Va al final, justo antes de `initV7();`.
  // Meta de líquidos para beber: 30 ml por kg, mínimo 2 L hombre / 1,6 L mujer (EFSA 2010: 2,5 / 2,0 L de agua total, 80 % de bebidas), máximo 3 L;
  // +500 ml si hoy entrena y +250 ml si caminó 20 min o más; tope 3,5 L. Se puede fijar a mano.
  // Recordatorios `agua_<hora>` cada N horas entre dos horas: el de una hora se pasa a mañana si ya va al día con lo que tocaba a esa hora.
  // Datos: settings.agua {on, desde, hasta, cada, fija, d:{fecha:[ml,…]}} (60 días). Acción del aviso: `agua:250`.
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
    // Lo que debería llevar a una hora: parejo entre la primera y la última
    const debe=h=>{const H=horas(),i=H.filter(x=>x<=h).length;return H.length?meta().ml*i/H.length:0};
    function sumar(ml){
      const c=cfg(),t=today();c.d[t]=(c.d[t]||[]).concat(ml);const lim=addDaysStr(t,-60);for(const k of Object.keys(c.d))if(k<lim)delete c.d[k];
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
      const m=meta(),v=tomada(),h=new Date().getHours(),falta=Math.max(0,m.ml-v),atras=debe(h)-v,D=[];
      for(let i=6;i>=1;i--){const x=addDaysStr(today(),-i);if(cfg().d[x])D.push(tomada(x))}
      // Nunca pide ponerse al día de golpe, y menos de noche
      const est=v>=m.ml?'Meta cumplida. No hace falta tomar más por tomar.':h>=Number(cfg().hasta)+1?'Por hoy está bien así: no intentes completarla de golpe antes de dormir. Mañana empieza temprano.':atras>=250&&h>=Number(cfg().desde)?'Vas corto para esta hora: toma media botella ahora y sigue de a poco.':`Te faltan ${L(falta)}. Vas bien.`;
      return `<div class="agua-h"><strong>💧 Agua</strong><b>${L(v)} <small>de ${L(m.ml)}</small></b></div>${botellas(v,m.ml)}
        <div class="small"><b>${nB(v)} de ${nB(m.ml)} botellas.</b> ${est}</div><div class="agua-r"><button type="button" class="agua-m" data-agua="400">+ Botella<small>400 ml</small></button><button type="button" class="secondary" data-agua="200">+ Media<small>200 ml</small></button><button type="button" class="secondary" data-agua-otro>+ Otra<small>cantidad</small></button></div>
        <details class="agua-d"><summary>Más</summary><p class="small">La meta sale ${m.por}. Cuenta agua, té y otras bebidas. Si tienes un problema de riñón o de corazón, pregunta primero a tu médico.</p>
        ${D.length>1?`<p class="small">Promedio de los últimos días anotados: <b>${L(D.reduce((a,b)=>a+b,0)/D.length)}</b>.</p>`:''}
        <div class="agua-r">${v?'<button type="button" class="secondary" data-agua-un>↩ Quitar la última</button>':''}<button type="button" class="secondary" data-agua-meta>✎ Cambiar la meta</button></div>${avisos()}</details>`;
    }
    const op=(k,a,f)=>`<select data-agua-c="${k}">${a.map(n=>`<option value="${n}" ${Number(cfg()[k])===n?'selected':''}>${f(n)}</option>`).join('')}</select>`,hh=n=>`${n%12||12} ${n<12?'a. m.':'p. m.'}`;
    const avisos=()=>`<label class="rem-row"><span><b>Recordarme tomar agua</b></span><input type="checkbox" data-agua-on ${cfg().on?'checked':''}></label>${cfg().on?`<div class="rem-row"><span>Desde</span>${op('desde',[4,5,6,7,8,9,10],hh)}</div><div class="rem-row"><span>Hasta</span>${op('hasta',[16,17,18,19,20,21,22],hh)}</div><div class="rem-row"><span>Cada</span>${op('cada',[1,2,3],n=>n+(n===1?' hora':' horas'))}</div>`:''}`;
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
        const t=today(),tm=addDaysStr(t,1),now=Date.now(),v=tomada(),m=meta().ml,H=horas(),un=Math.round(m/Math.max(1,H.length)/50)*50;
        H.forEach(h=>{const hm=String(h).padStart(2,'0')+':00';let at=tsAt(t,hm);if(at<=now||v>=debe(h)-50)at=tsAt(tm,hm);
          out.push({id:'agua_'+h,at,repeat:864e5,maxLate:45*6e4,title:'💧 Toma agua',text:`Unos ${un} ml de tu botella y sigues al día. Tócalo cuando te termines una botella de 400 ml.`,action:'agua:400',button:'Anotar botella'})});
      }catch(e){console.error(e)}
      return out;
    };
    const _run=runNativeAction;
    runNativeAction=function(a){const m=/^agua:(\d+)$/.exec(String(a||''));if(m&&activa()){go('home');sumar(Number(m[1]));return}return _run.apply(this,arguments)};
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-agua],[data-agua-otro],[data-agua-un],[data-agua-meta]');if(!t)return;
      if(t.dataset.agua)return sumar(Number(t.dataset.agua));
      if(t.matches('[data-agua-un]')){const d=cfg().d[today()];if(d?.length){d.pop();persist(true);pintar();try{pushReminders()}catch{}}return}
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
      .agua-d{margin-top:8px}.agua-d>summary{color:var(--muted);font-size:14px;padding:6px 0}#aguaCard select{width:auto}
    </style>`);
    setTimeout(()=>{try{pintar();pushReminders()}catch(e){console.error(e)}},1200);
  }
