package de.gymcoach.privat;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

/** Bildschirm der App. Die Sperre liegt hier und nicht in der Weboberfläche: Sie greift, bevor diese etwas zeigt. */
public class MainActivity extends BridgeActivity {
    private static final int GERAETECODE = 7001;
    private static final long KURZ_WEG = 30_000, FREMDE_APP = 300_000;
    private View vorhang;
    private boolean fragt;
    private long wegSeit, geoeffnet;
    private static long neuGeladen;

    static SharedPreferences schutz(Context c) { return c.getSharedPreferences("schutz", MODE_PRIVATE); }
    static boolean moeglich(Context c) { return ((KeyguardManager) c.getSystemService(KEYGUARD_SERVICE)).isDeviceSecure(); }
    boolean gesperrt() { return vorhang != null; }

    @Override
    public void onCreate(Bundle b) {
        registerPlugin(GeraetPlugin.class);
        fenster();
        super.onCreate(b);
        // Nur im Testbau: Die fertige APK ist nicht debuggable, dort bleibt das aus
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        // Beendet Android nur den Anzeigeprozess (etwa bei wenig Speicher), stürzt sonst die ganze App ab. Der Stand liegt schon auf der Platte.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
                long jetzt = SystemClock.elapsedRealtime();
                if (neuGeladen > 0 && jetzt - neuGeladen < 20_000) finish(); else { neuGeladen = jetzt; recreate(); }
                return true;
            }
        });
        if (soll()) sperren();
    }

    void fenster() {
        SharedPreferences p = schutz(this);
        if (p.getBoolean("bild", true)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        if (Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(!p.getBoolean("bild", true) && !p.getBoolean("sperre", false));
    }

    private boolean soll() { return schutz(this).getBoolean("sperre", false) && moeglich(this); }

    private void sperren() {
        if (vorhang != null) return;
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setBackgroundColor(Color.parseColor("#0C0E0C"));
        l.setClickable(true);
        l.setFocusable(true);
        TextView t = new TextView(this);
        t.setText("Gym Coach ist gesperrt");
        t.setTextColor(Color.parseColor("#F3F5F0"));
        t.setTextSize(22);
        t.setGravity(Gravity.CENTER);
        Button k = new Button(this);
        k.setText("Entsperren");
        k.setAllCaps(false);
        k.setOnClickListener(v -> fragen());
        int r = Math.round(24 * getResources().getDisplayMetrics().density);
        l.setPadding(r, r, r, r);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = r;
        l.addView(t);
        l.addView(k, lp);
        vorhang = l;
        View web = getBridge().getWebView();
        web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        web.clearFocus();
        addContentView(l, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        l.requestFocus();
    }

    private void offen() {
        fragt = false;
        if (vorhang == null) return;
        ((ViewGroup) vorhang.getParent()).removeView(vorhang);
        vorhang = null;
        getBridge().getWebView().setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
    }

    @SuppressWarnings("deprecation")
    private void fragen() {
        if (fragt || vorhang == null) return;
        if (!moeglich(this)) { offen(); return; }
        fragt = true;
        if (Build.VERSION.SDK_INT >= 30) {
            new BiometricPrompt.Builder(this).setTitle("Gym Coach entsperren")
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG | BiometricManager.Authenticators.DEVICE_CREDENTIAL).build()
                .authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { offen(); }
                    @Override public void onAuthenticationError(int code, CharSequence text) { fragt = false; }
                });
        } else {
            Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent("Gym Coach entsperren", "");
            if (i == null) offen(); else startActivityForResult(i, GERAETECODE);
        }
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        if (code == GERAETECODE) { if (res == Activity.RESULT_OK) offen(); else fragt = false; return; }
        super.onActivityResult(code, res, data);
    }

    /* Kamera, Dateiauswahl und Diktat öffnet die App selbst. Dafür gilt eine längere Frist, sonst sperrt jedes Foto. */
    @Override
    public void startActivityForResult(Intent i, int code, Bundle o) { geoeffnet = SystemClock.elapsedRealtime(); super.startActivityForResult(i, code, o); }

    @Override
    public void onResume() { super.onResume(); if (vorhang != null) fragen(); }

    @Override
    public void onStop() { wegSeit = SystemClock.elapsedRealtime(); super.onStop(); }

    @Override
    public void onStart() {
        super.onStart();
        long jetzt = SystemClock.elapsedRealtime(), frist = wegSeit - geoeffnet < 2_000 && geoeffnet > 0 ? FREMDE_APP : KURZ_WEG;
        if (wegSeit > 0 && jetzt - wegSeit > frist && soll()) sperren();
    }
}
