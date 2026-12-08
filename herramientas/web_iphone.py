#!/usr/bin/env python3
"""Arma "Mi Progreso para iPhone" (web app) en la carpeta web/ del repo.

Base: la app libre (publica/vX.Y.Z/MiProgreso_Libre_vX.Y.Z.apk → assets/index.html) +
  - herramientas/web_iphone/boot.js      (en <head>: código de ingreso, fotos en IndexedDB, service worker)
  - herramientas/fuente/web_iphone.js    (bloque justo antes de initV7(): cuestionario, rutina propia, tutorial, iPhone)
  - sw.js, manifest.webmanifest e íconos.
El script principal deja de ser una función que se llama sola: queda en window.__mpStart y boot.js la llama
cuando el código es válido.

Uso:  python3 herramientas/web_iphone.py [--base 8.6.29]
Luego: git add web && git commit && git push → el workflow "Publicar web iPhone" la sube a GitHub Pages.
"""
import argparse, hashlib, io, json, os, re, shutil, sys, zipfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H = os.path.join(RAIZ, 'herramientas')
SRC = os.path.join(H, 'web_iphone')
SALIDA = os.path.join(RAIZ, 'web')
URL_WEB = 'https://jaiderrico.github.io/APP_GYM/'


def vnum(v):
    return tuple(int(x) for x in v.split('.'))


def base_libre(v=None):
    if not v:
        vs = [d[1:] for d in os.listdir(os.path.join(RAIZ, 'publica')) if re.match(r'^v\d+\.\d+\.\d+$', d)]
        v = max(vs, key=vnum)
    apk = os.path.join(RAIZ, 'publica', 'v' + v, f'MiProgreso_Libre_v{v}.apk')
    with zipfile.ZipFile(apk) as z:
        return v, z.read('assets/index.html').decode('utf-8')


def rep(t, a, b, n=1):
    c = t.count(a)
    if c != n:
        sys.exit(f'No encontré exactamente {n} vez/veces el texto (hay {c}): {a[:80]!r}')
    return t.replace(a, b)


def armar(t, v):
    leer = lambda p: open(p, encoding='utf-8').read()
    boot = leer(os.path.join(SRC, 'boot.js'))
    bloque = leer(os.path.join(H, 'fuente', 'web_iphone.js'))
    # 1) Script principal: se arranca desde boot.js (después del código de ingreso)
    t = rep(t, '<script>\n(() => {\n  const KEY=', '<script>\nwindow.__mpStart=() => {\n  const KEY=')
    t = rep(t, '  if(!backupVersions().length)saveBackupVersion("Antes de usar v7.1");\n})();\n</script>',
            '  if(!backupVersions().length)saveBackupVersion("Antes de usar v7.1");\n};\n</script>')
    # 2) Bloque iPhone justo antes del último initV7();
    i = t.rfind('\n  initV7();\n')
    if i < 0:
        sys.exit('No encontré initV7();')
    t = t[:i] + '\n' + bloque.rstrip() + '\n' + t[i:]
    # 3) <head>: título, íconos, arranque
    t = rep(t, '<title>Mi Progreso Libre</title>', '<title>Mi Progreso</title>')
    t = rep(t, '<link rel="apple-touch-icon" href="./icon-192.png">',
            '<link rel="apple-touch-icon" href="./apple-touch-icon.png">\n  <meta name="apple-mobile-web-app-title" content="Mi Progreso">\n'
            '  <script>\n' + boot.rstrip() + '\n  </script>')
    # Pantalla mientras arranca (boot.js la quita)
    t = rep(t, '<body>', '<body>\n<div id="mpWebBoot" style="position:fixed;inset:0;z-index:2147482000;background:#101512"></div>')
    # 4) Compartir: enlace de la web además del de Android
    t = rep(t, 'Descárgala aquí (Android):\\n${V85_PUBLIC_URL}`',
            'Android:\\n${V85_PUBLIC_URL}\\n\\niPhone (ábrela en Safari y toca Compartir → Agregar a inicio):\\n' + URL_WEB + '`')
    # 5b) Descansos libres desde el arranque (el mínimo de 3/4 min es solo de la app de Jaider). Tiene que ir en la regla
    #     original: rebuildRoutines → normalizeRoutineRests la usa al iniciar y escribe el resultado en las rutinas guardadas.
    t = rep(t, "function restRule(name,requested=0){if(/pantorrilla/i.test(name||''))return 120;if(/\\bprensa\\b|peso muerto rumano/i.test(name||''))return Math.max(240,Number(requested)||0);return Math.max(180,Number(requested)||0)}",
            "function restRule(name,requested=0){const r=Number(requested)||0;if(r>=15)return r;if(/pantorrilla/i.test(name||''))return 120;if(/\\bprensa\\b|peso muerto rumano/i.test(name||''))return 240;return 180}")
    # 5) Ya no registra el SW en "load" (boot.js lo hace antes)
    t = rep(t, "if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));", '')
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', help='versión de la libre a usar (por defecto la más nueva en publica/)')
    a = ap.parse_args()
    v, t = base_libre(a.base)
    html = armar(t, v)
    if os.path.isdir(SALIDA):
        shutil.rmtree(SALIDA)
    os.makedirs(SALIDA)
    with open(os.path.join(SALIDA, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    for n in os.listdir(SRC):
        if n.endswith('.png') or n == 'manifest.webmanifest':
            shutil.copy(os.path.join(SRC, n), os.path.join(SALIDA, n))
    huella = hashlib.sha256(html.encode('utf-8')).hexdigest()[:12]
    sw = open(os.path.join(SRC, 'sw.js'), encoding='utf-8').read().replace('__VERSION__', f'{v}-{huella}')
    with open(os.path.join(SALIDA, 'sw.js'), 'w', encoding='utf-8') as f:
        f.write(sw)
    open(os.path.join(SALIDA, '.nojekyll'), 'w').close()
    json.dump({'base': v, 'huella': huella}, open(os.path.join(SALIDA, 'version.json'), 'w'))
    print(f'web/ lista (base libre {v}, {huella}). Se publica en {URL_WEB}')


if __name__ == '__main__':
    main()
