  /* ===================== v8.7.19 · Antojitos (lista de antojos que Claude va agregando) ===================== */
  // Solo app de Jaider. Va justo antes de `initV7();`, al final (después de v8716). Necesita v8639 (pestañas de Comida) y v8677
  // (puente con Claude: este bloque le agrega la orden `antojo` a `window.v8677Run`).
  // Comida → pestaña «🍟 Antojitos»: lista de cosas que se le antojan a Jaider (ej. «papa con limón»). Las agrega él (campo de texto) o
  // Claude durante una charla, con una orden en Claude_Bandeja:
  //   {"id":"…","tipo":"antojo","accion":"agregar|quitar|comido","nombre":"papa","nota":"en freidora de aire, con limón"}
  //   {"id":"…","tipo":"antojo","accion":"agregar","items":[{"nombre":"papa","nota":"…"},{"nombre":"…"}]}
  // `comido` lo marca como ya comido (queda abajo, tachado); `quitar` lo borra. Datos: settings.v8719.items [{id,n,nota?,at,done?,by?}].
  // `claude_estado` suma `antojitos` [{id,n,nota,hecho}] para que Claude vea la lista.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const cfg=()=>{const c=data.settings.v8719=data.settings.v8719||{};if(!Array.isArray(c.items))c.items=[];return c};
    const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
    const find=n=>cfg().items.find(x=>N(x.n)===N(n));
    function add(n,nota,by){
      n=String(n||'').trim().slice(0,60);nota=String(nota||'').trim().slice(0,160);if(!n)return null;
      let it=find(n);
      if(it){if(nota)it.nota=nota;if(it.done){it.done=false;delete it.doneAt}return it}
      it={id:uid(),n,at:today()};if(nota)it.nota=nota;if(by)it.by=by;cfg().items.push(it);return it;
    }
    function list(c){return Array.isArray(c.items)&&c.items.length?c.items:[{nombre:c.nombre||c.n||c.texto,nota:c.nota}]}
    function orden(c){
      const acc=c.accion||'agregar',out=[];
      for(const x of list(c)){
        const nom=String(x.nombre||x.n||x.texto||'').trim();if(!nom)continue;
        if(acc==='agregar'){const it=add(nom,x.nota,'claude');if(it)out.push(it.n)}
        else{const it=find(nom);if(!it){out.push(nom+' (no estaba)');continue}
          if(acc==='quitar'){cfg().items.splice(cfg().items.indexOf(it),1);out.push(it.n)}
          else if(acc==='comido'){it.done=true;it.doneAt=today();out.push(it.n)}
          else throw new Error('acción desconocida: '+acc)}
      }
      if(!out.length)throw new Error('antojo sin nombre');
      return `antojitos (${acc}): ${out.join(', ')}`;
    }
    if(window.v8677Run)window.v8677Run.antojo=orden;
    // Pestaña
    let on=false;
    function cardHtml(){
      const L=cfg().items.slice().sort((a,b)=>(a.done?1:0)-(b.done?1:0)||String(b.at).localeCompare(String(a.at)));
      const pend=L.filter(x=>!x.done).length;
      const rows=L.map(x=>`<div class="v8719-row${x.done?' done':''}"><div class="v8719-t"><b>${esc(x.n)}</b>${x.nota?`<small>${esc(x.nota)}</small>`:''}${x.by==='claude'?'<small class="v8719-by">🤖 lo agregó Claude</small>':''}</div>
        <button type="button" class="secondary mini" data-v8719-done="${esc(x.id)}" aria-label="${x.done?'Volver a la lista':'Ya lo comí'}">${x.done?'↩':'✓'}</button>
        <button type="button" class="secondary mini" data-v8719-del="${esc(x.id)}" aria-label="Quitar">✕</button></div>`).join('');
      return `<div class="card v8719-card" id="v8719Card"><strong>🍟 Antojitos${pend?` · ${pend}`:''}</strong>
        <p class="small">Lo que se te antoja. Cuéntaselo a Claude en una charla (por ejemplo «se me antoja papa») y lo agrega aquí, o escríbelo tú.</p>
        <div class="v8719-add"><input id="v8719T" type="text" maxlength="60" placeholder="Ej: papa con limón" autocomplete="off"><button type="button" data-v8719-add>Agregar</button></div>
        ${rows||'<p class="small v8719-empty">Todavía no hay antojitos.</p>'}</div>`;
    }
    function apply(){
      const host=$('#foodBody'),nav=$('#v8639Tabs');if(!host)return;
      $('#v8719Card')?.remove();
      if(nav){
        nav.querySelector('[data-v8719-tab]')?.remove();
        nav.insertAdjacentHTML('beforeend',`<button type="button" role="tab" data-v8719-tab class="${on?'on':''}"><span>🍟</span>Antojitos</button>`);
        if(on)nav.querySelectorAll('[data-v8639-tab]').forEach(b=>b.classList.remove('on'));
      }
      host.classList.toggle('v8719-on',on);
      if(on)host.insertAdjacentHTML('afterbegin',cardHtml());
    }
    function refresh(){const t=$('#v8719T')?.value;apply();if(t&&$('#v8719T'))$('#v8719T').value=t}
    function doAdd(){
      const i=$('#v8719T');const v=(i?.value||'').trim();if(!v){toast('Escribe qué se te antoja');return}
      const ex=find(v);add(v,'');persist(true);apply();toast(ex?'Ya estaba en la lista':'🍟 Agregado: '+v);$('#v8719T')?.focus();
    }
    document.addEventListener('click',e=>{
      const t=e.target.closest?.('[data-v8719-tab],[data-v8719-add],[data-v8719-done],[data-v8719-del],[data-v8639-tab]');if(!t)return;
      if(t.matches('[data-v8719-tab]')){e.preventDefault();e.stopPropagation();on=true;apply();try{window.scrollTo(0,0)}catch{}return}
      if(t.matches('[data-v8639-tab]')){on=false;setTimeout(apply,0);return}   // v8639 ya cambió de pestaña (su escucha va antes)
      e.preventDefault();e.stopPropagation();
      if(t.matches('[data-v8719-add]'))return doAdd();
      const it=cfg().items.find(x=>x.id===(t.dataset.v8719Done||t.dataset.v8719Del));if(!it)return;
      if(t.matches('[data-v8719-done]')){if(it.done){it.done=false;delete it.doneAt}else{it.done=true;it.doneAt=today()}persist(true);apply()}
      else{cfg().items.splice(cfg().items.indexOf(it),1);persist(true);apply();toast('Quitado: '+it.n)}
    },true);
    document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='v8719T'){e.preventDefault();doAdd()}},true);
    const _rf=renderFood;
    renderFood=function(){const r=_rf.apply(this,arguments);try{apply()}catch(err){console.error(err)}return r};
    const _go=go;
    go=function(s){const was=$('#food')?.classList.contains('active');if(s==='food'&&!was)on=false;return _go.apply(this,arguments)};
    // Claude ve la lista
    const _gas=gas;
    gas=async function(action,extra){
      if(action==='claude_estado'&&extra&&extra.payload){try{extra.payload.antojitos=cfg().items.map(x=>({id:x.id,n:x.n,nota:x.nota||undefined,hecho:x.done?true:undefined,desde:x.at}))}catch(err){console.warn('v8719 estado',err)}}
      return _gas.apply(this,arguments);
    };
    window.v8719Api={cfg,add,orden,refresh};
    document.head.insertAdjacentHTML('beforeend',`<style id="v8719css">
      #foodBody.v8719-on>:not(#v8719Card){display:none!important}
      .v8719-card strong{display:block;margin-bottom:4px}
      .v8719-add{display:flex;gap:8px;margin:10px 0}
      .v8719-add input{flex:1;min-width:0}
      .v8719-add button{background:var(--green,#5de08f);color:var(--ink,#0b1a10);font-weight:700;border:0}
      #v8639Tabs:has([data-v8719-tab]){grid-template-columns:repeat(4,1fr);gap:6px}
      #v8639Tabs:has([data-v8719-tab]) button{padding-left:4px;padding-right:4px;font-size:13px}
      .v8719-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line,rgba(127,127,127,.18))}
      .v8719-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}
      .v8719-t small{color:var(--muted);font-size:12px}
      .v8719-t .v8719-by{font-size:11px;opacity:.8}
      .v8719-row.done .v8719-t{opacity:.55;text-decoration:line-through}
      .v8719-row .mini{min-width:40px}
    </style>`);
  }
