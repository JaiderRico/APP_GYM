/* Mi Progreso para iPhone (web app) — arranque.
   Va en <head> antes del script principal (web_iphone.py lo pega). Hace tres cosas antes de abrir la app:
   1) Código de ingreso: solo entra con un código de persona (PE-XXXX-XXXX) que Jaider crea en su app → Ajustes → 👥 Personas.
      Se valida en el Apps Script (verify_code). Si Jaider lo desactiva o vence, la app se bloquea (los datos no se borran).
      Sin internet deja entrar si la última verificación tiene menos de 7 días.
   2) Fotos en IndexedDB (Safari solo deja ~5 MB en localStorage): NativeStore.savePhoto/loadPhoto/deletePhoto en memoria
      + IndexedDB. Ids que empiezan con "__" (ventana flotante, widgets…) devuelven false: eso es solo de Android.
   3) Registra el service worker y pide almacenamiento persistente. */
(function(){
  'use strict';
  var URL_GAS='https://script.google.com/macros/s/AKfycbwrlaJgyxtAS2uAUG4snTyA6EvFBYG17XtA5brvHYJWEvRL7clCg5lrhV2oILhdMcn7/exec';
  var GATE_KEY='mp_web_gate_v1',PRO_KEY='mp_pro_v1',GRACIA=7*86400000;
  var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=!!(window.navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
  window.MP_WEB={ios:ios,standalone:standalone};
  document.documentElement.classList.add('mp-web');if(ios)document.documentElement.classList.add('mp-ios');

  function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
  function lsSet(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function norm(c){return String(c||'').trim().toUpperCase().replace(/\s+/g,'')}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  /* ---------- Fotos en IndexedDB ---------- */
  var fotos={},dbP=null;
  function db(){if(dbP)return dbP;dbP=new Promise(function(ok){try{var r=indexedDB.open('mp_web',1);r.onupgradeneeded=function(){r.result.createObjectStore('fotos')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){ok(null)}}catch(e){ok(null)}});return dbP}
  function idb(modo,fn){return db().then(function(d){if(!d)return null;return new Promise(function(ok){try{var tx=d.transaction('fotos',modo),st=tx.objectStore('fotos'),r=fn(st);tx.oncomplete=function(){ok(r&&r.result)};tx.onerror=tx.onabort=function(){ok(null)}}catch(e){ok(null)}})})}
  function cargarFotos(){
    return db().then(function(d){if(!d)return;return new Promise(function(ok){try{var tx=d.transaction('fotos','readonly'),st=tx.objectStore('fotos'),c=st.openCursor();c.onsuccess=function(){var cur=c.result;if(cur){fotos[cur.key]=cur.value;cur.continue()}else ok()};c.onerror=function(){ok()}}catch(e){ok()}})})}
  if(!window.NativeStore){
    window.NativeStore={
      savePhoto:function(id,url){id=String(id);if(id.indexOf('__')===0||id.indexOf('kv_')===0)return false;fotos[id]=String(url);idb('readwrite',function(st){return st.put(String(url),id)});return true},
      loadPhoto:function(id){return fotos[String(id)]||''},
      deletePhoto:function(id){id=String(id);delete fotos[id];idb('readwrite',function(st){return st.delete(id)});return true}
    };
  }

  /* ---------- Service worker y almacenamiento ---------- */
  if('serviceWorker' in navigator&&/^https:$/.test(location.protocol)){
    navigator.serviceWorker.register('./sw.js').then(function(reg){
      // Versión nueva: el SW nuevo toma control y recargamos una vez (fuera de un entreno).
      reg.addEventListener('updatefound',function(){var w=reg.installing;if(!w)return;w.addEventListener('statechange',function(){if(w.state==='activated'&&navigator.serviceWorker.controller)window.__mpUpdateReady=true})});
      setInterval(function(){reg.update().catch(function(){})},30*60000);
    }).catch(function(){});
  }
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

  /* ---------- Código de ingreso ---------- */
  function verificar(code){
    var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){try{ctl&&ctl.abort()}catch(e){}},25000);
    return fetch(URL_GAS,{method:'POST',signal:ctl?ctl.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'verify_code',code:code,app:'ella'})})
      .then(function(r){clearTimeout(to);return r},function(e){clearTimeout(to);throw e})
      .then(function(r){return r.text()}).then(function(t){
        var j;try{j=JSON.parse(t)}catch(e){var er=new Error('El servidor no respondió bien. Intenta de nuevo.');er.red=true;throw er}
        if(!j.ok){var e2=new Error(j.error||'Código inválido');e2.auth=true;throw e2}
        if(!j.name||j.user==='ella'||j.user==='prueba'){var e3=new Error('Ese código no es para esta app. Pídele a Jaider tu código personal.');e3.auth=true;throw e3}
        return j;
      },function(e0){if(e0&&e0.auth)throw e0;var e=new Error('No pude conectar con el servidor (revisa el internet e intenta otra vez).');e.red=true;throw e});
  }
  function guardar(code,j){
    var g={code:code,name:j.name||'',user:j.user||'',app:j.app||'',perms:j.perms||{},expiresAt:Number(j.expiresAt)||0,verifiedAt:Date.now()};
    lsSet(GATE_KEY,g);
    // Conexión con Jaider (chat, IA, copia en la nube…) según los permisos que él le dio a ese código.
    var pro=lsGet(PRO_KEY)||{};
    if(!pro.code||norm(pro.code)===code)lsSet(PRO_KEY,Object.assign({},pro,{code:code,persona:true,name:g.name,user:g.user,app:g.app,perms:g.perms,expiresAt:g.expiresAt,verifiedAt:Date.now()}));
    return g;
  }
  function bloquear(msg){
    var g=lsGet(GATE_KEY);lsSet(GATE_KEY,null);
    var pro=lsGet(PRO_KEY);if(pro&&g&&norm(pro.code)===norm(g.code))lsSet(PRO_KEY,null);
    mostrarPuerta(msg);
  }
  var CSS='#mpWebGate{position:fixed;inset:0;z-index:2147483000;background:#101512;color:#eff5f2;font:16px/1.45 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 24px) 22px calc(env(safe-area-inset-bottom,0px) + 24px);overflow:auto}'+
    '#mpWebGate .c{width:min(100%,400px);text-align:center}#mpWebGate .ic{width:76px;height:76px;border-radius:22px;background:#76e7a5;color:#15171a;display:grid;place-items:center;font-size:40px;margin:0 auto 18px}'+
    '#mpWebGate h1{font-size:26px;margin:0 0 6px;letter-spacing:-.02em}#mpWebGate p{color:#a4a7ac;margin:0 0 18px}'+
    '#mpWebGate input{width:100%;box-sizing:border-box;font:700 20px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-align:center;padding:15px;border-radius:16px;border:1px solid #333539;background:#1b1c1f;color:#eff5f2;outline:none;text-transform:uppercase}'+
    '#mpWebGate input:focus{border-color:#76e7a5}#mpWebGate button{width:100%;margin-top:12px;padding:15px;border:0;border-radius:16px;background:#76e7a5;color:#15171a;font:800 17px system-ui,-apple-system,sans-serif;cursor:pointer}'+
    '#mpWebGate button:disabled{opacity:.6}#mpWebGate .err{color:#ffb4a2;min-height:22px;margin:10px 0 0;font-size:14px}#mpWebGate .hint{font-size:13px;margin-top:18px;color:#a4a7ac;text-align:left;background:#1b1c1f;border:1px solid #333539;border-radius:16px;padding:12px 14px}';
  function mostrarPuerta(msg){
    if(!document.body){document.addEventListener('DOMContentLoaded',function(){mostrarPuerta(msg)});return}
    var old=document.getElementById('mpWebGate');if(old)old.remove();
    if(!document.getElementById('mpWebGateCss')){var s=document.createElement('style');s.id='mpWebGateCss';s.textContent=CSS;document.head.appendChild(s)}
    var d=document.createElement('div');d.id='mpWebGate';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    var inst=ios&&!standalone?'<div class="hint"><b>📲 Instálala primero:</b> toca <b>Compartir</b> (el cuadro con la flecha ⬆️) → <b>Agregar a inicio</b>, y abre Mi Progreso desde el ícono. Así queda a pantalla completa y tus datos no se pierden.</div>':'';
    d.innerHTML='<div class="c"><div class="ic">💪</div><h1>Mi Progreso</h1><p>Escribe tu código de ingreso. Te lo da Jaider.</p>'+
      '<input id="mpWebCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="PE-XXXX-XXXX" inputmode="text">'+
      '<p class="err" id="mpWebErr">'+esc(msg||'')+'</p><button id="mpWebGo">Entrar</button>'+inst+'</div>';
    document.body.appendChild(d);
    var inp=d.querySelector('#mpWebCode'),btn=d.querySelector('#mpWebGo'),err=d.querySelector('#mpWebErr');
    function ir(){
      var code=norm(inp.value);if(!code){err.textContent='Escribe tu código.';return}
      btn.disabled=true;btn.textContent='Revisando…';err.textContent='';
      verificar(code).then(function(j){guardar(code,j);d.remove();arrancar()},function(e){btn.disabled=false;btn.textContent='Entrar';err.textContent=e.message})
    }
    btn.addEventListener('click',ir);inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ir()}});
  }
  var arrancado=false;
  function arrancar(){
    if(arrancado)return;arrancado=true;
    cargarFotos().then(function(){
      try{window.__mpStart&&window.__mpStart()}catch(e){console.error(e)}
      var v=document.getElementById('mpWebBoot');if(v)v.remove();
    });
  }
  // Revisión en segundo plano (al abrir y cada 6 h): si Jaider desactivó el código, se bloquea.
  function revisar(){
    var g=lsGet(GATE_KEY);if(!g||!g.code)return;
    if(Number(g.expiresAt)&&Number(g.expiresAt)<=Date.now()){bloquear('Tu código venció. Pídele a Jaider que lo renueve.');return}
    verificar(g.code).then(function(j){guardar(g.code,j)},function(e){if(e.auth)bloquear(e.message)});
  }
  window.__mpWebGate={revisar:revisar,estado:function(){return lsGet(GATE_KEY)}};

  function inicio(){
    var g=lsGet(GATE_KEY);
    if(g&&g.code&&!(Number(g.expiresAt)&&Number(g.expiresAt)<=Date.now())&&Date.now()-(Number(g.verifiedAt)||0)<GRACIA){
      arrancar();setTimeout(revisar,1500);
    }else if(g&&g.code){
      // Hace mucho que no se verifica (o venció): verificar antes de abrir.
      verificar(g.code).then(function(j){guardar(g.code,j);arrancar()},function(e){if(e.auth)bloquear(e.message);else mostrarPuerta('Necesitas internet para confirmar tu código (hace más de 7 días que no se revisa).')});
    }else mostrarPuerta('');
    setInterval(revisar,6*3600000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden){var x=lsGet(GATE_KEY);if(x&&Date.now()-(Number(x.verifiedAt)||0)>6*3600000)revisar()}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicio);else inicio();
})();
