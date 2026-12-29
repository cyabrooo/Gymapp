/* Prüft die App auf einem Emulator oder Handy per USB (Debug-APK), mit einem erfundenen Schlüssel.
 * node e2e/android.mjs [pfad/zur/app-debug.apk]. Achtung: löscht die Daten der App auf dem angeschlossenen Gerät. */
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8, timeout: 240000, stdio: ['ignore', 'pipe', 'pipe'] }).replace(/\r/g, ''), sh = c => adb('shell', c)
const P = 'de.gymcoach.privat', warte = ms => new Promise(r => setTimeout(r, ms)), muss = (x, t) => { if (!x) throw Error(t) }
// Entsteht erst hier, damit kein Scan ihn im Repository findet
const PROBE = 'sk-or-v1-' + Array.from({ length: 64 }, (_, i) => '0123456789abcdef'[(i * 7 + 3) % 16]).join('')
let schlecht = 0; const pruef = async (n, f) => { const t = Date.now(); try { const x = await f(); console.log('ok     ', n, x ?? '', Math.round((Date.now() - t) / 1000) + ' s') } catch (e) { schlecht++; console.log('FEHLER ', n, String(e.message).slice(0, 400)) } }
let b, s
const verbinde = async () => {
  for (let i = 0; i < 80; i++) { try {
    const pid = sh('pidof ' + P).trim(); if (pid) { adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid); b = await chromium.connectOverCDP('http://127.0.0.1:9333', { timeout: 60000 }); s = b.contexts()[0].pages()[0]; if (s) { await s.locator('.app button').first().waitFor({ timeout: 60000 }); s.setDefaultTimeout(60000); return } }
  } catch { /* gleich nochmal */ } await warte(3000) }
  throw Error('App nicht erreichbar')
}
const start = async () => { sh(`am start -W -n ${P}/.MainActivity`); await verbinde() }
const neu = async () => { await b?.close().catch(() => {}); sh('am force-stop ' + P); await start() }
const G = (m, o = {}) => s.evaluate(([m, o]) => window.Capacitor.nativePromise('Geraet', m, o).then(x => ({ ok: x ?? {} }), e => ({ fehler: String(e.message ?? e) })), [m, o])
const datei = p => sh(`run-as ${P} cat ${p} 2>/dev/null || true`), stand = () => JSON.parse(datei(sh(`run-as ${P} find files -type f`).split('\n').find(x => /json|daten/.test(x) && !/alt|vor/.test(x))))
const mitte = (t, exakt = true) => { sh('uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true'); const x = sh('cat /sdcard/u.xml'), m = [...x.matchAll(/<node[^>]*>/g)].map(q => q[0]).find(q => { const y = (/ text="([^"]*)"/.exec(q)?.[1] ?? '') + '|' + (/ class="([^"]*)"/.exec(q)?.[1] ?? ''); return exakt ? y.split('|')[0] === t || y.split('|')[1] === t : y.includes(t) }); if (!m) return null; const [, a, c, d, e] = /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(m).map(Number); return `${(a + d) >> 1} ${(c + e) >> 1}` }
const tippe = async t => { for (let i = 0; i < 12; i++) { const p = mitte(t); if (p) return sh('input tap ' + p); await warte(2000) } throw Error('Nicht auf dem Bildschirm: ' + t) }

