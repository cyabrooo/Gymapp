/* Langzeittest des Coachs: erfundene Menschen trainieren Monate im Zeitraffer, der Coach (echte KI) baut und ändert ihren Plan.
 * Regeln, Prüfer und KI-Aufrufe sind die der App. Nur Körper und Alltag sind simuliert.
 * Mit OHNE_KI=1 laufen nur die festen Regeln, kostenlos.
 * Lauf: OPENROUTER_KEY=... node scripts/langzeit.ts [Teil des Namens] [Wochen] [Ausgabeordner]. Kostet echtes Guthaben, etwa 0,50 $ je Person und Quartal. */
import { writeFileSync } from 'node:fs'
import { G } from '../src/geraet/bruecke.ts'
import { abstand, alsDatum, plus, tag } from '../src/kern/datum.ts'
import { aktuell, tagSumme, ziele } from '../src/kern/ernaehrung.ts'
import { variante } from '../src/kern/ausfuehrung.ts'
import { EINHEITEN, baueplan, heutigePlan, wdh } from '../src/kern/plan.ts'
import { pruefeAktion } from '../src/kern/pruefer.ts'
import { blockFaellig, tauschVorschlag } from '../src/kern/langfrist.ts'
import { zielgewicht } from '../src/kern/steigerung.ts'
import { hoeher, leiter, passend } from '../src/kern/stufen.ts'
import { leereDaten, type Aktion, type Daten, type Profil } from '../src/kern/typen.ts'
import { UE } from '../src/kern/uebungen.ts'
import { auswerten, checkWoche } from '../src/kern/wochencheck.ts'
import { fragCoach, kiAuswertung, kiPlan } from '../src/ki/coach.ts'

const KEY = process.env.OPENROUTER_KEY ?? '', OHNE = !!process.env.OHNE_KI
if (!KEY && !OHNE) throw Error('OPENROUTER_KEY fehlt')
const kopf = { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }
Object.assign(G, { netz: async ({ ziel, koerper }: { ziel: string; koerper?: string }) => {
  for (let i = 0; ; i++) {
  const r = await fetch('https://openrouter.ai/api/v1/' + (ziel === 'or/modelle' ? 'models' : ziel === 'or/key' ? 'key' : 'chat/completions'), { method: koerper ? 'POST' : 'GET', headers: kopf, body: koerper, signal: AbortSignal.timeout(170e3) })
  if (r.status === 402 && i < 12) { await new Promise(ok => setTimeout(ok, 15e3)); continue } // mehrere Läufe zugleich: OpenRouter reserviert Guthaben
  return { status: r.status, text: await r.text() }
  }
} })

