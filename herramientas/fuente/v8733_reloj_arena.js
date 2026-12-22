  /* ===================== v8.7.26 · El descanso con reloj de arena ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8732). Reemplaza `mountRing` y `ringLoop` (v7.7). La arena de arriba y la de
  // abajo son proporcionales al tiempo (por área, con la forma del vidrio). Tocar el reloj cambia entre arena y anillo: settings.v8733.anillo.
  // 8.7.28: la arena va en un <canvas> encima del vidrio: grano por grano (textura `grano()`), capas en el montón, embudo arriba, chorro de granos con gravedad,
  // rebotes, granos que ruedan por la ladera y polvillo. Lo quieto (`capa`) se redibuja ~5 veces por segundo y las partículas a ~30 cuadros.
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
    const SVG=`<div class="v33w"><svg viewBox="0 0 120 168" aria-hidden="true"><defs>
      <linearGradient id="v33g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>
      <linearGradient id="v33c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--green2)"/><stop offset="1" stop-color="var(--green)"/></linearGradient></defs>
      <path class="gl" d="${glass}" fill="url(#v33g)"/>
      <rect class="cap" x="12" y="11" width="96" height="9" rx="4.5"/><rect class="cap" x="12" y="148" width="96" height="9" rx="4.5"/></svg><canvas aria-hidden="true"></canvas></div>`;
    const PA=new Path2D(wall(-1,0)),PB=new Path2D(wall(1,0)),HL=new Path2D('M29 34C29 48 36 60 47 70M29 134C29 121 35 110 44 101'),HR=new Path2D('M95 40C94 50 89 59 81 66M95 128C94 119 89 111 82 104');
    const quieto=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
    // Azar fijo: los granos quedan siempre en el mismo puesto
    const az=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296);
    const TONO={n:['#e0a548',['#f9dfa3','#f2c773','#e7b055','#d99a3d','#c78530','#a96a22','#fff3d2']],r:['#e0603f',['#ffc4a6','#ff9a76','#f27a55','#e0603f','#c9472b','#9e3220','#ffe4d6']]};
    const TX={};let esc=0;
    function grano(k){
      if(TX[k])return TX[k];
      const c=document.createElement('canvas'),A=250;c.width=Math.ceil(120*esc);c.height=Math.ceil(A*esc);
      const g=c.getContext('2d'),[base,P]=TONO[k],r=az(987654321);g.scale(esc,esc);g.fillStyle=base;g.fillRect(0,0,120,A);
      for(let i=0;i<15000;i++){
        const x=r()*120,y=r()*A,q=r(),R=.32+r()*.42,j=q<.2?0:q<.44?1:q<.66?2:q<.82?3:q<.92?4:q<.975?5:6;
        g.fillStyle='rgba(90,48,8,.28)';g.beginPath();g.arc(x+.16,y+.24,R,0,7);g.fill();
        g.fillStyle=P[j];g.beginPath();g.ellipse(x,y,R,R*(.72+r()*.28),r()*3,0,7);g.fill();
      }
      return TX[k]=c;
    }
    const rug=[];{const r=az(4242);for(let i=0;i<=130;i++)rug.push(r()-.5)}
    const rg=x=>rug[Math.max(0,Math.min(130,Math.round(x)))];
    // Forma de la arena en este momento. `arr`/`mon` = altura de la superficie de arriba y del montón en x
    function forma(f){
      const y=up(f),dip=Math.min(11,3+10*(1-f),(CY-y)*.62),d=1-f,yb=dn(d),m=Math.min(15,d*85,(CY+H-yb)*.95),w=W(Math.max(.05,(yb-CY)/H));
      return {f,y,yb,m,arr:x=>{const u=Math.abs(x-60);return y+dip*(Math.exp(-u/9)*1.25-.18)+rg(x)*.55},mon:(x,yy=yb,mm=m)=>{const u=Math.sqrt((x-60)**2+5)/Math.max(8,w);return yy+mm*(Math.min(2.6,u)*1.05-.55)+rg(x+3)*.5}};
    }
    const linea=(g,fn,fin)=>{g.beginPath();for(let x=16;x<=104;x++)g[x===16?'moveTo':'lineTo'](x,fn(x));if(fin){g.lineTo(104,fin);g.lineTo(16,fin);g.closePath()}};
    let capa=null,capaT=0,capaK='',G=[],S=[],D=[],tPrev=0,raf33=0,last33=0;
    function dibCapa(F,k){
      if(!capa)capa=document.createElement('canvas');const cw=Math.ceil(120*esc),ch=Math.ceil(168*esc);if(capa.width!==cw||capa.height!==ch){capa.width=cw;capa.height=ch}
      const g=capa.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(esc,0,0,esc,0,0);
      const som=(y0,y1)=>{ // volumen: luz a la izquierda, sombra a la derecha y al fondo
        let l=g.createLinearGradient(22,0,98,0);l.addColorStop(0,'rgba(80,38,4,.42)');l.addColorStop(.16,'rgba(255,236,190,.10)');l.addColorStop(.36,'rgba(255,240,205,.26)');l.addColorStop(.62,'rgba(120,60,8,.10)');l.addColorStop(1,'rgba(70,32,2,.58)');g.fillStyle=l;g.fillRect(16,0,88,168);
        l=g.createLinearGradient(0,y0,0,y1);l.addColorStop(0,'rgba(255,240,200,.20)');l.addColorStop(.25,'rgba(120,60,10,0)');l.addColorStop(1,'rgba(80,38,4,.34)');g.fillStyle=l;g.fillRect(16,0,88,168)};
      const orilla=fn=>{g.lineWidth=2.6;g.strokeStyle='rgba(255,238,196,.35)';linea(g,x=>fn(x)+1);g.stroke();for(let i=0;i<70;i++){const x=20+i*1.16+rug[i]*.8;g.fillStyle=TONO[k][1][i*5%4];g.beginPath();g.arc(x,fn(x)-.15+rug[i+40]*.7,.42+Math.abs(rug[i+20])*.5,0,7);g.fill()}};
      if(F.f>0){
        g.save();g.clip(PA);g.save();linea(g,F.arr,CY+2);g.clip();g.drawImage(grano(k),0,F.y-up(1)-60,120,250);
        // la arena se hunde hacia el cuello
        const e=g.createRadialGradient(60,CY,1,60,CY,26);e.addColorStop(0,'rgba(80,38,4,.45)');e.addColorStop(1,'rgba(80,38,4,0)');som(F.y,CY);g.fillStyle=e;g.fillRect(16,20,88,66);g.restore();
        if(F.f>.015)orilla(F.arr);g.restore();
      }
      if(F.f<1){
        g.save();g.clip(PB);g.save();linea(g,x=>F.mon(x),CY+H+2);g.clip();g.drawImage(grano(k),0,0,120,250);
        // capas: por dónde iba el montón antes
        const n=9;for(let i=1;i<n;i++){const d=i/n;if(d>=1-F.f-.02)break;const P=forma(1-d);g.lineWidth=i%2?3.4:1.5;g.strokeStyle=i%2?'rgba(140,74,14,.20)':'rgba(255,240,205,.26)';linea(g,x=>P.mon(x));g.stroke()}
        som(F.yb-F.m*.5,CY+H);g.restore();orilla(x=>F.mon(x));g.restore();
      }
    }
    function paint(o){
      const total=Math.max(1,(restOriginalSeconds||180)*1000),left=sessionPausedAt?Math.max(0,timerEnd-sessionPausedAt):Math.max(0,timerEnd-Date.now()),f=Math.min(1,left/total),c=o.querySelector('canvas');
      const fin=left>0&&left<=10000;o.classList.toggle('fin',fin);
      const css=c.clientHeight||236,e=Math.min(3,window.devicePixelRatio||1)*css/168;
      if(Math.abs(e-esc)>.05){esc=e;delete TX.n;delete TX.r;capaT=0}
      const cw=Math.ceil(120*esc),ch=Math.ceil(168*esc);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
      const n=performance.now(),dt=Math.min(.06,Math.max(.001,(n-tPrev)/1000));tPrev=n;
      const F=forma(f),k=fin?'r':'n',run=f>0&&!sessionPausedAt,g=c.getContext('2d');
      if(n-capaT>180||k!==capaK){capaT=n;capaK=k;dibCapa(F,k)}
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.drawImage(capa,0,0);g.setTransform(esc,0,0,esc,0,0);
      const P=TONO[k][1],piso=Math.min(CY+H-1,F.mon(60)),q=(x,y,r,i,a=1)=>{g.globalAlpha=a;g.fillStyle=P[i];g.beginPath();g.arc(x,y,r,0,7);g.fill()};
      if(quieto()){if(run){g.fillStyle=P[1];g.fillRect(59.2,CY-2,1.6,Math.max(0,piso-CY+2))}}
      else{
        if(run){
          for(let i=0;i<3;i++)if(G.length<110)G.push({x:60+(Math.random()-.5)*2.1,y:CY-3+Math.random()*3,vx:(Math.random()-.5)*1.6,vy:26+Math.random()*12,r:.36+Math.random()*.36,i:Math.random()*5|0});
          if(S.length<26&&Math.random()<.55){const s=Math.random()<.5?-1:1;S.push({x:60+s*(9+Math.random()*24),s,i:Math.random()*5|0,r:.4+Math.random()*.3,ab:0,v:3+Math.random()*4})}   // hacia el embudo
          if(f<.985&&S.length<44&&Math.random()<.6)S.push({x:60,s:Math.random()<.5?-1:1,i:Math.random()*5|0,r:.4+Math.random()*.35,ab:1,v:9+Math.random()*13,vida:1});   // ladera abajo
        }
        g.save();g.beginPath();g.rect(0,CY-4,120,H+6);g.clip();
        // hilo tenue detrás de los granos
        if(run&&piso>CY){g.globalAlpha=.34;g.fillStyle=P[2];g.fillRect(59.1,CY-3,1.8,piso-CY+3)}
        G=G.filter(p=>{p.vy+=150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const y=F.mon(p.x);if(p.y>=y){if(D.length<34&&Math.random()<.4)D.push({x:p.x,y:y-.4,vx:(Math.random()-.5)*38,vy:-12-Math.random()*24,r:p.r*.9,i:p.i,v:1});return false}
          g.globalAlpha=.55;g.strokeStyle=P[p.i];g.lineWidth=p.r*1.3;g.beginPath();g.moveTo(p.x,p.y-Math.min(3.4,p.vy*.028));g.lineTo(p.x,p.y);g.stroke();q(p.x,p.y,p.r,p.i);return true});
        g.restore();
        // rebotes
        D=D.filter(p=>{p.vy+=150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.v-=dt*1.6;const w=W(Math.max(0,Math.min(1,(p.y-CY)/H)))-1;if(Math.abs(p.x-60)>w||p.v<=0||(p.vy>0&&p.y>=F.mon(p.x)))return false;q(p.x,p.y,p.r,p.i,Math.min(1,p.v*1.5));return true});
        // granos que ruedan
        S=S.filter(p=>{
          if(p.ab){p.x+=p.s*p.v*dt;p.vida-=dt*.62;const y=F.mon(p.x),w=W(Math.max(0,Math.min(1,(y-CY)/H)))-1.2;if(p.vida<=0||Math.abs(p.x-60)>w)return false;q(p.x,y-.35,p.r,p.i,Math.min(1,p.vida*2));return true}
          p.v+=9*dt;p.x-=p.s*p.v*dt*(run?1:0);const u=(p.x-60)*p.s,y=F.arr(p.x),w=W(Math.max(0,Math.min(1,(CY-y)/H)))-1.2;if(u<1)return false;if(u>w||F.f<.02)return u<=40&&F.f>=.02;q(p.x,y-.3,p.r,p.i,.95);return true});
        // polvillo donde cae
        if(run&&f<.985){const a=.16+.05*Math.sin(n/140),R=9,z=g.createRadialGradient(60,piso,0,60,piso,R);z.addColorStop(0,k==='r'?'rgba(255,190,160,1)':'rgba(255,232,180,1)');z.addColorStop(1,'rgba(255,232,180,0)');g.save();g.clip(PB);g.globalAlpha=a;g.fillStyle=z;g.fillRect(60-R,piso-R,R*2,R*2);g.restore()}
      }
      g.globalAlpha=1;g.lineCap='round';g.lineWidth=2.2;g.strokeStyle='rgba(255,255,255,.42)';g.stroke(HL);g.lineWidth=1.1;g.strokeStyle='rgba(255,255,255,.2)';g.stroke(HR);
    }
    ringLoop=function(){
      if(!$('#restRing')?.classList.contains('v33')){raf33=0;return _rl33.apply(this,arguments)}
      raf33=0;const o=$('#restRing'),n=performance.now();if(n-last33>30){last33=n;try{paint(o)}catch(e){console.error(e)}}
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
      .v33{display:flex;flex-direction:column;align-items:center;margin:4px auto 0}.v33w{position:relative;height:min(30vh,236px);aspect-ratio:120/168}.v33w svg,.v33w canvas{position:absolute;inset:0;width:100%;height:100%}
      .timer-only .v33 .timerdisplay{font-family:var(--display);font-size:clamp(60px,19vw,84px);font-weight:800;line-height:1;margin:2px 0 6px}
      .v33.nuevo .v33w{animation:v33t .8s cubic-bezier(.5,0,.2,1.2) both}@keyframes v33t{from{transform:rotate(-180deg)}to{transform:none}}
      .v33 .gl{stroke:color-mix(in srgb,var(--text) 42%,transparent);stroke-width:1.6}.v33 .cap{fill:url(#v33c)}
      .v33.fin .timerdisplay{color:var(--orange);animation:beat 1s ease-in-out infinite}
      @media (prefers-reduced-motion:reduce){.v33,.v33 *{animation:none!important}}
    </style>`);
  }
