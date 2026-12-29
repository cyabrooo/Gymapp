package de.gymcoach.privat;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/** Ein Stand und sein Vorgänger. Geschrieben wird erst daneben, dann umbenannt: Ein Absturz kostet nie beide. */
final class Speicher {
    private final File jetzt, alt, neu;
    Speicher(File ordner) { jetzt = new File(ordner, "stand.json"); alt = new File(ordner, "stand.alt.json"); neu = new File(ordner, "stand.neu"); }

    private static String lies(File f) {
        if (!f.isFile()) return null;
        try (FileInputStream i = new FileInputStream(f)) { return new String(Netz.lies(i, 64 << 20, Long.MAX_VALUE), StandardCharsets.UTF_8); } catch (IOException e) { return null; }
    }
    synchronized String[] laden() { return new String[] {lies(jetzt), lies(alt)}; }
    synchronized void sichern(String t) throws IOException {
        try (FileOutputStream o = new FileOutputStream(neu)) { o.write(t.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
        if (jetzt.exists() && !jetzt.renameTo(alt)) throw new IOException("Sichern fehlgeschlagen");
        if (!neu.renameTo(jetzt)) throw new IOException("Sichern fehlgeschlagen");
    }
    synchronized void loeschen() { jetzt.delete(); alt.delete(); neu.delete(); }
}
