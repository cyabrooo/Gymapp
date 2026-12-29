/* Trainings-Split: welche Muskeln an welchem Tag. Die Person wählt, die App empfiehlt nach Trainingstagen. */
import type { EinheitName, Profil, Slot } from './typen.ts'
import type { Muster } from './uebungen.ts'

/** ms: Reihenfolge für die Vorlage. muss: davon je eine. darf: Bewegungen, die hierher gehören, leer heißt alle. */
export interface Teil { t: string; d: string; ms: Muster[]; muss: [string, Muster[]][]; darf: Muster[] }
export const NAMEN: EinheitName[] = ['A', 'B', 'C', 'D', 'E']
export const leererPlan = (): Record<EinheitName, Slot[]> => ({ A: [], B: [], C: [], D: [], E: [] })

const BEIN: [string, Muster[]] = ['große Beinübung', ['knie', 'huefte', 'gesaess']], DRUCK: [string, Muster[]] = ['Druckübung', ['druck', 'schraeg', 'ueberkopf']], ZUG: [string, Muster[]] = ['Zugübung', ['zugh', 'zugv']]
const HINTEN: [string, Muster[]] = ['Übung für die Beinrückseite', ['huefte', 'beuger']], BRUST: [string, Muster[]] = ['Brustübung', ['druck', 'schraeg']], SCHULTER: [string, Muster[]] = ['Schulterübung', ['ueberkopf', 'seit']], TRI: [string, Muster[]] = ['Trizepsübung', ['trizeps']], BI: [string, Muster[]] = ['Bizepsübung', ['bizeps']]
const BEINE: Muster[] = ['knie', 'huefte', 'gesaess', 'beuger', 'strecker', 'abd', 'waden', 'bauch']
const ganz = (ms: Muster[]): Teil => ({ t: 'Ganzkörper', d: 'ganzer Körper', ms, muss: [BEIN, DRUCK, ZUG], darf: [] })
const ober = (ms: Muster[]): Teil => ({ t: 'Oberkörper', d: 'Brust, Rücken, Schultern, Arme', ms, muss: [DRUCK, ZUG], darf: ['druck', 'schraeg', 'ueberkopf', 'zugh', 'zugv', 'seit', 'hinten', 'bizeps', 'trizeps', 'bauch'] })
const unter = (ms: Muster[], t = 'Unterkörper'): Teil => ({ t, d: 'Beine, Gesäß, Bauch', ms, muss: [['große Beinübung', ['knie', 'huefte', 'gesaess']], HINTEN], darf: BEINE })
const BEINTAG: Muster[] = ['knie', 'huefte', 'beuger', 'strecker', 'waden', 'bauch', 'gesaess']

