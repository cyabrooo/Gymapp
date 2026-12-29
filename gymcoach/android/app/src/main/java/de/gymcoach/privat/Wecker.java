package de.gymcoach.privat;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

/** Pausen-, Koch- und Erinnerungsalarme. Sie laufen über den Android-Wecker, also auch bei gesperrtem Handy und nach einem Neustart. */
public class Wecker extends BroadcastReceiver {
    interface Hoerer { void wecker(String id); }
    static Hoerer hoerer;
    private static final int[] TOENE = {R.raw.signal, R.raw.gong, R.raw.wecker};
    private static final long[] MUSTER = {0, 350, 150, 350, 150, 500};

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("wecker", Context.MODE_PRIVATE); }
    private static AlarmManager am(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }
    private static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    private static PendingIntent pi(Context c, String art, String id) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(art).setData(Uri.fromParts("wecker", id, null)), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    private static PendingIntent auf(Context c) {
        return PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static boolean genau(Context c) { return Build.VERSION.SDK_INT < 31 || am(c).canScheduleExactAlarms(); }

    static void stelle(Context c, String id, JSONObject w) throws JSONException {
        p(c).edit().putString(id, w.toString()).apply();
        long at = w.getLong("at");
        if (w.optBoolean("sanft") || !genau(c)) am(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(c, "klingel", id));
        else am(c).setAlarmClock(new AlarmManager.AlarmClockInfo(at, auf(c)), pi(c, "klingel", id));
    }
    static void weg(Context c, String id) { p(c).edit().remove(id).apply(); am(c).cancel(pi(c, "klingel", id)); nm(c).cancel(id, 1); }
    static void wegMit(Context c, String anfang) { for (String k : p(c).getAll().keySet()) if (k.startsWith(anfang)) weg(c, k); }
    static long stand(Context c, String id) {
        try { String t = p(c).getString(id, null); return t == null ? 0 : new JSONObject(t).getLong("at"); } catch (JSONException e) { return 0; }
    }

    private static AudioAttributes laut() { return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(); }

    /* Ton und Vibration hängen in Android am Kanal, darum gibt es je Kombination einen. */
    private static String kanal(Context c, int ton, boolean vib, boolean sanft) {
        String id = sanft ? "erinnerung" : "wecker-" + ton + (vib ? "-v" : "");
        NotificationChannel k = new NotificationChannel(id, sanft ? "Wochen-Check" : "Pause und Kochen" + (ton >= 0 ? ", Ton " + (ton + 1) : ", ohne Ton") + (vib ? ", Vibration" : ""), sanft ? NotificationManager.IMPORTANCE_DEFAULT : NotificationManager.IMPORTANCE_HIGH);
        k.setLockscreenVisibility(sanft ? Notification.VISIBILITY_PRIVATE : Notification.VISIBILITY_PUBLIC);
        if (!sanft) {
            if (ton >= 0) k.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + TOENE[ton]), laut()); else k.setSound(null, null);
            k.enableVibration(vib);
            if (vib) k.setVibrationPattern(MUSTER);
        }
        nm(c).createNotificationChannel(k);
        return id;
    }

    static void probe(Context c, int ton, boolean vib) {
        if (ton >= 0 && ton < TOENE.length) {
            MediaPlayer m = MediaPlayer.create(c, TOENE[ton], laut(), 0);
            if (m != null) { m.setOnCompletionListener(MediaPlayer::release); m.start(); }
        }
        if (vib) ((Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE)).vibrate(VibrationEffect.createWaveform(MUSTER, -1));
    }

    private static void zeige(Context c, String id, JSONObject w) {
        boolean sanft = w.optBoolean("sanft");
        int ton = Math.max(-1, Math.min(TOENE.length - 1, w.optInt("ton", 0)));
        Notification.Builder b = new Notification.Builder(c, kanal(c, ton, w.optBoolean("vib"), sanft)).setSmallIcon(R.drawable.ic_meldung).setColor(0xFFB6F03C)
            .setContentTitle(w.optString("titel")).setContentText(w.optString("text")).setContentIntent(auf(c)).setAutoCancel(true)
            .setCategory(sanft ? Notification.CATEGORY_REMINDER : Notification.CATEGORY_ALARM);
        if (!sanft) b.setTimeoutAfter(600_000);
        if (w.optBoolean("knoepfe")) b.addAction(new Notification.Action.Builder(null, "+30 s", pi(c, "mehr", id)).build()).addAction(new Notification.Action.Builder(null, "Los geht’s", pi(c, "los", id)).build());
        nm(c).notify(id, 1, b.build());
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a == null) return;
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a)) { neu(c); return; }
        String id = i.getData() == null ? null : i.getData().getSchemeSpecificPart(), t = id == null ? null : p(c).getString(id, null);
        if (t == null) return;
        try {
            JSONObject w = new JSONObject(t);
            if ("klingel".equals(a)) { if (w.optBoolean("knoepfe")) p(c).edit().putString(id, w.put("at", 0).toString()).apply(); else p(c).edit().remove(id).apply(); zeige(c, id, w); }
            else if ("mehr".equals(a)) { nm(c).cancel(id, 1); stelle(c, id, w.put("at", System.currentTimeMillis() + 30_000)); }
            else if ("los".equals(a)) weg(c, id);
            if (hoerer != null) hoerer.wecker(id);
        } catch (JSONException e) { weg(c, id); }
    }

    /** Nach Neustart oder Update sind Android-Wecker weg: neu stellen, Verpasstes höchstens einen Tag lang nachholen. */
    private static void neu(Context c) {
        long jetzt = System.currentTimeMillis();
        for (Map.Entry<String, ?> e : p(c).getAll().entrySet()) try {
            JSONObject w = new JSONObject((String) e.getValue());
            long at = w.getLong("at");
            if (at > jetzt) stelle(c, e.getKey(), w);
            else if (w.optBoolean("sanft") && jetzt - at < 86_400_000L) stelle(c, e.getKey(), w.put("at", jetzt + 60_000));
            else weg(c, e.getKey());
        } catch (JSONException x) { weg(c, e.getKey()); }
    }
}
