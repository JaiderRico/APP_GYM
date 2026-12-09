  /* ===================== v8.6.81 · Pesar: yo acomodo, bolsa de calorías y 🎯 receptor ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8680). Necesita v8633.
  // Jaider pidió: (1) que al agregar o quitar algo en «Pesar» le diga cuántas kcal son; (2) poder mover lo que quiera pero que
  // la comida siga en sus kcal: lo que baje de algo queda en una «bolsa» y él decide dónde ponerlo, o elige un alimento 🎯
  // (p. ej. el arroz) que recibe solo lo que sobre o falte; (3) que su acomodo NO se pierda: antes, al agregar/quitar algo,
  // todo volvía al reparto inicial, y al cerrar Pesar se olvidaba.
  // Estado extra en v8633St: fix (modo «yo acomodo»: nadie se mueve salvo el 🎯), recv (id del 🎯), snap/msg (aviso del cambio).
  // Datos: data.settings.v8681 = {recv:{tipo:id}, drafts:{'fecha|tipo':{rows:[{id,g,lock}],recv,at}}}. El borrador se borra al
  // guardar la comida y los de más de 4 días se limpian solos. «↺ Volver a lo que sugiere la app» borra el borrador.
  if(typeof v8633Open==='function'&&V8633_ON){
    const v81Cfg=()=>{data.settings=data.settings||{};const c=data.settings.v8681=data.settings.v8681||{};c.recv=c.recv||{};c.drafts=c.drafts||{};return c};
    const v81Key=S=>`${S.date}|${S.type}`;
    const v81Snap=(f,g)=>f.ug?Math.max(0,Math.round(g/f.ug))*f.ug:v8633R5(g);
    const v81K=(f,g)=>Math.round(v8633Of(f,Number(g)||0).k);
    const v81Nm=f=>String(f?.n||'').replace(/\s*\(.*\)$/,'');
    const v81Dflt=f=>f.ug?f.ug:(f.dg||(f.r==='G'?10:100));
    let v81Tm=null;
    const v81Persist=()=>{clearTimeout(v81Tm);v81Tm=setTimeout(()=>{try{persist(true)}catch(e){console.error(e)}},900)};
    function v81Total(S,skip){let k=0;for(const r of S.rows){if(r.id===skip)continue;const f=v8633Food(r.id);if(f)k+=v8633Of(f,r.g||0).k}return k}
    function v81Bolsa(S){const B=S.B||v8633Budget(S.type,S.date,S.editId);return Math.round(B.k-v81Total(S))}
    function v81Clean(){const c=v81Cfg(),lim=addDaysStr(today(),-4);for(const k of Object.keys(c.drafts)){if(k.split('|')[0]<lim)delete c.drafts[k]}}
    function v81SaveDraft(S){
      if(!S||!S.fix||v8633IsRest(S))return;
      const c=v81Cfg();c.drafts[v81Key(S)]={rows:S.rows.map(r=>({id:r.id,g:Math.round(r.g||0),lock:!!r.lock})),recv:S.recv||null,at:Date.now()};
      v81Clean();v81Persist();
    }
    function v81Restore(S){
      const d=v81Cfg().drafts[v81Key(S)];if(!d||!Array.isArray(d.rows))return false;
      const rows=d.rows.filter(r=>v8633Food(r.id)).map(r=>({id:r.id,g:Number(r.g)||0,manual:true,lock:!!r.lock}));if(!rows.length)return false;
      S.rows=rows;S.fix=true;S.recv=d.recv&&rows.some(r=>r.id===d.recv)?d.recv:null;S.chg=null;
      if(S.type==='almuerzo')S.restOff=true;
      S.msg='📌 Así lo habías acomodado. Sigue desde aquí; «↺ Volver a lo que sugiere la app» lo reinicia.';
      return true;
    }
    function v81TakeSnap(S){if(!S)return;S.snap={g:Object.fromEntries(S.rows.map(r=>[r.id,Number(r.g)||0])),k:Math.round(v81Total(S))}}
    function v81MakeMsg(S){
      const sn=S.snap;delete S.snap;if(!sn)return;
      const L=[];
      for(const r of S.rows){
        const f=v8633Food(r.id);if(!f)continue;const g1=Math.round(r.g||0),g0=sn.g[r.id];
        if(g0===undefined){L.push(`➕ <b>${esc(v81Nm(f))}</b> ${g1} g${esc(v8633Units(f,g1))} = <b>+${v81K(f,g1)} kcal</b>`);continue}
        const dg=g1-Math.round(g0);if(!dg)continue;const dk=v81K(f,g1)-v81K(f,g0);
        L.push(`${r.id===S.recv?'🎯 ':''}${esc(v81Nm(f))} ${dg<0?'−':'+'}${Math.abs(dg)} g = <b>${dk<0?'−':'+'}${Math.abs(dk)} kcal</b>`);
      }
      for(const id of Object.keys(sn.g))if(!S.rows.some(r=>r.id===id)){const f=v8633Food(id);if(f)L.push(`✖ Quitaste <b>${esc(v81Nm(f))}</b>: liberaste <b>${v81K(f,sn.g[id])} kcal</b>`)}
      if(!L.length){S.msg='';return}
      const b=v81Bolsa(S);
      S.msg=L.join('<br>')+'<br>'+(Math.abs(b)<5?'✅ La comida sigue en sus kcal.':b>0?`👉 Te quedan <b>${b} kcal</b> en la bolsa para poner donde quieras.`:`👉 Te pasas <b>${-b} kcal</b>: quítalas de algo (abajo te digo de dónde).`);
    }

    // Reparto: mientras no toque nada, el de siempre (v8633PlanRows). En «yo acomodo» todo queda como él lo puso y solo el 🎯 se mueve.
    const _plan81=v8633Plan;
    v8633Plan=function(){
      const S=v8633St;if(!S||!S.fix||v8633IsRest(S))return _plan81.apply(this,arguments);
      const B=v8633Budget(S.type,S.date,S.editId);S.B=B;
      let k=0,p=0;const rec=S.recv?S.rows.find(r=>r.id===S.recv):null;
      for(const r of S.rows){
        if(r===rec)continue;const f=v8633Food(r.id);if(!f)continue;const o=v8633Of(f,r.g||0);k+=o.k;p+=o.p;r.manual=true;
        r.why=`Lo acomodaste tú: ${Math.round(r.g||0)} g = ${Math.round(o.k)} kcal y ${Math.round(o.p)} g de proteína. No se mueve solo${S.recv?`; lo que sobre o falte va a ${esc(v81Nm(v8633Food(S.recv)))} 🎯`:'; si bajas o subes algo, la diferencia queda en la bolsa de arriba'}.`;
      }
      if(rec){
        const f=v8633Food(rec.id),left=B.k-k;
        rec.g=f&&f.k>0?Math.min(v81Snap(f,Math.max(0,left)/(f.k/100)),1500):0;rec.manual=false;
        const o=v8633Of(f,rec.g);k+=o.k;p+=o.p;
        rec.why=left>0?`🎯 Recibe lo que sobra: a esta comida le tocan ${B.k} kcal, lo demás suma ${Math.round(B.k-left)} → quedan ${Math.round(left)} kcal ÷ ${String(f.k/100).replace('.',',')} ≈ ${Math.round(rec.g)} g. Si bajas otra cosa, esto sube; si subes otra cosa, esto baja.`
          :`🎯 Lo demás ya llena las ${B.k} kcal de esta comida, así que no queda nada para ${esc(v81Nm(f))}. Baja otra cosa si lo quieres.`;
      }
      return {k:Math.round(k),p:Math.round(p)};
    };

    // Agregar / quitar: ya no reinicia el reparto. Lo nuevo entra con lo que hay en la bolsa (o su porción normal).
    const _redist81=v8633Redist;
    v8633Redist=function(fn,id,how){
      const S=v8633St;
      if(!S||!S.fix||!S.rows.some(r=>(r.g||0)>0))return _redist81.apply(this,arguments);
      v81TakeSnap(S);S.fix=true;S.chg=null;
      if(how==='del'&&S.recv===id)S.recv=null;
      fn();
      if(how==='add'){
        const r=S.rows.find(x=>x.id===id),f=v8633Food(id);
        if(r&&f){
          S.B=v8633Budget(S.type,S.date,S.editId);
          const bol=S.B.k-v81Total(S,id);
          r.g=!S.recv&&bol>20&&'PC'.includes(f.r)&&f.k>0?Math.max(f.ug||5,v81Snap(f,Math.min(bol/(f.k/100),f.mx||(f.r==='P'?400:600)))):v81Dflt(f);
          r.manual=true;
        }
      }
      v8633Plan();
    };

    // Los avisos, la bolsa y el 🎯 se pintan encima de lo que ya dibuja v8633.
    function v81CardHtml(S){
      const B=S.B||v8633Budget(S.type,S.date,S.editId),T=Math.round(v81Total(S)),b=Math.round(B.k-T);
      const opts=S.rows.map(r=>({r,f:v8633Food(r.id)})).filter(x=>x.f&&x.f.k>0);
      let put='';
      if(S.fix&&Math.abs(b)>=5){
        const btns=opts.filter(x=>x.r.id!==S.recv).map(({r,f})=>{
          const ng=v81Snap(f,Math.max(0,(r.g||0)+b/(f.k/100))),dg=Math.round(ng-(r.g||0));if(!dg)return '';
          return `<button class="fchip" data-v81-put="${esc(r.id)}">${esc(v81Nm(f))} ${dg>0?'+':'−'}${Math.abs(dg)} g <small>(${dg>0?'+':'−'}${Math.abs(v81K(f,ng)-v81K(f,r.g))} kcal)</small></button>`}).join('');
        put=btns?`<div class="small v81-q">${b>0?'¿Dónde las pones? Toca uno y se llena con todo lo de la bolsa (o escribe tú los gramos):':'¿De dónde las quitas?'}</div><div class="v8633-chips">${btns}</div>`:'';
      }
      const head=!S.fix?`<div class="v81-st">La app repartió las <b>${B.k} kcal</b> de esta comida. Mueve lo que quieras: lo que bajes queda aquí en la bolsa y tú decides dónde ponerlo.</div>`
        :Math.abs(b)<5?`<div class="v81-st ok">✅ Cuadra: <b>${T} / ${B.k} kcal</b></div>`
        :b>0?`<div class="v81-st up">👜 Bolsa: te quedan <b>${b} kcal</b> para poner donde quieras <small>(${T} / ${B.k})</small></div>`
        :`<div class="v81-st ov">⚠️ Te pasas <b>${-b} kcal</b> de lo que le toca a esta comida <small>(${T} / ${B.k})</small></div>`;
      const rc=`<div class="small v81-q">🎯 Lo que sobre o falte se va solo a:</div><div class="v8633-chips"><button class="fchip ${!S.recv?'on':''}" data-v81-recv="">Nadie (yo decido)</button>${opts.filter(x=>'CP'.includes(x.f.r)).map(({r,f})=>`<button class="fchip ${S.recv===r.id?'on':''}" data-v81-recv="${esc(r.id)}">${esc(v81Nm(f))}</button>`).join('')}</div>`;
      return `<div class="v81-card">${head}${put}${rc}</div>`;
    }
    // 8.6.82: que la pantalla no salte al agregar/quitar/mover. Antes de redibujar se toma como ancla lo que estaba bajo el
    // dedo (fila del alimento, tarjeta de la bolsa, buscador, botones…) y después se corrige el scroll para que quede en el mismo sitio.
    let v81Y=null;
    document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#v8633'))v81Y=e.clientY},true);
    const v81AnSel='.v8633-row,.v81-card,.v81-msg,.v8633-act,#v8633Q,.v8633-add,.v8633-new,details[data-v8633-ow],.v8633-bars';
    const v81AnKey=el=>el.classList.contains('v8633-row')?'r:'+(el.querySelector('[data-v8633-g]')?.dataset.v8633G||''):el.id?'#'+el.id:el.dataset.v8633Ow?'ow:'+el.dataset.v8633Ow:'.'+el.className.split(' ')[0];
    function v81Anchor(o){
      const p=o&&o.querySelector('.v8633p');if(!p)return null;
      const pr=p.getBoundingClientRect(),y=v81Y!=null?v81Y:pr.top+pr.height/2;
      // Todas las anclas visibles, primero la que está bajo el dedo y luego las más cercanas (si esa desaparece, p. ej. al quitarla).
      const L=[];
      for(const el of o.querySelectorAll(v81AnSel)){const r=el.getBoundingClientRect();if(!r.height||r.bottom<pr.top||r.top>pr.bottom)continue;
        L.push({k:v81AnKey(el),top:r.top,d:r.top<=y&&r.bottom>=y?-1:Math.min(Math.abs(r.top-y),Math.abs(r.bottom-y))})}
      return L.sort((a,b)=>a.d-b.d);
    }
    function v81Keep(o,an){
      const p=o&&o.querySelector('.v8633p');if(!p||!an||!an.length)return;
      const all=[...o.querySelectorAll(v81AnSel)];
      for(const a of an){const el=all.find(x=>v81AnKey(x)===a.k);if(!el)continue;const d=el.getBoundingClientRect().top-a.top;if(Math.abs(d)>1)p.scrollTop+=d;return}
    }
    const _render81=v8633Render;
    v8633Render=function(){
      const S=v8633St;
      let an=null;try{an=v81Anchor(document.getElementById('v8633'))}catch{}
      if(S&&S.snap&&!v8633IsRest(S))v81MakeMsg(S);
      _render81.apply(this,arguments);
      const o=document.getElementById('v8633');if(!o||!S)return;
      try{v81Decor(o,S)}catch(e){console.error(e)}
      try{v81Keep(o,an)}catch{}
      v81SaveDraft(S);
    };
    function v81Decor(o,S){
      {
        o.classList.toggle('v81fix',!!S.fix);
        // kcal en cada alimento para agregar
        o.querySelectorAll('[data-v8633-add]').forEach(btn=>{const f=v8633Food(btn.dataset.v8633Add);if(!f||btn.querySelector('.v81-k'))return;
          btn.insertAdjacentHTML('beforeend',` <small class="v81-k">${f.ug?`${v81K(f,f.ug)} kcal/${esc(f.u)}`:`${f.k} kcal/100 g`}</small>`)});
        if(v8633IsRest(S))return;
        const list=o.querySelector('.v8633-list');if(!list)return;
        list.insertAdjacentHTML('beforebegin',(S.msg?`<div class="v8633-chg v81-msg">${S.msg}</div>`:'')+v81CardHtml(S));
        list.querySelectorAll('.v8633-row').forEach(row=>{
          const id=row.querySelector('[data-v8633-g]')?.dataset.v8633G,sm=row.querySelector('.nm small');if(!id||!sm)return;
          if(S.fix)sm.textContent=sm.textContent.replace(' · lo cambiaste','');
          if(id===S.recv){row.classList.add('v81-rc');sm.insertAdjacentHTML('beforeend',' · <b class="v81-tg">🎯 recibe lo que sobra</b>')}
        });
        const au=o.querySelector('[data-v8633-auto]');if(au)au.textContent=S.fix?'↺ Volver a lo que sugiere la app':'↺ Recalcular';
      }
    }

    const _open81=v8633Open;
    v8633Open=function(type,editMeal,opt){
      const r=_open81.apply(this,arguments);
      try{
        const S=v8633St;if(!S)return r;
        S.fix=false;S.recv=null;
        if(editMeal&&editMeal.pesada){S.fix=true;v8633Recalc();return r}
        if(editMeal)return r;
        if(v81Restore(S)){v8633Recalc();return r}
        const pr=v81Cfg().recv[S.type];if(pr&&S.rows.some(x=>x.id===pr)){S.recv=pr;v8633Render()}
      }catch(e){console.error(e)}
      return r;
    };
    const _save81=v8633Save;
    v8633Save=function(){
      const S=v8633St,key=S?v81Key(S):null;
      const r=_save81.apply(this,arguments);
      if(key&&!v8633St){delete v81Cfg().drafts[key];v81Persist()}
      return r;
    };

    // Antes de que v8633 procese un cambio (captura): pasar a «yo acomodo» y guardar cómo estaba para el aviso.
    document.addEventListener('click',e=>{
      const S=v8633St,t=e.target;if(!S||!t.closest||!t.closest('#v8633'))return;
      const st=t.closest('[data-v8633-step]');
      if(st){v81TakeSnap(S);S.fix=true;if(st.dataset.v8633Step===S.recv){S.recv=null;toast('🎯 Lo moviste tú, así que ya no recibe lo que sobra.')}return}
      if(t.closest('[data-v8633-auto]')){S.fix=false;const pr=v81Cfg().recv[S.type];S.recv=pr&&S.rows.some(x=>x.id===pr)?pr:null;S.msg='';delete v81Cfg().drafts[v81Key(S)];v81Persist();return}
      if(t.closest('[data-v8633-lock]')){v81TakeSnap(S);return}
      const ty=t.closest('[data-v8633-type]');
      if(ty&&ty.dataset.v8633Type!==S.type){
        v81SaveDraft(S);const old=S.type;S.type=ty.dataset.v8633Type;S.msg='';
        if(v81Restore(S)){e.stopPropagation();e.preventDefault();v8633Recalc();return}
        S.type=old;S.fix=false;S.recv=null;
        const pr=v81Cfg().recv[ty.dataset.v8633Type];setTimeout(()=>{const s=v8633St;if(s&&pr&&s.rows.some(x=>x.id===pr)){s.recv=pr;v8633Render()}},0);
        return;
      }
      const pt=t.closest('[data-v81-put]');
      if(pt){
        e.stopPropagation();const r=S.rows.find(x=>x.id===pt.dataset.v81Put),f=v8633Food(r?.id);if(!r||!f)return;
        v81TakeSnap(S);const b=v81Bolsa(S);r.g=v81Snap(f,Math.max(0,(r.g||0)+b/(f.k/100)));r.manual=true;S.fix=true;S.chg=null;v8633Recalc();return;
      }
      const rv=t.closest('[data-v81-recv]');
      if(rv){
        e.stopPropagation();const id=rv.dataset.v81Recv||null;v81TakeSnap(S);
        S.recv=id;S.fix=true;S.chg=null;const c=v81Cfg();if(id)c.recv[S.type]=id;else delete c.recv[S.type];
        v8633Recalc();v81Persist();
        toast(id?`🎯 Lo que sobre o falte va a ${v81Nm(v8633Food(id))} (queda guardado para ${String(MEAL_TYPES[S.type]||'').toLowerCase()}).`:'Lo que sobre queda en la bolsa y tú decides.');
      }
    },true);
    document.addEventListener('change',e=>{
      const i=e.target.closest?.('[data-v8633-g]'),S=v8633St;if(!i||!S)return;
      v81TakeSnap(S);S.fix=true;
      if(i.dataset.v8633G===S.recv){S.recv=null;toast('🎯 Lo cambiaste tú, así que ya no recibe lo que sobra.')}
    },true);

    if(!document.getElementById('v8681css'))document.head.insertAdjacentHTML('beforeend',`<style id="v8681css">
      .v81-card{margin:10px 0;padding:10px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}
      .v81-st{font-size:13.5px;line-height:1.4}.v81-st.ok{color:var(--green)}.v81-st.up{color:#60a5fa}.v81-st.ov{color:var(--orange,#f59e0b)}
      .v81-st small{color:var(--muted);font-weight:400}.v81-q{margin:8px 0 4px}
      .v81-card .fchip small,.v8633-chips .v81-k{opacity:.7;font-size:11px}
      #v8633.v81fix .v8633-row .v8633-lk{display:none!important}
      .v8633-row.v81-rc{border-color:var(--green)}.v81-tg{color:var(--green);font-weight:700}
      .v81-msg{font-size:12.5px}
    </style>`);
  }
