import type { Workout } from './typen.ts'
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
import { AUSF } from './ausfuehrung.ts'
import { baueplan } from './plan.ts'
import { UE, UEBUNGEN } from './uebungen.ts'
import { belegteZahlen, fremdeZahlen, kuerze, pruefePlan } from './pruefer.ts'
import { leereDaten, type Daten } from './typen.ts'
import { zielgewicht } from './steigerung.ts'
import { erkannt, hoeher, leiter, passend, tiefer } from './stufen.ts'
import { sicherheit } from './sicherheit.ts'
import { auswerten, checkWoche, faellig } from './wochencheck.ts'
const H = '2027-01-15', D = (f: (d: Daten) => void = () => {}) => { const d = leereDaten(2027); d.profil.fertig = true; d.profil.start = '2027-01-01'; f(d); d.plan = baueplan(d.profil); return d }
describe('Antworten ohne KI', () => {
  it('rät zum passenden Split', () => { const r = regelantwort('Welcher Split passt zu mir?', D(), H, 2027)!; expect(r.t).toMatch(/Ganzkörper/); expect(r.src).toBeTruthy(); expect(regelantwort('Push Pull oder Ganzkörper?', D(d => { d.profil.days = 6 }), H, 2027)!.t).toMatch(/Push, Pull, Beine/) })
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
  const E3 = ['A', 'B', 'C', 'D', 'E'] as const
  const roh = (d: Daten) => Object.fromEntries(E3.map(e => [e, d.plan[e].map(x => ({ id: x.id, v: 0, s: x.s, wdh: x.lo + '-' + x.hi, warum: 'Passt zu dir' }))]))
  it('nimmt einen gültigen Plan samt Ausführung', () => {
    const d = D(), o = roh(d), l = o.A.find(x => UE[x.id].mu === 'zugh')!; l.v = 1; l.wdh = '8-12'
    const r = pruefePlan({ ...o, grund: 'Passt zu deinem Ziel' }, d); expect(r.fehler).toEqual([])
    expect(r.plan!.A.find(x => x.id === l.id)).toMatchObject({ v: 1, lo: 8, hi: 12, g: 'Passt zu dir' })
  })
  it('lehnt Unsinn ab, ohne auf eine Vorlage auszuweichen', () => {
    const d = D(), ok = roh(d), A = ok.A, m = (o: object) => ({ ...ok, A: A.map((q, i) => i ? q : { ...q, ...o }) })
    for (const x of [null, {}, { A: 'x' }, { ...ok, A: [] }, m({ id: '99999999' }), m({ s: 40 }), m({ v: 9 }), m({ v: -1 }), m({ v: 'weit' }), m({ wdh: '1-3' }), m({ wdh: '15-20' }), { ...ok, A: A.map(() => A[0]) }, { ...ok, A: A.filter(q => UE[q.id].mu !== 'zugh' && UE[q.id].mu !== 'zugv').concat(ok.C.filter(q => UE[q.id].mu === 'trizeps')) }]) { const r = pruefePlan(x, d); expect(r.plan, JSON.stringify(x)?.slice(0, 80)).toBeNull(); expect(r.fehler.length).toBeGreaterThan(0) }
    expect(pruefePlan({ ...ok, A: A.map(q => ({ ...q, s: 4 })), B: ok.B.map(q => ({ ...q, s: 4 })) }, D(x => { x.profil.dur = 45 })).plan).toBeNull()
  })
  it('streicht erfundene Zahlen und Studien aus Begründungen', () => { const d = D(), o = roh(d); o.A[0].warum = 'Bringt 30 % mehr Kraft'; const r = pruefePlan({ ...o, grund: 'Laut Studie von Müller et al.' }, d); expect(r.fehler).toEqual([]); expect(r.plan!.A[0].g).toBeUndefined(); expect(r.grund).toBe('') })
  it('jede Übung hat eine vollständige Ausführung, jede Wahl der Vorlage ist erlaubt', () => {
    for (const u of UEBUNGEN) { expect(AUSF[u.id]?.length, u.n).toBeGreaterThan(0); expect(new Set(AUSF[u.id].map(v => v.n)).size).toBe(AUSF[u.id].length); for (const v of AUSF[u.id]) { expect(v.d.length, u.n + v.n).toBeGreaterThanOrEqual(2); for (const [t, x] of v.d) expect(t.length > 3 && x.length > 5, u.n + v.n).toBe(true) } }
    for (const goal of [0, 1, 2, 3]) for (const exp of [0, 1, 2]) for (const dur of [45, 60, 75]) for (const days of [2, 3, 4]) { const d = D(x => { Object.assign(x.profil, { goal, exp, dur, days }) }); if (goal === 3 && exp === 0) continue; expect(pruefePlan({ ...roh(d), grund: '' }, d).fehler, JSON.stringify({ goal, exp, dur, days })).toEqual([]) }
  })
  it('Tage und Kennungen belegen keine Kilos', () => {
    const b = belegteZahlen({ vorTagen: 7, id: '0150', kgHeute: 42.5, kraftVeraenderungProzent: 3.1, zielProtein: 135, verlauf: [{ saetze: ['40 kg x 10, Reserve 3'] }], letzte: ['Beinpresse: 60x12'] })
    expect(fremdeZahlen('7 kg Muskeln und 12 % mehr', b)).toEqual(['7 kg', '12 %']); expect(fremdeZahlen('Heute 42,5 kg, zuletzt 40 kg und 60 kg, 3,1 % stärker, 135 g Protein', b)).toEqual([])
  })
  it('steigert jede Ausführung für sich', () => {
    const d = D(), x = { id: '0150', s: 2, lo: 8, hi: 10, art: 1 as const }, w = (tag: string, v: number | undefined, kg: number) => d.workouts.push({ d: tag, start: Date.parse(tag), end: 0, unit: 'A', modus: 'voll', entries: [{ id: '0150', v, sets: [{ w: kg, r: 10, rir: 2, done: true }, { w: kg, r: 10, rir: 2, done: true }] }] })
    w('2027-01-10', 0, 50); w('2027-01-12', 2, 60)
    expect(zielgewicht({ ...x, v: 0 }, d, H).w).toBe(52.5); expect(zielgewicht({ ...x, v: 2 }, d, H).w).toBe(62.5)
    const neu = zielgewicht({ ...x, v: 1 }, d, H); expect(neu.grund).toBe('neu'); expect(neu.w).toBeGreaterThan(30); expect(neu.w).toBeLessThan(60)
  })
})

