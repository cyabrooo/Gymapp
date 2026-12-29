package de.gymcoach.privat;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.speech.RecognizerIntent;
import android.text.InputType;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.FrameLayout;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.contract.ActivityResultContract;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.PermissionController;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Brücke zwischen Oberfläche und Handy, Gegenstück zu src/geraet/bruecke.ts. API-Schlüssel gehen nur hinein, nie hinaus. */
@CapacitorPlugin(name = "Geraet", permissions = {
    @Permission(alias = "meldung", strings = {"android.permission.POST_NOTIFICATIONS"}),
    @Permission(alias = "ble", strings = {"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_CONNECT"}),
    @Permission(alias = "ort", strings = {Manifest.permission.ACCESS_FINE_LOCATION})
})
public class GeraetPlugin extends Plugin {
    private final ExecutorService platte = Executors.newSingleThreadExecutor(), leitung = Executors.newFixedThreadPool(4);
    private final Netz netz = new Netz();
    private Speicher speicher;
    private Waage waage;

    @Override
    public void load() {
        speicher = new Speicher(getContext().getFilesDir());
        fotosWeg();
        Wecker.hoerer = id -> notifyListeners("wecker", new JSObject().put("id", id));
        getActivity().getOnBackPressedDispatcher().addCallback(getActivity(), new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { if (((MainActivity) getActivity()).gesperrt()) getActivity().moveTaskToBack(true); else notifyListeners("zurueck", new JSObject()); }
        });
    }
    @Override protected void handleOnResume() { notifyListeners("wieder", new JSObject()); }
    @Override protected void handleOnDestroy() { Wecker.hoerer = null; if (waage != null) waage.stopp(); }

    private void fertig(PluginCall c, String k, Object v) { c.resolve(new JSObject().put(k, v)); }

    /* Speicher */
    @PluginMethod public void laden(PluginCall c) { platte.execute(() -> { String[] s = speicher.laden(); JSObject o = new JSObject(); if (s[0] != null) o.put("text", s[0]); if (s[1] != null) o.put("alt", s[1]); c.resolve(o); }); }
    @PluginMethod public void sichern(PluginCall c) {
        String t = c.getString("text");
        if (t == null || t.isEmpty()) { c.reject("Leerer Stand"); return; }
        platte.execute(() -> { try { speicher.sichern(t); c.resolve(); } catch (Exception e) { c.reject("Speichern fehlgeschlagen. Ist der Speicher voll?"); } });
    }
    @PluginMethod public void loeschen(PluginCall c) {
        platte.execute(() -> { speicher.loeschen(); fotosWeg(); Wecker.wegMit(getContext(), ""); MainActivity.schutz(getContext()).edit().clear().commit(); getActivity().runOnUiThread(() -> { getBridge().getWebView().clearCache(true); c.resolve(); }); });
    }
    /* Die Kamera legt Fotos für die Oberfläche hier ab. Nach dem Auswerten braucht sie niemand mehr. */
    private void fotosWeg() {
        File d = getContext().getExternalFilesDir(Environment.DIRECTORY_PICTURES);
        File[] l = d == null ? null : d.listFiles();
        if (l != null) for (File f : l) f.delete();
    }
    @PluginMethod public void datei(PluginCall c) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, c.getString("name", "gym-coach.gymcoach"));
        try { startActivityForResult(c, i, "dateiDa"); } catch (ActivityNotFoundException e) { c.reject("Auf diesem Handy fehlt eine App zum Speichern von Dateien."); }
    }
    @ActivityCallback private void dateiDa(PluginCall c, ActivityResult r) {
        if (c == null) return;
        Uri u = r.getData() == null ? null : r.getData().getData();
        if (r.getResultCode() != Activity.RESULT_OK || u == null) { fertig(c, "ok", false); return; }
        platte.execute(() -> { try (OutputStream o = getContext().getContentResolver().openOutputStream(u, "wt")) { o.write(c.getString("text", "").getBytes(StandardCharsets.UTF_8)); fertig(c, "ok", true); } catch (Exception e) { c.reject("Die Datei ließ sich nicht schreiben."); } });
    }

    /* Netz und Schlüssel */
    @PluginMethod public void netz(PluginCall c) {
        String z = c.getString("ziel", ""), p = c.getString("pfad"), k = c.getString("koerper");
        leitung.execute(() -> {
            try {
                Netz.Antwort a = netz.hol(getContext(), z, p, k);
                JSObject o = new JSObject().put("status", a.status);
                if ("el/tts".equals(z) && a.status == 200) o.put("text", "").put("b64", Base64.encodeToString(a.daten, Base64.NO_WRAP));
                else o.put("text", new String(a.daten, StandardCharsets.UTF_8));
                c.resolve(o);
            } catch (Exception e) { String m = String.valueOf(e.getMessage()); c.reject(m.contains("Schlüssel") ? m : e instanceof java.net.SocketTimeoutException || m.contains("Zeit über") ? "Es hat zu lange gedauert" : "Keine Verbindung (" + e.getClass().getSimpleName() + ")"); }
        });
    }
    @PluginMethod public void abbrechen(PluginCall c) { leitung.execute(netz::abbrechen); c.resolve(); }
    @PluginMethod public void schluessel(PluginCall c) { platte.execute(() -> c.resolve(new JSObject().put("or", Tresor.da(getContext(), "or")).put("el", Tresor.da(getContext(), "el")))); }
    @PluginMethod public void schluesselWeg(PluginCall c) { Tresor.weg(getContext(), c.getString("name", "")); c.resolve(); }
    @PluginMethod public void schluesselEingeben(PluginCall c) {
        String n = c.getString("name", "");
        if (!n.equals("or") && !n.equals("el")) { c.reject("Unbekannter Dienst"); return; }
        getActivity().runOnUiThread(() -> {
            EditText e = new EditText(getActivity());
            e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            e.setImeOptions(EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING | EditorInfo.IME_ACTION_DONE);
            e.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
            e.setSaveEnabled(false);
            e.setHint(n.equals("or") ? "sk-or-…" : "sk_…");
            int r = Math.round(20 * getContext().getResources().getDisplayMetrics().density);
            FrameLayout f = new FrameLayout(getActivity());
            f.setPadding(r, r / 2, r, 0);
            f.addView(e);
            AlertDialog d = new AlertDialog.Builder(getActivity(), android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(n.equals("or") ? "OpenRouter-Schlüssel" : "ElevenLabs-Schlüssel")
                .setMessage("Einfügen und speichern. Er wird verschlüsselt auf diesem Handy abgelegt und danach nie wieder angezeigt.").setView(f)
                .setPositiveButton("Speichern", null).setNegativeButton("Abbrechen", (x, w) -> x.cancel()).setOnCancelListener(x -> fertig(c, "ok", false)).create();
            d.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            d.show();
            d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
                String k = e.getText().toString().trim();
                if (!Ziel.passt(n, k)) { e.setError(n.equals("or") ? "Ein OpenRouter-Schlüssel beginnt mit sk-or-" : "Das sieht nicht nach einem ElevenLabs-Schlüssel aus"); return; }
                try { Tresor.setze(getContext(), n, k); } catch (Exception x) { e.setError("Speichern fehlgeschlagen"); return; }
                e.setText("");
                ablageLeeren(k);
                d.dismiss();
                fertig(c, "ok", true);
            });
        });
    }
    private void ablageLeeren(String k) {
        ClipboardManager m = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData x = m.getPrimaryClip();
        if (x != null && x.getItemCount() > 0 && k.equals(String.valueOf(x.getItemAt(0).getText()).trim())) m.clearPrimaryClip();
    }

    /* Schutz und Bildschirm */
    @PluginMethod public void schutz(PluginCall c) {
        boolean s = Boolean.TRUE.equals(c.getBoolean("sperre", false)), geht = MainActivity.moeglich(getContext());
        MainActivity.schutz(getContext()).edit().putBoolean("sperre", s && geht).putBoolean("bild", Boolean.TRUE.equals(c.getBoolean("bild", true))).commit();
        getActivity().runOnUiThread(() -> { ((MainActivity) getActivity()).fenster(); fertig(c, "moeglich", geht); });
    }
    @PluginMethod public void wach(PluginCall c) {
        boolean an = Boolean.TRUE.equals(c.getBoolean("an", false));
        getActivity().runOnUiThread(() -> { if (an) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); c.resolve(); });
    }
    @PluginMethod public void hinaus(PluginCall c) { getActivity().runOnUiThread(() -> { getActivity().moveTaskToBack(true); c.resolve(); }); }

    /* Wecker */
    @PluginMethod public void weckerErlaubt(PluginCall c) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("meldung") != PermissionState.GRANTED) requestPermissionForAlias("meldung", c, "meldungDa"); else fertig(c, "ok", Wecker.genau(getContext()));
    }
    @PermissionCallback private void meldungDa(PluginCall c) { fertig(c, "ok", getPermissionState("meldung") == PermissionState.GRANTED && Wecker.genau(getContext())); }
    @PluginMethod public void wecker(PluginCall c) {
        try {
            long at = ((Number) c.getData().get("at")).longValue();
            Wecker.stelle(getContext(), c.getString("id"), new JSONObject().put("at", at).put("titel", c.getString("titel", "")).put("text", c.getString("text", "")).put("ton", c.getInt("ton", 0)).put("vib", c.getBoolean("vib", true)).put("knoepfe", c.getBoolean("knoepfe", false)));
            if (Wecker.genau(getContext())) c.resolve(); else c.reject("Nicht erlaubt");
        } catch (Exception e) { c.reject("Wecker fehlgeschlagen"); }
    }
    @PluginMethod public void weckerWeg(PluginCall c) { Wecker.weg(getContext(), c.getString("id", "")); c.resolve(); }
    @PluginMethod public void weckerStand(PluginCall c) { fertig(c, "at", Wecker.stand(getContext(), c.getString("id", ""))); }
    @PluginMethod public void ton(PluginCall c) { Wecker.probe(getContext(), c.getInt("ton", 0), Boolean.TRUE.equals(c.getBoolean("vib", false))); c.resolve(); }
    @PluginMethod public void erinnern(PluginCall c) {
        try {
            Wecker.wegMit(getContext(), "check-");
            JSArray a = c.getArray("at");
            for (int i = 0; i < a.length() && i < 8; i++) Wecker.stelle(getContext(), "check-" + i, new JSONObject().put("at", a.getLong(i)).put("titel", c.getString("titel", "")).put("text", c.getString("text", "")).put("sanft", true));
            c.resolve();
        } catch (Exception e) { c.reject("Erinnerung fehlgeschlagen"); }
    }

    /* Diktat über Android */
    @PluginMethod public void diktat(PluginCall c) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE").putExtra(RecognizerIntent.EXTRA_PROMPT, "Ich höre zu");
        try { startActivityForResult(c, i, "diktatDa"); } catch (ActivityNotFoundException e) { c.reject("Dieses Handy hat keine Spracherkennung. Hinterleg einen ElevenLabs-Schlüssel oder nutz das Mikrofon deiner Tastatur."); }
    }
    @ActivityCallback private void diktatDa(PluginCall c, ActivityResult r) {
        if (c == null) return;
        ArrayList<String> l = r.getData() == null ? null : r.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        fertig(c, "text", l == null || l.isEmpty() ? "" : l.get(0));
    }

    /* Waage */
    private String bleRecht() { return Build.VERSION.SDK_INT >= 31 ? "ble" : "ort"; }
    @PluginMethod public void waageStart(PluginCall c) { if (getPermissionState(bleRecht()) != PermissionState.GRANTED) requestPermissionForAlias(bleRecht(), c, "bleDa"); else waageLos(c); }
    @PermissionCallback private void bleDa(PluginCall c) { if (getPermissionState(bleRecht()) == PermissionState.GRANTED) waageLos(c); else c.reject("Ohne die Berechtigung „Geräte in der Nähe“ findet die App die Waage nicht."); }
    private void waageLos(PluginCall c) {
        getActivity().runOnUiThread(() -> {
            if (waage != null) waage.stopp();
            waage = new Waage(getContext(), (art, hex, text) -> { JSObject o = new JSObject().put("art", art); if (hex != null) o.put("hex", hex); if (text != null) o.put("text", text); notifyListeners("waage", o); });
            try { waage.start(c.getArray("namen").toList(), c.getArray("befehle").toList()); c.resolve(); } catch (Exception e) { waage.stopp(); c.reject(e.getMessage()); }
        });
    }
    @PluginMethod public void waageStopp(PluginCall c) { getActivity().runOnUiThread(() -> { if (waage != null) waage.stopp(); waage = null; c.resolve(); }); }

    /* Uhr */
    private final ActivityResultContract<Set<String>, Set<String>> rechte = PermissionController.createRequestPermissionResultContract();
    @PluginMethod public void uhr(PluginCall c) {
        leitung.execute(() -> {
            JSObject o = new JSObject().put("da", false).put("erlaubt", false).put("tage", new JSArray());
            try {
                if (Uhr.da(getContext())) { o.put("da", true); HealthConnectClient k = HealthConnectClient.getOrCreate(getContext()); Set<String> g = Uhr.erlaubt(k); if (!g.isEmpty()) o.put("erlaubt", true).put("tage", Uhr.tage(k, g, c.getString("seit", ""))); }
                c.resolve(o);
            } catch (Exception e) { c.reject("Health Connect antwortet nicht."); }
        });
    }
    @PluginMethod public void uhrErlauben(PluginCall c) {
        if (!Uhr.da(getContext())) { fertig(c, "ok", false); return; }
        try { startActivityForResult(c, rechte.createIntent(getContext(), Uhr.RECHTE), "uhrDa"); } catch (ActivityNotFoundException e) { fertig(c, "ok", false); }
    }
    @ActivityCallback private void uhrDa(PluginCall c, ActivityResult r) { if (c != null) fertig(c, "ok", !rechte.parseResult(r.getResultCode(), r.getData()).isEmpty()); }
}
