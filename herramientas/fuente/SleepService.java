package com.jaider.gimnasio;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.location.Location;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.AlarmClock;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.view.inputmethod.InputMethodInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Tapa el teléfono mientras dura el modo sueño. Solo mira qué apps tienen ventana abierta (el nombre del paquete); no lee lo que dice la pantalla.
 * 8.7.24: en la capa solo quedan Llamar, WhatsApp, Spotify y la salida con códigos. Dentro de esas apps, abrir la barra lateral, una ventana
 * flotante o la pantalla dividida con otra app vuelve a la capa ({@link #foreign}).
 * Nunca tapa la pantalla de bloqueo, las llamadas ni el reloj, y termina 1 min antes de la alarma.
 */
public class SleepService extends AccessibilityService {
    static SleepService instance;

    private static final int LOCK_SCREEN = 8;          // GLOBAL_ACTION_LOCK_SCREEN (Android 9+)
    private static final long IDLE_LOCK = 30000L;      // si se queda mirando la capa, apaga la pantalla

    private final Handler handler = new Handler(Looper.getMainLooper());
    private Set<String> allowed = new HashSet<String>();
    private Set<String> ignored = new HashSet<String>();
    private boolean allowedApp;
    // 8.7.25: la app a la que se salió desde la capa (WhatsApp o Spotify). Solo esa vale: abrirla desde la barra lateral no quita el bloqueo.
    private String session = "";
    private Set<String> launchers = new HashSet<String>();
    private final Set<String> intruders = new HashSet<String>();   // paquetes que ya abrieron algo encima (la barra lateral)
    private long holdUntil;
    private long graceUntil, idleSince, checkedAt;
    private boolean checking;
    private View overlay;
    private TextView clock, info, exitTitle, exitCode;
    private View barDone, barLeft;
    private LinearLayout main, exit;
    private final Button[] keys = new Button[10];
    private ExitCode code;
    private BroadcastReceiver receiver, postReceiver;

    private final Runnable tick = new Runnable() {
        public void run() { update(); }
    };

    protected void onServiceConnected() {
        instance = this;
        receiver = new BroadcastReceiver() {
            public void onReceive(Context c, Intent i) {
                if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) { allowedApp = false; session = ""; }
                idleSince = SystemClock.elapsedRealtime();
                update();
            }
        };
        IntentFilter f = new IntentFilter();
        f.addAction(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_USER_PRESENT);
        registerReceiver(receiver, f);
        // 8.6.95: botones «Posponer» del aviso (solo esta app puede mandarlos).
        postReceiver = new BroadcastReceiver() {
            public void onReceive(Context c, Intent i) {
                String a = i.getAction();
                if (Sleep.PAUSE_ACTION.equals(a)) { Sleep.pause(SleepService.this); return; }   // 8.7.17
                if (Sleep.NOW_ACTION.equals(a)) { Sleep.resume(SleepService.this); return; }
                int m = i.getIntExtra("min", 0);
                if (m == 5 || m == 10) Sleep.postpone(SleepService.this, m);
            }
        };
        IntentFilter pf = new IntentFilter(Sleep.POST_ACTION);
        pf.addAction(Sleep.PAUSE_ACTION);
        pf.addAction(Sleep.NOW_ACTION);
        try {
            if (android.os.Build.VERSION.SDK_INT >= 33)
                Context.class.getMethod("registerReceiver", BroadcastReceiver.class, IntentFilter.class, int.class)
                        .invoke(this, postReceiver, pf, 4); // RECEIVER_NOT_EXPORTED
            else registerReceiver(postReceiver, pf);
        } catch (Throwable e) { postReceiver = null; }
        try {
            AccessibilityServiceInfo si = getServiceInfo();
            si.eventTypes |= AccessibilityEvent.TYPE_WINDOWS_CHANGED;
            si.flags |= AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS;
            setServiceInfo(si);
        } catch (Throwable ignoredError) { }
        lists();
        update();
    }

    public boolean onUnbind(Intent intent) { end(); return super.onUnbind(intent); }

    public void onDestroy() { end(); super.onDestroy(); }

    private void end() {
        handler.removeCallbacks(tick);
        hide();
        if (receiver != null) try { unregisterReceiver(receiver); } catch (Throwable ignoredError) { }
        receiver = null;
        if (postReceiver != null) try { unregisterReceiver(postReceiver); } catch (Throwable ignoredError) { }
        postReceiver = null;
        instance = null;
    }

    public void onInterrupt() { }

    /** ¿El permiso ya deja ver qué apps hay abiertas? (a quien lo dio antes de 8.7.24 puede tocarle apagarlo y prenderlo) */
    static boolean sees() {
        try { return instance != null && (instance.getServiceInfo().getCapabilities() & 1) != 0 && !instance.getWindows().isEmpty(); }
        catch (Throwable e) { return false; }
    }

    /** Se llama desde el hilo de la página: todo lo de la capa debe correr en el hilo principal. */
    void begin() {
        handler.post(new Runnable() {
            public void run() { restart(); }
        });
    }

    private void restart() {
        lists();
        allowedApp = false;
        graceUntil = 0;
        checkedAt = 0;
        idleSince = SystemClock.elapsedRealtime();
        update();
    }

    private void lists() {
        allowed = Sleep.allowed(this);
        launchers = new HashSet<String>();
        try {
            for (android.content.pm.ResolveInfo i : getPackageManager().queryIntentActivities(
                    new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)) launchers.add(i.activityInfo.packageName);
            android.content.pm.ResolveInfo h = getPackageManager().resolveActivity(
                    new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0);
            if (h != null) launchers.add(h.activityInfo.packageName);
        } catch (Throwable ignoredError) { }
        ignored = new HashSet<String>();
        ignored.add("android");
        ignored.add("com.android.systemui");
        ignored.add(getPackageName());
        try {
            for (InputMethodInfo m : ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).getInputMethodList())
                ignored.add(m.getPackageName());
        } catch (Throwable ignoredError) { }
    }

    /** Ventanas de sistema de otras apps que ya estaban con la capa puesta (gestos del teléfono, burbujas…): esas no cuentan. */
    private final Set<String> usual = new HashSet<String>();

    private void remember() {
        usual.clear();
        try {
            android.graphics.Rect r = new android.graphics.Rect();
            for (AccessibilityWindowInfo w : getWindows()) {
                AccessibilityNodeInfo n = w.getRoot();
                if (n == null) continue;
                w.getBoundsInScreen(r);
                if (w.getType() != 1 && !intruders.contains(String.valueOf(n.getPackageName()))) usual.add(n.getPackageName() + "|" + r.width() + "x" + r.height());
                n.recycle();
            }
        } catch (Throwable ignoredError) { }
    }

    /** ¿Esta app puede estar a la vista ahora? Reloj, teléfono y alarma siempre; WhatsApp y Spotify solo la que se abrió desde la capa. */
    private boolean pass(String p) {
        return SleepLogic.pass(allowed.contains(p), Sleep.chosen(p), p.equals(session), launchers.contains(p),
                SystemClock.elapsedRealtime() < graceUntil);
    }

    /** ¿Hay otra app a la vista además de la permitida? (barra lateral abierta, ventana flotante, pantalla dividida) */
    private boolean foreign() {
        boolean found = false, small = false, full = false;
        try {
            android.util.DisplayMetrics m = new android.util.DisplayMetrics();
            ((WindowManager) getSystemService(WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(m);
            android.graphics.Rect r = new android.graphics.Rect();
            for (AccessibilityWindowInfo w : getWindows()) {
                AccessibilityNodeInfo n = w.getRoot();
                if (n == null || n.getPackageName() == null) continue;
                String p = n.getPackageName().toString();
                w.getBoundsInScreen(r);
                if (w.getType() == 1 && p.equals(session)) {
                    if (SleepLogic.fills(r.width(), r.height(), m.widthPixels, m.heightPixels)) full = true; else small = true;
                }
                boolean ok = pass(p) || ignored.contains(p) || (w.getType() != 1 && usual.contains(p + "|" + r.width() + "x" + r.height()));
                n.recycle();
                if (SleepLogic.foreign(w.getType(), ok, r.width(), r.height(), m.widthPixels, m.heightPixels)) {
                    found = true;
                    if (w.getType() != 1) intruders.add(p);
                }
            }
        } catch (Throwable ignoredError) { }
        // La app elegida en miniatura o en media pantalla deja ver otras: tampoco vale (los cuadros de diálogo no cuentan: su app sigue llena).
        return found || (small && !full && SystemClock.elapsedRealtime() > graceUntil);
    }

    /** Vuelve a la capa: «atrás» cierra la barra lateral, «inicio» saca la otra app, y la capa sale un instante después. */
    private void kick() {
        allowedApp = false;
        session = "";
        graceUntil = 0;
        holdUntil = SystemClock.elapsedRealtime() + 350;
        performGlobalAction(GLOBAL_ACTION_BACK);
        handler.postDelayed(new Runnable() {
            public void run() { if (Sleep.prefs(SleepService.this).getLong("until", 0) > 0) performGlobalAction(GLOBAL_ACTION_HOME); }
        }, 150);
        handler.removeCallbacks(tick);
        handler.postDelayed(tick, 360);
    }

    public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e.getEventType() == AccessibilityEvent.TYPE_WINDOWS_CHANGED) {
            if (allowedApp && Sleep.prefs(this).getLong("until", 0) > 0) update();
            return;
        }
        if (e.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED || e.getPackageName() == null) return;
        String p = e.getPackageName().toString();
        if (ignored.contains(p)) return;
        if (Sleep.prefs(this).getLong("until", 0) > 0) {
            if (launchers.contains(p) && SystemClock.elapsedRealtime() < graceUntil) return;
            boolean free = allowed.contains(p) && !Sleep.chosen(p);       // reloj, alarma y llamadas: siempre
            if (free) allowedApp = true;
            else if (!pass(p)) {
                if (allowedApp && overlay == null && !launchers.contains(p)) { kick(); return; }
                allowedApp = false;
                session = "";
            }
        } else allowedApp = false;
        if (Sleep.prefs(this).getLong("until", 0) > 0 || Sleep.auto(this)) update();
    }

    /** Se llama cada segundo con la pantalla encendida y en cada cambio. */
    private void update() {
        handler.removeCallbacks(tick);
        try {
            long now = System.currentTimeMillis();
            long start = Sleep.prefs(this).getLong("start", 0), until = Sleep.prefs(this).getLong("until", 0);
            if (until == 0) { hide(); watch(now); return; }
            long capped = SleepLogic.cap(until, Sleep.nextAlarm(this), now);
            if (capped != until) { until = capped; Sleep.prefs(this).edit().putLong("until", until).commit(); }
            if (!SleepLogic.active(now, start, until)) { Sleep.clear(this); hide(); watch(now); return; }
            boolean screen = ((PowerManager) getSystemService(POWER_SERVICE)).isInteractive();
            boolean keyguard = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isKeyguardLocked();
            int mode = ((AudioManager) getSystemService(AUDIO_SERVICE)).getMode();
            boolean call = mode == AudioManager.MODE_RINGTONE || mode == AudioManager.MODE_IN_CALL
                    || mode == AudioManager.MODE_IN_COMMUNICATION;
            if (SystemClock.elapsedRealtime() < holdUntil) { handler.postDelayed(tick, 100); return; }
            if (allowedApp && screen && !keyguard && !call && foreign()) { kick(); return; }
            if (SleepLogic.cover(true, screen, keyguard, call, allowedApp)) {
                if (overlay == null) show();
                paint(now, until);
            } else {
                hide();
            }
            if (screen && Sleep.prefs(this).getBoolean("auto", false)) leaving();
            if (screen) handler.postDelayed(tick, 1000);
        } catch (Throwable ignoredError) {
            hide();                                    // ante cualquier error, el teléfono queda libre
        }
    }

    private boolean screenOn() { return ((PowerManager) getSystemService(POWER_SERVICE)).isInteractive(); }

    /** Sin bloqueo activo: con la pantalla encendida revisa cada 30 s si ya toca y si está en la casa. */
    private void watch(long now) {
        if (!Sleep.auto(this) || !screenOn()) return;
        handler.postDelayed(tick, 30000);
        Sleep.pauseTidy(this, now);
        if (Sleep.paused(this, now)) return;              // 8.7.17: suspendido hasta «Ya me voy a dormir»
        long t = SystemClock.elapsedRealtime();
        if (checking || (checkedAt != 0 && t - checkedAt < 60000)) return;
        if (warnSoon(now, t)) return;
        if (!Sleep.inWindow(this, now)) return;
        checking = true;
        checkedAt = t;
        Sleep.locate(this, new Sleep.Found() {
            public void on(Location l) {
                checking = false;
                if (instance == null || !Sleep.auto(SleepService.this) || !Sleep.inWindow(SleepService.this, System.currentTimeMillis())) return;
                if (l == null) { Sleep.last = "sinubicacion"; return; }
                boolean home = SleepLogic.atHome(Sleep.distance(SleepService.this, l), l.getAccuracy());
                Sleep.last = home ? "casa" : "fuera";
                if (!home && SleepLogic.away(Sleep.distance(SleepService.this, l), l.getAccuracy())) Sleep.leftHome(SleepService.this);
                if (home && Sleep.arrivalHold(SleepService.this, System.currentTimeMillis())) return;   // 8.7.17: 10 min libres al llegar
                if (home) Sleep.start(SleepService.this, false, true);
            }
        });
    }

    /** 8.6.95: faltan pocos minutos para el automático → aviso (una vez por hora de inicio), solo si está en la casa. */
    private boolean warnSoon(long now, long t) {
        if (now <= Sleep.config(this).getLong("skip", 0)) return false;
        if (Sleep.paused(this, now)) return false;
        long alarm = Sleep.nextAlarm(this);
        final long start = SleepLogic.autoStart(alarm, Sleep.postUntil(this, alarm), Sleep.span(this));
        if (!SleepLogic.warnWindow(now, alarm, Sleep.hourOf(alarm), start, Sleep.lead(this) * 60000L)) return false;
        if (Sleep.config(this).getLong("warned", 0) == start) return true;
        checking = true;
        checkedAt = t;
        Sleep.locate(this, new Sleep.Found() {
            public void on(Location l) {
                checking = false;
                if (instance == null || l == null || !Sleep.auto(SleepService.this)) return;
                if (!SleepLogic.atHome(Sleep.distance(SleepService.this, l), l.getAccuracy())) return;
                Sleep.config(SleepService.this).edit().putLong("warned", start).commit();
                Sleep.warn(SleepService.this, start, false);
            }
        });
        return true;
    }

    /** Bloqueo automático activo: si de verdad salió de la casa (400 m o más), se libera. */
    private void leaving() {
        long t = SystemClock.elapsedRealtime();
        if (checking || t - checkedAt < 5 * 60000L) return;
        checking = true;
        checkedAt = t;
        Sleep.locate(this, new Sleep.Found() {
            public void on(Location l) {
                checking = false;
                if (instance == null || l == null || !Sleep.prefs(SleepService.this).getBoolean("auto", false)) return;
                if (SleepLogic.away(Sleep.distance(SleepService.this, l), l.getAccuracy())) {
                    Sleep.clear(SleepService.this);
                    Sleep.last = "fuera";
                    update();
                }
            }
        });
    }

    private void paint(long now, long until) {
        clock.setText(hour(now));
        long min = (until - now + 59999) / 60000;
        String why = Sleep.prefs(this).getBoolean("test", false) ? "es una prueba"
                : Math.abs(Sleep.nextAlarm(this) - SleepLogic.BEFORE_ALARM - until) < 2000 ? "justo antes de tu alarma"
                : "cumples las " + Sleep.hours(this) + " horas";
        info.setText("Se desbloquea a las " + hour(until) + "\nFaltan " + (min >= 60 ? (min / 60) + " h " : "") + (min % 60) + " min · " + why);
        long from = Sleep.prefs(this).getLong("start", now);
        float done = until > from ? Math.max(0f, Math.min(1f, (now - from) / (float) (until - from))) : 0f;
        ((LinearLayout.LayoutParams) barDone.getLayoutParams()).weight = done;
        ((LinearLayout.LayoutParams) barLeft.getLayoutParams()).weight = 1f - done;
        barDone.requestLayout();
        if (SystemClock.elapsedRealtime() - idleSince > (code == null ? IDLE_LOCK : 2 * IDLE_LOCK)) lock();
    }

    private void lock() {
        idleSince = SystemClock.elapsedRealtime();
        if (android.os.Build.VERSION.SDK_INT >= 28) performGlobalAction(LOCK_SCREEN);
    }

    private String hour(long ms) { return new SimpleDateFormat("h:mm a", new Locale("es", "CO")).format(new Date(ms)); }

    private void show() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{Color.rgb(22, 29, 54), Color.rgb(10, 13, 26), Color.rgb(5, 7, 12)}));
        box.setPadding(dp(28), dp(20), dp(28), dp(20));
        LinearLayout root = box;
        main = panel(root);
        exit = panel(root);
        exit.setVisibility(View.GONE);
        box = main;
        // 8.7.24: hora grande, cuánto falta con una barra, las apps permitidas con su ícono y, al final, la salida.
        clock = text(box, "", 68, Color.rgb(238, 242, 250));
        clock.setTypeface(android.graphics.Typeface.create("sans-serif-light", 0));
        clock.setPadding(0, 0, 0, 0);
        info = text(box, "", 16, Color.rgb(158, 170, 192));
        info.setPadding(0, dp(4), 0, dp(18));
        LinearLayout track = new LinearLayout(this);
        track.setBackground(round(Color.rgb(30, 38, 58), 4));
        barDone = new View(this);
        barDone.setBackground(round(Color.rgb(122, 146, 235), 4));
        barLeft = new View(this);
        track.addView(barDone, new LinearLayout.LayoutParams(0, dp(6), 0f));
        track.addView(barLeft, new LinearLayout.LayoutParams(0, dp(6), 1f));
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(dp(220), dp(6));
        tp.bottomMargin = dp(40);
        box.addView(track, tp);
        LinearLayout apps = new LinearLayout(this);
        apps.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams ap = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        ap.bottomMargin = dp(36);
        box.addView(apps, ap);
        app(apps, "Llamar", null, new Intent(Intent.ACTION_DIAL, Uri.parse("tel:")));
        for (String wp : Sleep.WHATSAPP)
            app(apps, wp.endsWith("w4b") ? "Business" : "WhatsApp", wp, getPackageManager().getLaunchIntentForPackage(wp));
        app(apps, "Spotify", Sleep.SPOTIFY, getPackageManager().getLaunchIntentForPackage(Sleep.SPOTIFY));
        button(box, "Apagar la pantalla", true, new View.OnClickListener() {
            public void onClick(View v) { lock(); }
        });
        TextView need = text(box, "Necesito el teléfono de verdad", 14, Color.rgb(128, 140, 162));
        need.setPadding(dp(16), dp(20), dp(16), dp(16));
        need.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { askExit(); }
        });
        buildExit();
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.OPAQUE);
        ((WindowManager) getSystemService(WINDOW_SERVICE)).addView(root, lp);
        overlay = root;
        idleSince = SystemClock.elapsedRealtime();
    }

    private GradientDrawable round(int color, int radius) {
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(dp(radius));
        g.setColor(color);
        return g;
    }

    /** Una app permitida: su ícono y su nombre. Si no está instalada, no sale. */
    private void app(LinearLayout row, String name, String pkg, final Intent open) {
        if (open == null) return;
        LinearLayout cell = new LinearLayout(this);
        cell.setOrientation(LinearLayout.VERTICAL);
        cell.setGravity(Gravity.CENTER);
        cell.setContentDescription(name);
        cell.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { leave(open); }
        });
        android.widget.ImageView icon = new android.widget.ImageView(this);
        try {
            if (pkg == null) pkg = open.resolveActivity(getPackageManager()).getPackageName();
            icon.setImageDrawable(getPackageManager().getApplicationIcon(pkg));
        } catch (Throwable e) { icon.setImageResource(android.R.drawable.ic_menu_call); }
        cell.addView(icon, new LinearLayout.LayoutParams(dp(56), dp(56)));
        TextView t = text(cell, name, 13, Color.rgb(200, 208, 222));
        t.setPadding(0, dp(8), 0, 0);
        row.addView(cell, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
    }

    private LinearLayout panel(LinearLayout root) {
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setGravity(Gravity.CENTER);
        root.addView(p, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return p;
    }

    private void buildExit() {
        exitTitle = text(exit, "", 15, Color.rgb(150, 160, 176));
        exitCode = text(exit, "", 30, Color.WHITE);
        exitCode.setTypeface(android.graphics.Typeface.MONOSPACE);
        LinearLayout row = null;
        for (int i = 0; i < 10; i++) {
            if (i % 3 == 0 || i == 9) {
                row = new LinearLayout(this);
                row.setGravity(Gravity.CENTER);
                exit.addView(row);
            }
            final Button k = new Button(this);
            k.setTextSize(22);
            k.setTextColor(Color.rgb(230, 236, 245));
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(14));
            bg.setColor(Color.rgb(30, 38, 58));
            k.setBackground(bg);
            k.setOnClickListener(new View.OnClickListener() {
                public void onClick(View v) { press(k.getText().charAt(0)); }
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(84), dp(54));
            lp.setMargins(dp(4), dp(4), dp(4), dp(4));
            row.addView(k, lp);
            keys[i] = k;
        }
        button(exit, "Mejor me duermo", true, new View.OnClickListener() {
            public void onClick(View v) { closeExit(); }
        });
    }

    private void askExit() {
        code = new ExitCode(Sleep.prefs(this).getBoolean("test", false) ? ExitCode.TEST_GROUPS : ExitCode.GROUPS);
        main.setVisibility(View.GONE);
        exit.setVisibility(View.VISIBLE);
        idleSince = SystemClock.elapsedRealtime();
        paintExit();
    }

    private void closeExit() {
        code = null;
        exit.setVisibility(View.GONE);
        main.setVisibility(View.VISIBLE);
        idleSince = SystemClock.elapsedRealtime();
    }

    private void press(char digit) {
        if (code == null) return;
        idleSince = SystemClock.elapsedRealtime();
        if (code.key(digit)) {
            Sleep.release(this);
            update();
        } else {
            paintExit();
        }
    }

    private void paintExit() {
        exitTitle.setText((code.failed ? "Te equivocaste: perdiste un grupo.\n" : "")
                + "Copia los números. Grupo " + (code.done + 1) + " de " + code.total);
        exitCode.setText(code.code.substring(0, 4) + " " + code.code.substring(4)
                + "\n" + (code.typed + "--------").substring(0, 4) + " " + (code.typed + "--------").substring(4, 8));
        if (code.typed.length() == 0) {
            int[] order = code.keys();
            for (int i = 0; i < 10; i++) keys[i].setText(String.valueOf(order[i]));
        }
    }

    /** Sale de la capa solo para llamar, WhatsApp o Spotify. */
    private void leave(Intent i) {
        try {
            String to = i.getComponent() != null ? i.getComponent().getPackageName() : i.getPackage();
            session = to == null ? "" : to;
            remember();
            Sleep.open(this, i);
            allowedApp = true;
            graceUntil = SystemClock.elapsedRealtime() + 2500;
            update();
        } catch (Throwable ignoredError) { }
    }

    private void hide() {
        if (overlay == null) return;
        try { ((WindowManager) getSystemService(WINDOW_SERVICE)).removeView(overlay); } catch (Throwable ignoredError) { }
        overlay = null;
        code = null;                              // si se apaga la pantalla, la salida empieza de cero
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private TextView text(LinearLayout box, String s, int size, int color) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, 0, 0, dp(14));
        box.addView(t);
        return t;
    }

    private Button button(LinearLayout box, String s, boolean main, View.OnClickListener click) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextSize(16);
        b.setTextColor(main ? Color.rgb(5, 8, 12) : Color.rgb(200, 208, 220));
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(14));
        bg.setColor(main ? Color.rgb(122, 146, 235) : Color.rgb(30, 38, 58));
        b.setBackground(bg);
        b.setOnClickListener(click);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52));
        lp.topMargin = dp(10);
        box.addView(b, lp);
        return b;
    }
}
