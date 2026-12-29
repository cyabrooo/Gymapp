/* Steigerung ohne KI: doppelte Progression. Erst die obere Wiederholungszahl, dann mehr Gewicht. */
import { abstand, de } from './datum.ts'
import { hoeher, leiter, passend } from './stufen.ts'
import type { Daten, Satz, Slot, Workout } from './typen.ts'
import { UE, inSek } from './uebungen.ts'

export interface Verlauf { d: string; sets: Satz[]; at: number; modus: string }
/** v: nur diese Ausführung, denn eng und weit gegriffen sind verschiedene Gewichte. Einträge ohne Angabe zählen immer. */
export function verlauf(ws: Workout[], id: string, v?: number): Verlauf[] {
  const o: Verlauf[] = []
  for (const w of ws) { const s = w.entries.filter(e => e.id === id && (v === undefined || e.v === undefined || e.v === v)).flatMap(e => e.sets); if (s.length) o.push({ d: w.d, sets: s, at: w.start, modus: w.modus }) }
  return o.sort((a, b) => a.at - b.at || (a.d < b.d ? -1 : 1))
}
/** Geschätzte Maximalkraft nach Epley, wie in openGym bei 12 Wiederholungen gedeckelt. */
export const e1rm = (sets: Satz[]): number => sets.reduce((m, s) => Math.max(m, s.w > 0 && s.r > 0 ? s.w * (s.r === 1 ? 1 : 1 + Math.min(12, s.r) / 30) : 0), 0)

export type Grund = 'neu' | 'einstieg' | 'gleich' | 'hoch' | 'runter' | 'pause' | 'fest' | 'ohne'
export interface Ziel { w: number; alt: number; grund: Grund; text: string }

