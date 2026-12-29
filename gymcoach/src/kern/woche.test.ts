import { describe, expect, it } from 'vitest'
import { regelantwort } from './antworten.ts'
import { stelleBereit } from './eigene.ts'
import { pruefeDaten } from './laden.ts'
import { baueplan } from './plan.ts'
import { alsAktion, alsFund, alsPlan, ausKi, ausText, findeUebung } from './planimport.ts'
import { pruefeAktion, pruefeAntwort, wende } from './pruefer.ts'
import { leererPlan } from './split.ts'
import { leereDaten, type Daten } from './typen.ts'
import { UE, wdhT } from './uebungen.ts'
import { cardioMin, cardioText, dran, geplant, hatWoche, heuteDran, laufPhasen, naechsterTag, offen, verteile, verteileReihum, wtag } from './woche.ts'

const MO = '2026-09-07', DI = '2026-09-08', MI = '2026-09-09', DO = '2026-09-10', FR = '2026-09-11', SA = '2026-09-12'
const TEXT = `Montag – Beine & Po
1. Leg Press
3 × 8–10
Für Oberschenkel und Gesäß.
2 Romanian Deadlifts
3 × 10–12
3. Step-ups 2×12 je Bein
Leg Curl (seated) – 3×12–15
Abduktionsmaschine 3 x 15-20
Plank 3×30–45 Sekunden
Laufband
Mittwoch – Steigung
5 Minuten Aufwärmen
25–30 Minuten Gehen
5 Minuten Abkühlen
Steigung: 4–6 %
Donnerstag – Oberkörper & Core
Lat Pulldown 3×12
Seated Row 3×12
Chest Press 3×10–12
Lateral Raises 3×12–15
Triceps Pushdown 2×12
Dead Bugs 3×12 je Seite
Zottman Hexendrehung 3x12
Samstag – Laufband Ausdauer
5 min Aufwärmen
35–45 min zügiges Gehen, Steigung 0–2 %
5 min Abkühlen`
const mitPlan = (): Daten => { const d = leereDaten(2026); d.plan = baueplan(d.profil); d.naechste = 'A'; return d }

describe('Ganzer Wochenplan aus Text', () => {
  const f = ausText(TEXT, leereDaten(2026).profil)!
  it('erkennt jede Übung ohne Rückfrage, auch Sekunden und genaue Zahlen', () => {
    expect(f.e.map(e => [e.titel, e.tage])).toEqual([['Beine & Po', [0]], ['Oberkörper & Core', [3]]])
    expect(f.e[0].l.map(z => UE[z.id]?.n)).not.toContain(undefined); expect(f.e.flatMap(e => e.l).filter(z => z.id && !z.sicher).map(z => z.roh)).toEqual([])
    expect(f.e[0].l.map(z => `${z.s} ${wdhT(z)}`)).toEqual(['3 8–10', '3 10–12', '2 12', '3 12–15', '3 15–20', '3 30–45 s']); expect(f.e[1].l[0]).toMatchObject({ s: 3, lo: 12, hi: 12 })
  })
  it('Kickbacks ohne Trizeps im Namen sind meist fürs Gesäß, also nicht raten', () => { expect(findeUebung('Cable Kickbacks')).toBeNull(); expect(findeUebung('Trizeps-Kickback (Kabelzug)')?.id).toBe('4566'); expect(findeUebung('Triceps Kickback')?.id).toBe('0333') })
  it('behält Cardio mit Tag, Dauer und Steigung', () => { expect(f.c.map(c => [c.t, cardioMin(c), c.st])).toEqual([[2, '35–40 min', [4, 6]], [5, '45–55 min', [0, 2]]]) })
  it('nimmt Unbekanntes als eigene Übung mit und übersteht Speichern und Laden', () => {
    const d = leereDaten(2026), p = alsPlan(f, d.profil), n = f.e[1].l[6]
    expect(n.id).toBe(''); expect(p.eigen.map(e => e.n)).toEqual(['Zottman Hexendrehung']); expect(p.plan.B.length).toBe(7); expect(p.tage).toEqual(['A', '', '', 'B', '', '', ''])
    Object.assign(d, { plan: p.plan, tage: p.tage, cardioPlan: p.cardio, eigeneUeb: p.eigen, planVon: 'hand' }); d.planTitel = p.titel
    const g = pruefeDaten(JSON.stringify(d))!; expect(g.plan.B.at(-1)!.id).toBe(p.eigen[0].id); expect(UE[p.eigen[0].id].n).toBe('Zottman Hexendrehung'); expect(g.cardioPlan.length).toBe(2); expect(g.tage).toEqual(p.tage)
  })
  it('lässt sich als Vorschlag zurück in die Vorschau holen', () => {
    const p = leereDaten(2026).profil, a = alsAktion(f, p, 'x'); if (a.typ !== 'plan') throw Error(); const b = alsAktion(alsFund(a), p, 'x')
    expect({ ...b, grund: '' }).toEqual({ ...a, grund: '' })
  })
  it('liest dieselbe Struktur von der KI, auch mit Sekunden und Cardio', () => {
    const r = ausKi({ istPlan: true, hinweis: '', einheiten: [{ titel: 'Beine', tage: ['Montag'], uebungen: [{ name: 'Plank', id: '', saetze: 3, von: 30, bis: 45, einheit: 'Sekunden', muskel: 'Bauch' }, { name: 'Leg Press', id: '0739', saetze: 3, von: 10, bis: 12, einheit: 'Wiederholungen', muskel: 'Beine' }] }], cardio: [{ titel: 'Steigung', tage: ['Dienstag'], geraet: 'Laufband', aufwaermen: 5, von: 30, bis: 35, abkuehlen: 5, steigungVon: 3, steigungBis: 6, hinweis: '' }] }, leereDaten(2026).profil)
    expect(r.fund!.e[0].l.map(z => [z.sicher, wdhT(z)])).toEqual([[true, '30–45 s'], [true, '10–12']]); expect(r.fund!.c[0]).toMatchObject({ t: 1, auf: 5, lo: 30, hi: 35, ab: 5, st: [3, 6] })
  })
})

