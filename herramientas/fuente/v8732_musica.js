  /* ===================== v8.7.26 · Música: controles mejores, volumen y listas para entrenar ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8731). Apaga la barra de v8.4.18 (musicPref → false) y pone `#v32Mu`
  // (flotante, se arrastra a donde no estorbe), la misma barra dentro del entreno, en la serie y en el descanso (`.v32-in`; ahí no sale la flotante) y la ventana `#v32M`.
  // Nativo (Ext2.java, `NativeStore.savePhoto('__media__',…)`): toggle|next|prev|play|pause|active de antes; nuevo volup|voldown, `vol:N` (¿está en N % o
  // más?), `find:<paquete>:<texto>` (que esa app busque y ponga a sonar) y `open:<paquete>:<uri>`. Si falla, abre la búsqueda por enlace.
  // Datos: settings.v8732 {app:'spotify'|'ytm', favs:[{id,n,u?}], auto, stop}. Del teléfono: localStorage mp_music_bar (on/off) y mp_mu_pos {r,b}.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const APP={spotify:{n:'Spotify',p:'com.spotify.music',s:q=>'https://open.spotify.com/search/'+encodeURIComponent(q)},ytm:{n:'YouTube Music',p:'com.google.android.apps.youtube.music',s:q=>'https://music.youtube.com/search?q='+encodeURIComponent(q)}};
    const cfg=()=>{const s=data.settings,c=s.v8732=Object.assign({app:'spotify',auto:false,stop:false},s.v8732||{});if(!Array.isArray(c.favs))c.favs=[{id:'rb',n:'Rock blues'},{id:'br',n:'Blues rock para entrenar'},{id:'rc',n:'Rock clásico'}];if(!APP[c.app])c.app='spotify';return c};
    const want=()=>{try{return localStorage.getItem('mp_music_bar')!=='off'}catch{return true}};
    musicPref=()=>false;try{$('#mpMusic')?.remove()}catch{}
    let playing=false,seen=0,touch=0,key='',vol=-1,mini=true;
    const I={prev:'<path d="M7 5v14M19 5.5v13L9 12z"/>',next:'<path d="M17 5v14M5 5.5v13L15 12z"/>',play:'<path d="M8 5.2v13.6L19 12z"/>',pause:'<path d="M8 5v14M16 5v14"/>',list:'<path d="M4 7h11M4 12h11M4 17h7M18 8v8.5"/><circle cx="16.4" cy="17" r="2"/>',vd:'<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500zM16 12h5"/>',vu:'<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500zM16 12h5M18.500 9.500v5"/>'};
    const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`,b=(a,l,x='')=>`<button type="button" data-v32="${a}" aria-label="${l}" class="${x}">${ic(a==='toggle'?(playing?'pause':'play'):a)}</button>`;
    const eq=()=>`<span class="v32-eq ${playing?'on':''}" aria-hidden="true"><i></i><i></i><i></i></span>`;
    function readVol(){if(!hasMedia())return -1;let lo=0,hi=20;while(lo<hi){const m=(lo+hi+1)>>1;if(mediaKey('vol:'+m*5))lo=m;else hi=m-1}return lo*5}
    function bar(){
      if(document.visibilityState==='hidden')return;
      const has=hasMedia(),inl=$('#focusContent .v32-in');let el=$('#v32Mu');
      const was=playing;playing=has&&mediaKey('active');if(playing)seen=Date.now();
      if(!mini&&Date.now()-touch>8000)mini=true;   // se encoge sola para no tapar
      const show=want()&&has&&!inl&&(inSession()||Date.now()-Math.max(seen,touch)<12e4);
      if(!show){el?.remove();key=''}
      else{
        if(!el){document.body.insertAdjacentHTML('beforeend','<div id="v32Mu" class="v32-bar" role="group" aria-label="Música"></div>');el=$('#v32Mu');place(el);key=''}
        const h=mini?`<button type="button" data-v32="abrir" aria-label="Controles de música">${eq()}</button>`:`${b('prev','Canción anterior')}${b('toggle',playing?'Pausar':'Reanudar','m')}${b('next','Siguiente canción')}${b('list','Listas y volumen')}<button type="button" data-v32="cerrar" class="x" aria-label="Encoger">✕</button>`;
        if(h!==key){el.innerHTML=h;key=h;el.classList.toggle('mini',mini)}
      }
      if(was!==playing){if(inl)inl.innerHTML=inHtml();if($('#v32M')&&!$('#v32M').classList.contains('hidden'))sheet()}
    }
    const inHtml=()=>`${eq()}${b('prev','Canción anterior')}${b('toggle',playing?'Pausar':'Reanudar','m')}${b('next','Siguiente canción')}${b('vd','Bajar volumen')}${b('vu','Subir volumen')}${b('list','Listas')}`;
    function place(el){let p={r:12,b:96};try{p=Object.assign(p,JSON.parse(localStorage.getItem('mp_mu_pos')||'{}'))}catch{}el.style.right=Math.max(6,Math.min(innerWidth-60,p.r))+'px';el.style.bottom=`calc(${Math.max(76,Math.min(innerHeight-120,p.b))}px + env(safe-area-inset-bottom))`}
    /* ---------- Ventana ---------- */
    function sheet(){
      let m=$('#v32M');if(!m){document.body.insertAdjacentHTML('beforeend','<div class="modal hidden" id="v32M" role="dialog" aria-modal="true" aria-label="Música"><div class="modal-panel"><div class="modal-head"><h2 style="margin:0">🎵 Música</h2><button type="button" class="secondary" data-v32="fin">Cerrar</button></div><div id="v32B"></div></div></div>');m=$('#v32M')}
      const c=cfg(),B=$('#v32B'),op=B.querySelector('details')?.open;
      B.innerHTML=`<div class="v32-big">${b('prev','Canción anterior')}${b('toggle',playing?'Pausar':'Reanudar','m')}${b('next','Siguiente canción')}</div>
        ${vol>=0?`<div class="v32-vol">${b('vd','Bajar volumen')}<p role="img" aria-label="Volumen ${vol} %"><i style="width:${vol}%"></i></p>${b('vu','Subir volumen')}</div>`:''}
        <h3>Poner a sonar</h3><div class="v32-f">${c.favs.map(f=>`<span><button type="button" data-v32="fav" data-id="${esc(f.id)}">${ic('play')}<b>${esc(f.n)}</b></button><button type="button" class="q" data-v32="delfav" data-id="${esc(f.id)}" aria-label="Quitar ${esc(f.n)}">✕</button></span>`).join('')||'<p class="small">Agrega un artista, un género o el enlace de una lista tuya.</p>'}</div>
        <div class="v32-n"><input id="v32N" maxlength="300" placeholder="Artista, género o enlace de tu lista" autocomplete="off"><button type="button" class="primary" data-v32="addfav" aria-label="Agregar">＋</button></div>
        <div class="seg2" style="margin-top:12px">${Object.entries(APP).map(([k,a])=>`<button type="button" class="${c.app===k?'on':''}" data-v32="app" data-id="${k}">${a.n}</button>`).join('')}</div>
        <details class="note-details"><summary>Opciones</summary>${opts()}</details>`;
      if(op)B.querySelector('details').open=true;
    }
    const chk=(k,on,t,s)=>`<label class="toggle-row"><input type="checkbox" data-v32c="${k}" ${on?'checked':''}><span><strong>${t}</strong><br><span class="small">${s}</span></span></label>`;
    const opts=()=>chk('bar',want(),'Mostrar los controles en la app','Mientras entrenas o cuando algo suena. Mantén presionado el botón y arrástralo si te estorba.')+chk('auto',cfg().auto,'Poner música al empezar a entrenar','Sigue con lo último que tenías en tu app de música.')+chk('stop',cfg().stop,'Pausar al guardar el entreno','');
    function abre(){vol=readVol();sheet();$('#v32M').classList.remove('hidden')}
    function pon(f){
      const A=APP[f.u&&/music\.youtube|youtu/.test(f.u)?'ytm':f.u&&/spotify/.test(f.u)?'spotify':cfg().app],u=f.u||'';
      let ok=u?mediaKey(`open:${A.p}:${u}`):mediaKey(`find:${A.p}:${f.n}`);
      if(!ok)hypOpenUrl(u||A.s(f.n));touch=Date.now();toast(`🎵 ${f.n} en ${A.n}`);
    }
    musicSettingsHtml=function(){return `<div class="settings-section"><h3>🎵 Música</h3>${opts()}<button type="button" class="secondary" data-v32="list" style="width:100%;margin-top:10px">Mis listas y volumen</button></div>`};
    /* ---------- Toques ---------- */
    let dg=null;
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v32]');if(!t)return;e.preventDefault();e.stopPropagation();if(dg?.moved){dg=null;return}
      const a=t.dataset.v32,c=cfg();touch=Date.now();try{navigator.vibrate?.(12)}catch{}
      if(a==='abrir'||a==='cerrar'){mini=a==='cerrar';bar();return}
      if(a==='list')return abre();
      if(a==='fin'){$('#v32M').classList.add('hidden');return}
      if(a==='vu'||a==='vd'){if(!mediaKey(a==='vu'?'volup':'voldown'))return toast('No pude cambiar el volumen.');vol=readVol();if(t.closest('#v32M'))sheet();else if(vol>=0)toast(`🔊 Volumen ${vol} %`);return}
      if(a==='fav'){const f=c.favs.find(x=>x.id===t.dataset.id);if(f)pon(f);return}
      if(a==='delfav'){c.favs=c.favs.filter(x=>x.id!==t.dataset.id);persist(true);return sheet()}
      if(a==='app'){c.app=t.dataset.id;persist(true);return sheet()}
      if(a==='addfav'){
        const v=($('#v32N')?.value||'').trim();if(!v)return toast('Escribe un artista, un género o pega un enlace.');
        const u=/^(https:\/\/(open\.spotify\.com|spotify\.link|music\.youtube\.com|www\.youtube\.com|youtu\.be)\/|spotify:)\S+$/i.test(v)?v:'';
        if(!u&&/^\w+:\/\//.test(v))return toast('Ese enlace no es de Spotify ni de YouTube Music.');
        let n=v;if(u){n=(prompt('¿Cómo se llama esa lista?','Mi lista')||'').trim();if(!n)return}
        c.favs.push({id:uid(),n:n.slice(0,60),...(u?{u}:{})});persist(true);return sheet();
      }
      if(!mediaKey(a))toast('No encontré música sonando en el teléfono.');setTimeout(()=>{bar();const i=$('#focusContent .v32-in');if(i)i.innerHTML=inHtml();if(t.closest('#v32M'))sheet()},600);
    },true);
    document.addEventListener('change',e=>{
      const k=e.target.dataset?.v32c;if(!k)return;const on=e.target.checked;
      if(k==='bar'){try{localStorage.setItem('mp_music_bar',on?'on':'off')}catch{}try{renderFocus()}catch{}}else{cfg()[k]=on;persist(true)}bar();
    });
    document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('#v32Mu');dg=null;if(!el)return;const r=el.getBoundingClientRect();dg={id:e.pointerId,x:e.clientX,y:e.clientY,r:innerWidth-r.right,b:innerHeight-r.bottom,el}},true);
    document.addEventListener('pointermove',e=>{
      if(!dg||dg.id!==e.pointerId)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(!dg.moved&&Math.hypot(dx,dy)<9)return;dg.moved=true;
      const w=dg.el.offsetWidth;dg.p={r:Math.max(6,Math.min(innerWidth-w-6,dg.r-dx)),b:Math.max(76,Math.min(innerHeight-120,dg.b-dy))};dg.el.style.right=dg.p.r+'px';dg.el.style.bottom=dg.p.b+'px';
    });
    document.addEventListener('pointerup',()=>{if(dg?.moved){try{localStorage.setItem('mp_mu_pos',JSON.stringify(dg.p))}catch{}setTimeout(()=>{dg=null},60)}});
    /* ---------- En el descanso, y al empezar o terminar ---------- */
    const _rf32=renderFocus;
    renderFocus=function(){
      const r=_rf32.apply(this,arguments);
      try{if((flowPhase==='rest'||flowPhase==='set')&&!sessionPausedAt&&want()&&hasMedia()){const at=flowPhase==='rest'?$('#focusContent .timer-actions-grid'):[...$$('#focusContent button')].find(x=>/^\s*Terminé esta serie/.test(x.textContent));if(at&&!$('#focusContent .v32-in')){at.insertAdjacentHTML('afterend',`<div class="v32-in" role="group" aria-label="Música">${inHtml()}</div>`)}$('#v32Mu')?.remove();key=''}}catch(e){console.error(e)}
      return r;
    };
    let ph=flowPhase;
    setInterval(()=>{const a=ph;ph=flowPhase;if(a==='setup'&&ph!=='setup'&&cfg().auto&&hasMedia()&&!mediaKey('active')&&!draft.some(e=>Number(e.completedSets)>0))mediaKey('play');bar()},1500);
    const _cw32=commitWorkoutV7;commitWorkoutV7=function(){const n=data.workouts.length,r=_cw32.apply(this,arguments);try{if(cfg().stop&&data.workouts.length>n&&mediaKey('active'))mediaKey('pause')}catch{}return r};
    document.addEventListener('visibilitychange',()=>setTimeout(bar,300));
    document.head.insertAdjacentHTML('beforeend',`<style id="v8732css">
      [data-v32] svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}[data-v32="play"] svg path,[data-v32="toggle"] svg path,[data-v32="prev"] svg path,[data-v32="next"] svg path,[data-v32="fav"] svg path{fill:currentColor}
      .v32-bar,.v32-in{display:flex;align-items:center;gap:2px;border:1px solid color-mix(in srgb,var(--text) 16%,transparent);background:color-mix(in srgb,var(--panel2) 55%,transparent);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4)}
      .v32-bar{position:fixed;z-index:35;padding:4px;border-radius:99px;box-shadow:0 8px 24px #0006;touch-action:none}
      .v32-bar button,.v32-in button,.v32-big button,.v32-vol button{width:46px;height:46px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--text);display:grid;place-items:center;flex:0 0 auto}
      .v32-bar button.m,.v32-in button.m,.v32-big button.m{background:var(--green);color:var(--ink,#06110b)}.v32-bar .x{width:34px;color:var(--muted);font-size:14px}
      .v32-in{border-radius:18px;padding:5px 8px;margin:12px 0 0;width:100%;justify-content:space-between}.v32-in button{width:42px;height:42px}
      .v32-eq{display:flex;align-items:flex-end;justify-content:center;gap:3px;height:18px;width:22px}.v32-eq i{width:4px;height:40%;border-radius:2px;background:var(--green)}.v32-eq i:nth-child(2){height:75%}.v32-eq i:nth-child(3){height:55%}
      .v32-eq.on i{height:100%;transform-origin:bottom;animation:v32e .9s ease-in-out infinite alternate}.v32-eq.on i:nth-child(2){animation-duration:.6s}.v32-eq.on i:nth-child(3){animation-duration:.75s}@keyframes v32e{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
      .v32-big{display:flex;justify-content:center;align-items:center;gap:22px;padding:8px 0 14px}.v32-big button{width:58px;height:58px}.v32-big .m{width:74px;height:74px}.v32-big .m svg{width:32px;height:32px}
      .v32-vol{display:flex;align-items:center;gap:8px}.v32-vol p{flex:1;height:8px;border-radius:8px;background:var(--panel2);overflow:hidden;margin:0}.v32-vol i{display:block;height:100%;background:var(--green);border-radius:8px}
      .v32-f{display:grid;gap:7px}.v32-f span{display:flex;border:1px solid var(--line);border-radius:14px;background:var(--panel2);overflow:hidden}.v32-f button{margin:0;border:0;background:transparent;color:var(--text);min-height:48px}.v32-f button[data-v32="fav"]{flex:1;display:flex;gap:10px;align-items:center;text-align:left;padding:8px 12px;min-width:0}.v32-f svg{color:var(--green);flex:0 0 auto}.v32-f .q{width:46px;color:var(--muted);padding:0}
      .v32-n{display:flex;gap:8px;margin-top:9px}.v32-n input{flex:1;min-width:0}.v32-n button{width:52px;margin:0}
      @media (prefers-reduced-motion:reduce){.v32-eq.on i{animation:none}}
    </style>`);
    setTimeout(bar,900);
  }
