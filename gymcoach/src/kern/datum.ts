/* Kalendertage als 'JJJJ-MM-TT' in Ortszeit. */
const z = (n: number) => String(n).padStart(2, '0')
export const tag = (t: Date | number = new Date()): string => { const d = new Date(t); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` }
export const alsDatum = (d: string): Date => { const [j, m, t] = d.split('-').map(Number); return new Date(j, m - 1, t, 12) }
export const plus = (d: string, n: number): string => { const x = alsDatum(d); x.setDate(x.getDate() + n); return tag(x) }
export const abstand = (a: string, b: string): number => Math.round((alsDatum(b).getTime() - alsDatum(a).getTime()) / 864e5)
/** Montag der Woche. */
export const montag = (d: string): string => plus(d, -((alsDatum(d).getDay() + 6) % 7))
export const lang = (d: string): string => alsDatum(d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
export const kurzTag = (d: string): string => ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][alsDatum(d).getDay()]
export const de = (n: number, s = 0): string => n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: s })
export const zahl = (v: unknown): number => { const n = parseFloat(String(v ?? '').trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return n > 0 && Number.isFinite(n) ? n : 0 }
export const mmss = (x: number): string => Math.floor(x / 60) + ':' + z(Math.floor(x % 60))
