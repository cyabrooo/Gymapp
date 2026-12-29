/* Runstar R5: Protokoll nach openScale (GPL-3.0-or-later, RunstarR5Handler.kt, © olie.xdev),
 * hier in TypeScript nachgebaut. Die Waage sendet nur das Gewicht. */
export const NAMEN = ['RUNSTAR-R5', 'RUNSTAR-RX']
const BASIS = 0x680000, GLEICH = 5
const hex = (b: number[]): string => b.map(x => (x & 255).toString(16).padStart(2, '0')).join('')
export const bytes = (h: string): number[] => (h.replace(/\s/g, '').match(/../g) ?? []).map(x => parseInt(x, 16))
export function start(mann: boolean, alter: number, cm: number, t: Date): string[] {
  const c = (a: number, b: number, e: number, f: number) => hex([0xAC, 2, a, b, e, f, 0xCC, a + b + e + f + 0xCC])
  return [c(0xF7, 0, 0, 0), c(0xFA, 0, 0, 0), c(0xFB, mann ? 1 : 2, alter, Math.round(cm)), c(0xFD, t.getFullYear() - 2000, t.getMonth() + 1, t.getDate()), c(0xFC, t.getHours(), t.getMinutes(), t.getSeconds()), c(0xFE, 6, 0, 0)]
}
export class Leser {
  private roh = -1
  private n = 0
  /** Liefert laufend oder endgültig gemessene Kilogramm, sonst null. */
  lies(h: string): { kg: number; fertig: boolean } | null {
    const d = bytes(h), u24 = (i: number) => d[i] << 16 | d[i + 1] << 8 | d[i + 2], kg = (r: number) => Math.round(Math.max(0, r - BASIS)) / 1000
    if (d.length !== 20 || d.some(Number.isNaN)) return null
    let r: number, fertig: boolean
    if (d[3] === 0xA2) { r = u24(6); fertig = d[4] === 2; if (d[4] !== 1 && d[4] !== 2) return null }
    else {
      if (d[0] !== 0xAC || d[1] !== 0x27 || d[18] !== 0xD5 || (d.slice(2, 19).reduce((a, b) => a + b, 0) & 31) !== (d[19] & 31)) return null
      r = u24(3)
      if (r <= BASIS) { this.roh = -1; this.n = 0; return null }
      this.n = r === this.roh ? this.n + 1 : 1; this.roh = r
      fertig = !!(d[2] & 128) || this.n >= GLEICH
    }
    const w = kg(r)
    return w >= 20 && w <= 300 ? { kg: w, fertig } : null
  }
}
/** Geteilte Waage: Passt die Messung zu mir? */
export const meins = (kg: number, letzte: number | null): boolean => letzte === null || Math.abs(kg - letzte) <= Math.max(2.5, letzte * .035)
