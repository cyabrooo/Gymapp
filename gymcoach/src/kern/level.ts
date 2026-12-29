/* Level, Rang und Wertung. Punkte gibt es nur für Training, Rekorde, Wochenziel und Cardio, nie für verlorene Kilos:
 * Schnelles Abnehmen soll sich nicht lohnen. Alles wird aus dem Verlauf gerechnet, nichts extra gespeichert. */
import { montag, plus } from './datum.ts'
import { e1rm } from './steigerung.ts'
import type { Cardio, Satz, Workout } from './typen.ts'

export const RAENGE: [string, number, string][] = [['E', 1, 'Aufgewacht'], ['D', 6, 'Drangeblieben'], ['C', 12, 'Stark unterwegs'], ['B', 19, 'Schwer zu bremsen'], ['A', 27, 'Elite'], ['S', 36, 'Legende']]
export const XP = { training: 100, rekord: 25, woche: 100 }
export type Note = 'S' | 'A' | 'B' | 'C' | '–'
export interface Wertung { xp: number; rekorde: string[]; note: Note; delta: number | null; kg: number; min: number; saetze: number; vorher: number; nachher: number }
export interface Spiel { xp: number; level: number; da: number; ziel: number; rang: number; naechster: number | null; serie: number; beste: number; rekorde: number; kg: number; w: Map<Workout, Wertung> }

/** Punkte bis zum nächsten Level: 200, 250, 300 … */
export const bis = (l: number): number => 200 + 50 * (l - 1)
export function stand(xp: number): { level: number; da: number; ziel: number } { let l = 1; while (xp >= bis(l)) xp -= bis(l++); return { level: l, da: xp, ziel: bis(l) } }
export const rang = (l: number): number => RAENGE.findLastIndex(r => l >= r[1])
/** Kraftwert eines Eintrags: geschätzte Maximalkraft, ohne Gewicht die Wiederholungen. */
const wert = (s: Satz[]): number => e1rm(s) || Math.max(0, ...s.map(x => x.r))
const schl = (e: { id: string; v?: number }) => e.id + ':' + (e.v ?? 0)
const sortiert = (ws: Workout[]) => [...ws].sort((a, b) => a.start - b.start)

let merk: { ws: Workout[]; n: number; c: number; t: number; h: string; s: Spiel } | null = null
export function spiel(ws: Workout[], cardio: Cardio[], tage: number, heute: string): Spiel {
  const cm = cardio.reduce((a, c) => a + c.m, 0)
  if (merk && merk.ws === ws && merk.n === ws.length && merk.c === cm && merk.t === tage && merk.h === heute) return merk.s
  const best = new Map<string, number>(), letzt = new Map<string, number>(), je = new Map<string, number>(), w = new Map<Workout, Wertung>(), cTag = new Map<string, number>()
  let xp = 0, rek = 0, kg = 0
  for (const x of sortiert(ws)) {
    const s = x.entries.flatMap(e => e.sets), rekorde: string[] = [], d: number[] = [], mo = montag(x.d), n = (je.get(mo) ?? 0) + 1
    if (!s.length) continue
    je.set(mo, n)
    for (const e of x.entries) {
      const k = schl(e), v = wert(e.sets), b = best.get(k), l = letzt.get(k)
      if (!v) continue
      if (b !== undefined && v > b * 1.001) rekorde.push(e.id)
      if (l) d.push(Math.max(-.3, Math.min(.3, v / l - 1)))
      best.set(k, Math.max(b ?? 0, v)); letzt.set(k, v)
    }
    // Mehr Trainings als Plan plus eins bringen keine Punkte: Pausen gehören dazu
    const zaehlt = n <= tage + 1, punkte = zaehlt ? Math.min(XP.training, s.length * 8) + Math.min(5, rekorde.length) * XP.rekord + (n === tage ? XP.woche : 0) : 0
    const delta = d.length ? d.reduce((a, b) => a + b, 0) / d.length * 100 : null, note: Note = delta === null ? '–' : rekorde.length >= 3 || delta >= 5 ? 'S' : rekorde.length || delta >= 2 ? 'A' : delta >= -3 ? 'B' : 'C', m = (x.end - x.start) / 6e4, t = s.reduce((a, q) => a + q.w * q.r, 0)
    w.set(x, { xp: punkte, rekorde, note, delta, kg: t, min: m > 0 && m < 300 ? Math.round(m) : 0, saetze: s.length, vorher: xp, nachher: xp + punkte })
    xp += punkte; rek += rekorde.length; kg += t
  }
  for (const c of cardio) cTag.set(c.d, (cTag.get(c.d) ?? 0) + c.m)
  for (const m of cTag.values()) xp += Math.min(60, Math.round(m))
  let serie = 0
  for (let mo = montag(heute), i = 0; ; mo = plus(mo, -7), i++) { if (je.get(mo)) serie++; else if (i) break }
  let beste = 0, lauf = 0, v = ''
  for (const mo of [...je.keys()].sort()) { lauf = v && plus(v, 7) === mo ? lauf + 1 : 1; v = mo; beste = Math.max(beste, lauf) }
  const st = stand(xp), r = rang(st.level), s: Spiel = { xp, ...st, rang: r, naechster: RAENGE[r + 1]?.[1] ?? null, serie, beste, rekorde: rek, kg, w }
  merk = { ws, n: ws.length, c: cm, t: tage, h: heute, s }
  return s
}

/** Gesamtkraft als Kette: Jede Übung zählt gleich, neue Übungen verändern den Stand nicht. Start ist 1. */
export function kraftkurve(ws: Workout[]): { d: string; v: number }[] {
  const l = new Map<string, number[]>(), zu = new Map<string, number>(), o: { d: string; v: number }[] = []
  let log = 0
  for (const x of sortiert(ws)) {
    let da = false; const neu: number[] = []
    for (const e of x.entries) {
      const k = schl(e), v = wert(e.sets), a = l.get(k)
      if (!v) continue
      da = true; zu.set(k, x.start)
      if (!a) { l.set(k, [v]); continue }
      const vor = Math.max(...a.slice(-3)); a.push(v); neu.push(Math.max(-.3, Math.min(.3, Math.log(Math.max(...a.slice(-3)) / vor))))
    }
    const aktiv = [...zu.values()].filter(t => x.start - t < 60 * 864e5).length
    log += neu.reduce((a, b) => a + b, 0) / Math.max(1, aktiv)
    if (da) { const p = { d: x.d, v: Math.exp(log) }; if (o[o.length - 1]?.d === x.d) o[o.length - 1] = p; else o.push(p) }
  }
  return o
}
export interface Sprung { id: string; a: Satz; b: Satz; p: number }
/** Was sich je Übung getan hat: erster Bestsatz im Zeitraum gegen den besten der letzten drei Trainings. */
export function spruenge(ws: Workout[], ab: string): Sprung[] {
  const m = new Map<string, Satz[]>()
  for (const x of sortiert(ws)) if (x.d >= ab) for (const e of x.entries) { const s = [...e.sets].sort((a, b) => e1rm([b]) - e1rm([a]))[0]; if (s && e1rm([s])) m.set(schl(e), [...(m.get(schl(e)) ?? []), s]) }
  return [...m].flatMap(([k, l]) => { if (l.length < 2) return []; const b = [...l.slice(1).slice(-3)].sort((x, y) => e1rm([y]) - e1rm([x]))[0], p = (e1rm([b]) / e1rm([l[0]]) - 1) * 100; return p >= 1 && p <= 150 ? [{ id: k.split(':')[0], a: l[0], b, p }] : [] }).sort((a, b) => b.p - a.p)
}
