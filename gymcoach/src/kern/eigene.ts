/* Übungen, die der Katalog nicht kennt: Ein mitgebrachter Plan soll nie an einem Namen scheitern.
 * Sie laufen wie jede andere mit, nur ohne Clip, und die KI schlägt sie niemandem neu vor. */
import { AUSF } from './ausfuehrung.ts'
import type { EigeneUebung } from './typen.ts'
import { UE, UEBUNGEN, GRUPPEN, type Muster } from './uebungen.ts'
const fest = new Set(UEBUNGEN.map(u => u.id))
const MU: Record<string, Muster> = { Brust: 'druck', Schultern: 'seit', 'Hintere Schulter': 'hinten', Bizeps: 'bizeps', Trizeps: 'trizeps', 'Oberer Rücken': 'zugh', Latissimus: 'zugv', 'Unterer Rücken': 'huefte', Gesäß: 'gesaess', 'Oberschenkel vorn': 'knie', Beinrückseite: 'beuger', Innenschenkel: 'abd', Waden: 'waden' }
export const eigeneId = (n: string): string => 'eig-' + (n.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'uebung')
/** Macht eigene Übungen überall bekannt. Mehrfach aufrufen ist egal. */
export function stelleBereit(l: EigeneUebung[]): void {
  for (const x of l) {
    if (fest.has(x.id) || !x.id || !x.n) continue
    const p = (x.p ?? []).filter(g => g && GRUPPEN.includes(g))
    UE[x.id] = { id: x.id, n: x.n, m: p.join(', ') || 'Eigene Übung', mu: MU[p[0]] ?? 'bauch', p, h: [], g: [], art: 2, inc: 2.5, min: 0, weh: [], tip: '', eigen: true, ...(x.sek ? { sek: true } : {}) }
    AUSF[x.id] = [{ n: 'Wie in deinem Plan', d: [['Bewegung', 'Mach sie so, wie du sie kennst. Langsam und sauber.'], ['Achte auf', 'Unsicher bei der Technik? Frag den Coach oder jemanden im Studio.']] }]
  }
}
