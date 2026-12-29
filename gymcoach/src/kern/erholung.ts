/* Belastung und Erholung. Ohne Uhr eine Schätzung, das sagt die App auch so. */
import { abstand, plus } from './datum.ts'
import type { Daten } from './typen.ts'
import { UE } from './uebungen.ts'

const HART: Record<string, number> = { Leicht: .8, Mittel: 1.2, Hart: 1.7, 'Aufwärmen': .8 }
export function belastung(d: Daten, t: string): number {
  const s = d.workouts.filter(w => w.d === t).reduce((a, w) => a + w.entries.reduce((b, e) => b + e.sets.length, 0), 0)
  return Math.min(100, Math.round(s * 4 + d.cardio.filter(c => c.d === t).reduce((a, c) => a + c.m * (HART[c.r] ?? 1), 0)))
}
const mittel = (l: number[]): number | null => l.length ? l.reduce((a, b) => a + b) / l.length : null
export interface Erholt { wert: number | null; uhr: boolean; schlaf: number | null; rhr: number | null; rhr0: number | null; hrv: number | null; hrv0: number | null }
export function erholung(d: Daten, t: string): Erholt {
  const schlaf = d.schlaf[t] ?? null, v = d.vitals[t] ?? {}, vor = Array.from({ length: 30 }, (_, i) => d.vitals[plus(t, -i - 1)] ?? {})
  const a = vor.flatMap(x => x.rhr ? [x.rhr] : []), b = vor.flatMap(x => x.hrv ? [x.hrv] : []), rhr0 = a.length >= 7 ? mittel(a) : null, hrv0 = b.length >= 7 ? mittel(b) : null
  const last = belastung(d, plus(t, -1)) * .3 + belastung(d, plus(t, -2)) * .12
  const uhr = !!(v.rhr && rhr0) || !!(v.hrv && hrv0)
  if (schlaf === null && !uhr && !d.workouts.length && !d.cardio.length) return { wert: null, uhr, schlaf, rhr: v.rhr ?? null, rhr0, hrv: v.hrv ?? null, hrv0 }
  let w = 92 - last
  if (schlaf !== null) w -= Math.max(0, 7.5 - schlaf) * 11
  if (v.rhr && rhr0) w -= Math.max(-6, Math.min(20, (v.rhr - rhr0) * 2.5))
  if (v.hrv && hrv0) w += Math.max(-22, Math.min(8, (v.hrv / hrv0 - 1) * 70))
  return { wert: Math.round(Math.max(5, Math.min(100, w))), uhr, schlaf, rhr: v.rhr ?? null, rhr0, hrv: v.hrv ?? null, hrv0 }
}
export const BEREICHE: [string, string[]][] = [['Beine', ['Oberschenkel vorn', 'Beinrückseite', 'Gesäß', 'Waden']], ['Brust', ['Brust']], ['Rücken', ['Latissimus', 'Oberer Rücken', 'Unterer Rücken']], ['Schultern', ['Schultern', 'Hintere Schulter']], ['Arme', ['Bizeps', 'Trizeps']], ['Bauch', ['Bauch']]]
/** Frische je Bereich: Sätze ermüden und klingen über drei Tage ab. */
export function frische(d: Daten, jetzt: number): { t: string; v: number }[] {
  return BEREICHE.map(([t, g]) => {
    let m = 0
    for (const w of d.workouts) {
      const h = (jetzt - w.end) / 36e5
      if (h < 0 || h > 72) continue
      for (const e of w.entries) { const u = UE[e.id]; if (u) m += e.sets.length * (u.p.some(x => g.includes(x)) ? 9 : u.h.some(x => g.includes(x)) ? 3.5 : 0) * (1 - h / 72) }
    }
    return { t, v: Math.max(5, Math.round(100 - m)) }
  })
}
export const wochenSaetze = (d: Daten, t: string): Record<string, number> => {
  const o: Record<string, number> = {}
  for (const w of d.workouts) if (w.d <= t && abstand(w.d, t) < 7) for (const e of w.entries) for (const [b, g] of BEREICHE) if (UE[e.id]?.p.some(x => g.includes(x))) o[b] = (o[b] ?? 0) + e.sets.length
  return o
}
