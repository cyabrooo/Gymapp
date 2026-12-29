package de.gymcoach.privat;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** API-Schlüssel, mit einem nicht auslesbaren Schlüssel aus dem Android-Keystore verschlüsselt (AES-256-GCM). */
final class Tresor {
    private static final String NAME = "gymcoach-tresor", ART = "AES/GCM/NoPadding";
    private Tresor() {}
    private static SharedPreferences p(Context c) { return c.getSharedPreferences("tresor", Context.MODE_PRIVATE); }

    private static SecretKey haupt(boolean neu) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        SecretKey k = (SecretKey) ks.getKey(NAME, null);
        if (k != null || !neu) return k;
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(NAME, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setKeySize(256)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return g.generateKey();
    }

    static synchronized void setze(Context c, String dienst, String wert) throws Exception {
        Cipher x = Cipher.getInstance(ART);
        x.init(Cipher.ENCRYPT_MODE, haupt(true));
        x.updateAAD(dienst.getBytes(StandardCharsets.UTF_8));
        String t = Base64.encodeToString(x.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(x.doFinal(wert.getBytes(StandardCharsets.UTF_8)), Base64.NO_WRAP);
        if (!p(c).edit().putString(dienst, t).commit()) throw new Exception("Speichern fehlgeschlagen");
    }

    static synchronized String hol(Context c, String dienst) {
        String t = p(c).getString(dienst, null);
        if (t == null) return null;
        try {
            String[] a = t.split(":");
            Cipher x = Cipher.getInstance(ART);
            x.init(Cipher.DECRYPT_MODE, haupt(false), new GCMParameterSpec(128, Base64.decode(a[0], Base64.NO_WRAP)));
            x.updateAAD(dienst.getBytes(StandardCharsets.UTF_8));
            return new String(x.doFinal(Base64.decode(a[1], Base64.NO_WRAP)), StandardCharsets.UTF_8);
        } catch (Exception e) { return null; }
    }

    static boolean da(Context c, String dienst) { return hol(c, dienst) != null; }
    static synchronized void weg(Context c, String dienst) { p(c).edit().remove(dienst).commit(); }
}
