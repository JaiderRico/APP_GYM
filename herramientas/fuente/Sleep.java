package com.jaider.gimnasio;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.drawable.Icon;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.AlarmClock;
import android.provider.Settings;
import android.telecom.TelecomManager;

import java.util.Calendar;
import java.util.HashSet;
import java.util.Set;

/**
 * Modo sueño (8.6.90). La página llega por NativeStore:
 *  savePhoto("__sleep__", "start" | "test" | "settings" | "clock" | "appinfo" | "perm" | "home" | "auto:1" | "auto:0")
 *  loadPhoto("__sleep__") → {"ready","enabled","alarm","until","active","perm","bg","home","auto","homeMsg","last"}
 *  Con "auto" (8.6.92) se bloquea solo 8 h antes de la alarma, únicamente si el teléfono está en la casa.
 *  8.6.95: "post:5" | "post:10" pospone (máx. 10 min por noche) y "lead:0|5|10" = aviso N min antes.
 *  8.7.17: "pause:1" suspende el bloqueo automático hasta que se diga "pause:0" («ya me voy a dormir»), sin códigos;
 *          al llegar a casa con el bloqueo ya en curso hay 10 min libres con un aviso.
 */
public final class Sleep {
    private Sleep() { }

    static final String SPOTIFY = "com.spotify.music";
    static final String[] WHATSAPP = {"com.whatsapp", "com.whatsapp.w4b"};   // 8.7.24

    /** WhatsApp o Spotify: se usan solo entrando desde la capa. */
    static boolean chosen(String p) {
        for (String w : WHATSAPP) if (w.equals(p)) return true;
        return SPOTIFY.equals(p);
    }

    static volatile String homeMsg = "", last = "";

    interface Found { void on(Location l); }

    public static boolean handles(String key) { return "__sleep__".equals(key); }

    public static boolean save(Context c, String what) {
        try {
            if ("start".equals(what) || "test".equals(what)) return start(c, "test".equals(what), false);
            if ("pause:1".equals(what)) return pause(c);
            if ("pause:0".equals(what)) return resume(c);
            if ("post:5".equals(what)) return postpone(c, 5);
            if ("post:10".equals(what)) return postpone(c, 10);
            if (what.matches("lead:(0|5|10)")) return config(c).edit().putInt("lead", Integer.parseInt(what.substring(5))).commit();
            if (what.matches("hours:(6|7|8|9|10)")) return config(c).edit().putInt("hours", Integer.parseInt(what.substring(6))).commit();
            if ("perm".equals(what)) return askLocation(c);
            if ("home".equals(what)) return saveHome(c);
            if ("auto:0".equals(what)) return config(c).edit().putBoolean("auto", false).commit();
            if ("auto:1".equals(what)) {
                if (SleepService.instance == null || !hasHome(c) || !fine(c) || !background(c)) return false;
                config(c).edit().putBoolean("auto", true).commit();
                SleepService.instance.begin();
                return true;
            }
            if ("settings".equals(what)) return open(c, new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
            if ("appinfo".equals(what)) return open(c, new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    android.net.Uri.parse("package:" + c.getPackageName())));
            if ("clock".equals(what)) return open(c, new Intent(AlarmClock.ACTION_SHOW_ALARMS));
        } catch (Throwable ignored) { }
        return false;
    }