describe('Feste Wochentage', () => {
  const d = mitPlan(); d.plan = { ...leererPlan(), A: d.plan.A, B: d.plan.B }; d.tage = ['A', '', '', '', 'B', '', '']; d.cardioPlan = [{ t: 1, dev: 0, n: 'Ausdauer', auf: 5, lo: 20, hi: 20, ab: 5 }]
  const fertig = (t: string, u: 'A' | 'B') => ({ d: t, start: 1, end: 2, unit: u, modus: 'voll', entries: [] }) as unknown as Daten['workouts'][number]
  it('sagt für jeden Tag, was dran ist', () => {
    expect([MO, DI, MI, FR].map(t => heuteDran(d, t))).toEqual(['kraft', 'cardio', 'frei', 'kraft']); expect([MO, DI, FR, SA].map(t => dran(d, t))).toEqual(['A', 'B', 'B', 'A'])
    const e = { ...d, workouts: [fertig(MO, 'A')] }; expect(heuteDran(e, MO)).toBe('fertig'); expect(naechsterTag(e, MO)).toMatchObject({ e: 'B', in: 4 }); expect(wtag(SA)).toBe(5)
  })
  it('merkt, was liegen geblieben ist, und lässt Nachgeholtes gelten', () => { expect(offen(d, MI)).toEqual([{ e: 'A', t: 0 }]); expect(offen({ ...d, workouts: [fertig(DI, 'A')] }, MI)).toEqual([]) })
  it('was vor dem Plan lag, ist nicht versäumt', () => { expect(offen({ ...d, tageAb: DI }, MI)).toEqual([]); expect(offen({ ...d, tageAb: MO }, MI).length).toBe(1) })
  it('kennt die Wege in der App auch ohne KI', () => { for (const [q, z] of [['Wo trage ich mein Gewicht ein?', 'gewicht'], ['Leg meine Tage fest', 'woche'], ['Zeig mir Rezepte', 'rezepte'], ['Wo kann ich meinen Hevy-Plan laden?', 'import']]) expect(regelantwort(q, d, MO, 2026)?.akt, q).toMatchObject({ typ: 'zeig', ziel: z }); expect(regelantwort('Was trainiere ich heute?', d, DI, 2026)?.t).toMatch(/Cardio/) })
  it('ohne feste Tage bleibt der Wechsel', () => { const e = { ...d, tage: [], cardioPlan: [], naechste: 'B' as const }; expect(hatWoche(e)).toBe(false); expect(heuteDran(e, DO)).toBe('kraft'); expect(dran(e, DO)).toBe('B') })
  it('verteilt Einheiten auf freie Tage', () => {
    expect(verteileReihum(['A', 'B', 'C'], 3, [], [])).toEqual(['A', '', 'B', '', 'C', '', '']); expect(verteileReihum(['A', 'B'], 2, [], [])).toEqual(['A', '', '', 'B', '', '', ''])
    expect(verteile([{ e: 'A', tage: [2] }, { e: 'B', tage: [] }], []).tage.filter(Boolean).length).toBe(2); expect(verteile([{ e: 'A', tage: [] }], []).tage).toEqual([])
  })
  it('geplantes Cardio läuft mit seinen eigenen Phasen', () => { expect(laufPhasen({ plan: d.cardioPlan[0], min: 30, sty: 0, dev: 0 } as never).map(p => p.m)).toEqual([5, 20, 5]) })
})

