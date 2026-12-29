/* Feste Wochentage: welche Einheit und welches Cardio an welchem Tag. Ohne feste Tage bleibt alles beim Wechsel. */
import { abstand, montag, plus } from './datum.ts'
import { DEV, phasen, type Phase } from './cardio.ts'
import { EINHEITEN, belegt } from './plan.ts'
import type { CardioTag, Daten, EinheitName, Wochentage } from './typen.ts'
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
export const TAG2 = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
type D = Pick<Daten, 'plan' | 'tage' | 'cardioPlan' | 'naechste' | 'workouts' | 'cardio'> & { tageAb?: string }
export const wtag = (iso: string): number => abstand(montag(iso), iso)
export const hatWoche = (d: Pick<Daten, 'tage' | 'cardioPlan'>): boolean => d.tage.some(Boolean) || d.cardioPlan.length > 0
export const geplant = (d: Pick<Daten, 'plan' | 'tage' | 'cardioPlan'>, t: number): { e: EinheitName | null; c: CardioTag | null } => { const e = d.tage[t]; return { e: e && d.plan[e].length ? e : null, c: d.cardioPlan.find(c => c.t === t) ?? null } }
const kraftAm = (d: D, iso: string, e?: EinheitName) => d.workouts.some(w => w.d === iso && w.modus !== 'import' && (!e || w.unit === e))
export const cardioAm = (d: Pick<Daten, 'cardio'>, iso: string): boolean => d.cardio.some(c => c.d === iso && !c.auf && c.m >= 5)
/** Geplante Einheiten dieser Woche, die liegen geblieben sind. */
export function offen(d: D, heute: string): { e: EinheitName; t: number }[] {
  const mo = montag(heute), o: { e: EinheitName; t: number }[] = [], n: Partial<Record<EinheitName, number>> = {}
  for (const w of d.workouts) if (w.modus !== 'import' && w.d >= mo && w.d <= heute) n[w.unit as EinheitName] = (n[w.unit as EinheitName] ?? 0) + 1
  for (let t = 0; t < wtag(heute); t++) { const { e } = geplant(d, t); if (!e || (d.tageAb && plus(mo, t) < d.tageAb)) continue; if (n[e]) n[e]!--; else o.push({ e, t }) }
  return o
}
/** Der nächste Tag mit Krafttraining, heute eingeschlossen, wenn es noch aussteht. */
export function naechsterTag(d: D, heute: string): { e: EinheitName; in: number; t: number } | null {
  const h = wtag(heute)
  for (let i = 0; i < 8; i++) { const t = (h + i) % 7, { e } = geplant(d, t); if (e && !(i === 0 && kraftAm(d, heute, e))) return { e, in: i, t } }
  return null
}
/** Welche Einheit jetzt an der Reihe ist. */
export const dran = (d: D, heute: string): EinheitName => d.tage.some(Boolean) ? naechsterTag(d, heute)?.e ?? d.naechste : d.naechste
export type Lage = 'kraft' | 'cardio' | 'frei' | 'fertig'
/** Was heute zählt. Ohne feste Tage ist immer Krafttraining dran. */
export function heuteDran(d: D, heute: string): Lage {
  if (!hatWoche(d)) return 'kraft'
  const { e, c } = geplant(d, wtag(heute)), k = !!e && !kraftAm(d, heute), l = !!c && !cardioAm(d, heute)
  return k ? 'kraft' : l ? 'cardio' : e || c ? 'fertig' : 'frei'
}
export const cardioMin = (c: CardioTag): string => { const a = c.auf + c.lo + c.ab, b = c.auf + c.hi + c.ab; return a === b ? `${a} min` : `${a}–${b} min` }
export const steigung = (c: CardioTag): string => c.st ? `Steigung ${c.st[0] === c.st[1] ? c.st[0] : c.st[0] + '–' + c.st[1]} %` : ''
export const cardioText = (c: CardioTag): string => [DEV[c.dev], cardioMin(c), steigung(c)].filter(Boolean).join(', ')
export const cardioPhasen = (c: CardioTag): Phase[] => [...(c.auf ? [{ m: c.auf, k: 0, t: 'Aufwärmen' }] : []), { m: Math.max(1, c.lo), k: 2, t: c.st && c.st[1] >= 3 ? 'Gehen mit Steigung' : 'Zügig, du kannst noch reden' }, ...(c.ab ? [{ m: c.ab, k: 0, t: 'Ausklingen' }] : [])]
export const laufPhasen = (l: NonNullable<Daten['lauf']>): Phase[] => l.plan ? cardioPhasen(l.plan) : phasen(l.min, l.sty)

/** Fehlende Tage auffüllen: erst mit Abstand, dann der Reihe nach. Kein Tag bekannt heißt: ohne feste Tage. */
export function verteile(e: { e: EinheitName; tage: number[] }[], cardio: CardioTag[]): { tage: Wochentage; cardio: CardioTag[] } {
  if (!e.some(x => x.tage.length) && !cardio.length) return { tage: [], cardio: [] }
  const tage: Wochentage = Array(7).fill(''), c: CardioTag[] = [], folge = [0, 2, 4, 1, 3, 5, 6]
  for (const x of e) for (const t of x.tage) if (t >= 0 && t < 7 && !tage[t]) tage[t] = x.e
  for (const x of cardio) if (x.t >= 0 && x.t < 7 && !c.some(y => y.t === x.t)) c.push(x)
  const frei = () => folge.find(t => !tage[t] && !c.some(y => y.t === t))
  for (const x of e) if (!tage.includes(x.e)) { const t = frei() ?? folge.find(q => !tage[q]); if (t !== undefined) tage[t] = x.e }
  for (const x of cardio) if (x.t < 0) { const t = frei(); if (t !== undefined) c.push({ ...x, t }) }
  return { tage, cardio: c.sort((a, b) => a.t - b.t) }
}
/** Einheiten auf n Tage legen, zuerst auf die, die schon Trainingstage sind. */
export function verteileReihum(e: EinheitName[], n: number, alt: Wochentage, cardio: CardioTag[]): Wochentage {
  if (!e.length) return []
  const da = alt.flatMap((x, i) => x ? [i] : []), frei = [[0, 2, 4, 1, 3, 5, 6], [0, 3, 1, 4, 2, 5, 6]][e.length === 2 && n === 2 ? 1 : 0].filter(t => !da.includes(t))
  const l = [...da, ...frei.filter(t => !cardio.some(c => c.t === t)), ...frei.filter(t => cardio.some(c => c.t === t))].slice(0, Math.min(7, Math.max(n, e.length))).sort((a, b) => a - b)
  const o: Wochentage = Array(7).fill(''); l.forEach((t, i) => { o[t] = e[i % e.length] }); return o
}
/** Nach Änderungen am Plan: Tage ohne Einheit freigeben. */
export const saubereTage = (d: Pick<Daten, 'plan' | 'tage'>): void => { if (d.tage.length) { d.tage = d.tage.map(e => e && EINHEITEN.includes(e) && d.plan[e].length ? e : ''); if (!d.tage.some(Boolean)) d.tage = [] } }
export const kraftTage = (d: Pick<Daten, 'plan' | 'tage' | 'profil'>): number => d.tage.filter(Boolean).length || Math.max(d.profil.days, belegt(d.plan).length)
