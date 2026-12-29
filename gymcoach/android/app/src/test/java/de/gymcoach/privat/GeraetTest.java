package de.gymcoach.privat;

import static org.junit.Assert.*;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.util.Arrays;
import org.junit.Test;

public class GeraetTest {
    private static final java.util.List<String> HOSTS = Arrays.asList("openrouter.ai", "api.elevenlabs.io", "world.openfoodfacts.org");

    @Test public void nurFesteAdressen() {
        for (String z : new String[] {"or/chat", "or/modelle", "or/key", "el/stimmen", "el/stt"}) pruef(Ziel.von(z, "../../böse?x=https://evil.example"));
        pruef(Ziel.von("el/tts", "ErXwobaYiN019PkySvjV"));
        pruef(Ziel.von("off/produkt", "4006381333931"));
        pruef(Ziel.von("off/suche", "Käse & Brot #1 @evil.example/../"));
    }
    private void pruef(Ziel z) { URI u = URI.create(z.url); assertEquals("https", u.getScheme()); assertTrue(HOSTS.contains(u.getHost())); assertEquals(-1, u.getPort()); assertNull(u.getUserInfo()); assertFalse(z.url.contains("evil.example/")); }

    @Test public void boesesWirdAbgelehnt() {
        for (String[] x : new String[][] {{"https://evil.example", ""}, {"or/../x", ""}, {null, null}, {"el/tts", "a/../../v1/user"}, {"el/tts", ""}, {"off/produkt", "123/../../x"}, {"off/produkt", "12"}, {"off/suche", " "}})
            assertThrows(IllegalArgumentException.class, () -> Ziel.von(x[0], x[1]));
    }

    @Test public void schluesselWerdenNichtVertauscht() {
        String or = "sk-or-" + "v1-" + "0a1b2c3d".repeat(6), el = "sk" + "_" + "0a1b2c3d".repeat(6);
        assertTrue(Ziel.passt("or", or)); assertTrue(Ziel.passt("el", el));
        assertFalse(Ziel.passt("or", el)); assertFalse(Ziel.passt("el", or)); assertFalse(Ziel.passt("or", or + "\r\nX: y")); assertFalse(Ziel.passt("x", or));
        assertEquals("", Ziel.von("or/modelle", null).dienst); assertEquals("", Ziel.von("off/suche", "x").dienst);
    }

    @Test public void absturzKostetKeinenStand() throws Exception {
        File d = Files.createTempDirectory("stand").toFile();
        Speicher s = new Speicher(d);
        assertNull(s.laden()[0]);
        s.sichern("eins"); s.sichern("zwei");
        assertArrayEquals(new String[] {"zwei", "eins"}, s.laden());
        try (FileOutputStream o = new FileOutputStream(new File(d, "stand.neu"))) { o.write("hal".getBytes()); } // Absturz mitten im Schreiben
        assertEquals("zwei", new Speicher(d).laden()[0]);
        new File(d, "stand.json").renameTo(new File(d, "stand.alt.json")); // Absturz zwischen den Umbenennungen
        assertNull(new Speicher(d).laden()[0]); assertEquals("zwei", new Speicher(d).laden()[1]);
        s.loeschen(); assertEquals(0, d.list().length);
    }

    @Test public void zuGrosseAntwortBrichtAb() throws Exception {
        assertEquals(10, Netz.lies(new ByteArrayInputStream(new byte[10]), 10, Long.MAX_VALUE).length);
        assertThrows(IOException.class, () -> Netz.lies(new ByteArrayInputStream(new byte[11]), 10, Long.MAX_VALUE));
    }

    @Test public void waagenBytes() { assertEquals("ac02f700", Waage.hex(Waage.bytes("ac02f700"))); }
}