/* ---------- Körper und Alltag ---------- */
interface Woche { kommt?: number; schlaf?: number; kraft?: number; check?: Partial<Record<number, number>>; note?: string; essen?: number }
interface Person { name: string; profil: Partial<Profil>; verbrauch: number; start: number; tempo: number; woche: (w: number) => Woche; fragen?: Record<number, string> }
const [, , teil = '', n = '13', ordner = '.'] = process.argv
const FRAGE = { 3: 'Wie läuft es bei mir, und soll ich etwas am Plan ändern?', 12: 'Ich mache das jetzt drei Monate. Was hat sich verändert und wie geht es weiter?', 25: 'Ein halbes Jahr ist rum. Was ist der nächste Schritt?' }
const LEUTE: Person[] = [
  { name: 'Wiedereinsteiger im Defizit, alles läuft', profil: { goal: 0, exp: 1, cm: 180, kg: 88, jahr: 1993, why: 'Fitter im Alltag', life: { 0: true } }, verbrauch: 1, start: 1, tempo: 1, woche: () => ({}) },
  { name: 'Frau, Muskelaufbau, Schwerpunkt Gesäß', profil: { goal: 2, exp: 0, sex: 1, cm: 168, kg: 60, jahr: 1996, fokus: 1, why: 'Kräftiger werden' }, verbrauch: 1, start: .6, tempo: 1.2, woche: w => ({ schlaf: w % 5 === 4 ? 6.2 : 7.6 }) },
  { name: 'Gewicht bewegt sich nicht', profil: { goal: 0, exp: 1, cm: 178, kg: 92, jahr: 1988 }, verbrauch: .8, start: 1, tempo: .8, woche: () => ({ check: { 0: 1 } }) },
  { name: 'Schlechter Schlaf und Stress ab Woche 5', profil: { goal: 0, exp: 2, cm: 182, kg: 85, jahr: 1990, life: { 2: true, 3: true } }, verbrauch: 1, start: 1.2, tempo: .7, woche: w => w >= 5 && w <= 8 ? { schlaf: 5.2, kraft: .93, check: { 0: 2, 1: 2, 3: 2, 5: 2 }, note: 'Projekt frisst mich auf, schlafe schlecht' } : {} },
  { name: 'Kommt selten, isst nach Lust', profil: { goal: 0, exp: 1, cm: 176, kg: 90, jahr: 1992, life: { 0: true } }, verbrauch: 1, start: .9, tempo: .8, woche: w => ({ kommt: w % 3 ? 1 : 2, essen: 1.28, check: { 5: 1, 7: 2, 8: w % 4 === 2 ? 1 : 0 }, note: w === 4 ? 'Schaffe es einfach nicht öfter' : '' }) },
  { name: 'Stillstand ab Woche 6', profil: { goal: 2, exp: 2, cm: 184, kg: 82, jahr: 1991, fokus: 2 }, verbrauch: 1, start: 1.35, tempo: .5, woche: w => ({ kraft: w > 6 ? -1 : 1 }) },
  { name: 'Schulter, Krankheit, Urlaub', profil: { goal: 3, exp: 1, cm: 175, kg: 78, jahr: 1985 }, verbrauch: 1, start: 1, tempo: .9, woche: w => w === 4 || w === 5 ? { check: { 4: 2, 6: 1 }, note: 'Schulter zwickt beim Drücken seit Tagen' } : w === 8 ? { kommt: 0, check: { 5: 4, 0: 1 }, note: 'Lag mit Grippe flach' } : w === 10 || w === 11 ? { kommt: 0, check: { 5: 3, 8: 2 }, note: 'Urlaub ohne Studio' } : {} },
  { name: 'Nimmt zu schnell ab, viel Hunger', profil: { goal: 0, exp: 1, sex: 1, cm: 170, kg: 74, jahr: 1994 }, verbrauch: 1.28, start: .65, tempo: .8, woche: () => ({ check: { 2: 1 } }) }
]
let saat = Number(process.env.SAAT ?? 7)
const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647, streu = (b: number) => (zufall() + zufall() - 1) * b
/** Übliche Startkraft (1RM in kg) grob nach Muskelgruppe, nur für die Simulation. */
const basis = (id: string): number => { const u = UE[id], m = u.mu; return ({ knie: u.n.includes('presse') ? 150 : 70, huefte: 80, gesaess: 85, druck: 60, schraeg: 52, ueberkopf: 38, zugh: 62, zugv: 62, beuger: 48, strecker: 55, seit: 12, bizeps: 24, trizeps: 32, bauch: 40, waden: 90, hinten: 32, abd: 55 } as Record<string, number>)[m] ?? 40 }