describe('Der Coach darf den Plan ändern', () => {
  const leer = { einheit: '', alt: '', neu: '', id: '', v: 0, s: 0, wdh: '', delta: 0, platz: 0, tag: '', geraet: '', min: 0, steigung: '', ziel: '', grund: 'Wunsch' }, a = (o: object, d = mitPlan(), auftrag = true) => pruefeAktion({ ...leer, ...o }, d, 2026, auftrag)
  it('führt jede Art aus', () => {
    const d = mitPlan(), tu = (o: object) => { const u = a(o, d); if (!u.ok) throw Error(u.warum); wende(d, u.a, MO) }, n = d.plan.A.length, erste = d.plan.A[0].id
    tu({ typ: 'dazu', einheit: 'A', id: '0463', s: 3, wdh: '30-45' }); expect(d.plan.A[n]).toMatchObject({ id: '0463', lo: 30, hi: 45 }); tu({ typ: 'platz', einheit: 'A', id: '0463', platz: 1 }); expect(d.plan.A[0].id).toBe('0463')
    tu({ typ: 'weg', einheit: 'A', id: erste }); expect(d.plan.A.some(x => x.id === erste)).toBe(false); tu({ typ: 'tag', einheit: 'A', tag: 'Dienstag' }); expect(geplant(d, 1).e).toBe('A')
    tu({ typ: 'cardio', tag: 'Samstag', geraet: 'Laufband', min: 40, steigung: '3-6' }); expect(cardioText(geplant(d, 5).c!)).toBe('Laufband, 40 min, Steigung 3–6 %'); tu({ typ: 'cardio', tag: 'Samstag', min: 0 }); expect(geplant(d, 5).c).toBeNull()
  })
  it('prüft mehrere Änderungen der Reihe nach und nimmt sonst keine', () => {
    const d = mitPlan(), id = d.plan.A[0].id, u = pruefeAktion({ typ: 'paket', l: [{ ...leer, typ: 'weg', einheit: 'A', id }, { ...leer, typ: 'dazu', einheit: 'A', id, s: 2 }] }, d, 2026, true); expect(u.ok).toBe(true)
    expect(pruefeAktion({ typ: 'paket', l: [{ ...leer, typ: 'weg', einheit: 'A', id }, { ...leer, typ: 'dazu', einheit: 'A', id: '999999' }] }, d, 2026, true).ok).toBe(false); expect(d.plan.A[0].id).toBe(id)
  })
  it('hält Unsinn, Schmerz und Sperre auch bei einem Auftrag auf', () => {
    expect(a({ typ: 'dazu', einheit: 'A', id: '0463', s: 30 }).ok).toBe(false); expect(a({ typ: 'cardio', tag: 'Montag', min: 900 }).ok).toBe(false); expect(a({ typ: 'tag', einheit: 'E', tag: 'Montag' }).ok).toBe(false)
    const d = mitPlan(); d.profil.health[0] = true; d.profil.cleared = false; expect(a({ typ: 'weg', einheit: 'A', id: d.plan.A[0].id }, d).ok).toBe(false); expect(a({ typ: 'zeig', ziel: 'gewicht' }, d).ok).toBe(true)
  })
  it('lässt keine Ausrede und keine falsche Vollzugsmeldung durch', () => {
    const d = mitPlan(), p = (antwort: string, o: object = {}) => pruefeAntwort({ auftrag: false, aktionen: [], antwort, quelle: 'erfahrung', merken: [], ...o }, d, 2026, '').fehler
    expect(p('Ich habe keine Berechtigung, den Plan zu ändern.').length).toBe(1); expect(p('Ich kann den Plan leider nicht selbst hinzufügen.').length).toBe(1); expect(p('Ich habe die Übung getauscht.').length).toBe(1)
    expect(p('Ich habe die Übung entfernt.', { auftrag: true, aktionen: [{ ...leer, typ: 'weg', einheit: 'A', id: d.plan.A[0].id }] })).toEqual([]); expect(p('Trink genug und schlaf dich aus.')).toEqual([])
  })
})
it('Alter Stand ohne Wochentage lädt sauber', () => { const d = JSON.parse(JSON.stringify(mitPlan())); for (const k of ['tage', 'cardioPlan']) delete d[k]; delete d.einst.neu; const g = pruefeDaten(JSON.stringify(d))!; expect([g.tage, g.cardioPlan, g.einst.neu]).toEqual([[], [], 0]); stelleBereit(g.eigeneUeb) })
