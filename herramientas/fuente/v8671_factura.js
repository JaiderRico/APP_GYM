  /* ===================== v8.6.71 · Leer la factura con una foto ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8670). Necesita v8641 (v8666Api con Parse, Name,
  // Settle, Norm, C, cfg, Refresh: se agregaron en v8641, fuente e index) y aiVision (lector de fotos del menú).
  // En «🧺 Lo que tengo»: «🧾 Leer la factura (foto)». La IA pasa la factura a {items:[{nombre,cantidad,unidad,factura}]} (solo comida);
  // cada línea se reconoce con v8641Parse y queda en una lista para revisar (marcar, nombre, gramos: lo que pesó en la casa).
  // «Sumar a lo que ya tengo» o «Poner esta cantidad (ya pesé todo)»; guarda en settings.v8641.pan.items igual que ＋.
  // Estado de la revisión solo en memoria.
  // 8.6.72: (a) aprende de las correcciones: si cambia el nombre que leyó la IA, guarda settings.v8671.alias {clave del texto de la
  //     factura: nombre} y la próxima factura lo usa solo (máx. 200). (b) «mitad verde mitad maduro» (o «2 maduros y 2 verdes») se
  //     guarda como dos cosas: plátano maduro y plátano verde (al guardar la factura, con ＋ y lo que ya estaba en «Lo que tengo»).
  //     (c) El prompt conoce las facturas con columnas # CÓD DESCRIPCIÓN U.M CANT TOTAL (WS = pesado en kilos; TOTAL es plata).
  if(V8661_ON){
    let R=null; // {items:[{t,g,inc,f}], mode:'add'|'set', busy, msg}
    const A=()=>window.v8666Api;
    const num=x=>{const n=Number(String(x??'').replace(',','.'));return isFinite(n)?n:0};
    function match(t,g){try{const P=A().Parse(`${g>0?Math.round(g):100} g de ${t}`);return P.err?null:P.id}catch{return null}}
    const cfg71=()=>{const c=data.settings.v8671=data.settings.v8671||{};c.alias=c.alias&&typeof c.alias==='object'?c.alias:{};return c};
    const fkey=f=>A().Norm(f).replace(/^\s*\d+\s*/,'').replace(/[0-9]+([.,][0-9]+)?/g,' ').replace(/\b(kilos?|kg|kl|ws|und|un|gr|lb)\b/g,' ').replace(/[^a-z ñ]/g,' ').replace(/\s+/g,' ').trim();
    // «mitad verde mitad maduro», «2 maduros y 2 verdes» → [{t,g},{t,g}]
    function splitMix(t,g){
      const n=A().Norm(t);if(!(/platano|patacon/.test(n)&&/verde/.test(n)&&/madur/.test(n))||!(g>0))return null;
      const cm=n.match(/(\d+)\s*(?:platanos?\s*)?madur/),cv=n.match(/(\d+)\s*(?:platanos?\s*)?verde/);
      const fm=cm&&cv?Number(cm[1])/(Number(cm[1])+Number(cv[1])):.5,gm=Math.round(g*fm);
      return [{t:'Plátano maduro',g:gm},{t:'Plátano verde',g:Math.round(g-gm)}];
    }
    window.v8671Split=splitMix;
    // Guarda un renglón en «Lo que tengo» (como el ＋). mode 'set' reemplaza la cantidad la primera vez que ve ese alimento.
    function addPan(t,g,mode,seen){
      const api=A(),cfg=api.cfg(),P=api.Parse(`${g} g de ${t}`),id=!P.err&&P.id?api.C(P.id):null;
      const it=id?cfg.pan.items.find(y=>y.id===id):cfg.pan.items.find(y=>!y.id&&api.Norm(y.t)===api.Norm(t));
      const key=id||('t:'+api.Norm(t));
      if(it){if(mode==='set'&&!seen.has(key))it.g=g;else it.g=Math.round(it.g+g);
        // verduras/ensalada juntan varias cosas en un solo renglón: se guardan los nombres (v8670 los usa primero)
        if((id==='ensalada'||id==='verduras')&&!api.Norm(it.t).includes(api.Norm(t)))it.t=`${it.t}, ${t.toLowerCase()}`}
      else cfg.pan.items.push({t,id,g});
      seen.add(key);return id;
    }
    function lineToItem(x){
      const name=String(x.nombre||x.name||'').trim();if(!name)return null;
      const n=num(x.cantidad),u=String(x.unidad||'').toLowerCase();let g=0;
      if(/^k/.test(u))g=n*1000;else if(/^g/.test(u))g=n;else if(/^(l|lb|libra)/.test(u))g=n*500;
      else if(n>0){try{const P=A().Parse(`${n} ${name}`);if(!P.err)g=P.g}catch{}}
      const f=String(x.factura||'').slice(0,60);let t=name.charAt(0).toUpperCase()+name.slice(1);
      try{const al=cfg71().alias[fkey(f)];if(f&&al)t=al}catch{}
      return {t,t0:t,g:Math.round(g),inc:true,f,n:/^(k|g|l)/.test(u)?0:n};
    }
    function boxHtml(){
      let h=`<div class="v8671" style="margin:10px 0 4px"><label class="secondary filebtn" style="display:block;text-align:center">🧾 Leer la factura (foto)<input type="file" accept="image/*" data-v8671-file hidden></label>`;
      if(R&&R.busy)h+=`<p class="small">Leyendo la factura… puede tardar unos segundos.</p>`;
      else if(R&&R.msg&&!R.items?.length)h+=`<p class="small">${esc(R.msg)}</p>`;
      if(R&&R.items&&R.items.length){
        h+=`<p class="small" style="margin:8px 0 4px"><b>Revisa antes de guardar.</b> Si ya lo pesaste en la casa, pon el peso real (en crudo, como lo compraste).</p>
          <div class="v8671-mode" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px"><button type="button" class="${R.mode==='add'?'primary':'secondary'} mini" data-v8671-mode="add">Sumar a lo que ya tengo</button><button type="button" class="${R.mode==='set'?'primary':'secondary'} mini" data-v8671-mode="set">Poner esta cantidad (ya pesé todo)</button></div>`;
        h+=R.items.map((x,i)=>{const id=match(x.t,x.g);
          return `<div class="v8671-row" style="display:grid;grid-template-columns:22px minmax(0,1fr) 84px;gap:6px 8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#333)">
            <input type="checkbox" data-v8671-inc="${i}" ${x.inc?'checked':''} style="width:20px;height:20px;margin:0">
            <input type="text" data-v8671-t="${i}" value="${esc(x.t)}" style="width:100%;min-width:0;margin:0">
            <span style="display:flex;align-items:center;gap:4px"><input type="number" inputmode="decimal" min="0" data-v8671-g="${i}" value="${x.g||''}" placeholder="peso" style="width:100%;min-width:0;margin:0"><small>g</small></span>
            <small class="small" style="grid-column:2/4">${id?`✓ ${esc(A().Name(id))}`:'<span class="v8641-nr">No lo reconozco: no cuenta en el plan</span>'}${x.f?` · <i>${esc(x.f)}</i>`:''}${x.n&&!x.g?` · ${x.n} und: pésalo`:''}</small></div>`}).join('');
        h+=`<div style="display:flex;gap:6px;margin-top:8px"><button type="button" class="primary" data-v8671-save style="flex:1">Guardar en «Lo que tengo»</button><button type="button" class="secondary" data-v8671-cancel>Cancelar</button></div>`;
      }
      return h+`</div>`;
    }
    function mount(){
      try{const card=document.querySelector('.v8641-pan');if(!card)return;card.querySelector('.v8671')?.remove();
        const after=card.querySelector('.v8641-add')?.nextElementSibling||card.querySelector('.v8641-add');if(after)after.insertAdjacentHTML('afterend',boxHtml())}catch(e){console.error(e)}
    }
    const _rf8671=renderFood;
    renderFood=function(){const r=_rf8671.apply(this,arguments);mount();return r};

    const SYS='Lees facturas de supermercado y de plaza de mercado de Colombia. Respondes solo con JSON válido, sin comentarios.';
    const PROMPT=`Lee esta factura y devuelve SOLO este JSON: {"items":[{"nombre":"...","cantidad":0,"unidad":"kg|g|lb|und","factura":"..."}]}
Reglas:
- Solo comida (carnes, pollo, pescado, huevos, lácteos, granos, harinas, verduras, frutas, tubérculos, plátanos, condimentos). Ignora bolsas, aseo, descuentos, totales, IVA y pagos.
- "nombre": nombre común en español, sin marca ni abreviaturas (ej. "PECH POLLO BLANQ" → "pechuga de pollo"; "PLATANO VERD" → "plátano verde"; "PAPA PAST" → "papa").
- Si la línea trae peso (KG, KL, GR, LB o un número con decimales que es el peso), usa ese peso: "cantidad" y "unidad" (kg, g o lb).
- Si es un empaque con contenido (ej. "ARROZ 1000G", "x500g", "LENTEJA 500 GR") y lleva varias unidades, cantidad = unidades × contenido, en g.
- Si solo dice unidades (ej. 2 UN de pimentón, 30 huevos), usa "und" con el número de unidades.
- "factura": el texto de la DESCRIPCIÓN tal como se lee (sin código, cantidad ni total).
- Facturas con columnas "# CÓD DESCRIPCIÓN U.M CANT TOTAL": ignora el número de línea y el código (a veces va pegado al nombre: "003178PLATANO MADURO" → "plátano maduro"). Si U.M es WS, KG o KL la CANT son kilos (1.41 → 1.41 kg; 0.18 → 0.18 kg). La columna TOTAL es plata: nunca es la cantidad. La palabra KILO en la descripción es cómo se vende, no parte del nombre.
- No inventes nada que no se lea en la foto. Si una línea no se lee bien, déjala fuera.`;
    function parseJson(t){t=String(t||'').replace(/<think>[\s\S]*?<\/think>/g,'').replace(/```[a-z]*\n?|```/g,'').trim();
      const i=t.indexOf('{'),j=t.lastIndexOf('}');if(i<0||j<i)throw new Error('La IA no devolvió la lista. Prueba con una foto más nítida.');
      const o=JSON.parse(t.slice(i,j+1));return Array.isArray(o)?o:(o.items||[])}
    document.addEventListener('change',async e=>{
      const inp=e.target.closest?.('[data-v8671-file]');if(inp){const f=inp.files?.[0];inp.value='';if(!f)return;
        R={busy:true,items:[],mode:'add'};mount();
        try{const url=await readImage(f,1800,.85);const out=await aiVision(SYS,PROMPT,url);
          const items=parseJson(out).map(lineToItem).filter(Boolean);
          R={items,mode:'add',msg:items.length?'':'No encontré comida en la factura.'};
          if(items.length)toast(`Leí ${items.length} cosas. Revísalas antes de guardar.`);
        }catch(err){console.error(err);R={items:[],mode:'add',msg:err.message||'No se pudo leer la factura.'};toast(R.msg)}
        mount();return}
      const c=e.target.closest?.('[data-v8671-inc]');if(c&&R){R.items[Number(c.dataset.v8671Inc)].inc=c.checked;return}
      const t=e.target.closest?.('[data-v8671-t]');if(t&&R){R.items[Number(t.dataset.v8671T)].t=t.value.trim();mount();return}
      const g=e.target.closest?.('[data-v8671-g]');if(g&&R){R.items[Number(g.dataset.v8671G)].g=Math.round(num(g.value));mount();return}
    });
    document.addEventListener('click',e=>{
      let b;
      if((b=e.target.closest('[data-v8671-mode]'))&&R){e.preventDefault();R.mode=b.dataset.v8671Mode;mount();return}
      if(e.target.closest('[data-v8671-cancel]')){e.preventDefault();R=null;mount();return}
      if(e.target.closest('[data-v8671-save]')&&R){e.preventDefault();e.stopPropagation();
        // toma también lo escrito sin salir del campo
        document.querySelectorAll('[data-v8671-g]').forEach(x=>{const it=R.items[Number(x.dataset.v8671G)];if(it)it.g=Math.round(num(x.value))});
        document.querySelectorAll('[data-v8671-t]').forEach(x=>{const it=R.items[Number(x.dataset.v8671T)];if(it)it.t=x.value.trim()});
        const sel=R.items.filter(x=>x.inc&&x.t);const sinPeso=sel.filter(x=>!(x.g>0));
        if(sinPeso.length){toast(`Falta el peso de: ${sinPeso.map(x=>x.t.toLowerCase()).join(', ')}. Pésalo o desmárcalo.`);return}
        if(!sel.length){toast('No hay nada marcado.');return}
        try{const api=A();api.Settle();const seen=new Set();let ok=0,nr=0;
          const al=cfg71().alias;for(const x of sel)if(x.f&&x.t&&x.t!==x.t0&&!splitMix(x.t,100))al[fkey(x.f)]=x.t; // aprende la corrección (no las mezclas de una vez)
          const ks=Object.keys(al);if(ks.length>200)for(const k of ks.slice(0,ks.length-200))delete al[k];
          for(const x of sel){for(const y of (splitMix(x.t,x.g)||[{t:x.t,g:x.g}])){if(addPan(y.t,y.g,R.mode,seen))ok++;else nr++}}
          R=null;persist(true);api.Refresh();
          toast(`Guardado en «Lo que tengo»: ${ok} cosas${nr?` (${nr} sin reconocer: no cuentan en el plan)`:''} ✓`);
        }catch(err){console.error(err);toast('No se pudo guardar. Intenta otra vez.')}
        return}
    },true);
    // ＋ con «mitad verde mitad maduro»: se guarda como dos (va antes que v8641)
    window.addEventListener('click',e=>{
      if(!e.target.closest?.('[data-v8641-add]'))return;const inp=document.querySelector('#v8641T'),txt=inp?.value||'';
      try{const P=A().Parse(txt);if(P.err)return;const sp=splitMix(txt,P.g);if(!sp)return;
        e.preventDefault();e.stopPropagation();A().Settle();const seen=new Set();for(const y of sp)addPan(y.t,y.g,'add',seen);
        inp.value='';persist(true);A().Refresh();toast(`Anotado: ${sp.map(y=>`${y.t.toLowerCase()} ${y.g} g`).join(' y ')} ✓`)}catch(err){console.error(err)}
    },true);
    // Lo que ya estaba anotado así (p. ej. «Plátano mitad de verde mitad maduro 1410 g») se separa una vez al abrir Comida
    const _rf8672=renderFood;
    renderFood=function(){
      // 8.6.73: lo que quedó «No lo reconozco» se vuelve a intentar (V8641_KW aprendió cortes nuevos: cañón, falda, salmón…)
      try{const api=A(),c=api&&api.cfg();let ch=false;if(c&&c.pan)for(const x of c.pan.items){if(x.id||!x.t||!(x.g>0)||x.kw73===73)continue;
          const P=api.Parse(`${Math.round(x.g)} g de ${x.t}`);x.kw73=73;if(!P.err&&P.id){const k=api.C(P.id),o=c.pan.items.find(y=>y!==x&&y.id===k);if(o){o.g=Math.round(o.g+x.g);x.g=0}else x.id=k;ch=true}}
        if(c&&c.pan){c.pan.items=c.pan.items.filter(x=>x.id||x.g>0);if(ch){try{api.Ajuste()}catch{}persist(true)}}}catch(e){console.error(e)}
      try{const api=A(),c=api&&api.cfg();if(c&&c.pan&&c.pan.items.some(x=>splitMix(x.t,x.g))){const seen=new Set(),old=c.pan.items.filter(x=>splitMix(x.t,x.g));
          c.pan.items=c.pan.items.filter(x=>!old.includes(x));for(const x of old)for(const y of splitMix(x.t,x.g))addPan(y.t,y.g,'add',seen);
          try{api.Ajuste()}catch{}persist(true)}}catch(e){console.error(e)}
      return _rf8672.apply(this,arguments)};
  }