describe('Gewichtsstufen', () => {
  const ein = (id: string, ...ws: number[]): Workout[] => ws.map((w, i) => ({ d: '2026-12-' + String(10 + i), start: i, end: i, unit: 'A', modus: 'import', entries: [{ id, sets: [{ w, r: 10, done: true, rir: null }] }] }) as Workout)
  const q = (o: { workouts?: Workout[]; stufen?: Record<string, string> } = {}) => ({ workouts: [], ...o })
  it('Kurzhanteln: 30, 32, 34, nie 31', () => {
    const l = leiter('0289', q()); expect([hoeher(30, l), hoeher(32, l), tiefer(30, l), hoeher(31, l), tiefer(31, l), passend(31, l)]).toEqual([32, 34, 28, 32, 30, 30])
    expect([hoeher(9, l), hoeher(10, l), tiefer(12, l)]).toEqual([10, 12, 10]); expect(hoeher(30, leiter('0289', q({ stufen: { hantel: 'zweihalb' } })))).toBe(32.5)
    for (const u of UEBUNGEN) if (u.g[0] === 2) expect(leiter(u.id, q())).not.toContain(31)
  })
  it('steigert auf die nächste echte Hantel, auch nach einem falschen Zwischengewicht', () => {
    const x = { id: '0289', s: 3, lo: 8, hi: 10, art: 1 as const }, w = (kg: number, r: number) => [{ d: '2026-12-28', start: 1, end: 2, unit: 'A', modus: 'voll', entries: [{ id: '0289', sets: Array.from({ length: 3 }, () => ({ w: kg, r, done: true, rir: 2 })) }] }] as Workout[]
    expect(zielgewicht(x, { workouts: w(30, 10), fest: {} }, '2026-12-30').w).toBe(32); expect(zielgewicht(x, { workouts: w(31, 9), fest: {} }, '2026-12-30').w).toBe(30)
    const z = zielgewicht(x, { workouts: w(10, 10), fest: {} }, '2026-12-30'); expect([z.w, z.grund]).toEqual([10, 'gleich']); expect(zielgewicht(x, { workouts: w(10, 12), fest: {} }, '2026-12-30').w).toBe(12)
  })
  it('erkennt Pfund-Platten am Verlauf, Kilo bleibt Kilo', () => {
    const p = ein('0150', 50, 54, 59, 64, 68), l = leiter('0150', q({ workouts: p })); expect(erkannt('0150', p)).toBe('lb'); expect([hoeher(54, l), tiefer(54, l), hoeher(68, l)]).toEqual([59, 50, 73])
    expect(erkannt('0150', ein('0150', 40, 45, 50, 60))).toBe(''); expect(hoeher(50, leiter('0150', q({ workouts: ein('0150', 40, 45, 50, 60) })))).toBe(52.5)
    expect(hoeher(50, leiter('0150', q({ stufen: { '0150': 's5' } })))).toBe(55); expect(leiter('0025', q({ workouts: p })).slice(0, 3)).toEqual([20, 22.5, 25])
  })
})
describe('Kürze', () => {
  it('endet am ganzen Satz, lässt Kurzes und Warnungen in Ruhe', () => {
    const lang = 'Pause heute. ' + 'Mach morgen Einheit B mit 42,5 kg und z. B. 3 Sätzen am Gerät. '.repeat(8) + 'Wann peilst du das an?', k = kuerze(lang)
    expect(k.split(/\s+/).length).toBeLessThanOrEqual(55); expect(k.startsWith('Pause heute.')).toBe(true); expect(k).toMatch(/Gerät\.$/)
    expect(kuerze('Nein. Mach weiter?')).toBe('Nein. Mach weiter?'); expect(kuerze(lang + ' Bei Schmerz zum Arzt.')).toContain('Arzt')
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
