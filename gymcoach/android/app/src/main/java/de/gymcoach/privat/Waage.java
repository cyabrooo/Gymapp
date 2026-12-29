package de.gymcoach.privat;

import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import java.util.ArrayDeque;
import java.util.List;
import java.util.UUID;

/** Bluetooth zur Waage. Was die Bytes bedeuten, entscheidet kern/waage.ts. */
@SuppressLint("MissingPermission")
final class Waage {
    interface Melder { void melde(String art, String hex, String text); }
    private static UUID u(String k) { return UUID.fromString("0000" + k + "-0000-1000-8000-00805f9b34fb"); }
    private static final UUID DIENST = u("ffb0"), SCHREIB = u("ffb1"), LIES = u("ffb2"), CCCD = u("2902");
    private final Context c;
    private final Melder m;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final ArrayDeque<byte[]> warten = new ArrayDeque<>();
    private BluetoothLeScanner scanner;
    private BluetoothGatt gatt;
    private boolean aus;

    Waage(Context c, Melder m) { this.c = c; this.m = m; }

    void start(List<String> namen, List<String> befehle) throws Exception {
        BluetoothAdapter a = ((BluetoothManager) c.getSystemService(Context.BLUETOOTH_SERVICE)).getAdapter();
        if (a == null) throw new Exception("Dieses Handy hat kein Bluetooth.");
        if (!a.isEnabled()) throw new Exception("Bitte schalte Bluetooth ein.");
        for (String b : befehle) warten.add(bytes(b));
        scanner = a.getBluetoothLeScanner();
        if (scanner == null) throw new Exception("Bluetooth ist gerade nicht bereit.");
        h.postDelayed(() -> { if (gatt == null) fehler("Keine Waage gefunden. Steig kurz drauf, damit sie aufwacht, und versuch es noch einmal."); }, 30_000);
        suche = new ScanCallback() {
            @Override public void onScanResult(int typ, ScanResult r) {
                String n = r.getScanRecord() == null ? null : r.getScanRecord().getDeviceName();
                if (n == null) return;
                for (String x : namen) if (n.trim().toUpperCase().startsWith(x)) { BluetoothDevice d = r.getDevice(); h.post(() -> verbinde(d)); return; }
            }
            @Override public void onScanFailed(int code) { h.post(() -> fehler("Die Suche ließ sich nicht starten. Schalte Bluetooth kurz aus und wieder ein.")); }
        };
        scanner.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), suche);
        m.melde("suche", null, null);
    }
    private ScanCallback suche;

    private void ruhe() { if (scanner != null && suche != null) try { scanner.stopScan(suche); } catch (Exception e) { /* Bluetooth wurde ausgeschaltet */ } suche = null; }
    private void verbinde(BluetoothDevice d) { if (aus || gatt != null) return; ruhe(); gatt = d.connectGatt(c, false, cb, BluetoothDevice.TRANSPORT_LE); }
    private void fehler(String t) { if (aus) return; stopp(); m.melde("fehler", null, t); }
    void stopp() {
        aus = true; h.removeCallbacksAndMessages(null); ruhe();
        if (gatt != null) { gatt.disconnect(); gatt.close(); gatt = null; }
    }

    @SuppressWarnings("deprecation")
    private void naechster() {
        byte[] b = warten.poll();
        if (b == null || gatt == null || aus) return;
        BluetoothGattCharacteristic w = gatt.getService(DIENST).getCharacteristic(SCHREIB);
        w.setWriteType((w.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE) != 0 ? BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT : BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);
        w.setValue(b);
        if (!gatt.writeCharacteristic(w)) h.postDelayed(() -> { warten.addFirst(b); naechster(); }, 200);
    }

    private final BluetoothGattCallback cb = new BluetoothGattCallback() {
        @Override public void onConnectionStateChange(BluetoothGatt g, int st, int neu) {
            h.post(() -> {
                if (aus) return;
                if (neu == BluetoothProfile.STATE_CONNECTED) { m.melde("verbunden", null, null); g.discoverServices(); }
                else if (neu == BluetoothProfile.STATE_DISCONNECTED) { stopp(); m.melde("ende", null, null); }
            });
        }
        @SuppressWarnings("deprecation")
        @Override public void onServicesDiscovered(BluetoothGatt g, int st) {
            h.post(() -> {
                if (aus) return;
                BluetoothGattService s = g.getService(DIENST);
                BluetoothGattCharacteristic l = s == null ? null : s.getCharacteristic(LIES);
                if (l == null || s.getCharacteristic(SCHREIB) == null) { fehler("Diese Waage spricht ein anderes Protokoll."); return; }
                g.setCharacteristicNotification(l, true);
                BluetoothGattDescriptor d = l.getDescriptor(CCCD);
                if (d == null) { naechster(); return; }
                d.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
                if (!g.writeDescriptor(d)) naechster();
            });
        }
        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int st) { h.post(Waage.this::naechster); }
        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic w, int st) { h.postDelayed(Waage.this::naechster, 60); }
        @SuppressWarnings("deprecation")
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic l) { byte[] v = l.getValue(); if (v != null) { String x = hex(v); h.post(() -> { if (!aus) m.melde("daten", x, null); }); } }
    };

    static byte[] bytes(String s) { byte[] b = new byte[s.length() / 2]; for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(s.substring(2 * i, 2 * i + 2), 16); return b; }
    static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }
}
