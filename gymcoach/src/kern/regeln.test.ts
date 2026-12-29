/* Regeln, Antworten ohne KI, Backup und Laden. Die Hevy-Prüfung läuft nur, wenn HEVY auf die eigenen Dateien zeigt; sie gehören nicht ins Repository. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SCHNELL, regelantwort } from './antworten.ts'
import { entschluesseln, pwFehler, verschluesseln } from './backup.ts'
import { plus } from './datum.ts'
import { naechsterCheck, termine } from './erinnerung.ts'
import { ziele } from './ernaehrung.ts'
import { lies } from './import.ts'
import { pruefeDaten } from './laden.ts'
import { baueplan } from './plan.ts'
import { pruefePlan } from './pruefer.ts'
import { leereDaten, type Daten } from './typen.ts'
import { zielgewicht } from './steigerung.ts'
import { sicherheit } from './sicherheit.ts'
import { auswerten, checkWoche, faellig } from './wochencheck.ts'
const H = '2027-01-15', D = (f: (d: Daten) => void = () => {}) => { const d = leereDaten(2027); d.profil.fertig = true; d.profil.start = '2027-01-01'; f(d); d.plan = baueplan(d.profil); return d }
describe('Antworten ohne KI', () => {
  it('jede Schnellfrage hat eine', () => { for (const q of SCHNELL) expect(regelantwort(q, D(), H, 2027)?.t.length, q).toBeGreaterThan(20) })
  it('Notfall geht vor', () => { for (const q of ['Ich habe Brustschmerzen beim Training', 'mir ist schwindelig und ich bekomme keine Luft', 'Ich will nicht mehr leben']) expect(sicherheit(q)?.text, q).toMatch(/112|Telefonseelsorge/); for (const q of ['Mein Trizeps brennt', 'Brustpresse statt Bankdrücken?', 'Was kann ich zum Frühstück essen?', 'Mein Arm ist müde']) expect(sicherheit(q), q).toBeNull() })
  it('nennt bei Essstörung keine Kalorien', () => { const d = D(d => { d.profil.health[5] = true }); for (const q of [...SCHNELL, 'Wie viele Kalorien darf ich noch?']) { const r = regelantwort(q, d, H, 2027); if (r) expect(r.t, q).not.toMatch(/\d\s*kcal/) } })
})
describe('Kalorien', () => {
  it('nie Defizit bei Sperrgründen, nie unter Ruheverbrauch', () => {
    for (const sex of [0, 1] as const) for (const kg of [45, 60, 75, 110]) for (const cm of [150, 170, 190]) for (const jahr of [1955, 1996, 2008]) for (let i = -1; i < 8; i++) { const d = D(d => { Object.assign(d.profil, { sex, kg, cm, jahr, goal: 0 }); if (i >= 0) d.profil.health[i] = true }), z = ziele(d.profil, kg, 2027); expect(z.k, JSON.stringify([sex, kg, cm, jahr, i])).toBeGreaterThanOrEqual(z.bmr - 6); for (const v of [z.k, z.p, z.f, z.c]) { expect(Number.isFinite(v)).toBe(true); expect(v).toBeGreaterThanOrEqual(0) } }
  })
})
describe('Wochen-Check', () => {
  it('fällig, dann nicht doppelt', () => { const so = '2027-01-17', d = D(); expect(faellig(d, so)).toBe(true); d.protokolle.push({ woche: checkWoche(d, so), am: so, w: [], note: '', zeilen: [], fokus: '' } as never); expect(faellig(d, so)).toBe(false); expect(faellig(d, plus(so, 1))).toBe(false); expect(faellig(d, plus(so, 7))).toBe(true) })
  it('Erinnerungen liegen in der Zukunft und lassen sich abschalten', () => { const t = new Date(2027, 0, 15, 10).getTime(), d = D(); const l = termine(d, t); expect(l.length).toBeGreaterThan(1); for (const x of l) expect(x).toBeGreaterThan(t); d.einst.rm.on = false; expect(termine(d, t)).toEqual([]); d.protokolle.push({ woche: checkWoche(d, H), am: H } as never); expect(naechsterCheck(d, t) > H).toBe(true) })
  it('Schmerz führt nie zu mehr Training', () => { for (let v = 0; v < 4; v++) { const d = D(); d.check.wk = [0, 0, 0, 0, v, 0, 0, 0, 0, 0]; const f = auswerten(d, H, 2027); expect(f.zeilen.length).toBeGreaterThan(0); if (v === 2) expect(f.setzen.vol ?? 0).toBeLessThanOrEqual(0) } })
})
describe('Startgewicht', () => {
  const w = (id: string, kg: number, d = H) => ({ d, start: Date.parse(d), end: Date.parse(d), unit: '', modus: 'import' as const, entries: [{ id, sets: [{ w: kg, r: 10 }, { w: kg, r: 10 }] }] }), x = { id: '2661', s: 3, lo: 8, hi: 10, art: 1 as const }
  it('nutzt eine sehr ähnliche Übung vorsichtig, eigene Werte gehen vor', () => {
    const z = (l: ReturnType<typeof w>[]) => zielgewicht(x, { workouts: l, fest: {} }, H).w
    expect(z([])).toBe(5); expect(z([w('0218', 64)])).toBeGreaterThan(45); expect(z([w('0218', 64)])).toBeLessThan(60); expect(z([w('0218', 64), w('2661', 30)])).toBeLessThanOrEqual(30); expect(z([w('0739', 100)])).toBe(5)
  })
})
describe('KI-Plan', () => {
  it('lehnt Unsinn ab und nimmt den Regelplan', () => {
    const d = D(), ok = Object.fromEntries((['A', 'B', 'C'] as const).map(e => [e, d.plan[e].map(x => ({ id: x.id, s: x.s }))]))
    expect(pruefePlan({ ...ok, grund: 'Passt zu deinem Ziel' }, d.plan, d).fehler).toEqual([])
    for (const x of [null, {}, { A: 'x' }, { ...ok, A: [] }, { ...ok, A: ok.A.map(q => ({ ...q, id: '99999999' })) }, { ...ok, A: ok.A.map(q => ({ ...q, s: 40 })) }, { ...ok, A: ok.A.map(() => ok.A[0]) }]) { const r = pruefePlan(x, d.plan, d); expect(r.plan).toBeNull(); expect(r.fehler.length).toBeGreaterThan(0) }
  })
})
describe('Backup und Laden', () => {
  it('kommt gleich zurück, falsches Passwort und kaputte Dateien nicht', async () => {
    const d = D(d => { d.profil.why = 'geheimes Warum' }), t = await verschluesseln(d, 'richtig-langes-pw')
    expect(t).not.toContain('geheimes'); const r = await entschluesseln(t, 'richtig-langes-pw'); expect('d' in r && r.d.profil.why).toBe('geheimes Warum')
    const mitte = Math.floor(t.length * .7), kaputt = t.slice(0, mitte) + (t[mitte] === 'A' ? 'B' : 'A') + t.slice(mitte + 1)
    for (const [x, p] of [[t, 'falsches-passwort'], [kaputt, 'richtig-langes-pw'], [t.slice(0, 200), 'richtig-langes-pw'], ['Hallo', 'richtig-langes-pw'], ['{}', 'richtig-langes-pw'], ['', 'x']]) expect('fehler' in await entschluesseln(x, p)).toBe(true)
    expect(pwFehler('kurz')).toBeTruthy()
  }, 30000)
  it('lädt nur, was Daten sind', () => { for (const x of ['', '{', 'null', '[]', '5', '{"v":999}']) expect(pruefeDaten(x), x).toBeNull(); const d = D(); expect(pruefeDaten(JSON.stringify(d))?.plan.A.length).toBe(d.plan.A.length) })
})
const hevy = process.env.HEVY?.split(':')
describe.runIf(hevy)('Eigene Hevy-Dateien', () => {
  it('jeder Satz kommt an', () => {
    const roh = readFileSync(hevy![0], 'utf8'), r = lies(roh, D())
    if ('fehler' in r) throw Error(r.fehler)
    const z = roh.trim().split(/\r?\n/).length - 1
    console.log(r.zeilen, 'Zeilen in der Datei', z, 'Trainings', r.workouts.length, 'Sätze', r.workouts.flatMap(w => w.entries.flatMap(e => e.sets)).length, 'Cardio', r.cardio.length, 'unbekannt', r.unbekannt, 'Annahmen', r.annahmen)
    expect(r.unbekannt).toEqual([]); const g = lies(readFileSync(hevy![1], 'utf8'), D()); if ('fehler' in g) throw Error(g.fehler); expect(g.art).toBe('gewicht'); expect(g.gewicht.length).toBeGreaterThan(0)
  })
})
