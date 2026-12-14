package com.jaider.gimnasio;

import android.accessibilityservice.AccessibilityService;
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
 * Tapa el teléfono mientras dura el modo sueño. Solo mira qué app está adelante (no lee la pantalla).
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
    private long graceUntil, idleSince, checkedAt;
    private boolean checking;
    private View overlay;
    private TextView clock, info;
    private BroadcastReceiver receiver;

    private final Runnable tick = new Runnable() {
        public void run() { update(); }
    };

    protected void onServiceConnected() {
        instance = this;
        receiver = new BroadcastReceiver() {
            public void onReceive(Context c, Intent i) {
                if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) allowedApp = false;
                idleSince = SystemClock.elapsedRealtime();
                update();
            }
        };
        IntentFilter f = new IntentFilter();
        f.addAction(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_USER_PRESENT);
        registerReceiver(receiver, f);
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
        instance = null;
    }

    public void onInterrupt() { }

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
        ignored = new HashSet<String>();
        ignored.add("android");
        ignored.add("com.android.systemui");
        ignored.add(getPackageName());
        try {
            for (InputMethodInfo m : ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).getInputMethodList())
                ignored.add(m.getPackageName());
        } catch (Throwable ignoredError) { }
    }

    public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED || e.getPackageName() == null) return;
        String p = e.getPackageName().toString();
        if (ignored.contains(p)) return;
        boolean ok = allowed.contains(p);
        if (!ok && SystemClock.elapsedRealtime() < graceUntil) return;
        allowedApp = ok;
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
        long t = SystemClock.elapsedRealtime();
        if (checking || (checkedAt != 0 && t - checkedAt < 60000) || !Sleep.inWindow(this, now)) return;
        checking = true;
        checkedAt = t;
        Sleep.locate(this, new Sleep.Found() {
            public void on(Location l) {
                checking = false;
                if (instance == null || !Sleep.auto(SleepService.this) || !Sleep.inWindow(SleepService.this, System.currentTimeMillis())) return;
                if (l == null) { Sleep.last = "sinubicacion"; return; }
                boolean home = SleepLogic.atHome(Sleep.distance(SleepService.this, l), l.getAccuracy());
                Sleep.last = home ? "casa" : "fuera";
                if (home) Sleep.start(SleepService.this, false, true);
            }
        });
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
        String why = Sleep.prefs(this).getBoolean("test", false) ? "Es una prueba"
                : Math.abs(Sleep.nextAlarm(this) - SleepLogic.BEFORE_ALARM - until) < 2000 ? "Justo antes de tu alarma"
                : "Cumples las 8 horas";
        info.setText("Suelta el teléfono y duerme.\n\nSe desbloquea a las " + hour(until)
                + "\nFaltan " + (min >= 60 ? (min / 60) + " h " : "") + (min % 60) + " min · " + why);
        if (SystemClock.elapsedRealtime() - idleSince > IDLE_LOCK) lock();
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
        box.setBackgroundColor(Color.rgb(5, 8, 12));
        box.setPadding(dp(28), dp(40), dp(28), dp(40));
        text(box, "😴", 46, Color.WHITE);
        clock = text(box, "", 48, Color.rgb(230, 236, 245));
        info = text(box, "", 16, Color.rgb(150, 160, 176));
        button(box, "Apagar la pantalla", true, new View.OnClickListener() {
            public void onClick(View v) { lock(); }
        });
        button(box, "📞 Llamar", false, new View.OnClickListener() {
            public void onClick(View v) { leave(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:"))); }
        });
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.OPAQUE);
        ((WindowManager) getSystemService(WINDOW_SERVICE)).addView(box, lp);
        overlay = box;
        idleSince = SystemClock.elapsedRealtime();
    }

    /** Sale de la capa solo para llamar. No hay otra salida antes de la hora. */
    private void leave(Intent i) {
        try {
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
        bg.setColor(main ? Color.rgb(74, 222, 128) : Color.rgb(24, 31, 42));
        b.setBackground(bg);
        b.setOnClickListener(click);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52));
        lp.topMargin = dp(10);
        box.addView(b, lp);
        return b;
    }
}
