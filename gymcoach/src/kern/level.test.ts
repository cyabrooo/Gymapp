import { describe, expect, it } from 'vitest'
import { plus } from './datum.ts'
import { bis, kraftkurve, rang, spiel, spruenge, stand } from './level.ts'
import type { Workout } from './typen.ts'

const S = (w: number, r = 10, n = 3) => Array.from({ length: n }, () => ({ w, r, done: true, rir: 2 }))
const W = (d: string, ...e: [string, number, number?][]): Workout => ({ d, start: Date.parse(d + 'T18:00'), end: Date.parse(d + 'T19:00'), unit: 'A', modus: 'voll', entries: e.map(([id, w, r]) => ({ id, sets: S(w, r) })) })
const M = '2026-12-07', H = '2026-12-29' // M ist ein Montag

describe('Level und Rang', () => {
  it('Level steigen lückenlos, Ränge auch', () => {
    expect(stand(0)).toEqual({ level: 1, da: 0, ziel: 200 }); expect(stand(200).level).toBe(2); expect(stand(199).level).toBe(1)
    let s = 0; for (let l = 1; l < 40; l++) { expect(stand(s).level).toBe(l); s += bis(l) }
    expect([1, 5, 6, 36, 99].map(rang)).toEqual([0, 0, 1, 5, 5])
  })
  it('Rekorde zählen erst ab dem zweiten Mal, kleine Einheiten geben weniger', () => {
    const a = W(M, ['x', 50]), b = W(plus(M, 2), ['x', 55]), r = spiel([b, a], [], 3, H)
    expect(r.w.get(a)).toMatchObject({ rekorde: [], note: '–', xp: 24, delta: null }); expect(r.w.get(b)).toMatchObject({ rekorde: ['x'], note: 'S', xp: 49 }); expect(r.xp).toBe(73); expect(r.w.get(b)!.min).toBe(60)
  })
  it('Zu viele Trainings und Pausen: kein Bonus fürs Übertreiben, nie Punkte weg', () => {
    const l = Array.from({ length: 6 }, (_, i) => W(plus(M, i), ['x', 50])), r = spiel(l, [], 3, H)
    expect(l.map(w => r.w.get(w)!.xp)).toEqual([24, 24, 124, 24, 0, 0])
    expect(spiel([...l], [], 3, plus(H, 200)).xp).toBe(r.xp)
  })
  it('Cardio zählt pro Tag höchstens 60', () => { const c = (m: number) => ({ d: M, at: 0, dev: 'Rad', m, r: '' }); expect(spiel([], [c(50), c(50)], 3, H).xp).toBe(60) })
  it('Serie: Die laufende Woche darf noch leer sein', () => {
    const l = [M, plus(M, 7), plus(M, 14)].map(d => W(d, ['x', 50])); expect(spiel(l, [], 3, H).serie).toBe(3); expect(spiel([...l], [], 3, plus(H, 7))).toMatchObject({ serie: 0, beste: 3 })
  })
  it('Übung ohne Gewicht: Wiederholungen sind der Rekord', () => { const l = [W(M, ['x', 0, 8]), W(plus(M, 1), ['x', 0, 10])]; expect(spiel(l, [], 3, H).rekorde).toBe(1) })
})
describe('Kraftkurve', () => {
  it('10 % mehr in jeder Übung sind 10 % mehr, neue Übungen ändern nichts', () => {
    const l = [W(M, ['x', 50], ['y', 100]), W(plus(M, 2), ['x', 55], ['y', 110])], k = kraftkurve(l); expect(k[0].v).toBe(1); expect(k[1].v).toBeCloseTo(1.1, 2)
    expect(kraftkurve([...l, W(plus(M, 4), ['z', 5])])[2].v).toBeCloseTo(1.1, 2)
  })
  it('Ein schwacher Tag drückt die Kurve nicht', () => { expect(kraftkurve([W(M, ['x', 50]), W(plus(M, 2), ['x', 40])])[1].v).toBe(1) })
  it('Sprünge: erster gegen besten letzten Satz im Zeitraum', () => {
    const l = [W(M, ['x', 50]), W(plus(M, 2), ['x', 60]), W(plus(M, 4), ['x', 55])]; expect(spruenge(l, M)[0]).toMatchObject({ id: 'x', a: { w: 50 }, b: { w: 60 } }); expect(spruenge(l, plus(M, 3))).toEqual([])
  })
})
