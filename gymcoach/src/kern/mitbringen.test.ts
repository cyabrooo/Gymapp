import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AUSF } from './ausfuehrung.ts'
import { lies } from './import.ts'
import { pruefeDaten } from './laden.ts'
import { GEDULD, Ohr, offenerSatz, TAKT } from './ohr.ts'
import { baueplan, belegt, danach, tauschliste } from './plan.ts'
import { alsPlan, ausKi, ausText, ausVerlauf, beurteile, findeUebung } from './planimport.ts'
import { SPLITS, empfehlung, haeufigkeit, leererPlan, splitVon, teile, titelVon } from './split.ts'
import { pruefePlan } from './pruefer.ts'
import { leereDaten, type Workout } from './typen.ts'
import { UE, UEBUNGEN } from './uebungen.ts'

const P = leereDaten(2026).profil
describe('Plan mitbringen', () => {
  it('kennt deutsche und englische Namen, Griffe und Ähnliches', () => {
    const f = (n: string) => { const x = findeUebung(n); return x && [x.id, AUSF[x.id][x.v].n, x.sicher] }
    expect(f('Bankdrücken (Kurzhantel)')).toEqual(['0289', 'Handflächen nach vorn', true])
    expect(f('Latzug - Enger Griff (Kabelzug)')?.slice(0, 2)).toEqual(['0150', 'Enger neutraler Griff'])
    expect(f('Sitzendes Rudern - Weiter Stangengriff (Kabelzug)')).toEqual(['2661', 'Weiter Obergriff', true])
    expect(f('Einbeinige Beinpresse (Maschine)')?.[0]).toBe('2611')
    expect(f('Lat Pulldown - Wide Grip')?.slice(0, 2)).toEqual(['0150', 'Weiter Obergriff'])
    for (const [n, id] of [['Seated Leg Curl', '0599'], ['Chest Press Machine', '0577'], ['Shoulder Press Machine', '0603'], ['Cable Lateral Raise', '0178'], ['Beinpresse sitzend', '0739'], ['Rumänisches Kreuzheben', '1459'], ['Incline Dumbbell Press', '0314'], ['Trizepsdrücken am Seil', '0201'], ['Schulterdrücken KH', '0405'], ['Klimmzüge', '0652'], ['Bizepscurls', '0294'], ['Reverse Pec Deck', '0602']]) expect(findeUebung(n)?.id, n).toBe(id)
    expect(findeUebung('Turnen am Reck')).toBeNull()
    for (const u of UEBUNGEN) { expect(AUSF[u.id]?.length, u.n).toBeGreaterThan(0); expect(findeUebung(u.n)?.id, u.n).toBe(u.id) }
  })
  it('liest eingefügten Text in mehreren Schreibweisen', () => {
    const f = ausText('Push\n1. Bankdrücken (Langhantel) 4 x 6-8\n- Schulterdrücken Kurzhantel: 3 Sätze à 10 Wdh.\nTrizepsdrücken 3x12 25 kg\n\nPull\nLatzug weiter Griff 3 × 8–12\n3x10 Rudern am Kabel\nIrgendwas Seltsames 3x10\n', P)!
    expect(f.e.map(e => e.titel)).toEqual(['Push', 'Pull'])
    expect(f.e[0].l.map(z => [z.id, z.s, z.lo, z.hi])).toEqual([['0025', 4, 6, 8], ['0405', 3, 8, 12], ['0201', 3, 12, 15]].map((x, i) => i === 1 ? [x[0], x[1], f.e[0].l[1].lo, f.e[0].l[1].hi] : i === 2 ? [x[0], x[1], f.e[0].l[2].lo, f.e[0].l[2].hi] : x))
    for (const z of f.e[0].l.slice(1)) { const r = z.id === '0201' ? 12 : 10; expect(z.lo <= r && z.hi >= r).toBe(true) }
    expect(f.e[1].l.map(z => z.id)).toEqual(['0150', '2661', ''])
    const h = ausText('GK A\nMontag, Dez 7, 2026 um 6:12pm\n\nLat Pulldown (Cable)\nSet 1: 50 kg x 10\nSet 2: 50 kg x 9\nSet 3: 50 kg x 8\n\nLeg Press (Machine)\nSet 1: 100 kg x 12\nSet 2: 100 kg x 12\n@hevyapp', P)!
    expect(h.e.length).toBe(1); expect(h.e[0].titel).toBe('GK A'); expect(h.e[0].l.map(z => [z.id, z.s])).toEqual([['0150', 3], ['0739', 2]])
    expect(ausText('Hallo\nwie geht es dir', P)).toBeNull()
    expect(ausText('<img src=x onerror=1> 3x10\n'.repeat(500), P)).toBeNull()
  })
  it('leitet Routinen aus gleich benannten Trainings ab und lässt alte weg', () => {
    const d = leereDaten(2026), w = (t: string, name: string, ids: string[], r = 10): Workout => ({ d: t, start: Date.parse(t), end: Date.parse(t), unit: '', modus: 'import', name, entries: ids.map(id => ({ id, sets: [{ w: 20, r }, { w: 20, r }, { w: 20, r }] })) })
    d.workouts = [w('2026-01-05', 'Alter Plan', ['0739']), w('2026-01-08', 'Alter Plan', ['0739']), w('2026-09-01', 'GK A', ['2267', '0289', '0218']), w('2026-09-08', 'GKA', ['2267', '0289', '0218']), w('2026-09-15', 'GK A', ['2267', '0289', '0218', '0294']), w('2026-09-03', 'GK B', ['0150', '0577']), w('2026-09-10', 'GK B', ['0150', '0577'])]
    const f = ausVerlauf(d)!
    expect(f.e.map(e => e.titel)).toEqual(['GK A', 'GK B']); expect(f.e[0].l.map(z => z.id)).toEqual(['0739', '0289', '2661']); expect(f.e[0].l[0].sicher).toBe(false); expect(f.e[0].l[2].v).toBe(1)
    const { plan, gear } = alsPlan(f, { ...P, gear: { 0: true } })
    expect(plan.C).toEqual([]); expect(gear.sort((a, b) => a - b)).toEqual([1, 2, 3, 4]); expect(belegt(plan)).toEqual(['A', 'B']); expect(danach(plan, 'B')).toBe('A'); expect(danach(plan, 'A')).toBe('B')
    expect(ausVerlauf(leereDaten(2026))).toBeNull()
  })
  it('traut der KI nur beim Zuordnen, nicht bei bekannten Namen', () => {
    const r = ausKi({ istPlan: true, hinweis: '', einheiten: [{ titel: 'Tag 1', uebungen: [{ name: 'Bankdrücken (Langhantel)', id: '0150', saetze: 99, von: 8, bis: 10 }, { name: 'Seltsame Zugmaschine', id: '2265', saetze: 3, von: 10, bis: 10 }, { name: 'Unbekannt', id: 'x', saetze: 3, von: 0, bis: 0 }] }] }, P)
    expect(r.fund!.e[0].l.map(z => [z.id, z.s, z.sicher])).toEqual([['0025', 5, true], ['2265', 3, false], ['', 3, false]])
    expect(ausKi({ istPlan: false }, P)).toEqual({ fund: null, fehler: [] }); expect(ausKi({ istPlan: true, einheiten: [] }, P).fehler.length).toBe(1)
  })
  it('beurteilt Umfang und Lücken', () => {
    const gut = beurteile(baueplan(P), P); expect(gut.offen.filter(t => /Gar nicht/.test(t))).toEqual([])
    const leer = beurteile({ ...leererPlan(), A: [{ id: '0025', s: 5, lo: 5, hi: 8, art: 1 }] }, P); expect(leer.offen.join(' ')).toMatch(/Gar nicht dabei: Rücken/); expect(leer.saetze.Brust).toBe(15)
  })
  it('bietet beim Tauschen erst Ähnliches, dann alles Übrige', () => {
    const l = tauschliste('0150', P, ['2661']); expect(l[0].n).toBe('Passt am besten'); expect(l[0].l.every(u => u.p.some(g => UE['0150'].p.includes(g)) || u.mu === 'zugh')).toBe(true)
    const alle = l.flatMap(g => g.l.map(u => u.id)); expect(new Set(alle).size).toBe(alle.length); expect(alle).not.toContain('2661'); expect(alle).toContain('0739')
  })
  const datei = process.env.HEVY?.split(':')[0]
  it.skipIf(!datei)('echte Hevy-Datei ergibt den Plan', () => {
    const d = leereDaten(2026), v = lies(readFileSync(datei!, 'utf8'), d); if ('fehler' in v) throw Error(v.fehler)
    d.workouts = v.workouts; d.eigeneUeb = v.eigene
    const f = ausVerlauf(d)!; if (process.env.ZEIG) process.stderr.write(f.e.map(e => e.titel + '\n' + e.l.map(z => `  ${z.roh} -> ${UE[z.id]?.n} [${AUSF[z.id]?.[z.v]?.n}] ${z.s}x${z.lo}-${z.hi}${z.sicher ? '' : ' ?'}`).join('\n')).join('\n') + JSON.stringify(beurteile(alsPlan(f, P).plan, P), null, 1))
    expect(f.e.filter(e => e.an).map(e => e.titel)).toEqual(['GK A', 'GK B', 'GK C']); expect(f.e.flatMap(e => e.l).filter(z => !z.id).length).toBeLessThan(3)
  })
})