/** Reihenfolge zählt: Die Kurzversion nimmt die ersten drei Übungen. */
export const SPLITS: { n: number; t: string; d: string; teile: (tage: number) => Teil[] }[] = [
  { n: 1, t: 'Ganzkörper', d: 'Jede Einheit trainiert den ganzen Körper, in drei Varianten im Wechsel.', teile: () => [ganz(['knie', 'druck', 'zugh', 'beuger', 'seit', 'bauch', 'waden']), ganz(['huefte', 'ueberkopf', 'zugv', 'strecker', 'bizeps', 'waden', 'bauch']), ganz(['knie', 'zugv', 'schraeg', 'gesaess', 'trizeps', 'hinten', 'bauch'])] },
  { n: 2, t: 'Oberkörper und Unterkörper', d: 'Abwechselnd oben und unten.', teile: tage => { const l = [ober(['druck', 'zugh', 'ueberkopf', 'zugv', 'trizeps', 'bizeps', 'seit']), unter(BEINTAG), ober(['schraeg', 'zugv', 'seit', 'zugh', 'hinten', 'bizeps', 'trizeps']), unter(['huefte', 'knie', 'gesaess', 'beuger', 'strecker', 'waden', 'bauch'])]; return tage >= 4 ? l : l.slice(0, 2) } },
  { n: 3, t: 'Push, Pull, Beine', d: 'Drücken, Ziehen, Beine.', teile: () => [
    { t: 'Push', d: 'Brust, Schultern, Trizeps', ms: ['druck', 'ueberkopf', 'schraeg', 'seit', 'trizeps', 'druck', 'trizeps'], muss: [BRUST, SCHULTER, TRI], darf: ['druck', 'schraeg', 'ueberkopf', 'seit', 'trizeps', 'bauch'] },
    { t: 'Pull', d: 'Rücken, hintere Schulter, Bizeps', ms: ['zugv', 'zugh', 'hinten', 'bizeps', 'zugh', 'bizeps', 'bauch'], muss: [ZUG, BI], darf: ['zugh', 'zugv', 'hinten', 'bizeps', 'bauch'] }, unter(BEINTAG, 'Beine')] },
  { n: 4, t: 'Vier Tage nach Muskeln', d: 'Brust und Trizeps, Rücken und Bizeps, Beine, Schultern und Bauch.', teile: () => [
    { t: 'Brust und Trizeps', d: 'Brust, Trizeps', ms: ['druck', 'schraeg', 'trizeps', 'druck', 'trizeps', 'schraeg', 'bauch'], muss: [BRUST, TRI], darf: ['druck', 'schraeg', 'trizeps', 'bauch'] },
    { t: 'Rücken und Bizeps', d: 'Rücken, Bizeps', ms: ['zugv', 'zugh', 'bizeps', 'zugh', 'bizeps', 'zugv', 'bauch'], muss: [ZUG, BI], darf: ['zugh', 'zugv', 'hinten', 'bizeps', 'bauch'] }, unter(BEINTAG, 'Beine'),
    { t: 'Schultern und Bauch', d: 'Schultern, Bauch', ms: ['ueberkopf', 'seit', 'hinten', 'bauch', 'seit', 'ueberkopf', 'bauch'], muss: [SCHULTER], darf: ['ueberkopf', 'seit', 'hinten', 'bauch', 'waden'] }] },
  { n: 5, t: 'Ein Muskel pro Tag', d: 'Brust, Rücken, Beine, Schultern, Arme.', teile: () => [
    { t: 'Brust', d: 'Brust', ms: ['druck', 'schraeg', 'druck', 'druck', 'schraeg', 'bauch', 'druck'], muss: [BRUST], darf: ['druck', 'schraeg', 'bauch', 'waden'] },
    { t: 'Rücken', d: 'Rücken', ms: ['zugv', 'zugh', 'zugh', 'zugv', 'hinten', 'bauch', 'zugh'], muss: [ZUG], darf: ['zugh', 'zugv', 'hinten', 'bauch', 'waden'] }, unter(BEINTAG, 'Beine'),
    { t: 'Schultern', d: 'Schultern', ms: ['ueberkopf', 'seit', 'hinten', 'ueberkopf', 'seit', 'bauch', 'hinten'], muss: [SCHULTER], darf: ['ueberkopf', 'seit', 'hinten', 'bauch', 'waden'] },
    { t: 'Arme', d: 'Bizeps, Trizeps', ms: ['trizeps', 'bizeps', 'trizeps', 'bizeps', 'trizeps', 'bizeps', 'bauch'], muss: [BI, TRI], darf: ['bizeps', 'trizeps', 'bauch', 'waden'] }] }
]
type Teilprofil = Pick<Profil, 'split' | 'days' | 'exp'>
/** Wie oft pro Woche jeder Muskel dran ist. */
export const haeufigkeit = (n: number, tage: number): number => Math.round(tage / n * 10) / 10
/** Unsere Regel auf Basis der Studien: der einfachste Split, bei dem jeder Muskel mindestens zweimal pro Woche dran ist. */
export function empfehlung(p: Pick<Profil, 'days' | 'exp'>): { n: number; grund: string } {
  const n = p.days <= 3 ? 1 : p.days <= 5 ? 2 : 3, x = haeufigkeit(n, p.days), mal = `etwa ${String(x).replace('.', ',')} Mal pro Woche`
  return { n, grund: n === 1 ? `Bei ${p.days} Tagen trainierst du so jeden Muskel ${mal}. Fällt ein Tag aus, fehlt kein Muskel ganz.${p.exp < 2 ? ' Und du übst die großen Übungen öfter, das hilft dir beim Einstieg.' : ''}` : n === 2 ? `Bei ${p.days} Tagen trainierst du so jeden Muskel ${mal} und hast dazwischen Pause für ihn.` : `Bei ${p.days} Tagen trainierst du so jeden Muskel ${mal}, ohne dass eine Einheit zu lang wird.` }
}
/** 0 im Profil heißt: Der Coach entscheidet. */
export const splitVon = (p: Teilprofil): number => p.split >= 1 && p.split <= 5 ? p.split : empfehlung(p).n
export const teile = (p: Teilprofil): Teil[] => SPLITS[splitVon(p) - 1].teile(p.days)
export const titelVon = (p: Teilprofil): Partial<Record<EinheitName, string>> => Object.fromEntries(teile(p).map((q, i) => [NAMEN[i], q.t]))
/** Ehrliches Urteil zu einer Wahl, die nicht der Empfehlung entspricht. */
export function urteilSplit(n: number, tage: number): string {
  const x = haeufigkeit(n, tage), z = String(x).replace('.', ',')
  return x >= 2 ? `Jeder Muskel ${z} Mal pro Woche. Passt.` : x > 1 ? `Jeder Muskel ${z} Mal pro Woche. Geht, etwas mehr wäre besser.` : x === 1 ? 'Jeder Muskel 1 Mal pro Woche. Geht, wenn du jede Einheit schaffst.' : `Jeder Muskel nur ${z} Mal pro Woche. Dafür brauchst du mindestens ${n} Tage.`
}
