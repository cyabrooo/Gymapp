package de.gymcoach.privat;

import android.content.Context;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord;
import androidx.health.connect.client.records.Record;
import androidx.health.connect.client.records.RestingHeartRateRecord;
import androidx.health.connect.client.records.SleepSessionRecord;
import androidx.health.connect.client.request.ReadRecordsRequest;
import androidx.health.connect.client.response.ReadRecordsResponse;
import androidx.health.connect.client.time.TimeRangeFilter;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeMap;
import kotlin.coroutines.EmptyCoroutineContext;
import kotlin.jvm.JvmClassMappingKt;
import kotlinx.coroutines.BuildersKt;

/** Liest Schlaf, Ruhepuls und Herzratenvariabilität aus Health Connect. Nur lesen, nur im Vordergrund. */
final class Uhr {
    private static final String PAKET = "com.google.android.apps.healthdata";
    static final Set<String> RECHTE = new HashSet<>(Arrays.asList("android.permission.health.READ_SLEEP", "android.permission.health.READ_RESTING_HEART_RATE", "android.permission.health.READ_HEART_RATE_VARIABILITY"));
    private Uhr() {}
    static boolean da(Context c) { return HealthConnectClient.Companion.getSdkStatus(c, PAKET) == HealthConnectClient.SDK_AVAILABLE; }

    static Set<String> erlaubt(HealthConnectClient k) throws InterruptedException {
        Set<String> g = new HashSet<>(BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, (s, w) -> k.getPermissionController().getGrantedPermissions(w)));
        g.retainAll(RECHTE);
        return g;
    }

    private static <T extends Record> List<T> lies(HealthConnectClient k, Class<T> art, Instant ab) throws InterruptedException {
        List<T> l = new ArrayList<>();
        String seite = null;
        for (int i = 0; i < 20; i++) {
            ReadRecordsRequest<T> q = new ReadRecordsRequest<>(JvmClassMappingKt.getKotlinClass(art), TimeRangeFilter.after(ab), Collections.emptySet(), true, 1000, seite);
            ReadRecordsResponse<T> r = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, (s, w) -> k.readRecords(q, w));
            l.addAll(r.getRecords());
            seite = r.getPageToken();
            if (seite == null || seite.isEmpty()) break;
        }
        return l;
    }

    static JSArray tage(HealthConnectClient k, Set<String> darf, String seit) throws Exception {
        ZoneId z = ZoneId.systemDefault();
        Instant ab = LocalDate.parse(seit).atStartOfDay(z).toInstant();
        TreeMap<String, double[]> t = new TreeMap<>(); // Schlafstunden, Ruhepuls, Summe und Zahl der HRV-Werte
        if (darf.contains("android.permission.health.READ_SLEEP")) for (SleepSessionRecord r : lies(k, SleepSessionRecord.class, ab)) {
            double h = Duration.between(r.getStartTime(), r.getEndTime()).toMinutes() / 60.0;
            for (SleepSessionRecord.Stage s : r.getStages()) if (s.getStage() == SleepSessionRecord.STAGE_TYPE_AWAKE || s.getStage() == SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED || s.getStage() == SleepSessionRecord.STAGE_TYPE_OUT_OF_BED) h -= Duration.between(s.getStartTime(), s.getEndTime()).toMinutes() / 60.0;
            double[] d = tag(t, r.getEndTime(), z);
            d[0] = Math.max(d[0], h); // Zwei Apps melden dieselbe Nacht: die längere zählt, nicht die Summe.
        }
        if (darf.contains("android.permission.health.READ_RESTING_HEART_RATE")) for (RestingHeartRateRecord r : lies(k, RestingHeartRateRecord.class, ab)) tag(t, r.getTime(), z)[1] = r.getBeatsPerMinute();
        if (darf.contains("android.permission.health.READ_HEART_RATE_VARIABILITY")) for (HeartRateVariabilityRmssdRecord r : lies(k, HeartRateVariabilityRmssdRecord.class, ab)) { double[] d = tag(t, r.getTime(), z); d[2] += r.getHeartRateVariabilityMillis(); d[3]++; }
        JSArray a = new JSArray();
        for (java.util.Map.Entry<String, double[]> e : t.entrySet()) {
            double[] d = e.getValue();
            JSObject o = new JSObject().put("d", e.getKey());
            if (d[0] >= 1 && d[0] <= 16) o.put("schlaf", Math.round(d[0] * 10) / 10.0);
            if (d[1] >= 25 && d[1] <= 130) o.put("rhr", d[1]);
            if (d[3] > 0) o.put("hrv", Math.round(d[2] / d[3]));
            a.put(o);
        }
        return a;
    }
    private static double[] tag(TreeMap<String, double[]> t, Instant i, ZoneId z) { return t.computeIfAbsent(i.atZone(z).toLocalDate().toString(), k -> new double[4]); }
}