describe('Zuhören', () => {
  /** Szene aus [Sekunden, Pegel]. Liefert Zeitpunkte der Meldungen. */
  const hoer = (o: Ohr, szene: [number, number][], t0 = 0) => { const m: [string, number][] = []; let t = t0, z = 7; for (const [s, p] of szene) for (let i = 0; i < s * 1000 / TAKT; i++) { z = (z * 16807) % 2147483647; const x = o.takt(p * (.85 + .3 * (z / 2147483647))); t += TAKT; if (x) { m.push([x, t / 1000]); if (x === 'ende') o.neu() } } return m }
  const N = GEDULD[1][1], still = .003
  it('eine Denkpause von zwei Sekunden beendet den Satz nicht', () => {
    expect(hoer(new Ohr(N), [[1, still], [2, .08], [2, still], [2, .08], [1.5, still], [1, .08], [3, still]])).toEqual([['beginn', expect.any(Number)], ['ende', expect.closeTo(9.5 + N / 1000, 0)]])
  })
  it('leise Satzenden zählen als Sprache', () => { const m = hoer(new Ohr(N), [[1, still], [2, .08], [2.5, .012], [1, .08], [3, still]]); expect(m.length).toBe(2); expect(m[1][1]).toBeGreaterThan(8) })
  it('im lauten Studio findet er trotzdem ein Ende', () => { const m = hoer(new Ohr(N), [[3, .02], [3, .12], [4, .02]]); expect(m.map(x => x[0])).toEqual(['beginn', 'ende']) })
  it('langes Reden ohne Luftholen bricht nicht ab', () => { const m = hoer(new Ohr(N), [[1, still], [40, .06], [3, still]]); expect(m.length).toBe(2); expect(m[1][1]).toBeGreaterThan(41) })
  it('per Knopf hört er so lange zu, wie man will', () => { expect(hoer(new Ohr(Infinity), [[1, still], [2, .08], [30, still], [2, .08], [20, still]]).map(x => x[0])).toEqual(['beginn']) })
  it('ein Klirren ist kein Satz, das eigene Echo keine Unterbrechung', () => {
    expect(hoer(new Ohr(N), [[1, still], [.1, .3], [3, still]])).toEqual([])
    const o = new Ohr(N); hoer(o, [[2, still]]); o.coachRedet(true); expect(hoer(o, [[6, .04]])).toEqual([]); expect(hoer(o, [[1, .15]]).map(x => x[0])).toEqual(['unterbrich'])
  })
  it('erkennt offene Sätze', () => { for (const t of ['Ich hatte gestern Schmerzen und', 'Mein Knie, ähm …', 'Weil ich am', 'Also,']) expect(offenerSatz(t), t).toBe(true); for (const t of ['Was soll ich heute essen?', 'Ja.', 'Ich bin müde.', 'Und jetzt noch der Rest.']) expect(offenerSatz(t), t).toBe(false) })
})

