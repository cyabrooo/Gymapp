package de.gymcoach.privat;

import java.net.URLEncoder;
import java.util.regex.Pattern;

/** Die einzigen Adressen, mit denen die App spricht. Alles andere lehnt sie ab. Ohne Android-Klassen, damit es sich prüfen lässt. */
final class Ziel {
    final String url, dienst, methode, ua;
    final int limit, warten;
    static final int MAX_SENDEN = 16 << 20;
    private static final String FELDER = "code,product_name_de,product_name,brands,nutriments,serving_quantity,serving_size,quantity,allergens_tags,labels_tags";
    private static final Pattern STIMME = Pattern.compile("[A-Za-z0-9]{10,40}"), EAN = Pattern.compile("\\d{8,14}");

    private Ziel(String url, String dienst, String methode, int limit, int warten) {
        this.url = url; this.dienst = dienst; this.methode = methode; this.limit = limit; this.warten = warten;
        this.ua = "GymCoachPrivat/1.0 (Android)";
    }

    static Ziel von(String z, String pfad) {
        String p = pfad == null ? "" : pfad;
        switch (z == null ? "" : z) {
            case "or/chat": return new Ziel("https://openrouter.ai/api/v1/chat/completions", "or", "POST", 4 << 20, 150_000);
            case "or/modelle": return new Ziel("https://openrouter.ai/api/v1/models", "", "GET", 12 << 20, 30_000);
            case "or/key": return new Ziel("https://openrouter.ai/api/v1/key", "or", "GET", 1 << 20, 20_000);
            case "el/stimmen": return new Ziel("https://api.elevenlabs.io/v2/voices?page_size=30", "el", "GET", 4 << 20, 20_000);
            case "el/tts":
                if (!STIMME.matcher(p).matches()) throw new IllegalArgumentException("Unbekannte Stimme");
                return new Ziel("https://api.elevenlabs.io/v1/text-to-speech/" + p + "?output_format=mp3_44100_64", "el", "POST", 8 << 20, 40_000);
            case "el/stt": return new Ziel("https://api.elevenlabs.io/v1/speech-to-text", "el", "POST", 1 << 20, 40_000);
            case "off/produkt":
                if (!EAN.matcher(p).matches()) throw new IllegalArgumentException("Kein Strichcode");
                return new Ziel("https://world.openfoodfacts.org/api/v2/product/" + p + ".json?lc=de&fields=" + FELDER, "", "GET", 2 << 20, 20_000);
            case "off/suche":
                if (p.trim().isEmpty() || p.length() > 80) throw new IllegalArgumentException("Leere Suche");
                try {
                    return new Ziel("https://world.openfoodfacts.org/cgi/search.pl?search_terms=" + URLEncoder.encode(p, "UTF-8") + "&search_simple=1&action=process&json=1&page_size=20&cc=de&lc=de&fields=" + FELDER, "", "GET", 4 << 20, 25_000);
                } catch (java.io.UnsupportedEncodingException e) { throw new IllegalArgumentException(e); }
            default: throw new IllegalArgumentException("Unbekanntes Ziel");
        }
    }

    /** Sieht das wie ein Schlüssel für diesen Dienst aus? Fängt vertauschte Felder und Tippfehler ab. */
    static boolean passt(String dienst, String k) {
        return "or".equals(dienst) ? k.matches("sk-or-[A-Za-z0-9_-]{20,200}") : "el".equals(dienst) && k.matches("(sk_)?[A-Za-z0-9]{24,200}");
    }
}
