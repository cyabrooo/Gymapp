package de.gymcoach.privat;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.Instrumentation;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.security.NetworkSecurityPolicy;
import android.service.notification.StatusBarNotification;
import android.view.WindowManager;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Prüft auf Handy oder Emulator, was Android selbst tun muss. Ohne WebView und ohne fremde Bibliotheken.
 *  adb shell am instrument -w -e tls https://10.0.2.2:8443/ de.gymcoach.privat.test/de.gymcoach.privat.Pruefstand */
public class Pruefstand extends Instrumentation {
    private interface Fall { String lauf() throws Exception; }
    private final StringBuilder b = new StringBuilder("\n");
    private int schlecht;
    private Bundle arg;

    @Override public void onCreate(Bundle a) { super.onCreate(a); arg = a; start(); }
    private void pruef(String n, Fall f) {
        long t = SystemClock.elapsedRealtime();
        String r;
        try { String x = f.lauf(); r = "ok      " + n + (x == null ? "" : ": " + x); } catch (Throwable e) { schlecht++; r = "FEHLER  " + n + ": " + e; }
        b.append(r).append(", ").append(SystemClock.elapsedRealtime() - t).append(" ms\n");
    }
    private static void muss(boolean x, String t) { if (!x) throw new IllegalStateException(t); }
    private static String lies(File f) throws IOException { byte[] x = new byte[(int) f.length()]; try (FileInputStream i = new FileInputStream(f)) { int n = i.read(x); } return new String(x, StandardCharsets.ISO_8859_1); }
    private static int suche(File d, String s) throws IOException {
        int n = 0; File[] l = d.listFiles(); if (l == null) return 0;
        for (File f : l) { if (f.isDirectory()) n += suche(f, s); else if (f.length() < 20_000_000) { n++; muss(!lies(f).contains(s), "Klartext in " + f); } }
        return n;
    }

