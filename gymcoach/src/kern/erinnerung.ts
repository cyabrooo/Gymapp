/* Wann der Wochen-Check an sich erinnert. */
import { alsDatum, plus, tag } from './datum.ts'
import type { Daten } from './typen.ts'
import { checkWoche } from './wochencheck.ts'
export const UHR = [9, 12, 18]
const um = (d: string, h: number): number => { const x = alsDatum(d); x.setHours(h, 0, 0, 0); return x.getTime() }
/** Nächste geplante Checks, ohne schon erledigte Wochen. Nach der letzten Einheit: leer, das meldet der Trainingsabschluss. */
export function termine(d: Daten, jetzt: number, n = 4): number[] {
  if (!d.profil.fertig || !d.einst.rm.on || d.einst.rd === 2) return []
  const heute = tag(jetzt), o: number[] = [], letzte = d.protokolle[d.protokolle.length - 1]?.woche ?? '', ab = checkWoche(d, heute)
  for (let i = 0; o.length < n * 2 && i <= n; i++) {
    const t = plus(ab, i * 7)
    if (t <= letzte || t < plus(d.profil.start, 5)) continue
    for (const x of d.einst.rm.again ? [t, plus(t, 1)] : [t]) if (um(x, UHR[d.einst.rt2]) > jetzt) o.push(um(x, UHR[d.einst.rt2]))
  }
  return o.sort((a, b) => a - b)
}
export const naechsterCheck = (d: Daten, jetzt: number): string => {
  const w = checkWoche(d, tag(jetzt)), l = d.protokolle[d.protokolle.length - 1]?.woche ?? ''
  return l >= w || w < plus(d.profil.start, 5) ? plus(w, 7) : w
}
