/* Pläne: drei Ganzkörper-Einheiten im Wechsel. Den Plan baut die KI oder die Person selbst, baueplan ist nur die Vorlage auf Wunsch. */
import type { Daten, EinheitName, PausenArt, Profil, Slot } from './typen.ts'
import { GRUPPEN, UE, UEBUNGEN, abgelehnt, passtGeraet, type Muster, type Stelle, type Uebung } from './uebungen.ts'

export const EINHEITEN: EinheitName[] = ['A', 'B', 'C']
/* Reihenfolge zählt: Die Kurzversion nimmt die ersten drei Übungen. */
const MUSTER: Record<EinheitName, Muster[]> = {
  A: ['knie', 'druck', 'zugh', 'beuger', 'seit', 'bauch', 'waden'],
  B: ['huefte', 'ueberkopf', 'zugv', 'strecker', 'bizeps', 'waden', 'bauch'],
  C: ['knie', 'zugv', 'schraeg', 'gesaess', 'trizeps', 'hinten', 'bauch']
}
/* Fehlt für ein Muster jedes Gerät, darf das verwandte einspringen. */
const ERSATZ: Partial<Record<Muster, Muster[]>> = { zugv: ['zugh'], schraeg: ['druck'], ueberkopf: ['schraeg', 'seit'], beuger: ['huefte'], strecker: ['knie'], hinten: ['zugh'], gesaess: ['huefte'], huefte: ['gesaess', 'beuger'], abd: ['gesaess'] }
const FOKUS: Record<number, Muster[]> = { 1: ['gesaess', 'huefte', 'abd', 'knie'], 2: ['druck', 'schraeg', 'ueberkopf', 'zugh', 'zugv', 'seit'] }

export const wdh = (art: PausenArt, goal: number): [number, number] => art <= 1 ? (goal === 3 ? [5, 8] : [8, 10]) : art === 2 ? [10, 12] : [12, 15]
/* Wiederholungsbereiche, aus denen KI und Person wählen. */
export const BEREICHE: [number, number][] = [[5, 8], [6, 10], [8, 10], [8, 12], [10, 12], [10, 15], [12, 15], [15, 20]]
export const bereiche = (art: PausenArt, exp: number): [number, number][] => BEREICHE.filter(([lo, hi]) => art <= 1 ? hi <= 12 && (exp > 0 || lo >= 8) : lo >= 8)
export const uebungszahl = (p: Profil): number => p.dur <= 45 ? 5 : p.dur <= 60 ? 6 : 7
const saetze = (art: PausenArt, exp: number): number => art <= 1 ? (exp === 0 ? 2 : 3) : exp === 2 ? 3 : 2

export function geeignet(p: Profil, off: number | null = null): Uebung[] {
  return UEBUNGEN.filter(u => passtGeraet(u, p.gear) && !abgelehnt(u, p.dislikes) && (off === null || !u.weh.includes(off as Stelle)))
}

/** bekannt: Übungen aus dem Verlauf, die bei gleicher Eignung zuerst kommen. */
export function baueplan(p: Profil, bekannt: Set<string> = new Set()): Record<EinheitName, Slot[]> {
  const frei = geeignet(p), wie: Record<string, number> = {}, plan = { A: [], B: [], C: [] } as Record<EinheitName, Slot[]>
  const anzahl = uebungszahl(p)
  for (const e of EINHEITEN) {
    const heute = new Set<string>()
    let ms = MUSTER[e].slice(0, anzahl)
    if (p.fokus === 1 && e === 'A') ms = ms.map(m => m === 'seit' ? (frei.some(u => u.mu === 'abd') ? 'abd' : 'gesaess') : m)
    if (p.fokus === 2 && e === 'B') ms = ms.map(m => m === 'waden' ? 'seit' : m)
    for (const m of ms) {
      let u: Uebung | undefined
      for (const q of [m, ...(ERSATZ[m] ?? [])]) {
        const c = frei.filter(x => x.mu === q && !heute.has(x.id))
        // erst mit Gerät, dann noch nicht im Plan, dann aus dem Verlauf bekannt, dann Katalogfolge
        c.sort((a, b) => Number(!a.g.length) - Number(!b.g.length) || (wie[a.id] ?? 0) - (wie[b.id] ?? 0) || Number(bekannt.has(b.id)) - Number(bekannt.has(a.id)))
        if ((u = c[0])) break
      }
      if (!u) continue
      heute.add(u.id); wie[u.id] = (wie[u.id] ?? 0) + 1
      const [lo, hi] = wdh(u.art, p.goal)
      plan[e].push({ id: u.id, s: Math.min(4, saetze(u.art, p.exp) + (FOKUS[p.fokus]?.includes(u.mu) && p.exp > 0 && u.art <= 1 ? 1 : 0)), lo, hi, art: u.art, v: 0 })
    }
  }
  return plan
}