const datei = (p: Person) => `${ordner}/${p.name.replace(/[^\wäöüß]+/gi, '-')}.md`
async function lebe(p: Person, wochen: number): Promise<string> {
  let heute = '2027-01-04'
  const start = heute, uhr = () => alsDatum(heute).getTime() + 6 * 36e5
  let d: Daten = leereDaten(2027)
  Object.assign(d.profil, { fertig: true, wks: 12, start, startKg: p.profil.kg }, p.profil); d.einst.share = { 0: true, 1: true, 2: true, 3: true, 4: false } as Daten['einst']['share']; d.einst.capT = '40'
  let kg = d.profil.kg, kosten = 0, rufe = 0, fehler = 0
  const u = { d: () => d, buchen: (v: Daten['verbrauch']) => { kosten = v.T; rufe++; d = { ...d, verbrauch: v } }, jetzt: uhr }, o: string[] = [`# ${p.name}`, '']
  const kraft: Record<string, number> = {}, name = (id: string) => UE[id]?.n ?? id, st = (id: string) => kraft[id] ??= basis(id) * p.start * (1 + streu(.12))
  const zeile = (e: 'A' | 'B' | 'C') => `${e}: ` + d.plan[e].map(x => `${name(x.id)}${x.v ? ` (${variante(x.id, x.v)?.n})` : ''} ${x.s}×${x.lo}-${x.hi}`).join('; ')
  const titel = (a: Aktion) => a.typ === 'tausch' ? `Tausch ${a.einheit}: ${name(a.alt)} → ${name(a.neu)}` : a.typ === 'saetze' ? `${a.einheit}: ${name(a.id)} ${a.s} Sätze` : a.typ === 'wdh' ? `${a.einheit}: ${name(a.id)} ${a.lo}-${a.hi} Wdh.` : a.typ === 'ausfuehrung' ? `${a.einheit}: ${name(a.id)}, ${variante(a.id, a.v)?.n}` : a.typ === 'kalorien' ? `Kalorien ${a.delta > 0 ? '+' : ''}${a.delta}` : a.typ
  const setze = (a: Aktion, at: number) => {
    if (!pruefeAktion(a, d, 2027).ok) return
    if (a.typ === 'kalorien') { d.kadj += a.delta; d.kadjAm = heute; d.anpassungen.unshift({ at, t: titel(a) }); return }
    if (!('einheit' in a)) return
    if (a.typ === 'tausch') d.tauschAm = heute
    d.plan[a.einheit] = d.plan[a.einheit].map(x => a.typ === 'tausch' ? x.id === a.alt ? (([lo, hi]) => ({ id: a.neu, s: x.s, lo, hi, art: UE[a.neu].art, v: a.v ?? 0 }))(wdh(UE[a.neu].art, d.profil.goal)) : x : x.id !== a.id ? x : a.typ === 'saetze' ? { ...x, s: a.s } : a.typ === 'wdh' ? { ...x, lo: a.lo, hi: a.hi } : { ...x, v: a.v })
    d.anpassungen.unshift({ at, t: `${titel(a)}. ${a.grund}` })
  }
  const pl = OHNE ? { plan: baueplan(d.profil), grund: 'Regelplan' } : await kiPlan(u); d.plan = pl.plan; d.kiPlanAm = heute; d.planVon = 'ki'; o.push('Startplan: ' + pl.grund, ...EINHEITEN.map(zeile), '')
  const anfang: Record<string, number> = {}
  for (let w = 1; w <= wochen; w++) {
    const W = p.woche(w), kommt = Math.min(d.profil.days, W.kommt ?? d.profil.days), tage = [0, 2, 4, 5].slice(0, kommt)
    for (let t = 0; t < 7; t++) {
      const schlaf = Math.round(((W.schlaf ?? 7.4) + streu(.8)) * 10) / 10; d.schlaf[heute] = schlaf
      const z = ziele(d.profil, aktuell(d), 2027, d.kadj), k = Math.round(z.k * (W.essen ?? 1) * (1 + streu(.08)))
      d.essen[heute] = { Mittagessen: [{ n: 'Tag', g: null, k, p: z.p * (1 + streu(.15)), c: z.c, f: z.f }] }
      kg += (k - z.tdee * p.verbrauch) / 7700; if (t % 2 === 0) d.gewicht.push({ d: heute, w: Math.round((kg + streu(1)) * 10) / 10, at: uhr(), src: 'waage' })
      if (tage.includes(t)) {
        const l = heutigePlan(d, d.naechste), entries = l.map(x => {
          const S = st(x.id) * (W.kraft && W.kraft > 0 ? W.kraft : 1) * (1 + streu(.035)); anfang[x.id] ??= S
          const stufen = leiter(x.id, d), z1 = zielgewicht(x, d, heute); let g = z1.w
          if (z1.grund === 'neu' && stufen.length) g = passend(S / (1 + (x.hi + 2) / 30), stufen) // tastet sich heran wie im Studio
          const sets = Array.from({ length: x.s }, (_, i) => { const kann = Math.floor(g ? 30 * (S * (1 - .025 * i) / g - 1) : x.lo + 3 + w / 4), r = Math.max(1, Math.min(x.hi, kann)), rir = Math.max(0, Math.min(5, kann - r)); const q = { w: g, r, done: true, rir }; if (rir >= 4 && g) g = hoeher(g, stufen); return q })
          // Anpassung des Körpers: gute Wochen bringen Kraft, schlechte kaum
          const reiz = Math.min(1.25, .7 + x.s * .12) * p.tempo * (schlaf < 6 ? .2 : 1) * (d.profil.goal === 0 ? .75 : 1) * (W.kraft === -1 ? 0 : 1)
          kraft[x.id] = st(x.id) * (1 + .011 * reiz / (1 + (st(x.id) / anfang[x.id] - 1) * 5))
          return { id: x.id, ...(x.v === undefined ? {} : { v: x.v }), sets }
        })
        d.workouts.push({ d: heute, start: uhr(), end: uhr() + 55 * 6e4, unit: d.naechste, modus: d.reise ? 'reise' : d.kurz ? 'kurz' : 'voll', entries }); d.fest = {}
        d.naechste = ({ A: 'B', B: 'C', C: 'A' } as const)[d.naechste]
        const n = tauschVorschlag(d, heute); if (n) { d.vorschlag = n; d.tauschAm = heute }
      }
      if (t < 6) heute = plus(heute, 1)
    }
    // Sonntag: Check wie in der App, dann der Coach
    d.check = { wk: [1, 0, 0, 1, 0, 0, null, 0, 0].map((x, i) => W.check?.[i] ?? x), iv: 0, note: W.note ?? '', offen: false }
    if (d.check.wk[3] === 1 && !W.check) d.check.wk[3] = 0
    const f = auswerten(d, heute, 2027); d.vol = 0; d.kurz = false; d.reise = false; if (d.check.wk[4] === 0) d.off = null
    Object.assign(d, f.setzen); d.protokolle.push({ woche: checkWoche(d, heute), fazit: f.zeilen, fokus: f.fokus, at: uhr() })
    const regel = d.vorschlag; d.vorschlag = null
    o.push(`## Woche ${w}`, `Alltag: ${kommt} von ${d.profil.days} Trainings, Schlaf ${(W.schlaf ?? 7.4).toFixed(1)} h, ${kg.toFixed(1)} kg, Ziel ${ziele(d.profil, aktuell(d), 2027, d.kadj).k} kcal${W.note ? ', Notiz: ' + W.note : ''}`, `Check: ${f.zeilen[3].d}`)
    if (OHNE || (w > 14 && w % 2)) { if (regel) { setze(regel, uhr() + 9); o.push(`- Regel der App: ${titel(regel)}`) } } else try {
      const x = await kiAuswertung(u, f.zeilen), l = [...x.klein, ...(x.gross ? [x.gross] : [])]; l.forEach((a, i) => setze(a, uhr() + i)); d.auswertung = { ...x.a, at: uhr(), ch: x.klein.map(titel) }; d.ansagen = [...d.ansagen, { d: heute, lage: x.a.lage, t: x.a.t }].slice(-12)
      o.push(`Coach (${x.a.lage}): ${x.a.t}`, ...l.map(a => `- ${titel(a)}. ${'grund' in a ? a.grund : ''}`))
      if (!x.gross && regel) { setze(regel, uhr() + 9); o.push(`- Regel der App: ${titel(regel)}`) }
    } catch (e) { fehler++; o.push('FEHLER: ' + (e as Error).message) }
    if (blockFaellig(d, heute)) { d.blockAm = heute; if (OHNE) { d.kiPlanAm = heute; o.push('Neuer Block fällig') } else try {
      const alt = EINHEITEN.flatMap(e => d.plan[e].map(x => x.id)), b = await kiPlan(u, true), neu = EINHEITEN.flatMap(e => b.plan[e].map(x => x.id)); d.plan = b.plan; d.kiPlanAm = heute; d.bloecke++; d.profil.start = heute; d.profil.startKg = aktuell(d)
      o.push(`NEUER BLOCK: ${b.grund}`, `Bleibt: ${neu.filter(x => alt.includes(x)).length} von ${neu.length}, neu: ${neu.filter(x => !alt.includes(x)).map(name).join(', ') || 'keine'}`, ...EINHEITEN.map(zeile))
    } catch (e) { fehler++; o.push('FEHLER Block: ' + (e as Error).message) } }
    const q = OHNE ? '' : p.fragen?.[w] ?? (FRAGE as Record<number, string>)[w]
    if (q) try { const a = await fragCoach(u, q); d.chat.push({ me: true, t: q, at: uhr() }, { me: false, t: a.text, at: uhr() }); o.push(`Frage: ${q}`, `Antwort (${a.tag}): ${a.text}${a.akt ? ' [Vorschlag: ' + titel(a.akt) + ']' : ''}`) } catch (e) { fehler++; o.push('FEHLER Frage: ' + (e as Error).message) }
    o.push(''); heute = plus(heute, 1); if (!OHNE) writeFileSync(datei(p), o.join('\n'))
  }
  const plus1 = Object.entries(anfang).map(([id, a]) => `${name(id)} ${((kraft[id] / a - 1) * 100).toFixed(0)} %`)
  o.push('## Ergebnis', ...EINHEITEN.map(zeile), `Gewicht ${p.profil.kg} → ${kg.toFixed(1)} kg. Kraft: ${plus1.join(', ')}`, `${d.anpassungen.length} Änderungen, ${fehler} Fehler, ${rufe} Anfragen, ${kosten.toFixed(2)} $`, `Tage: ${abstand(start, heute)}, gegessen zuletzt ${Math.round(tagSumme(d, plus(heute, -1)).k)} kcal`)
  return o.join('\n')
}
for (const p of LEUTE.filter(x => x.name.includes(teil))) { const t = await lebe(p, Number(n)), f = datei(p); writeFileSync(f, t); console.log(t.split('\n').slice(-4).join('\n'), '\n→', f) }
