export const DEV = ['Laufband', 'Stepper', 'Fahrrad', 'Crosstrainer', 'Rudergerät']
export const STY: [string, string][] = [['Locker', 'Du kannst noch in ganzen Sätzen sprechen.'], ['Zügig', 'Du kannst noch kurze Sätze sprechen, aber nicht mehr plaudern.'], ['Intervalle', 'Eine Minute flott, zwei Minuten locker im Wechsel.']]
export interface Phase { m: number; k: number; t: string }
export function phasen(min: number, sty: number): Phase[] {
  const w = min < 20 ? 3 : 5, mid = min - 2 * w, o: Phase[] = [{ m: w, k: 0, t: 'Aufwärmen' }]
  if (sty < 2) o.push({ m: mid, k: sty + 1, t: STY[sty][0] })
  else for (let l = mid; l > 0; l -= 3) { o.push({ m: Math.min(1, l), k: 3, t: 'Flott' }); if (l > 1) o.push({ m: Math.min(2, l - 1), k: 1, t: 'Locker' }) }
  return [...o, { m: w, k: 0, t: 'Ausklingen' }]
}
