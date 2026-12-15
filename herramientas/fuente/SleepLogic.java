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
    static boolean autoWindow(long now, long alarm, int alarmHour) { return autoWindow(now, alarm, alarmHour, 0); }

    /** Igual, respetando lo pospuesto (postUntil = libre hasta esa hora; 0 = nada). */
    static boolean autoWindow(long now, long alarm, int alarmHour, long postUntil) {
        return alarm > 0 && alarmHour >= 3 && alarmHour < 10 && now >= autoStart(alarm, postUntil) && alarm - now >= MIN_AHEAD;
    }

    // ---------- 8.6.95: posponer (máx. 10 min por noche) y aviso antes ----------
    static final long POST_MAX = 10 * 60000L;
    static final long POST_AFTER_START = 15 * 60000L;  // ya bloqueado, solo se pospone en los primeros 15 min

    /** Hora de inicio del automático: 8 h antes de la alarma, o más tarde si se pospuso. */
    static long autoStart(long alarm, long postUntil) { return Math.max(alarm - MAX, postUntil); }

    /** Hasta cuándo queda libre si pospone «add» ms ahora (cuenta desde lo que sea más tarde). */
    static long postpone(long now, long alarm, long postUntil, long add) {
        return Math.max(now, autoStart(alarm, postUntil)) + add;
    }

    /** ¿Le queda para posponer «add» ms? used = lo ya pospuesto esta noche. */
    static boolean canPost(long used, long add) { return add > 0 && used + add <= POST_MAX; }

    /** ¿Toca avisar? Faltan «lead» ms o menos para que el automático empiece. */
    static boolean warnWindow(long now, long alarm, int alarmHour, long start, long lead) {
        return alarm > 0 && alarmHour >= 3 && alarmHour < 10 && lead > 0 && now < start && now >= start - lead
                && alarm - start >= MIN_AHEAD;
    }

    /** Metros: en la casa (con el margen del GPS) y claramente fuera. */
    static boolean atHome(float distance, float accuracy) { return accuracy <= 300 && distance <= 150 + accuracy; }

    static boolean away(float distance, float accuracy) { return accuracy <= 300 && distance - accuracy > 400; }

    /** La capa solo tapa con el teléfono desbloqueado, sin llamada y fuera de reloj/teléfono. */
    static boolean cover(boolean active, boolean screenOn, boolean keyguard, boolean inCall, boolean allowedApp) {
        return active && screenOn && !keyguard && !inCall && !allowedApp;
    }
}
