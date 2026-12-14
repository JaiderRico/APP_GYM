package com.jaider.gimnasio;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ResolveInfo;
import android.provider.AlarmClock;
import android.provider.Settings;
import android.telecom.TelecomManager;

import java.util.HashSet;
import java.util.Set;

/**
 * Modo sueño (8.6.90). La página llega por NativeStore:
 *  savePhoto("__sleep__", "start" | "test" | "settings" | "clock" | "appinfo")
 *  loadPhoto("__sleep__") → {"ready":bool,"enabled":bool,"alarm":ms,"until":ms,"active":ms}
 */
public final class Sleep {
    private Sleep() { }

    public static boolean handles(String key) { return "__sleep__".equals(key); }

    public static boolean save(Context c, String what) {
        try {
            if ("start".equals(what) || "test".equals(what)) return start(c, "test".equals(what));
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
            SharedPreferences p = prefs(c);
            long until = p.getLong("until", 0);
            long active = SleepLogic.active(now, p.getLong("start", 0), until) ? until : 0;
            return "{\"ready\":" + (SleepService.instance != null) + ",\"enabled\":" + enabled(c)
                    + ",\"alarm\":" + alarm + ",\"until\":" + SleepLogic.until(now, alarm)
                    + ",\"active\":" + active + "}";
        } catch (Throwable e) { return ""; }
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("mp_sleep", Context.MODE_PRIVATE); }

    static boolean start(Context c, boolean test) {
        SleepService s = SleepService.instance;
        if (s == null) return false;           // sin permiso no se guarda nada
        long now = System.currentTimeMillis(), alarm = nextAlarm(c);
        long until = test ? SleepLogic.cap(now + SleepLogic.TEST, alarm, now) : SleepLogic.until(now, alarm);
        prefs(c).edit().putLong("start", now).putLong("until", until).putBoolean("test", test).commit();
        s.begin();
        return true;
    }

    static void clear(Context c) { prefs(c).edit().clear().commit(); }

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

    /** Apps que nunca se tapan: reloj/alarma y teléfono. */
    static Set<String> allowed(Context c) {
        Set<String> s = new HashSet<String>();
        String[] base = {"com.google.android.deskclock", "com.android.deskclock", "com.sec.android.app.clockpackage",
                "com.oneplus.deskclock", "com.coloros.alarmclock", "com.oplus.alarmclock", "com.huawei.deskclock",
                "com.transsion.deskclock", "com.android.phone", "com.android.server.telecom", "com.android.incallui",
                "com.google.android.dialer", "com.samsung.android.dialer", "com.samsung.android.incallui",
                "com.android.dialer", "com.android.emergency"};
        for (String b : base) s.add(b);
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
