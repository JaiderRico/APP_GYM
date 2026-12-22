  /* ===================== v8.7.26 · El descanso con reloj de arena ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8732). Reemplaza `mountRing` y `ringLoop` (v7.7). La arena de arriba y la de
  // abajo son proporcionales al tiempo (por área, con la forma del vidrio). Tocar el reloj cambia entre arena y anillo: settings.v8733.anillo.
  // No toca los tiempos del descanso ni la alarma: solo dibuja `timerEnd`/`restOriginalSeconds`.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const _mr33=mountRing,_rl33=ringLoop,anillo=()=>!!data.settings.v8733?.anillo;
    // Medio ancho del vidrio según la distancia al cuello (0 = cuello, 1 = borde)
    const W=u=>2+36*Math.pow(Math.sin(Math.min(1,u)*Math.PI/2),1.25),H=62,CY=84,N=124;
    const A=[0];for(let i=1;i<=N;i++)A[i]=A[i-1]+W(i/N);
    // Arriba se llena desde el cuello; abajo desde el fondo (al revés)
    const FULL=.86,up=f=>{const a=f*A[N]*FULL;let i=0;while(i<N&&A[i]<a)i++;return CY-i/N*H},dn=f=>{const a=A[N]-f*A[N]*FULL;let i=N;while(i>0&&A[i]>a)i--;return CY+i/N*H};
    const wall=(s,x)=>{let p='';for(let i=0;i<=31;i++)p+=`${i?'L':'M'}${(60-W(i/31)-x).toFixed(1)} ${(CY+s*i/31*H).toFixed(1)}`;for(let i=31;i>=0;i--)p+=`L${(60+W(i/31)+x).toFixed(1)} ${(CY+s*i/31*H).toFixed(1)}`;return p+'Z'};
    const glass=(()=>{const L=[],R=[];for(let i=31;i>=-31;i--){const u=Math.abs(i)/31,y=(CY-i/31*H).toFixed(1);L.push(`${(60-W(u)-2.5).toFixed(1)} ${y}`);R.unshift(`${(60+W(u)+2.5).toFixed(1)} ${y}`)}return 'M'+L.join('L')+'L'+R.join('L')+'Z'})();
    const SVG=`<svg viewBox="0 0 120 168" aria-hidden="true"><defs>
      <linearGradient id="v33s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7d48a"/><stop offset=".55" stop-color="#e9b04f"/><stop offset="1" stop-color="#c98a2e"/></linearGradient>
      <linearGradient id="v33h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9a76"/><stop offset="1" stop-color="#d9472f"/></linearGradient>
      <linearGradient id="v33g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>
      <linearGradient id="v33c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--green2)"/><stop offset="1" stop-color="var(--green)"/></linearGradient>
      <clipPath id="v33a"><path d="${wall(-1,0)}"/></clipPath><clipPath id="v33b"><path d="${wall(1,0)}"/></clipPath></defs>
      <path class="gl" d="${glass}" fill="url(#v33g)"/>
      <g class="sand"><g clip-path="url(#v33a)"><path class="t"/><path class="ts"/></g><g clip-path="url(#v33b)"><path class="b"/><path class="bs"/></g><path class="st"/><g class="sp"><circle r=".9"/><circle r=".9"/><circle r=".9"/></g></g>
      <path class="hl" d="M29 34C29 48 36 60 47 70M29 134C29 121 35 110 44 101"/>
      <rect class="cap" x="12" y="11" width="96" height="9" rx="4.5"/><rect class="cap" x="12" y="148" width="96" height="9" rx="4.5"/></svg>`;
    let raf33=0,last33=0;
    function paint(o){
      const total=Math.max(1,(restOriginalSeconds||180)*1000),left=sessionPausedAt?Math.max(0,timerEnd-sessionPausedAt):Math.max(0,timerEnd-Date.now()),f=Math.min(1,left/total),q=s=>o.querySelector(s);
      const y=up(f),dip=Math.min(9,2+9*(1-f),(CY-y)*.6),yb=dn(1-f),m=Math.min(10,(1-f)*60,(CY+H-yb)*.9);
      q('.t').setAttribute('d',f>0?`M10 ${y}Q60 ${y+dip*2} 110 ${y}V${CY+1}H10Z`:'');q('.ts').setAttribute('d',f>.02?`M10 ${y}Q60 ${y+dip*2} 110 ${y}`:'');
      const top=yb-m*.55;q('.b').setAttribute('d',f<1?`M10 ${yb+m*.45}Q60 ${yb-m*1.55} 110 ${yb+m*.45}V160H10Z`:'');q('.bs').setAttribute('d',f<.99?`M10 ${yb+m*.45}Q60 ${yb-m*1.55} 110 ${yb+m*.45}`:'');
      const run=f>0&&!sessionPausedAt;q('.st').setAttribute('d',run?`M60 ${CY-2}V${Math.min(CY+H,top)}`:'');q('.sp').style.display=run?'':'none';q('.sp').setAttribute('transform',`translate(60 ${Math.min(CY+H-1,top)})`);
      o.classList.toggle('fin',left>0&&left<=10000);
    }
    ringLoop=function(){
      if(!$('#restRing')?.classList.contains('v33')){raf33=0;return _rl33.apply(this,arguments)}
      raf33=0;const o=$('#restRing'),n=performance.now();if(n-last33>90){last33=n;try{paint(o)}catch(e){console.error(e)}}
      if(flowPhase==='rest')raf33=requestAnimationFrame(ringLoop);
    };
    mountRing=function(){
      if(anillo()){_mr33.apply(this,arguments);const r=$('#restRing');if(r&&!r.dataset.v33){r.dataset.v33='1'}return}
      const d=document.getElementById('flowTimer');if(!d||d.closest('#restRing'))return;
      const w=document.createElement('div');w.className='v33';w.id='restRing';w.dataset.v33='1';w.innerHTML=SVG;
      if(timerEnd-Date.now()>(restOriginalSeconds||180)*1000-1200)w.classList.add('nuevo');   // la vuelta solo cuando arranca, no en cada redibujo
      d.replaceWith(w);w.appendChild(d);paint(w);if(!raf33)raf33=requestAnimationFrame(ringLoop);
    };
    document.addEventListener('click',e=>{if(!e.target.closest?.('#restRing[data-v33]'))return;const s=data.settings;s.v8733={...(s.v8733||{}),anillo:!anillo()};persist(true);renderFocus();toast(anillo()?'Anillo':'⏳ Reloj de arena')});
    document.head.insertAdjacentHTML('beforeend',`<style id="v8733css">
      .v33{display:flex;flex-direction:column;align-items:center;margin:4px auto 0}.v33 svg{width:auto;height:min(30vh,236px);overflow:visible}
      .timer-only .v33 .timerdisplay{font-family:var(--display);font-size:clamp(60px,19vw,84px);font-weight:800;line-height:1;margin:2px 0 6px}
      .v33.nuevo svg{animation:v33t .8s cubic-bezier(.5,0,.2,1.2) both}@keyframes v33t{from{transform:rotate(-180deg)}to{transform:none}}
      .v33 .gl{stroke:color-mix(in srgb,var(--text) 42%,transparent);stroke-width:1.6}.v33 .hl{fill:none;stroke:#fff;stroke-opacity:.38;stroke-width:2.2;stroke-linecap:round}
      .v33 .cap{fill:url(#v33c)}.v33 .t,.v33 .b{fill:url(#v33s)}.v33 .ts,.v33 .bs{fill:none;stroke:#fff1c9;stroke-opacity:.75;stroke-width:1.3}
      .v33 .st{stroke:#f0bf62;stroke-width:2.2;stroke-dasharray:3 1.6;animation:v33f .28s linear infinite}@keyframes v33f{to{stroke-dashoffset:-4.6}}
      .v33 .sp circle{fill:#f5cd7c;animation:v33p .7s ease-out infinite}.v33 .sp circle:nth-child(1){--x:-8px}.v33 .sp circle:nth-child(2){--x:7px;animation-delay:.23s}.v33 .sp circle:nth-child(3){--x:-4px;animation-delay:.46s}
      @keyframes v33p{0%{transform:none;opacity:1}40%{transform:translate(calc(var(--x)*.6),-4px)}100%{transform:translate(var(--x),2px);opacity:0}}
      .v33.fin .t,.v33.fin .b{fill:url(#v33h)}.v33.fin .st{stroke:#ff8b66}.v33.fin .timerdisplay{color:var(--orange);animation:beat 1s ease-in-out infinite}
      @media (prefers-reduced-motion:reduce){.v33 *{animation:none!important}}
    </style>`);
  }
