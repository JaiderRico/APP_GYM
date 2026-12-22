package com.jaider.gimnasio;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.SystemClock;
import android.view.KeyEvent;

/**
 * Funciones nativas nuevas (v8.4.18) a las que la página llega por NativeStore.savePhoto(clave, valor):
 *  - "__media__"      : controla la música que esté sonando en el teléfono (Spotify, YouTube Music…)
 *                       valor: "toggle" | "next" | "prev" | "play" | "pause" | "active" (¿suena algo?)
 *                       8.7.26: "volup" | "voldown" | "vol:N" (¿volumen >= N %?) | "find:<paquete>:<texto>" | "open:<paquete>:<uri>"
 *  - "__widget_pin__" : con valor "q:<tipo>" pide a Android fijar un widget de acceso rápido.
 *  - "__pip__" (8.5.0): ventana flotante (picture-in-picture). Valores en Pip.java:
 *                       "supported" | "enter" | "enter:9:16" | "auto:1" | "auto:0" | "active".
 *  - "__speak__" (8.6.19): leer en voz alta la siguiente serie al terminar el descanso (Speak.java).
 */
public final class Ext2 {
    private Ext2() { }

    public static boolean handles(String key, String value) {
        if ("__media__".equals(key) || "__pip__".equals(key) || Speak.handles(key)) return true;
        return "__widget_pin__".equals(key) && value != null && value.startsWith("q:");
    }

    public static boolean hook(Context ctx, String key, String value) {
        try {
            if ("__media__".equals(key)) return media(ctx, value);
            if ("__pip__".equals(key)) return Pip.handle(ctx, value);
            if (Speak.handles(key)) return Speak.hook(ctx, value);
            if ("__widget_pin__".equals(key)) return QuickWidget.requestPin(ctx, value.substring(2));
        } catch (Throwable ignored) { }
        return false;
    }

    static boolean media(Context ctx, String what) {
        AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return false;
        if ("active".equals(what)) return am.isMusicActive();
        int st = AudioManager.STREAM_MUSIC;
        if ("volup".equals(what)) { am.adjustStreamVolume(st, AudioManager.ADJUST_RAISE, 0); return true; }
        if ("voldown".equals(what)) { am.adjustStreamVolume(st, AudioManager.ADJUST_LOWER, 0); return true; }
        if (what != null && what.startsWith("vol:")) {
            return am.getStreamVolume(st) * 100 >= Integer.parseInt(what.substring(4)) * am.getStreamMaxVolume(st);
        }
        if (what != null && (what.startsWith("find:") || what.startsWith("open:"))) return launch(ctx, what);
        int code;
        if ("next".equals(what)) code = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if ("prev".equals(what)) code = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
        else if ("play".equals(what)) code = KeyEvent.KEYCODE_MEDIA_PLAY;
        else if ("pause".equals(what)) code = KeyEvent.KEYCODE_MEDIA_PAUSE;
        else code = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        long t = SystemClock.uptimeMillis();
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_DOWN, code, 0));
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_UP, code, 0));
        return true;
    }

    /** Abre un enlace en la app de musica, o le pide que busque y reproduzca. false = no se pudo (la pagina abre el enlace web). */
    static boolean launch(Context ctx, String what) {
        int k = what.indexOf(':', 5);
        if (k < 0) return false;
        String pkg = what.substring(5, k), arg = what.substring(k + 1);
        if (!"com.spotify.music".equals(pkg) && !"com.google.android.apps.youtube.music".equals(pkg)) return false;
        Intent i;
        if (what.startsWith("open:")) {
            if (!arg.startsWith("https://") && !arg.startsWith("spotify:")) return false;
            i = new Intent(Intent.ACTION_VIEW, Uri.parse(arg));
        } else {
            i = new Intent("android.media.action.MEDIA_PLAY_FROM_SEARCH");
            i.putExtra("android.intent.extra.focus", "vnd.android.cursor.item/*");
            i.putExtra("query", arg);
        }
        i.setPackage(pkg);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
        return true;
    }
}
