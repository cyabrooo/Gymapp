/* Leistungsdaten für die Auswertung durch den Coach. Alles ist gerechnet, die KI rechnet nichts selbst. */
import { variante } from './ausfuehrung.ts'
import { abstand, plus } from './datum.ts'
import { langzeit, schlafSchnitt } from './langfrist.ts'
import { EINHEITEN, planLeer, proWoche } from './plan.ts'
import { e1rm, stillstand, verlauf, zielgewicht } from './steigerung.ts'
import type { Daten } from './typen.ts'
import { UE, wdhT } from './uebungen.ts'
import { tag } from './datum.ts'

const r = (x: number, s = 1) => Math.round(x * 10 ** s) / 10 ** s
const eigene = (d: Daten) => d.workouts.filter(w => w.modus !== 'import')
/** Fällig nach einer vollen Trainingswoche, höchstens alle sechs Tage. */
export function auswertungFaellig(d: Daten, heute: string): boolean {
  const seit = d.auswertung ? tag(d.auswertung.at) : '', neu = eigene(d).filter(w => w.start > (d.auswertung?.at ?? 0))
  return d.profil.fertig && !planLeer(d) && neu.length >= d.profil.days && (!seit || abstand(seit, heute) >= 6)
}
export function leistung(d: Daten, heute: string): object {
  const p = d.profil, woche = (i: number) => eigene(d).filter(w => w.d > plus(heute, -7 * (i + 1)) && w.d <= plus(heute, -7 * i)).length, saetze: Record<string, number> = {}
  for (const x of EINHEITEN.flatMap(e => d.plan[e])) for (const m of UE[x.id]?.p ?? []) saetze[m] = (saetze[m] ?? 0) + x.s
  return {
    etappe: p.start ? { woche: Math.min(p.wks, Math.floor(abstand(p.start, heute) / 7) + 1), von: p.wks } : null,
    einheitenProWoche: { soll: p.days, letzteVierWochen: [3, 2, 1, 0].map(woche) },
    satzProMuskelUndWoche: Object.fromEntries(Object.entries(saetze).map(([m, n]) => [m, r(n * proWoche(d.plan, p.days))])),
    uebungen: EINHEITEN.flatMap(e => d.plan[e].map(x => {
      const v = verlauf(d.workouts, x.id, x.v).filter(q => q.modus !== 'import'), l = v.slice(-5), a = l[0] ? e1rm(l[0].sets) : 0, b = l.length ? e1rm(l[l.length - 1].sets) : 0
      return { einheit: e, id: x.id, name: UE[x.id]?.n, v: x.v ?? 0, ausfuehrung: variante(x.id, x.v)?.n, saetze: x.s, wdh: wdhT(x, '-'), naechstesGewicht: zielgewicht(x, d, heute).w, trainings: v.length, kraftVeraenderungProzent: l.length > 1 && a ? r((b / a - 1) * 100) : 'zu wenig Daten', stillstand: stillstand(d.workouts, x.id, x.v),
        verlauf: l.map(q => ({ vorTagen: abstand(q.d, heute), saetze: q.sets.map(s => `${r(s.w, 2)} kg x ${s.r}${s.rir === null || s.rir === undefined ? '' : `, Reserve ${s.rir}`}`) })) }
    })),
    schlafSchnitt14Tage: (l => l === null ? 'zu wenig Daten' : r(l))(schlafSchnitt(d, heute)),
    letzteAenderungen: d.anpassungen.slice(0, 8).map(a => ({ vorTagen: abstand(tag(a.at), heute), was: a.t })),
    seitAnfang: langzeit(d, heute, d.einst.share[3] && !p.health[5]),
    letzteAuftraege: d.ansagen.slice(-4).map(a => ({ vorTagen: abstand(a.d, heute), lage: a.lage, text: a.t }))
  }
}
