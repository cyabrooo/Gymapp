/* Der lange Blick: Wochen bis Monate. Ruhe im Plan, ein neuer Block zur richtigen Zeit und der Verlauf seit dem Anfang. */
import { abstand, plus } from './datum.ts'
import { aktuell, trend } from './ernaehrung.ts'
import { EINHEITEN, alternative, planLeer } from './plan.ts'
import { e1rm, stillstand, verlauf } from './steigerung.ts'
import type { Aktion, Daten } from './typen.ts'
import { UE } from './uebungen.ts'

const r = (x: number, s = 1) => Math.round(x * 10 ** s) / 10 ** s, mittel = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
export const eigene = (d: Pick<Daten, 'workouts'>) => d.workouts.filter(w => w.modus !== 'import')
export function schlafSchnitt(d: Pick<Daten, 'schlaf'>, heute: string, tage = 14): number | null {
  const l = Array.from({ length: tage }, (_, i) => d.schlaf[plus(heute, -i)]).filter((x): x is number => x !== undefined)
  return l.length > 3 ? mittel(l) : null
}
/** Ein Tausch nach festen Regeln: selten, nur bei echtem Stillstand, nur gegen eine Übung mit demselben Muster.
 *  Bei wenig Schlaf oder in einer leichteren Woche liegt es nicht an der Übung. Im Defizit ist gehaltene Kraft ein Erfolg. */
export function tauschVorschlag(d: Daten, heute: string): Aktion | null {
  const schlaf = schlafSchnitt(d, heute), ruhe = [d.tauschAm, d.kiPlanAm].some(t => t && abstand(t, heute) < 28)
  // Nach Urlaub oder Krankheit ist weniger Kraft normal, das ist kein Stillstand
  if (eigene(d).filter(w => w.d > plus(heute, -42)).length < d.profil.days * 6 * .7) return null
  if (d.vorschlag || ruhe || d.vol < 0 || (schlaf !== null && schlaf < 6)) return null
  const zuletzt = new Set(d.workouts.filter(w => w.d > plus(heute, -84)).flatMap(w => w.entries.map(e => e.id)))
  for (const e of EINHEITEN) for (const x of d.plan[e]) {
    if (d.abgelehnt.includes(x.id) || !stillstand(d.workouts, x.id, x.v)) continue
    const k = verlauf(d.workouts, x.id, x.v).filter(q => q.modus !== 'import').map(q => e1rm(q.sets)).filter(Boolean)
    if (d.profil.goal === 0 && mittel(k.slice(-3)) > mittel(k.slice(-6, -3)) * .97) continue
    const u = alternative(x.id, d.profil, [...EINHEITEN.flatMap(q => d.plan[q].map(y => y.id)), ...zuletzt], d.off)
    if (u && u.mu === UE[x.id]?.mu && (u.g.length || !UE[x.id].g.length)) return { typ: 'tausch', einheit: e, alt: x.id, neu: u.id, grund: `${UE[x.id].n} steht seit Wochen auf der Stelle. Eine ähnliche Übung setzt einen neuen Reiz.` }
  }
  return null
}
/** Ist die Etappe geschafft? Dann baut der Coach den nächsten Block, statt den alten Plan endlos laufen zu lassen. */
export function blockFaellig(d: Daten, heute: string): boolean {
  const p = d.profil, seit = [d.kiPlanAm, p.start].filter(Boolean).sort().pop()
  if (!p.fertig || !seit || planLeer(d) || d.vorschlag || abstand(seit, heute) < p.wks * 7 || (d.blockAm && abstand(d.blockAm, heute) < 28)) return false
  return eigene(d).filter(w => w.d >= seit).length >= p.wks * p.days * .4
}
export const besteKraft = (d: Daten, id: string): number[] => verlauf(d.workouts, id).filter(q => q.modus !== 'import').map(q => e1rm(q.sets)).filter(Boolean)
/** Der Verlauf seit dem ersten Training, gerechnet. Ohne ihn sieht der Coach nur die letzten Wochen. */
export function langzeit(d: Daten, heute: string, gewicht = true): object | undefined {
  const w = eigene(d), erster = w[0]?.d
  if (!erster || abstand(erster, heute) < 21) return undefined
  const wochen = Math.max(1, Math.round(abstand(erster, heute) / 7)), t = trend(d.gewicht), a = t.find(x => x.d >= erster), monat = (i: number) => w.filter(x => x.d > plus(heute, -28 * (i + 1)) && x.d <= plus(heute, -28 * i)).length / 4
  const ids = [...new Set(EINHEITEN.flatMap(e => d.plan[e].map(x => x.id)))]
  return {
    seitWochen: wochen, einheitenGesamt: w.length, einheitenProWocheJeMonat: Array.from({ length: Math.min(6, Math.floor(wochen / 4)) }, (_, i) => r(monat(i))).reverse(),
    ...(gewicht && a && t.length > 5 ? { gewichtAnfang: r(a.t), gewichtJetzt: r(aktuell(d)), gewichtVeraenderungKg: r(aktuell(d) - a.t) } : {}),
    kraftSeitAnfang: ids.flatMap(id => { const k = besteKraft(d, id); if (k.length < 4) return []; const von = mittel(k.slice(0, 2)), bis = mittel(k.slice(-2)); return [{ name: UE[id]?.n, trainings: k.length, maxKgAnfang: r(von), maxKgJetzt: r(bis), prozent: r((bis / von - 1) * 100, 0) }] }).sort((x, y) => y.prozent - x.prozent),
    bloecke: d.bloecke || undefined
  }
}