    public static String load(Context c) {
        try {
            long now = System.currentTimeMillis(), alarm = nextAlarm(c);
            pauseTidy(c, now);
            SharedPreferences p = prefs(c);
            long until = p.getLong("until", 0);
            long active = SleepLogic.active(now, p.getLong("start", 0), until) ? until : 0;
            return "{\"ready\":" + (SleepService.instance != null) + ",\"sees\":" + SleepService.sees() + ",\"enabled\":" + enabled(c)
                    + ",\"alarm\":" + alarm + ",\"until\":" + SleepLogic.until(now, alarm, span(c)) + ",\"hours\":" + hours(c)
                    + ",\"active\":" + active + ",\"perm\":" + fine(c) + ",\"bg\":" + background(c)
                    + ",\"home\":" + hasHome(c) + ",\"auto\":" + auto(c)
                    + ",\"start\":" + SleepLogic.autoStart(alarm, postUntil(c, alarm), span(c)) + ",\"postUsed\":" + postUsed(c, alarm)
                    + ",\"postMax\":" + SleepLogic.POST_MAX + ",\"canPost\":" + canPost(c, now, alarm, 5)
                    + ",\"locked\":" + (active > 0) + ",\"lead\":" + lead(c)
                    + ",\"paused\":" + paused(c, now) + ",\"pauseUntil\":" + config(c).getLong("pauseUntil", 0)
                    + ",\"homeMsg\":\"" + homeMsg + "\",\"last\":\"" + last + "\"}";
        } catch (Throwable e) { return ""; }
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("mp_sleep", Context.MODE_PRIVATE); }

    static boolean start(Context c, boolean test, boolean auto) {
        SleepService s = SleepService.instance;
        if (s == null) return false;           // sin permiso no se guarda nada
        long now = System.currentTimeMillis(), alarm = nextAlarm(c);
        long until = test ? SleepLogic.cap(now + SleepLogic.TEST, alarm, now) : SleepLogic.until(now, alarm, span(c));
        prefs(c).edit().putLong("start", now).putLong("until", until).putBoolean("test", test).putBoolean("auto", auto).commit();
        if (auto) unwarn(c);
        if (!test && !auto) dropPause(c);        // «Bloquear ya» manda sobre una pausa
        s.begin();
        return true;
    }

    static void clear(Context c) { prefs(c).edit().clear().commit(); }

    /** Salida hecha a mano: libre toda esta noche (el automático no vuelve a bloquear hasta pasada esa hora). */
    static void release(Context c) {
        if (!prefs(c).getBoolean("test", false)) config(c).edit().putLong("skip", prefs(c).getLong("until", 0)).commit();
        clear(c);
    }

    // ---------- Bloqueo automático y casa ----------
    static SharedPreferences config(Context c) { return c.getSharedPreferences("mp_sleep_cfg", Context.MODE_PRIVATE); }

    static boolean auto(Context c) { return config(c).getBoolean("auto", false); }

    static boolean hasHome(Context c) { return config(c).contains("lat"); }

