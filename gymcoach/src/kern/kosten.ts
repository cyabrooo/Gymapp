/* Eigene Monatslimits, getrennt für Denken (OpenRouter) und Sprechen (ElevenLabs). */
import type { Daten } from './typen.ts'
export const usd = (t: string | number): number => { const x = parseFloat(String(t).replace(',', '.')); return x > 0 ? x : 0 }
export const monat = (d: Date | number = Date.now()): string => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}` }
export const stand = (d: Pick<Daten, 'verbrauch'>, m = monat()): { T: number; V: number } => d.verbrauch.monat === m ? d.verbrauch : { T: 0, V: 0 }
export function buche(d: Pick<Daten, 'verbrauch'>, art: 'T' | 'V', betrag: number, m = monat()): Daten['verbrauch'] {
  const s = stand(d, m), b = Number.isFinite(betrag) && betrag > 0 ? betrag : 0
  return { monat: m, T: s.T + (art === 'T' ? b : 0), V: s.V + (art === 'V' ? b : 0) }
}
export const frei = (d: Pick<Daten, 'verbrauch' | 'einst'>, art: 'T' | 'V'): number => Math.max(0, usd(art === 'T' ? d.einst.capT : d.einst.capV) - stand(d)[art])
