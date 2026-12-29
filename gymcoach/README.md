# Gym Coach

Private Android-App auf Basis von openGym: Trainingsplan, Ernährung und KI-Coach, komplett auf Deutsch. Alle Daten bleiben auf dem Handy, es gibt keinen Server.

- `src/kern/` Regeln ohne Oberfläche (Plan, Steigerung, Kalorien, Prüfer der KI-Antworten), Tests liegen daneben
- `src/ki/` OpenRouter (Denken) und ElevenLabs (Hören, Sprechen)
- `src/geraet/` einzige Verbindung zum Handy, im Browser durch einen Ersatz für Tests vertreten
- `src/app/` Oberfläche
- `android/` Hülle mit Schlüssel-Tresor, festen Netzzielen, Wecker, Waage und App-Sperre

```bash
npm install
npm test && npm run typecheck
npm run build && npm run e2e
npm run geheimnisse            # Dateien; dazu: -- --git oder -- pfad/zur.apk
npm run sync && cd android && ./gradlew :app:assembleRelease
```

Signiert wird mit `~/.gymcoach/keystore.properties` oder dem Pfad in `GYMCOACH_SIGNATUR`. Beides gehört nie ins Repository. API-Schlüssel gibt es nur in der App: Android verschlüsselt sie, die Weboberfläche bekommt sie nie zu sehen.

Quellen: Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut, CC BY 4.0), Open Food Facts (ODbL), Übungsmedien siehe `../NOTICE.md`, Anatomie BodyParts3D und HuBMAP (CC BY 4.0), MakeHuman (CC0), Waagenprotokoll nach openScale (GPLv3). Portionsgrößen sind übliche deutsche Portionen, von Hand gesetzt.

## Prüfstand auf dem Gerät

`scripts/pruefstand.sh` prüft auf Handy oder Emulator, was Android selbst tun muss: Schlüsseltresor, gefälschtes Zertifikat, Wecker, Speicher, App-Sperre. Er braucht keine WebView.
`e2e/android.mjs` klickt zusätzlich durch die Oberfläche. Das ging bisher nicht: In der reinen Software-Emulation stürzt die WebView von Android 14 ab, auch in Androids eigenem Test-Browser. Er braucht ein echtes Handy oder einen Emulator mit KVM.
