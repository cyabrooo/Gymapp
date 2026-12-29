/* Kalorien, Protein und Gewichtstrend. Formel als Start, danach entscheidet der echte Verlauf. */
import { abstand, de, plus } from './datum.ts'
import { MAHLZEITEN, type Daten, type Gewicht, type Naehr, type Profil } from './typen.ts'

export const NULL: Naehr = { k: 0, p: 0, c: 0, f: 0 }
export const summe = (l: Naehr[]): Naehr => l.reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), NULL)
export const mal = (x: Naehr, q: number): Naehr => ({ k: x.k * q, p: x.p * q, c: x.c * q, f: x.f * q })
export const tagSumme = (d: Pick<Daten, 'essen'>, t: string): Naehr => summe(MAHLZEITEN.flatMap(m => d.essen[t]?.[m] ?? []))

/* Vorab-Check, feste Reihenfolge. */
export const CHECK = ['Herzerkrankung oder Bluthochdruck', 'Brustschmerz oder Schwindel bei Belastung', 'Diabetes oder Nierenerkrankung', 'Regelmäßige Medikamente', 'Schwanger, stillend oder kürzlich entbunden', 'Essstörung, jetzt oder früher', 'Akute Verletzung oder frische OP', 'Periode bleibt seit Monaten aus']

export interface Ziele extends Naehr { bmr: number; tdee: number; note: string; lock: boolean; block: boolean; ed: boolean }
export function ziele(p: Profil, kg: number, jahr: number, kadj = 0): Ziele {
  const alter = Math.max(18, jahr - p.jahr), bmr = 10 * kg + 6.25 * p.cm - 5 * alter + (p.sex ? -161 : 5), tdee = bmr * (1.4 + (p.days - 2) * .04)
  const bmi = kg / Math.pow(p.cm / 100, 2), lock = Object.values(p.health).some(Boolean) && !p.cleared, ed = !!p.health[5]
  // Schwangerschaft, Stillzeit und ausbleibende Periode sperren das Defizit auch mit Freigabe
  const nie = !!p.health[4] || !!p.health[7], will = [-1, 0, 1, 0][p.goal] ?? 0
  const block = will < 0 && (bmi < 20 || lock || ed || nie)
  let k = tdee
  if (will < 0 && !block) k = tdee - Math.min(tdee * .2, kg * .006 * 7700 / 7)
  if (will > 0) k = tdee * 1.08
  k += block ? Math.max(0, kadj) : kadj
  k = Math.round(Math.max(bmr, k) / 10) * 10
  const pr = Math.round(Math.min(kg, 27 * Math.pow(p.cm / 100, 2)) * 1.8 / 5) * 5, f = Math.round(k * .3 / 9), c = Math.max(0, Math.round((k - pr * 4 - f * 9) / 4))
  const note = block
    ? lock ? 'Defizit gesperrt, bis die ärztliche Freigabe da ist. Ziel: Gewicht halten.' : nie ? 'Kein Defizit in dieser Lage. Ziel: Gewicht halten. Besprich alles Weitere ärztlich.' : 'Für ein Defizit ist dein Gewicht schon niedrig. Ziel: Gewicht halten.'
    : will < 0 ? 'Etwa ' + de(Math.max(0, Math.round(tdee - k))) + ' kcal unter deinem geschätzten Verbrauch.' : will > 0 ? 'Leichter Überschuss für langsame Zunahme.' : 'Etwa dein geschätzter Verbrauch.'
  return { k, p: pr, f, c, bmr: Math.round(bmr), tdee: Math.round(tdee), note, lock, block, ed }
}

/** Ein Wert pro Tag (der erste des Tages), geglättet. */
export interface Trend { d: string; w: number; t: number }
export function trend(g: Gewicht[]): Trend[] {
  const tage = new Map<string, Gewicht>()
  for (const x of [...g].sort((a, b) => a.at - b.at)) if (!tage.has(x.d)) tage.set(x.d, x)
  const l = [...tage.values()].sort((a, b) => a.d < b.d ? -1 : 1), o: Trend[] = []
  for (const x of l) {
    const v = o[o.length - 1], a = v ? 1 - Math.pow(.82, Math.max(1, abstand(v.d, x.d))) : 1
    o.push({ d: x.d, w: x.w, t: v ? v.t + a * (x.w - v.t) : x.w })
  }
  return o
}
export const aktuell = (d: Pick<Daten, 'gewicht' | 'profil'>): number => { const t = trend(d.gewicht); return t.length ? t[t.length - 1].t : d.profil.kg }

/** Steigung in kg pro Woche über die Messwerte der letzten n Tage. */
export function rate(g: Gewicht[], heute: string, tage: number): { proWoche: number; n: number; spanne: number } | null {
  const l = trend(g).filter(x => x.d > plus(heute, -tage) && x.d <= heute)
  if (l.length < 2) return null
  const x = l.map(q => abstand(l[0].d, q.d)), mx = x.reduce((a, b) => a + b) / x.length, my = l.reduce((a, b) => a + b.w, 0) / l.length
  const nen = x.reduce((a, b) => a + (b - mx) ** 2, 0)
  return nen ? { proWoche: x.reduce((a, b, i) => a + (b - mx) * (l[i].w - my), 0) / nen * 7, n: l.length, spanne: x[x.length - 1] } : null
}

/** Kalorienziel am echten Verlauf nachstellen: höchstens 150 kcal, höchstens alle zwei Wochen. */
export function korrektur(d: Daten, heute: string, jahr: number): { delta: number; text: string } | null {
  const p = d.profil, kg = aktuell(d), z = ziele(p, kg, jahr, d.kadj), fenster = p.sex ? 28 : 14
  if (z.lock || z.ed || z.block || p.goal === 3 || (d.kadjAm && abstand(d.kadjAm, heute) < fenster)) return null
  const r = rate(d.gewicht, heute, fenster)
  if (!r || r.n < fenster * .5 || r.spanne < fenster * .7) return null
  const tage = Array.from({ length: fenster }, (_, i) => plus(heute, -i - 1)), voll = tage.map(t => tagSumme(d, t).k).filter(k => k > z.bmr * .5)
  if (voll.length < fenster * .6) return null
  const schnitt = voll.reduce((a, b) => a + b) / voll.length
  if (Math.abs(schnitt - z.k) > z.k * .1) return null // Erst die Umsetzung, dann der Plan
  const soll = (z.k - z.tdee - d.kadj) * 7 / 7700, ab = r.proWoche - soll
  if (Math.abs(ab) < kg * .002) return null
  let delta = Math.max(-150, Math.min(150, Math.round(-ab * 7700 / 7 / 10) * 10))
  delta = Math.max(delta, z.bmr - z.k)
  if (Math.abs(delta) < 40) return null
  return { delta, text: `Dein Trend liegt seit ${fenster / 7} Wochen bei ${r.proWoche > 0 ? '+' : ''}${de(r.proWoche, 2)} kg pro Woche, geplant waren ${soll > 0 ? '+' : ''}${de(soll, 2)}. Das Kalorienziel ändert sich um ${delta > 0 ? '+' : ''}${delta} kcal.` }
}
