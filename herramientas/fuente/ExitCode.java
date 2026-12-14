package com.jaider.gimnasio;

import java.util.Random;

/**
 * La salida del modo sueño (8.6.93), a propósito aburrida: copiar grupos de 8 dígitos al azar.
 * Un dígito malo borra el grupo y además se pierde el anterior.
 */
final class ExitCode {
    static final int GROUPS = 20, TEST_GROUPS = 2, LENGTH = 8;

    private final Random random = new Random();
    final int total;
    int done;
    String code, typed = "";
    boolean failed;

    ExitCode(int total) { this.total = total; next(); }

    private void next() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < LENGTH; i++) b.append(random.nextInt(10));
        code = b.toString();
        typed = "";
    }

    /** Devuelve true cuando ya completó todos los grupos. */
    boolean key(char digit) {
        if (done >= total) return true;
        failed = digit != code.charAt(typed.length());
        if (failed) {
            done = Math.max(0, done - 1);
            next();
            return false;
        }
        typed += digit;
        if (typed.length() == LENGTH) {
            done++;
            if (done >= total) return true;
            next();
        }
        return false;
    }

    /** Teclado revuelto, para que no se pueda hacer de memoria. */
    int[] keys() {
        int[] k = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9};
        for (int i = 9; i > 0; i--) {
            int j = random.nextInt(i + 1), t = k[i];
            k[i] = k[j];
            k[j] = t;
        }
        return k;
    }
}