export const planLeer = (d: Pick<Daten, 'plan'>): boolean => EINHEITEN.every(e => !d.plan[e].length)

/** Neue Zeile fürs Zusammenstellen von Hand, mit üblichen Startwerten. */
export const neuerSlot = (u: Uebung, p: Profil): Slot => { const [lo, hi] = wdh(u.art, p.goal); return { id: u.id, s: saetze(u.art, p.exp), lo, hi, art: u.art, v: 0 } }
/** Was einer von Hand gebauten Einheit für ein Ganzkörpertraining noch fehlt. */
export const luecken = (l: Slot[], p: Profil): string[] => ([['große Beinübung', ['knie', 'huefte', 'gesaess']], ['Druckübung', ['druck', 'schraeg', 'ueberkopf']], ['Zugübung', ['zugh', 'zugv']]] as [string, Muster[]][])
  .filter(([, m]) => geeignet(p).some(u => m.includes(u.mu)) && !l.some(x => m.includes(UE[x.id]?.mu))).map(([n]) => n)

export function alternative(id: string, p: Profil, nicht: string[] = [], off: number | null = null): Uebung | null {
  const u = UE[id]
  if (!u) return null
  const f = geeignet(p, off).filter(x => x.id !== id && !nicht.includes(x.id)), hat = (q: Muster) => f.find(x => x.mu === q && x.g.length) ?? f.find(x => x.mu === q)
  for (const q of [u.mu, ...(ERSATZ[u.mu] ?? [])]) { const x = hat(q); if (x) return x }
  return f.find(x => x.p.some(g => u.p.includes(g))) ?? null
}

const REISE: [string, number, number, number][] = [['1197', 3, 12, 15], ['0662', 3, 8, 12], ['3382', 3, 8, 12], ['6000', 2, 10, 12], ['0276', 2, 10, 12]]

/** Was in der Einheit wirklich ansteht: Reise, Kurzversion, leichtere Woche und Schmerzstelle eingerechnet. */
export function heutigePlan(d: Daten, e: EinheitName = d.naechste, modus?: 'voll' | 'kurz' | 'reise'): Slot[] {
  const m = modus ?? (d.reise ? 'reise' : d.kurz ? 'kurz' : 'voll'), ok = (id: string) => d.off === null || !UE[id]?.weh.includes(d.off as Stelle)
  if (m === 'reise') return REISE.filter(r => ok(r[0])).map(([id, s, lo, hi]) => ({ id, s, lo, hi, art: 3 }))
  const l = d.plan[e].map((x, i) => ({ ...x, s: d.vol < 0 ? Math.max(1, x.s - 1) : d.vol > 0 && i < 2 ? Math.min(5, x.s + 1) : x.s })).filter(x => ok(x.id))
  return m === 'kurz' ? l.slice(0, 3) : l
}

export const dauer = (l: Slot[]): number => Math.round((l.reduce((q, x) => q + x.s * (45 + PAUSE_S[x.art]), 0) / 60 + 5 + l.length) / 5) * 5
/* Startwerte des Coachs. Die Studien tragen nur „über 60 s“, die Staffelung ist unsere Regel. */
export const PAUSE_S: Record<PausenArt, number> = { 0: 150, 1: 120, 2: 90, 3: 75 }
export const PAUSE_T: Record<PausenArt, string> = { 0: 'Große Beinübung', 1: 'Große Oberkörperübung', 2: 'Kleinere Übung', 3: 'Kleine Übung' }

export interface MuskelStand { n: string; a: number; by: string[]; h: string[] }
export function muskeln(l: Slot[]): MuskelStand[] {
  const M: MuskelStand[] = GRUPPEN.map(n => ({ n, a: 0, by: [], h: [] }))
  for (const x of l) {
    const u = UE[x.id]
    if (!u) continue
    for (const g of u.p) { const o = M[GRUPPEN.indexOf(g)]; o.a += x.s; if (!o.by.includes(u.n)) o.by.push(u.n) }
    for (const g of u.h) { const o = M[GRUPPEN.indexOf(g)]; if (!o.h.includes(u.n)) o.h.push(u.n) }
  }
  return M
}
export function einheitTitel(l: Slot[]): string {
  const w: string[] = []
  for (const x of l.slice(0, 3)) { const t = UE[x.id]?.m.split(', ')[0]; if (t && !w.includes(t)) w.push(t) }
  return w.join(', ')
}