    static boolean fine(Context c) {
        return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    static boolean background(Context c) {
        return android.os.Build.VERSION.SDK_INT < 29
                || c.checkSelfPermission("android.permission.ACCESS_BACKGROUND_LOCATION") == PackageManager.PERMISSION_GRANTED;
    }

    static boolean inWindow(Context c, long now) {
        if (now <= config(c).getLong("skip", 0)) return false;
        if (paused(c, now)) return false;
        long alarm = nextAlarm(c);
        return SleepLogic.autoWindow(now, alarm, hourOf(alarm), postUntil(c, alarm), span(c));
    }

    /** 8.6.96: horas de bloqueo elegidas (6 a 10; por defecto 8). */
    static int hours(Context c) { return Math.max(6, Math.min(10, config(c).getInt("hours", 8))); }

    static long span(Context c) { return SleepLogic.span(hours(c)); }

    static int hourOf(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return k.get(Calendar.HOUR_OF_DAY);
    }

    // ---------- 8.6.95: posponer y avisar antes ----------
    static final String POST_ACTION = "com.jaider.gimnasio.SLEEP_POST";
    static final int NOTE_ID = 8695;

    /** Lo pospuesto cuenta solo para la alarma de esta noche. */
    static long postUntil(Context c, long alarm) {
        SharedPreferences p = config(c);
        return alarm > 0 && p.getLong("postFor", 0) == alarm ? p.getLong("postUntil", 0) : 0;
    }

    static long postUsed(Context c, long alarm) {
        SharedPreferences p = config(c);
        return alarm > 0 && p.getLong("postFor", 0) == alarm ? p.getLong("postUsed", 0) : 0;
    }

    /** Minutos de aviso antes de que se bloquee solo (por defecto 10; 0 = sin aviso). */
    static int lead(Context c) { return config(c).getInt("lead", 10); }

    /** ¿Se puede posponer «min» ahora? Solo el automático y antes de que se bloquee. */
    static boolean canPost(Context c, long now, long alarm, int min) {
        if (!SleepLogic.canPost(postUsed(c, alarm), min * 60000L)) return false;
        SharedPreferences p = prefs(c);
        long until = p.getLong("until", 0);
        if (SleepLogic.active(now, p.getLong("start", 0), until)) return false;   // 8.7.24: ya bloqueado no se pospone
        return auto(c) && alarm > now && now < SleepLogic.autoStart(alarm, postUntil(c, alarm), span(c)) + SleepLogic.POST_AFTER_START;
    }

    static boolean postpone(Context c, int min) {
        long now = System.currentTimeMillis(), alarm = nextAlarm(c), add = min * 60000L;
        if (!canPost(c, now, alarm, min)) return false;
        long until = SleepLogic.postpone(now, alarm, postUntil(c, alarm), add, span(c));
        config(c).edit().putLong("postFor", alarm).putLong("postUntil", until)
                .putLong("postUsed", postUsed(c, alarm) + add).putLong("warned", until).commit();
        SharedPreferences p = prefs(c);
        if (p.getLong("until", 0) > 0 && p.getBoolean("auto", false)) clear(c);   // ya bloqueado: queda libre
        last = "pospuesto";
        warn(c, until, true);
        if (SleepService.instance != null) SleepService.instance.begin();
        return true;
    }

    // ---------- 8.7.17: suspender hasta dormir y llegada tarde ----------
    static final String PAUSE_ACTION = "com.jaider.gimnasio.SLEEP_PAUSE";
    static final String NOW_ACTION = "com.jaider.gimnasio.SLEEP_NOW";
    static final int NOTE_PAUSE = 8696, NOTE_ARRIVE = 8697;

    static boolean paused(Context c, long now) { return SleepLogic.paused(now, config(c).getLong("pauseUntil", 0)); }

    /** La pausa se acaba sola cuando pasa la alarma para la que se hizo. */
    static void pauseTidy(Context c, long now) {
        long u = config(c).getLong("pauseUntil", 0);
        if (u > 0 && u <= now) dropPause(c);
    }

    static void dropPause(Context c) {
        config(c).edit().remove("pauseUntil").commit();
        notifyCancel(c, NOTE_PAUSE);
    }

    static void notifyCancel(Context c, int id) {
        try { ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(id); } catch (Throwable ignored) { }
    }

    /** Suspende el bloqueo automático hasta «Ya me voy a dormir» (o hasta la alarma). No pide códigos. */
    static boolean pause(Context c) {
        long now = System.currentTimeMillis(), alarm = nextAlarm(c);
        if (alarm <= now) return false;                       // sin alarma no hay nada que suspender
        // 8.7.24: solo antes de que se bloquee. Ya bloqueado, la única salida son los códigos.
        if (SleepLogic.active(now, prefs(c).getLong("start", 0), prefs(c).getLong("until", 0))) return false;
        config(c).edit().putLong("pauseUntil", alarm).remove("arrAt").commit();
        unwarn(c);
        last = "pausado";
        pauseNote(c, alarm);
        if (SleepService.instance != null) SleepService.instance.begin();
        return true;
    }

    /** «Ya me voy a dormir»: quita la pausa y, si ya toca, bloquea de una hasta la alarma / las horas elegidas. */
    static boolean resume(Context c) {
        dropPause(c);
        config(c).edit().remove("skip").remove("arrAt").commit();
        long now = System.currentTimeMillis(), alarm = nextAlarm(c);
        if (alarm > now && SleepLogic.autoWindow(now, alarm, hourOf(alarm), postUntil(c, alarm), span(c))) {
            if (SleepService.instance == null) return false;
            last = "casa";
            return start(c, false, true);
        }
        if (SleepService.instance != null) SleepService.instance.begin();
        return true;                                          // todavía no toca: se bloqueará solo a su hora
    }

    /** ¿Hay que esperar los minutos libres de la llegada? (primera vez en casa con el bloqueo ya en curso) */
    static boolean arrivalHold(Context c, long now) {
        long alarm = nextAlarm(c), start = SleepLogic.autoStart(alarm, postUntil(c, alarm), span(c));
        SharedPreferences cfg = config(c);
        long arrFor = cfg.getLong("arrFor", 0);
        if (arrFor != start) {
            boolean arr = SleepLogic.arrival(now, start, arrFor);
            cfg.edit().putLong("arrFor", start).putLong("arrAt", arr ? now : 0).commit();
            if (arr) arriveNote(c, now + SleepLogic.ARRIVE_GRACE);
            return arr;
        }
        return SleepLogic.holding(now, cfg.getLong("arrAt", 0));
    }

    /** Si salió de la casa, la próxima vez que llegue vuelve a tener sus minutos libres. */
    static void leftHome(Context c) { config(c).edit().remove("arrFor").remove("arrAt").commit(); }

    static void channel(Context c, String id, String name, String desc, int importance) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Class<?> chc = Class.forName("android.app.NotificationChannel");
            if (nm.getClass().getMethod("getNotificationChannel", String.class).invoke(nm, id) == null) {
                Object o = chc.getConstructor(String.class, CharSequence.class, int.class).newInstance(id, name, importance);
                chc.getMethod("setDescription", String.class).invoke(o, desc);
                nm.getClass().getMethod("createNotificationChannel", chc).invoke(nm, o);
            }
        } catch (Throwable ignored) { }
    }

    static PendingIntent action(Context c, String act, int code) {
        return PendingIntent.getBroadcast(c, code, new Intent(act).setPackage(c.getPackageName()),
                PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000);
    }

    static String hm(long ms) {
        return new java.text.SimpleDateFormat("h:mm a", new java.util.Locale("es", "CO")).format(new java.util.Date(ms));
    }

    /** Aviso fijo mientras está suspendido, con el botón para dormir. */
    static void pauseNote(Context c, long alarm) {
        try {
            String ch = "mp_sleep_v8717p";
            channel(c, ch, "Modo sueño: suspendido", "Recuerda que el bloqueo está suspendido hasta que te vayas a dormir", 2); // LOW
            int icon = c.getApplicationInfo().icon;
            Notification.Builder b = new Notification.Builder(c)
                    .setSmallIcon(icon)
                    .setContentTitle("⏸ Modo sueño suspendido")
                    .setContentText("No se bloquea hasta que toques «Ya me voy a dormir» (o hasta tu alarma de las " + hm(alarm) + ").")
                    .setOngoing(true)
                    .setCategory(Notification.CATEGORY_STATUS);
            try { Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, ch); } catch (Throwable ignored) { }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 8696, open,
                    PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000));
            b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, icon), "😴 Ya me voy a dormir",
                    action(c, NOW_ACTION, 8696)).build());
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(NOTE_PAUSE, b.build());
        } catch (Throwable ignored) { }
    }

    /** Aviso al llegar a casa con el bloqueo ya en curso: se bloquea en 10 min, salvo que lo suspenda. */
    static void arriveNote(Context c, long at) {
        try {
            String ch = "mp_sleep_v8695";
            channel(c, ch, "Modo sueño: aviso antes de bloquear", "Te avisa unos minutos antes de que el teléfono se bloquee para dormir", 4);
            int icon = c.getApplicationInfo().icon;
            Notification.Builder b = new Notification.Builder(c)
                    .setSmallIcon(icon)
                    .setContentTitle("🏠 Llegaste: el teléfono se bloquea a las " + hm(at))
                    .setContentText("Si todavía no te vas a dormir, suspéndelo hasta que lo hagas.")
                    .setAutoCancel(true)
                    .setPriority(Notification.PRIORITY_HIGH)
                    .setCategory(Notification.CATEGORY_REMINDER);
            try { Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, ch); } catch (Throwable ignored) { }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 8697, open,
                    PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000));
            b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, icon), "⏸ Suspender hasta dormir",
                    action(c, PAUSE_ACTION, 8697)).build());
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(NOTE_ARRIVE, b.build());
        } catch (Throwable ignored) { }
    }

    /** Aviso: «se bloquea a las …», con botones para posponer lo que quede. */
    static void warn(Context c, long start, boolean quiet) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            String ch = "mp_sleep_v8695";
            try {
                Class<?> chc = Class.forName("android.app.NotificationChannel");
                if (nm.getClass().getMethod("getNotificationChannel", String.class).invoke(nm, ch) == null) {
                    Object o = chc.getConstructor(String.class, CharSequence.class, int.class)
                            .newInstance(ch, "Modo sueño: aviso antes de bloquear", 4); // IMPORTANCE_HIGH
                    chc.getMethod("setDescription", String.class).invoke(o, "Te avisa unos minutos antes de que el teléfono se bloquee para dormir");
                    nm.getClass().getMethod("createNotificationChannel", chc).invoke(nm, o);
                }
            } catch (Throwable ignored) { }
            long now = System.currentTimeMillis(), alarm = nextAlarm(c);
            long min = Math.max(0, (start - now + 59999) / 60000);
            long left = (SleepLogic.POST_MAX - postUsed(c, alarm)) / 60000;
            int icon = c.getApplicationInfo().icon;
            Notification.Builder b = new Notification.Builder(c)
                    .setSmallIcon(icon)
                    .setContentTitle("😴 El teléfono se bloquea a las " + new java.text.SimpleDateFormat("h:mm a",
                            new java.util.Locale("es", "CO")).format(new java.util.Date(start)))
                    .setContentText(min > 0 ? "En " + min + " min, si estás en la casa." + (left > 0 ? " Puedes posponer " + left + " min más." : " Ya no puedes posponer más.")
                            : "Ya casi." + (left > 0 ? " Puedes posponer " + left + " min." : ""))
                    .setAutoCancel(true)
                    .setOnlyAlertOnce(quiet)
                    .setPriority(Notification.PRIORITY_HIGH)
                    .setCategory(Notification.CATEGORY_REMINDER);
            try { Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, ch); } catch (Throwable ignored) { }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 8695, open,
                    PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000)); // FLAG_IMMUTABLE
            int[] opts = {5, 10};
            for (int m : opts) {
                if (!SleepLogic.canPost(postUsed(c, alarm), m * 60000L)) continue;
                Intent in = new Intent(POST_ACTION).setPackage(c.getPackageName()).putExtra("min", m);
                PendingIntent pi = PendingIntent.getBroadcast(c, 8690 + m, in, PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000);
                b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, icon), "Posponer " + m + " min", pi).build());
            }
            b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, icon), "Suspender hasta dormir",
                    action(c, PAUSE_ACTION, 8698)).build());
            nm.notify(NOTE_ID, b.build());
        } catch (Throwable ignored) { }
    }

    static void unwarn(Context c) {
        notifyCancel(c, NOTE_ID);
        notifyCancel(c, NOTE_ARRIVE);
    }

    static boolean askLocation(Context c) {
        if (!(c instanceof Activity)) return false;
        final Activity a = (Activity) c;
        a.runOnUiThread(new Runnable() {
            public void run() {
                a.requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION}, 7790);
            }
        });
        return true;
    }

    static boolean saveHome(final Context c) {
        if (!fine(c)) return false;
        homeMsg = "buscando";
        locate(c, new Found() {
            public void on(Location l) {
                if (l == null || l.getAccuracy() > 100) { homeMsg = "mal"; return; }
                config(c).edit().putString("lat", String.valueOf(l.getLatitude()))
                        .putString("lon", String.valueOf(l.getLongitude())).commit();
                homeMsg = "ok";
            }
        });
        return true;
    }

    /** Metros hasta la casa. */
    static float distance(Context c, Location l) {
        float[] d = new float[1];
        Location.distanceBetween(Double.parseDouble(config(c).getString("lat", "0")),
                Double.parseDouble(config(c).getString("lon", "0")), l.getLatitude(), l.getLongitude(), d);
        return d[0];
    }

    /** Ubicación actual (una guardada de hace menos de 2 min, o la primera que llegue en 30 s). null = no se supo. */
    static void locate(Context c, final Found found) {
        try {
            final LocationManager lm = (LocationManager) c.getSystemService(Context.LOCATION_SERVICE);
            Location best = null;
            for (String p : lm.getProviders(true)) {
                Location l = lm.getLastKnownLocation(p);
                if (l == null || System.currentTimeMillis() - l.getTime() > 2 * 60000L) continue;
                if (best == null || l.getAccuracy() < best.getAccuracy()) best = l;
            }
            if (best != null && best.getAccuracy() <= 100) { found.on(best); return; }
            final Handler h = new Handler(Looper.getMainLooper());
            final boolean[] done = {false};
            final LocationListener listener = new LocationListener() {
                public void onLocationChanged(Location l) {
                    if (done[0] || l.getAccuracy() > 300) return;
                    done[0] = true;
                    lm.removeUpdates(this);
                    found.on(l);
                }
                public void onStatusChanged(String p, int s, Bundle b) { }
                public void onProviderEnabled(String p) { }
                public void onProviderDisabled(String p) { }
            };
            boolean asked = false;
            for (String p : lm.getProviders(true)) {
                if ("passive".equals(p)) continue;
                lm.requestLocationUpdates(p, 0L, 0f, listener, Looper.getMainLooper());
                asked = true;
            }
            if (!asked) { found.on(null); return; }
            h.postDelayed(new Runnable() {
                public void run() {
                    if (done[0]) return;
                    done[0] = true;
                    lm.removeUpdates(listener);
                    found.on(null);
                }
            }, 30000L);
        } catch (Throwable e) { found.on(null); }
    }

    /** La próxima alarma del reloj (las de esta app, como la del descanso, no cuentan). 0 = ninguna. */
    static long nextAlarm(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            AlarmManager.AlarmClockInfo i = am.getNextAlarmClock();
            if (i == null) return 0;
            PendingIntent show = i.getShowIntent();
            if (show != null && c.getPackageName().equals(show.getCreatorPackage())) return 0;
            return i.getTriggerTime();
        } catch (Throwable e) { return 0; }
    }

    static boolean enabled(Context c) {
        String on = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        return on != null && on.contains(c.getPackageName() + "/");
    }

    /** Apps que nunca se tapan: reloj/alarma, teléfono, WhatsApp y Spotify (pedido de Jaider). */
    static Set<String> allowed(Context c) {
        Set<String> s = new HashSet<String>();
        String[] base = {"com.google.android.deskclock", "com.android.deskclock", "com.sec.android.app.clockpackage",
                "com.oneplus.deskclock", "com.coloros.alarmclock", "com.oplus.alarmclock", "com.huawei.deskclock",
                "com.transsion.deskclock", "com.android.phone", "com.android.server.telecom", "com.android.incallui",
                "com.google.android.dialer", "com.samsung.android.dialer", "com.samsung.android.incallui",
                "com.android.dialer", "com.android.emergency", SPOTIFY};
        for (String b : base) s.add(b);
        for (String b : WHATSAPP) s.add(b);
        try {
            for (ResolveInfo r : c.getPackageManager().queryIntentActivities(new Intent(AlarmClock.ACTION_SHOW_ALARMS), 0))
                s.add(r.activityInfo.packageName);
        } catch (Throwable ignored) { }
        try {
            String d = ((TelecomManager) c.getSystemService(Context.TELECOM_SERVICE)).getDefaultDialerPackage();
            if (d != null) s.add(d);
        } catch (Throwable ignored) { }
        try {
            AlarmManager.AlarmClockInfo i = ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).getNextAlarmClock();
            if (i != null && i.getShowIntent() != null) s.add(i.getShowIntent().getCreatorPackage());
        } catch (Throwable ignored) { }
        s.remove(c.getPackageName());
        return s;
    }

    static boolean open(Context c, Intent i) {
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        c.startActivity(i);
        return true;
    }
}