    @Override public void onStart() {
        final Context c = getTargetContext();
        StringBuilder k = new StringBuilder("sk-or-v1-");
        for (int i = 0; i < 64; i++) k.append("0123456789abcdef".charAt((i * 7 + 3) % 16));
        final String probe = k.toString(), kern = probe.substring(9, 45);

        pruef("Schlüssel verschlüsselt ablegen und lesen", () -> { Tresor.setze(c, "or", probe); muss(probe.equals(Tresor.hol(c, "or")), "kommt nicht zurück"); muss(!Tresor.da(c, "el"), "falscher Dienst"); return null; });
        pruef("Kein Klartext in den Dateien der App", () -> suche(c.getDataDir(), kern) + " Dateien");
        pruef("Verschobener und veränderter Schlüssel wird abgelehnt", () -> {
            android.content.SharedPreferences p = c.getSharedPreferences("tresor", Context.MODE_PRIVATE); String t = p.getString("or", "");
            p.edit().putString("el", t).commit(); muss(Tresor.hol(c, "el") == null, "Schlüssel ließ sich einem anderen Dienst unterschieben");
            int m = t.length() - 6; p.edit().putString("or", t.substring(0, m) + (t.charAt(m) == 'A' ? 'B' : 'A') + t.substring(m + 1)).commit(); muss(Tresor.hol(c, "or") == null, "Änderung nicht bemerkt");
            Tresor.weg(c, "el"); Tresor.weg(c, "or"); muss(!Tresor.da(c, "or"), "nicht gelöscht"); return null;
        });
        pruef("Ohne Schlüssel geht nichts zur KI", () -> { try { new Netz().hol(c, "or/chat", null, "{}"); } catch (IOException e) { muss(e.getMessage().contains("Schlüssel"), e.toString()); return null; } throw new IllegalStateException("gesendet"); });
        pruef("Unverschlüsseltes Netz ist verboten", () -> { muss(!NetworkSecurityPolicy.getInstance().isCleartextTrafficPermitted(), "erlaubt"); try { new URL("http://10.0.2.2:8080/").openConnection().getInputStream(); } catch (IOException e) { muss(e.toString().contains("not permitted"), e.toString()); return null; } throw new IllegalStateException("verbunden"); });
        if (arg.getString("tls") != null) pruef("Gefälschtes Zertifikat wird abgelehnt", () -> { HttpURLConnection h = (HttpURLConnection) new URL(arg.getString("tls")).openConnection(); h.setConnectTimeout(30_000); try { h.getResponseCode(); } catch (javax.net.ssl.SSLException e) { return e.getClass().getSimpleName(); } throw new IllegalStateException("angenommen"); });
        pruef("Speicher übersteht beschädigte Datei", () -> {
            File d = new File(c.getCacheDir(), "probe"); d.mkdirs(); Speicher s = new Speicher(d); s.sichern("eins"); s.sichern("zwei"); muss("zwei".equals(s.laden()[0]) && "eins".equals(s.laden()[1]), "falscher Stand");
            try (FileOutputStream o = new FileOutputStream(new File(d, "stand.json"))) { o.write('{'); } muss("eins".equals(s.laden()[1]), "Vorheriger weg"); s.loeschen(); return null;
        });
        pruef("Wecker ist als echter Alarm gestellt und klingelt", () -> {
            muss(Wecker.genau(c), "keine genauen Alarme"); long at = System.currentTimeMillis() + 15_000;
            Wecker.stelle(c, "probe", new JSONObject().put("at", at).put("titel", "Pause vorbei").put("text", "Satz 2").put("ton", 0).put("vib", true).put("knoepfe", true));
            AlarmManager.AlarmClockInfo i = ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).getNextAlarmClock(); muss(i != null && Math.abs(i.getTriggerTime() - at) < 1000, "nicht als Alarm angemeldet");
            NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            for (int j = 0; j < 90; j++) { SystemClock.sleep(1000); for (StatusBarNotification n : m.getActiveNotifications()) if ("probe".equals(n.getTag())) { long spaet = System.currentTimeMillis() - at; int kn = n.getNotification().actions == null ? 0 : n.getNotification().actions.length; muss(n.getNotification().getChannelId().equals("wecker-0-v"), "falscher Kanal"); Wecker.weg(c, "probe"); return Math.max(0, spaet / 1000) + " s Verzug, " + kn + " Knöpfe"; } }
            throw new IllegalStateException("keine Meldung");
        });
        pruef("Gelöschter Wecker bleibt still", () -> { Wecker.stelle(c, "weg", new JSONObject().put("at", System.currentTimeMillis() + 3000).put("titel", "x").put("text", "x").put("ton", -1)); Wecker.weg(c, "weg"); SystemClock.sleep(9000); for (StatusBarNotification n : ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).getActiveNotifications()) muss(!"weg".equals(n.getTag()), "klingelt"); return null; });
        pruef("Fenster geschützt, App-Sperre liegt darüber", () -> {
            boolean pin = MainActivity.moeglich(c); MainActivity.schutz(c).edit().putBoolean("sperre", true).putBoolean("bild", true).commit();
            try { Activity a = startActivitySync(new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); muss((a.getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_SECURE) != 0, "Bildschirmfoto möglich"); muss(((MainActivity) a).gesperrt() == pin, "Sperre falsch"); return pin ? "gesperrt" : "ohne Geräte-PIN offen"; } finally { MainActivity.schutz(c).edit().clear().commit(); }
        });
        pruef("Kein Schlüssel im Systemprotokoll", () -> { Process p = Runtime.getRuntime().exec(new String[] {"logcat", "-d"}); int n = 0; try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) { for (String z; (z = r.readLine()) != null; n++) muss(!z.contains(kern), "gefunden"); } muss(n > 5, "Protokoll leer"); return n + " Zeilen"; });
        Bundle e = new Bundle(); e.putString(REPORT_KEY_STREAMRESULT, b + (schlecht == 0 ? "Alles bestanden" : schlecht + " Fehler") + "\n"); finish(schlecht == 0 ? Activity.RESULT_OK : 1, e);
    }
}
