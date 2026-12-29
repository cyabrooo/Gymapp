package de.gymcoach.privat;

import android.content.Context;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import javax.net.ssl.HttpsURLConnection;

/** Netzaufrufe zu den festen Zielen. Kein Protokoll, keine Umleitungen, Zeit- und Größengrenzen. */
final class Netz {
    static final class Antwort { int status; byte[] daten; }
    private final Set<HttpsURLConnection> offen = ConcurrentHashMap.newKeySet();

    void abbrechen() { for (HttpsURLConnection c : offen) c.disconnect(); }

    Antwort hol(Context ctx, String zielName, String pfad, String koerper) throws IOException {
        Ziel z = Ziel.von(zielName, pfad);
        String key = z.dienst.isEmpty() ? null : Tresor.hol(ctx, z.dienst);
        if (!z.dienst.isEmpty() && key == null) throw new IOException("Es ist kein Schlüssel hinterlegt");
        String typ = "application/json";
        byte[] b = null;
        if ("POST".equals(z.methode)) {
            if (koerper == null || koerper.length() > Ziel.MAX_SENDEN) throw new IOException("Anfrage zu groß");
            if (zielName.equals("el/stt")) {
                String g = "gc" + UUID.randomUUID().toString().replace("-", "");
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                boolean alt = "v2".equals(pfad); // Rückfall, falls ElevenLabs das neue Modell ablehnt
                for (String[] f : new String[][] {{"model_id", alt ? "scribe_v2" : "scribe_v3"}, {"language_code", "de"}, {"tag_audio_events", "false"}, {alt ? "no_verbatim" : "numbers_format", alt ? "false" : "digits"}})
                    o.write(("--" + g + "\r\nContent-Disposition: form-data; name=\"" + f[0] + "\"\r\n\r\n" + f[1] + "\r\n").getBytes(StandardCharsets.UTF_8));
                o.write(("--" + g + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.webm\"\r\nContent-Type: audio/webm\r\n\r\n").getBytes(StandardCharsets.UTF_8));
                o.write(Base64.decode(koerper, Base64.DEFAULT));
                o.write(("\r\n--" + g + "--\r\n").getBytes(StandardCharsets.UTF_8));
                b = o.toByteArray();
                typ = "multipart/form-data; boundary=" + g;
            } else b = koerper.getBytes(StandardCharsets.UTF_8);
        }
        HttpsURLConnection c = (HttpsURLConnection) new URL(z.url).openConnection();
        offen.add(c);
        try {
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setRequestProperty("Connection", "close"); // Alte Leitungen, die der Server schon geschlossen hat, ließen die nächste Frage scheitern
            c.setConnectTimeout(15_000);
            c.setReadTimeout(z.warten);
            c.setRequestMethod(z.methode);
            c.setRequestProperty("User-Agent", z.ua);
            c.setRequestProperty("Accept", zielName.equals("el/tts") ? "audio/mpeg" : "application/json");
            if ("or".equals(z.dienst)) c.setRequestProperty("Authorization", "Bearer " + key);
            if ("el".equals(z.dienst)) c.setRequestProperty("xi-api-key", key);
            if (b != null) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", typ);
                c.setFixedLengthStreamingMode(b.length);
                try (OutputStream o = c.getOutputStream()) { o.write(b); }
            }
            Antwort a = new Antwort();
            a.status = c.getResponseCode();
            try (InputStream i = a.status >= 400 ? c.getErrorStream() : c.getInputStream()) { a.daten = lies(i, z.limit, System.nanoTime() + (z.warten + 30_000L) * 1_000_000L); }
            return a;
        } finally { offen.remove(c); c.disconnect(); }
    }

    static byte[] lies(InputStream i, int limit, long bis) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        if (i == null) return new byte[0];
        byte[] p = new byte[16384];
        for (int n; (n = i.read(p)) > 0; ) {
            if (o.size() + n > limit) throw new IOException("Antwort zu groß");
            if (System.nanoTime() > bis) throw new IOException("Zeit überschritten");
            o.write(p, 0, n);
        }
        return o.toByteArray();
    }
}
