package com.jaider.gimnasio;

/** Cuentas del modo sueño (8.6.90), sin Android para poder probarlas en el computador. */
final class SleepLogic {
    private SleepLogic() { }

    static final long HOUR = 3600000L;
    static final long MAX = 8 * HOUR;          // nunca bloquea más de esto
    static final long BEFORE_ALARM = 60000L;   // se desbloquea 1 min antes de la alarma
    static final long TEST = 2 * 60000L;

    /** Hasta cuándo se bloquea si empieza ahora. nextAlarm <= 0: no hay alarma. */
    static long until(long now, long nextAlarm) {
        return cap(now + MAX, nextAlarm, now);
    }

    /** El final solo se puede adelantar (por una alarma), nunca atrasar. */
    static long cap(long until, long nextAlarm, long now) {
        if (nextAlarm > now && nextAlarm - BEFORE_ALARM < until) return nextAlarm - BEFORE_ALARM;
        return until;
    }

    /** Si el reloj se movió hacia atrás o los datos son raros, no se bloquea. */
    static boolean active(long now, long start, long until) {
        return until > 0 && now < until && now >= start - 5 * 60000L && until - start <= MAX;
    }

    /** La capa solo tapa con el teléfono desbloqueado, sin llamada y fuera de reloj/teléfono. */
    static boolean cover(boolean active, boolean screenOn, boolean keyguard, boolean inCall, boolean allowedApp) {
        return active && screenOn && !keyguard && !inCall && !allowedApp;
    }
}