/** Fast gleiche Übung am gleichen Gerätetyp, nur anderer Griff: Ihr Verlauf taugt für den ersten Tag, mehr nicht. */
const VERWANDT: Record<string, string[]> = { 2661: ['0180', '0218'], '0150': ['2291', '7583', '1047', '6392'], '0405': ['0287'], '0287': ['0405'], '0603': ['1454'], '0294': ['0402'], '0402': ['0294'], '0739': ['2267'], '0594': ['0605'], '0333': ['4566'], '4566': ['0333'] }
export function zielgewicht(x: Slot, d: Pick<Daten, 'workouts' | 'fest'> & { stufen?: Daten['stufen'] }, heute: string): Ziel {
  const u = UE[x.id]
  if (!u || !u.inc) return { w: 0, alt: 0, grund: 'ohne', text: inSek(x) ? `Halte bis ${x.hi} Sekunden. Schaffst du das in jedem Satz sauber, wähle die schwerere Variante.` : 'Ohne Zusatzgewicht. Steigere die Wiederholungen.' }
  const gesamt = verlauf(d.workouts, x.id), v = x.v === undefined ? gesamt : verlauf(d.workouts, x.id, x.v), l = v[v.length - 1], st = leiter(x.id, d), r = (w: number) => passend(w, st), f = d.fest[x.id]
  if (f && f.n === gesamt.length) return { w: f.w, alt: f.w, grund: 'fest', text: 'Von dir so eingestellt.' }
  if (!l && gesamt.length) { // andere Ausführung derselben Übung: bewusst leichter anfangen
    const z = gesamt[gesamt.length - 1], w = Math.min(Math.max(...gesamt.slice(-3).map(q => e1rm(q.sets))) / (1 + (x.hi + 3) / 30) * (abstand(z.d, heute) >= 28 ? .75 : .85), Math.max(...z.sets.map(s => s.w)))
    if (w > 0) return { w: r(w), alt: 0, grund: 'neu', text: 'Neue Ausführung: Startgewicht aus deinen anderen Griffen oder Ständen geschätzt, bewusst vorsichtig.' }
  }
  if (!l) {
    const n = (VERWANDT[x.id] ?? []).map(id => verlauf(d.workouts, id)).filter(q => q.length).sort((a, b) => b[b.length - 1].at - a[a.length - 1].at)[0]
    if (n) {
      const z = n[n.length - 1], t = Math.max(...z.sets.map(s => s.w)), tage = abstand(z.d, heute), w = Math.max(...n.slice(-3).map(q => e1rm(q.sets))) / (1 + (x.hi + 3) / 30) * (tage >= 28 ? .8 : .9)
      if (t) return { w: r(Math.min(w, t)), alt: 0, grund: 'neu', text: 'Aus einer sehr ähnlichen Übung in deinem Verlauf geschätzt, bewusst vorsichtig. Passt es nicht, ändere es im ersten Satz.' }
    }
  }
  if (!l) return { w: st[0], alt: 0, grund: 'neu', text: 'Neu für dich: Taste dich im ersten Satz an ein Gewicht heran, das etwa drei Wiederholungen Reserve lässt.' }
  const top = Math.max(...l.sets.map(s => s.w)), weg = abstand(l.d, heute)
  if (!top) return { w: st[0], alt: 0, grund: 'neu', text: 'Finde im ersten Satz dein Gewicht.' }
  // Daten anderer Apps kennen unseren Wiederholungsbereich nicht: aus der geschätzten Maximalkraft umrechnen, drei Wiederholungen Reserve
  if (l.modus === 'import') {
    const e = Math.max(...v.slice(-3).map(q => e1rm(q.sets))), w = e / (1 + (x.hi + 3) / 30) * (weg >= 28 ? .85 : weg >= 14 ? .9 : 1)
    return { w: r(Math.min(w, top)), alt: top, grund: 'einstieg', text: `Aus deinem alten Training berechnet${weg >= 14 ? ', nach der Pause vorsichtiger' : ''}.` }
  }
  if (weg >= 14) return { w: r(top * (weg >= 28 ? .85 : .9)), alt: top, grund: 'pause', text: `${weg} Tage Pause: Du steigst etwas leichter wieder ein.` }
  const haupt = l.sets.filter(s => s.w === top), fertig = l.sets.length >= Math.min(2, x.s)
  const leicht = l.sets.every(s => (s.rir ?? 0) >= 4 && s.r >= x.lo)
  // Großer Sprung am Gerät, etwa 10 auf 12 kg: erst zwei Wiederholungen mehr, sonst fällt der nächste Satz auseinander
  const n = hoeher(top, st), sprung = n > top * 1.12 && top >= 5, ziel = x.hi + (sprung ? 2 : 0), oben = fertig && haupt.length >= Math.min(2, l.sets.length) && l.sets.every(s => s.r >= x.hi && (s.rir ?? 1) >= 1)
  if (oben && !leicht && l.sets.some(s => s.r < ziel)) return { w: r(top), alt: top, grund: 'gleich', text: `Nächste Stufe: ${de(n, 2)} kg, ein großer Sprung. Schaff erst ${ziel} Wiederholungen in jedem Satz.` }
  if (oben) return { w: n, alt: top, grund: 'hoch', text: 'Du hattest letztes Mal in allen Sätzen die obere Wiederholungszahl geschafft.' }
  if (fertig && leicht) return { w: n, alt: top, grund: 'hoch', text: 'Letztes Mal wären in jedem Satz noch vier oder mehr Wiederholungen gegangen.' }
  const unten = (q: Verlauf | undefined) => !!q && q.modus !== 'import' && Math.max(...q.sets.map(s => s.w)) >= top && q.sets.filter(s => s.r < (x.lo === x.hi ? x.lo - 2 : x.lo)).length * 2 > q.sets.length
  if (unten(l) && unten(v[v.length - 2])) return { w: r(top * .92), alt: top, grund: 'runter', text: 'Zweimal in Folge unter der Zielzahl: ein kleiner Schritt zurück, dann wieder hoch.' }
  return { w: r(top), alt: top, grund: 'gleich', text: 'Gewicht bleibt, bis du die obere Wiederholungszahl schaffst.' }
}

/** Stillstand: Die letzten drei Trainings sind im Schnitt nicht besser als die drei davor, und kein neuer Bestwert. Einzelne schwache Tage zählen nicht. */
export function stillstand(ws: Workout[], id: string, art?: number): boolean {
  const l = verlauf(ws, id, art).filter(q => q.modus !== 'import' && e1rm(q.sets)), tage = l.length < 6 ? 0 : Math.abs(abstand(l[l.length - 1].d, l[l.length - 6].d)), v = l.map(q => e1rm(q.sets))
  if (tage < 28) return false // zweimal pro Woche trainiert sind sechs Einheiten nur drei Wochen, das ist zu früh
  const m = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
  return m(v.slice(-3)) <= m(v.slice(-6, -3)) * 1.01 && Math.max(...v.slice(-3)) <= Math.max(...v.slice(0, -3)) * 1.005
}
/** Wärmesätze: nur vor der ersten Übung mit echtem Gewicht. */
export const aufwaermsatz = (w: number, id: string, d: Parameters<typeof leiter>[1]): number => { const l = leiter(id, d); return l.length && w > l[0] * 1.5 ? passend(w * .5, l) : 0 }