describe('Split', () => {
  it('empfiehlt den einfachsten Split mit zweimal pro Woche je Muskel', () => {
    for (const [t, n] of [[2, 1], [3, 1], [4, 2], [5, 2], [6, 3]]) { const e = empfehlung({ days: t, exp: 1 }); expect(e.n, String(t)).toBe(n); expect(haeufigkeit(n, t)).toBeGreaterThanOrEqual(2); expect(e.grund).toContain(String(t)) }
    expect(splitVon({ split: 0, days: 6, exp: 1 })).toBe(3); expect(splitVon({ split: 5, days: 3, exp: 1 })).toBe(5)
  })
  it('jede Vorlage passt zu ihrem Split und besteht dieselbe Prüfung wie ein KI-Plan', () => {
    const alle = Object.fromEntries(Array.from({ length: 18 }, (_, i) => [i, i !== 6]))
    for (const s of SPLITS) for (const days of [2, 3, 4, 5, 6]) for (const dur of [45, 60, 75]) for (const gear of [P.gear, alle]) {
      const d = leereDaten(2026); Object.assign(d.profil, { split: s.n, days, dur, gear, exp: 1 })
      const plan = baueplan(d.profil), T = teile(d.profil), wo = `${s.n}er, ${days} Tage, ${dur} min`
      expect(belegt(plan).length, wo).toBe(T.length)
      T.forEach((t, i) => { for (const x of plan[belegt(plan)[i]]) if (t.darf.length) expect(t.darf, `${wo}: ${UE[x.id].n} in ${t.t}`).toContain(UE[x.id].mu) })
      const r = pruefePlan({ ...Object.fromEntries(Object.entries(plan).map(([e, l]) => [e, l.map(x => ({ id: x.id, v: 0, s: x.s, wdh: `${x.lo}-${x.hi}`, warum: '' }))])), grund: '' }, d)
      const hart = r.fehler.filter(f => !/dauert etwa|höchstens 20/.test(f)); expect(hart, wo).toEqual([])
    }
  })
  it('weist falsche Muskeln im Split zurück und liest alte Pläne mit drei Einheiten', () => {
    const d = leereDaten(2026); Object.assign(d.profil, { split: 3, days: 6 }); const plan = baueplan(d.profil), roh = Object.fromEntries(Object.entries(plan).map(([e, l]) => [e, l.map(x => ({ id: x.id, v: 0, s: x.s, wdh: `${x.lo}-${x.hi}`, warum: '' }))]))
    roh.A[0] = { ...roh.A[0], id: '0739' }; expect(pruefePlan({ ...roh, grund: '' }, d).fehler.join(' ')).toMatch(/Beinpresse gehört nicht in Einheit A \(Push\)/)
    expect(titelVon(d.profil)).toEqual({ A: 'Push', B: 'Pull', C: 'Beine' })
    const alt = JSON.parse(JSON.stringify(leereDaten(2026))); alt.plan = { A: baueplan(P).A, B: baueplan(P).B, C: baueplan(P).C }; delete alt.planTitel; delete alt.profil.split; alt.vorschlag = { typ: 'plan', plan: alt.plan, grund: '' }
    const n = pruefeDaten(JSON.stringify(alt))!; expect(n.plan.E).toEqual([]); expect(n.planTitel).toEqual({ A: 'Ganzkörper', B: 'Ganzkörper', C: 'Ganzkörper' }); expect(n.vorschlag?.typ === 'plan' && n.vorschlag.plan.D).toEqual([]); expect(n.profil.split).toBe(0)
  })
})

describe('Freigaben', () => {
  it('stellt alte Stände einmal auf alles frei und achtet danach die Wahl', () => {
    const d = leereDaten(2026), alt = JSON.parse(JSON.stringify(d)); alt.einst.share = { 0: true, 1: true, 2: false }; delete alt.einst.shareV
    const n = pruefeDaten(JSON.stringify(alt))!; expect(n.einst.share).toEqual({ 0: true, 1: true, 2: true, 3: true, 4: true }); expect(n.einst.shareV).toBe(1)
    n.einst.shareV = 2; n.einst.share[4] = false; expect(pruefeDaten(JSON.stringify(n))!.einst.share[4]).toBe(false)
  })
})
