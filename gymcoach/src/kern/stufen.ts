/* Welche Gewichte es am Gerät wirklich gibt. 31-kg-Kurzhanteln stehen in keinem Studio.
 * Kurzhanteln folgen einer Reihe für das ganze Studio, Geräte und Scheiben je Übung einer eigenen. */
import type { Daten, Workout } from './typen.ts'
import { UE } from './uebungen.ts'

type Quelle = Pick<Daten, 'workouts'> & { stufen?: Record<string, string> }
export type Art = 'hantel' | 'block' | 'scheibe'
const MAX = 400, rund = (x: number) => Math.round(x * 100) / 100
const reihe = (ab: number, bis: number, s: number): number[] => Array.from({ length: Math.floor((bis - ab) / s + 1e-6) + 1 }, (_, i) => rund(ab + i * s))
/** Pfund-Platten zu 10 lb, wie sie auf dem Block in Kilo stehen: 5, 9, 14, 18, 23, 27 … */
const PFUND = Array.from({ length: 60 }, (_, i) => Math.round((i + 1) * 4.536)), PFUND2 = [...new Set([...PFUND, ...PFUND.map(x => x + 2)])].sort((a, b) => a - b)
export const HANTEL: Record<string, [string, number[]]> = {
  misch: ['Bis 10 in 1-kg-, dann 2-kg-Schritten', [...reihe(1, 10, 1), ...reihe(12, 80, 2)]], zwei: ['2 kg', reihe(2, 80, 2)], zweihalb: ['2,5 kg', reihe(2.5, 80, 2.5)], eins: ['1 kg', reihe(1, 80, 1)]
}
export const GERAET: Record<string, [string, number | 'lb' | 'lb2']> = {
  s125: ['1,25 kg', 1.25], s25: ['2,5 kg', 2.5], s5: ['5 kg', 5], s10: ['10 kg', 10], lb: ['Pfund-Platten: 5, 9, 14, 18, 23', 'lb'], lb2: ['Pfund-Platten mit 2 kg Zusatz', 'lb2']
}
export const art = (id: string): Art => { const g = UE[id]?.g[0]; return g === 2 ? 'hantel' : g === 5 || g === 7 || g === 8 ? 'scheibe' : 'block' }
/** Hier wird meist mit Scheiben beladen. Pfund nur, wenn der eigene Verlauf es zeigt. */
const EIGEN = [0, 12, 13]

const merk = new WeakMap<Workout[], { n: number; m: Map<string, string> }>()
const gewichte = (ws: Workout[], id: string): number[] => [...new Set(ws.flatMap(w => w.entries.filter(e => e.id === id).flatMap(e => e.sets.map(s => s.w))).filter(w => w > 0))]
function deute(l: number[]): '' | 'kg' | 'lb' | 'lb2' {
  if (l.length < 3) return ''
  const kg = l.filter(w => w % 2.5 === 0).length, lb = l.filter(w => PFUND2.includes(w)).length
  if (lb >= l.length * .8 && kg < l.length * .5) return l.some(w => PFUND2.includes(w) && !PFUND.includes(w)) ? 'lb2' : 'lb'
  return kg >= l.length * .8 ? 'kg' : ''
}
/** Aus dem Verlauf erkannt: Steht dieser Gewichtsblock in Pfund? */
export function erkannt(id: string, ws: Workout[]): '' | 'lb' | 'lb2' {
  if (art(id) !== 'block') return ''
  let c = merk.get(ws)
  if (!c || c.n !== ws.length) merk.set(ws, c = { n: ws.length, m: new Map() })
  const alt = c.m.get(id)
  if (alt !== undefined) return alt as '' | 'lb' | 'lb2'
  let e = deute(gewichte(ws, id))
  if (!e && !EIGEN.includes(UE[id]?.g[0])) { // zu wenig eigene Werte: die anderen Blöcke im Studio entscheiden
    const l = Object.keys(UE).filter(x => art(x) === 'block' && !UE[x].eigen && !EIGEN.includes(UE[x].g[0])).flatMap(x => gewichte(ws, x))
    if (l.length >= 8 && deute(l).startsWith('lb')) e = 'lb'
  }
  const r = e === 'kg' ? '' : e
  c.m.set(id, r)
  return r
}
/** Alle Gewichte, die es für diese Übung gibt, aufsteigend. Leer: Übung ohne Zusatzgewicht. */
export function leiter(id: string, d: Quelle): number[] {
  const u = UE[id]
  if (!u?.inc) return []
  if (art(id) === 'hantel') return (HANTEL[d.stufen?.hantel ?? ''] ?? HANTEL.misch)[1].filter(w => w >= u.min)
  const s = GERAET[d.stufen?.[id] ?? '']?.[1] ?? (erkannt(id, d.workouts) || u.inc)
  return s === 'lb' ? PFUND : s === 'lb2' ? PFUND2 : reihe(d.stufen?.[id] ? Math.ceil(u.min / s) * s || s : u.min, MAX, s)
}
export const passend = (w: number, l: number[]): number => l.findLast(x => x <= w + .01) ?? l[0] ?? 0
export const hoeher = (w: number, l: number[]): number => l.find(x => x > w + .01) ?? w
export const tiefer = (w: number, l: number[]): number => l.findLast(x => x < w - .01) ?? l[0] ?? 0
