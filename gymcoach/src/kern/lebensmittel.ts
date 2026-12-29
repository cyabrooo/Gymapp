/* Lebensmittelsuche: amtliche deutsche Datenbank (BLS) auf dem Handy, dazu Open Food Facts und Eigenes. */
import { feld, text } from './pruefer.ts'
import { mal } from './ernaehrung.ts'
import type { Daten, Lebensmittel, Naehr, Zutat } from './typen.ts'

export type Zeile = [string, string, number, number, number, number]
/** Alltagsname, BLS-Kennung, übliche Portionen, weitere Suchwörter. */
export type Alltag = [string, string, [string, number][], string]
let BLS: Lebensmittel[] = [], ALLTAG: Lebensmittel[] = [], WORTE = new Map<string, string>(), FLACH: string[] = []
export const flach = (s: string): string => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim()
export function lade(z: Zeile[], a: Alltag[]): void {
  BLS = z.map(([id, n, k, p, c, f]) => ({ id, n, k, p, c, f, q: 'BLS' }))
  FLACH = BLS.map(x => flach(x.n))
  const idx = new Map(BLS.map(x => [x.id, x]))
  WORTE = new Map()
  ALLTAG = a.flatMap(([n, id, port, w]) => { const b = idx.get(id); if (!b) return []; WORTE.set(n, flach(n + ' ' + w)); return [{ ...b, n, port }] })
}
export const alltag = (n: string): Lebensmittel | undefined => ALLTAG.find(x => x.n === n)

function punkte(q: string, name: string): number {
  if (!q) return 0
  const n = ' ' + name + ' ', w = q.split(' ')
  let s = 0
  for (const x of w) { if (n.includes(' ' + x + ' ')) s += 20; else if (n.includes(' ' + x)) s += 7; else if (x.length > 3 && n.includes(x)) s += 3; else return 0 }
  return s + (name === q ? 30 : name.startsWith(q) ? 12 : 0) - name.length * .06
}
const LADEN = /\b(aldi|lidl|rewe|edeka|penny|netto|kaufland|norma|dm|rossmann|milsani|milbona|ja|k classic|gut und guenstig|gut guenstig|sued|nord)\b/g
/** "Skyr Aldi" heißt auf dem Handy "Skyr": Läden und Hausmarken kennt nur die Online-Suche. */
export const ohneLaden = (f: string): string => flach(f).replace(LADEN, ' ').replace(/ +/g, ' ').trim()
export function suche(q: string, d: Pick<Daten, 'eigen' | 'zuletzt'>, max = 25): Lebensmittel[] {
  const f = flach(q)
  if (!f) { const o = [...d.zuletzt]; for (const x of ALLTAG) if (o.length < max && !o.some(y => y.id === x.id)) o.push(x); return o.slice(0, max) }
  const l: [number, Lebensmittel][] = [], da = new Set<string>()
  const nimm = (x: Lebensmittel, t: string, bonus: number) => { const p = punkte(f, t); if (p > 0 && !da.has(x.id + x.n)) { da.add(x.id + x.n); l.push([p + bonus, x]) } }
  d.eigen.forEach(x => nimm(x, flach(x.n), 28)); d.zuletzt.forEach(x => nimm(x, flach(x.n), 25)); ALLTAG.forEach((x, i) => { const t = WORTE.get(x.n) ?? ''; nimm(x, t, 22 - i * .01 + (t.length - x.n.length) * .06) }); BLS.forEach((x, i) => nimm(x, FLACH[i], 0))
  if (!l.length) { const ohne = ohneLaden(f); if (ohne && ohne !== f) return suche(ohne, d, max) }
  return l.sort((a, b) => b[0] - a[0]).slice(0, max).map(x => x[1])
}
/** Zutat einer KI oder eines Fotos auf die Datenbank legen. sicher = false: Die App markiert sie. */
const NULL = /^(?:(?:meer|jod)?salz|pfeffer|(?:etwas |heißes |kaltes )?(?:mineral)?wasser|zimt|chili(?:flocken)?|thymian|rosmarin|oregano|basilikum|majoran|muskat(?:nuss)?|kurkuma|lorbeer(?:blatt)?|petersilie|schnittlauch|dill|koriander|kreuzkümmel|kümmel|backpulver|natron|essig|gewürze?|kräuter|(?:paprika|curry|knoblauch|zwiebel|chili|ingwer)pulver|curry)(?![a-zäöüß])/i
const ROH = /roh|trocken|ungekocht/i, GAR = /gekocht|gegart|gebraten|gedünstet|gebacken|suppe|auflauf|salat/i
export function zuordnen(n: string, g: number, d: Pick<Daten, 'eigen' | 'zuletzt'>): Zutat {
  if (NULL.test(n.trim()) && (g <= 30 || /wasser/i.test(n))) return { n, g, k: 0, p: 0, c: 0, f: 0, sicher: true }
  const s = (t: string) => suche(t, { eigen: d.eigen, zuletzt: [] }, 1)[0]
  const kurz = n.replace(/\(.*?\)|,.*$/g, '').trim(), w = flach(kurz).split(' ')
  const x = s(n) ?? s(kurz) ?? (w.length > 1 ? s(w[w.length - 1]) ?? s(w[0]) : undefined)
  if (!x) return { n, g, k: 0, p: 0, c: 0, f: 0, sicher: false }
  const a = (flach(x.n) + ' ' + (WORTE.get(x.n) ?? '')).split(' '), wie = (q: string, y: string) => q === y || ((q.startsWith(y) || y.startsWith(q)) && Math.min(q.length, y.length) > 2 && Math.abs(q.length - y.length) < 3) || (y.length > 7 && q.startsWith(y))
  const nah = flach(n).split(' ').filter(q => q.length > 2 && !/^(frisch|mager|natur|trocken|ungekocht|gehackt|gewuerfelt)/.test(q)).every(q => a.some(y => wie(q, y)))
  const zustand = (ROH.test(n) && GAR.test(x.n)) || (GAR.test(n) && / roh$/i.test(x.n))
  return { n: x.n, g, ref: x.id, sicher: nah && !zustand, ...mal(x, g / 100) }
}
/** Vom Foto: sicherer Treffer aus der Datenbank, sonst die Schätzung der KI, wenn sie rechnerisch stimmt. Nie ohne Kalorien, wenn es welche gibt. */
export function vomFoto(i: { n: string; g: number; sicher: boolean; per: Naehr }, d: Pick<Daten, 'eigen' | 'zuletzt'>): Zutat {
  const z = zuordnen(i.n, i.g, d)
  if (z.sicher) return { ...z, sicher: i.sicher }
  return i.per.k > 0 && !plausibel(i.per) ? { n: i.n, g: i.g, sicher: false, ki: true, ...mal(i.per, i.g / 100) } : { ...z, sicher: false }
}
export const alsZutat = (x: Lebensmittel, g: number): Zutat => ({ n: x.n, g, ref: x.id, sicher: true, ...mal(x, g / 100) })

