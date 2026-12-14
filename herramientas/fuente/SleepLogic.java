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

    static final long MIN_AHEAD = HOUR;       // no se activa solo si la alarma está a menos de 1 h (posponer)

    /** ¿Toca bloquear solo? Alarma para despertarse (3 a 10 a. m.) y ya se entró en sus 8 horas. */
    static boolean autoWindow(long now, long alarm, int alarmHour) {
        return alarm > 0 && alarmHour >= 3 && alarmHour < 10 && now >= alarm - MAX && alarm - now >= MIN_AHEAD;
    }

    /** Metros: en la casa (con el margen del GPS) y claramente fuera. */
    static boolean atHome(float distance, float accuracy) { return accuracy <= 300 && distance <= 150 + accuracy; }

    static boolean away(float distance, float accuracy) { return accuracy <= 300 && distance - accuracy > 400; }

    /** La capa solo tapa con el teléfono desbloqueado, sin llamada y fuera de reloj/teléfono. */
    static boolean cover(boolean active, boolean screenOn, boolean keyguard, boolean inCall, boolean allowedApp) {
        return active && screenOn && !keyguard && !inCall && !allowedApp;
    }
}