await pruef('Installieren und starten', async () => { if (process.argv[2]) adb('install', '-r', '-g', process.argv[2]); sh('pm clear ' + P); sh('logcat -c'); await start() })
await pruef('Einrichten, Plan steht', async () => { for (let i = 0; i < 8; i++) { await s.getByRole('button', { name: /^(Einrichten|Weiter|Los geht’s)$/ }).click() } await s.getByRole('heading', { name: 'Heute' }).waitFor(); await warte(3000); muss(stand().profil.fertig, 'nicht gespeichert') })
await pruef('Satz übersteht hartes Beenden', async () => { await s.getByRole('button', { name: /starten/i }).first().click(); await s.getByRole('button', { name: 'Satz erledigt' }).first().click(); await warte(1500); sh('am force-stop ' + P); await b.close().catch(() => {}); await start(); muss(stand().laufend.sets[0][0].done, 'Satz weg'); await s.getByText(/1 von/).first().waitFor() })
await pruef('Pausenwecker ist bei Android angemeldet', async () => { const { ok } = await G('weckerStand', { id: 'pause' }); await G('wecker', { id: 'probe', at: Date.now() + 25000, titel: 'Pause vorbei', text: 'Satz 2', ton: 0, vib: true, knoepfe: true }); muss(sh('dumpsys alarm | grep -c ' + P + ' || true').trim() !== '0', 'Kein Alarm'); return JSON.stringify(ok) })
await pruef('Wecker klingelt bei gesperrtem Bildschirm', async () => { sh('input keyevent KEYCODE_SLEEP'); for (let i = 0; i < 20; i++) { await warte(4000); if (/Pause vorbei/.test(sh('dumpsys notification --noredact'))) { sh('input keyevent KEYCODE_WAKEUP'); sh('wm dismiss-keyguard'); return } } sh('input keyevent KEYCODE_WAKEUP'); sh('wm dismiss-keyguard'); throw Error('Keine Meldung') })
await pruef('Netz nur zu festen Zielen', async () => { for (const [ziel, pfad] of [['https://example.com', ''], ['off/produkt', '../../x'], ['or/chat/../../x', ''], ['el/tts', '../user'], ['', '']]) { const r = await G('netz', { ziel, pfad, koerper: '{}' }); muss(r.fehler, 'Erlaubt: ' + ziel + ' ' + pfad) } const r = await G('netz', { ziel: 'or/chat', koerper: '{}' }); muss(/Schlüssel/.test(r.fehler ?? ''), 'Ohne Schlüssel: ' + JSON.stringify(r)) })
await pruef('Weboberfläche kommt nicht ins Internet', async () => muss(await s.evaluate(async () => { try { await fetch('https://openrouter.ai/api/v1/models'); return false } catch { return true } }), 'Direkter Zugriff möglich'))
await pruef('Schlüssel eingeben: falscher abgelehnt, richtiger verschlüsselt', async () => {
  const p = s.evaluate(() => window.Capacitor.nativePromise('Geraet', 'schluesselEingeben', { name: 'or' })); await tippe('android.widget.EditText'); sh('input text falsch'); await tippe('Speichern'); await warte(1500); muss(mitte('Speichern'), 'Falscher Schlüssel angenommen')
  sh('input keyevent KEYCODE_MOVE_END'); sh('input keyevent ' + Array(8).fill('KEYCODE_DEL').join(' ')); sh('input text ' + PROBE); await tippe('Speichern'); await p; const { ok } = await G('schluessel'); muss(ok.or === true && ok.el === false, JSON.stringify(ok))
  const alles = sh(`run-as ${P} find . -type f -size -5000k`).split('\n').filter(Boolean); for (const f of alles) muss(!sh(`run-as ${P} grep -c "${PROBE.slice(9, 40)}" "${f}" 2>/dev/null || true`).trim().match(/^[1-9]/), 'Klartext in ' + f); return alles.length + ' Dateien geprüft'
})
await pruef('Schlüssel erreicht die Weboberfläche nicht', async () => { const t = await s.evaluate(async () => JSON.stringify([await window.Capacitor.nativePromise('Geraet', 'schluessel', {}), { ...localStorage }, document.documentElement.outerHTML])); muss(!t.includes(PROBE.slice(9, 40)), 'sichtbar') })
await pruef('Schlüssel überlebt Neustart, Tresor hält', async () => { await neu(); muss((await G('schluessel')).ok.or === true, 'weg') })
await pruef('Kein Schlüssel im Systemprotokoll', async () => { const l = sh('logcat -d'); muss(l.length > 1000, 'Protokoll leer'); muss(!l.includes(PROBE.slice(9, 40)), 'Schlüssel im Protokoll') })
await pruef('Fenster ist gegen Bildschirmfotos geschützt', async () => muss(/SECURE/.test(sh(`dumpsys window windows | grep -A25 "${P}/" | grep -iE "fl=|flags" || true`)), 'FLAG_SECURE fehlt'))
await pruef('App-Sperre deckt nach Neustart ab', async () => {
  sh('locksettings set-pin 1357'); try { const r = await G('schutz', { sperre: true, bild: true }); muss(r.ok?.moeglich, JSON.stringify(r)); await b.close().catch(() => {}); sh('am force-stop ' + P); sh(`am start -W -n ${P}/.MainActivity`); await warte(8000)
    let x = ''; for (let i = 0; i < 6 && !/entsperren|gesperrt|PIN/i.test(x); i++) { sh('uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true'); x = sh('cat /sdcard/u.xml'); await warte(2000) } muss(/entsperren|gesperrt|PIN/i.test(x), 'Keine Sperre'); muss(!/Beinpresse|kcal|Einheit A/.test(x), 'Inhalt sichtbar')
  } finally { sh('locksettings clear --old 1357') } })
await pruef('Beschädigte Datei: letzter guter Stand', async () => { sh('am force-stop ' + P); const l = sh(`run-as ${P} find files -type f`).split('\n').filter(x => /json|daten/.test(x)); const h = l.find(x => !/alt|vor/.test(x)); sh(`run-as ${P} sh -c 'echo kaputt > ${h}'`); await start(); await warte(2500); muss(stand().profil.fertig, 'verloren'); return l.join(' ') })
await pruef('Keine Abstürze', async () => { const l = sh('logcat -d -b crash'); muss(!l.includes(P), l.slice(0, 600)) })
await b?.close().catch(() => {}); sh('rm -f /sdcard/u.xml')
console.log(schlecht ? schlecht + ' Fehler' : 'Alles bestanden'); process.exit(schlecht ? 1 : 0)