/** Plausibel? Kalorien gegen Makros, wie auf jeder Packung nachzurechnen. */
export function plausibel(x: Naehr): string | null {
  if (![x.k, x.p, x.c, x.f].every(v => Number.isFinite(v) && v >= 0)) return 'Es fehlen Werte.'
  if (x.k > 905 || x.p + x.c + x.f > 101) return 'Mehr als 100 g Nährstoffe in 100 g gibt es nicht. Bitte prüfen.'
  const m = x.p * 4 + x.c * 4 + x.f * 9
  return Math.abs(m - x.k) > Math.max(25, x.k * .25) ? `Kalorien und Nährwerte passen nicht zusammen, rechnerisch wären es etwa ${Math.round(m)} kcal.` : null
}
export const ausOff = (x: unknown): Lebensmittel | null => {
  const o = feld(x), n = feld(o.nutriments), z = (k: string) => { const v = n[k]; return v === undefined || v === '' ? NaN : Number(v) }
  const k = Number.isFinite(z('energy-kcal_100g')) ? z('energy-kcal_100g') : z('energy_100g') / 4.184, name = text(o.product_name_de, 90) || text(o.product_name, 90), marke = text(Array.isArray(o.brands) ? o.brands[0] : o.brands, 40).split(',')[0]
  const r = { k: Math.round(k), p: z('proteins_100g'), c: z('carbohydrates_100g'), f: z('fat_100g') }
  if (!name || ![r.k, r.p, r.c, r.f].every(v => Number.isFinite(v) && v >= 0) || r.k > 905 || r.p + r.c + r.f > 105) return null
  const ean = String(o.code ?? '').replace(/\D/g, '').slice(0, 14), portion = Number(o.serving_quantity)
  return { n: marke && !flach(name).includes(flach(marke)) ? `${name}, ${marke}` : name, id: 'off' + ean, ean, q: 'OFF', ...r, ...(portion > 0 && portion < 2000 ? { port: [['1 Portion', Math.round(portion)]] as [string, number][] } : {}) }
}
/** Prüfziffer von EAN-8, UPC-A und EAN-13. */
export function ean(s: string): string | null {
  const c = s.replace(/\D/g, '')
  if (![8, 12, 13].includes(c.length)) return null
  const z = [...c].map(Number), p = z.pop()!, sum = z.reverse().reduce((a, x, i) => a + x * (i % 2 ? 1 : 3), 0)
  return (10 - sum % 10) % 10 === p ? c : null
}
export function merke(l: Lebensmittel[], x: Lebensmittel): Lebensmittel[] { return [x, ...l.filter(y => y.id !== x.id || y.n !== x.n)].slice(0, 60) }
