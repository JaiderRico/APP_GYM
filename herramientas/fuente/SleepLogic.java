package com.jaider.gimnasio;

/** Cuentas del modo sueño (8.6.90), sin Android para poder probarlas en el computador. */
final class SleepLogic {
    private SleepLogic() { }

    static final long HOUR = 3600000L;
    static final long DEF = 8 * HOUR;          // horas por defecto
    static final long MAX = 10 * HOUR;         // nunca bloquea más de esto (8.6.96: se eligen 6 a 10 h)

    /** 8.6.96: horas elegidas, siempre entre 6 y 10. */
    static long span(int hours) { return Math.max(6, Math.min(10, hours)) * HOUR; }
    static final long BEFORE_ALARM = 60000L;   // se desbloquea 1 min antes de la alarma
    static final long TEST = 2 * 60000L;

    /** Hasta cuándo se bloquea si empieza ahora. nextAlarm <= 0: no hay alarma. */
    static long until(long now, long nextAlarm) {
        return until(now, nextAlarm, DEF);
    }

    static long until(long now, long nextAlarm, long span) {
        return cap(now + Math.min(span, MAX), nextAlarm, now);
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
        return autoWindow(now, alarm, alarmHour, postUntil, DEF);
    }

    static boolean autoWindow(long now, long alarm, int alarmHour, long postUntil, long span) {
        return alarm > 0 && alarmHour >= 3 && alarmHour < 10 && now >= autoStart(alarm, postUntil, span) && alarm - now >= MIN_AHEAD;
    }

    // ---------- 8.6.95: posponer (máx. 10 min por noche) y aviso antes ----------
    static final long POST_MAX = 10 * 60000L;
    static final long POST_AFTER_START = 15 * 60000L;  // ya bloqueado, solo se pospone en los primeros 15 min

    /** Hora de inicio del automático: 8 h antes de la alarma, o más tarde si se pospuso. */
    static long autoStart(long alarm, long postUntil) { return autoStart(alarm, postUntil, DEF); }

    static long autoStart(long alarm, long postUntil, long span) { return Math.max(alarm - Math.min(span, MAX), postUntil); }

    /** Hasta cuándo queda libre si pospone «add» ms ahora (cuenta desde lo que sea más tarde). */
    static long postpone(long now, long alarm, long postUntil, long add) { return postpone(now, alarm, postUntil, add, DEF); }

    static long postpone(long now, long alarm, long postUntil, long add, long span) {
        return Math.max(now, autoStart(alarm, postUntil, span)) + add;
    }

    /** ¿Le queda para posponer «add» ms? used = lo ya pospuesto esta noche. */
    static boolean canPost(long used, long add) { return add > 0 && used + add <= POST_MAX; }

    /** ¿Toca avisar? Faltan «lead» ms o menos para que el automático empiece. */
    static boolean warnWindow(long now, long alarm, int alarmHour, long start, long lead) {
        return alarm > 0 && alarmHour >= 3 && alarmHour < 10 && lead > 0 && now < start && now >= start - lead
                && alarm - start >= MIN_AHEAD;
    }

    // ---------- 8.7.17: llegar a casa con el bloqueo ya en curso ----------
    static final long ARRIVE_GRACE = 10 * 60000L;   // al llegar tarde, 10 min libres antes del primer bloqueo
    static final long ARRIVE_AFTER = 5 * 60000L;    // «tarde» = la hora de inicio pasó hace más de 5 min

    /** Primera vez que se ve en casa para esta hora de inicio (arrFor) y el bloqueo ya empezó hace rato: es una llegada. */
    static boolean arrival(long now, long start, long arrFor) { return arrFor != start && now - start > ARRIVE_AFTER; }

    /** ¿Sigue en los minutos libres de la llegada? arrAt = cuándo llegó (0 = no hubo llegada). */
    static boolean holding(long now, long arrAt) { return arrAt > 0 && now >= arrAt && now < arrAt + ARRIVE_GRACE; }

    /** Pausa hecha a mano («hasta que me vaya a dormir»): vale hasta la alarma para la que se hizo. */
    static boolean paused(long now, long pauseUntil) { return pauseUntil > now; }

    /** Metros: en la casa (con el margen del GPS) y claramente fuera. */
    static boolean atHome(float distance, float accuracy) { return accuracy <= 300 && distance <= 150 + accuracy; }

    static boolean away(float distance, float accuracy) { return accuracy <= 300 && distance - accuracy > 400; }

    /** La capa solo tapa con el teléfono desbloqueado, sin llamada y fuera de reloj/teléfono. */
    /** ¿La ventana llena la pantalla? (70 % o más; una miniatura o media pantalla, no) */
    static boolean fills(int w, int h, int screenW, int screenH) { return (long) w * h * 10 >= (long) screenW * screenH * 7; }

    /** 8.7.25: ¿esta app puede verse? chosen = WhatsApp o Spotify (solo la que se abrió desde la capa); el inicio, solo mientras esa app abre. */
    static boolean pass(boolean allowed, boolean chosen, boolean session, boolean launcher, boolean grace) {
        if (chosen) return session;
        return allowed || (launcher && grace);
    }

    /**
     * 8.7.24: ¿esta ventana es de otra app? type: 1 app, 2 teclado, 3 sistema, 4 capa de accesibilidad, 5 divisor. Una app cuenta siempre; lo que va
     * por encima (la barra lateral) solo si está abierta de verdad: su pestañita en el borde es delgada y no cuenta.
     */
    static boolean foreign(int type, boolean known, int w, int h, int screenW, int screenH) {
        if (known || type == 2 || type == 4 || type == 5 || w <= 0 || h <= 0) return false;
        if (type == 1) return w * 100L >= screenW * 10L && h * 100L >= screenH * 5L;
        return w * 100L >= screenW * 13L && h * 100L >= screenH * 15L;
    }

    static boolean cover(boolean active, boolean screenOn, boolean keyguard, boolean inCall, boolean allowedApp) {
        return active && screenOn && !keyguard && !inCall && !allowedApp;
    }
}
