/* Alles, was das Handy selbst tun muss. Netz läuft nur hier durch und nur zu festen Zielen;
 * die API-Schlüssel liegen im Android-Keystore und erreichen diese Oberfläche nie. */
import { Capacitor, registerPlugin } from '@capacitor/core'

export type Ziel = 'or/chat' | 'or/modelle' | 'or/key' | 'el/stimmen' | 'el/tts' | 'el/stt' | 'off/produkt' | 'off/suche'
export interface Antwort { status: number; text: string; b64?: string }
export interface Wecker { id: string; at: number; titel: string; text: string; ton: number; vib: boolean; knoepfe?: boolean }
export interface UhrTag { d: string; schlaf?: number; rhr?: number; hrv?: number }
interface Plugin {
  laden(): Promise<{ text?: string; alt?: string }>
  sichern(o: { text: string }): Promise<void>
  loeschen(): Promise<void>
  datei(o: { name: string; text: string }): Promise<{ ok: boolean }>
  netz(o: { ziel: Ziel; pfad?: string; koerper?: string }): Promise<Antwort>
  abbrechen(): Promise<void>
  schluessel(): Promise<{ or: boolean; el: boolean }>
  schluesselEingeben(o: { name: 'or' | 'el' }): Promise<{ ok: boolean }>
  schluesselWeg(o: { name: 'or' | 'el' }): Promise<void>
  schutz(o: { sperre: boolean; bild: boolean }): Promise<{ moeglich: boolean }>
  wach(o: { an: boolean }): Promise<void>
  weckerErlaubt(): Promise<{ ok: boolean }>
  wecker(o: Wecker): Promise<void>
  weckerWeg(o: { id: string }): Promise<void>
  weckerStand(o: { id: string }): Promise<{ at: number }>
  ton(o: { ton: number; vib: boolean }): Promise<void>
  erinnern(o: { at: number[]; titel: string; text: string }): Promise<void>
  diktat(): Promise<{ text: string }>
  hinaus(): Promise<void>
  scannen(): Promise<{ code: string }>
  waageStart(o: { namen: string[]; befehle: string[] }): Promise<void>
  waageStopp(): Promise<void>
  uhr(o: { seit: string }): Promise<{ da: boolean; erlaubt: boolean; tage: UhrTag[] }>
  uhrErlauben(): Promise<{ ok: boolean }>
  addListener(e: 'waage', f: (x: { art: 'suche' | 'verbunden' | 'daten' | 'ende' | 'fehler'; hex?: string; text?: string }) => void): Promise<{ remove(): Promise<void> }>
  addListener(e: 'zurueck' | 'wecker' | 'wieder', f: (x: { id?: string }) => void): Promise<{ remove(): Promise<void> }>
}

/* Ersatz im Browser: für Entwicklung und Tests. Netzaufrufe gehen an /__netz/, das nur der Testlauf beantwortet. */
const web = (): Plugin => {
  const K = 'gymcoach', hoerer: Record<string, ((x: never) => void)[]> = {}, w = window as unknown as { __geraet?: Partial<Plugin>; __melde?: (e: string, x: unknown) => void }
  w.__melde = (e, x) => (hoerer[e] ?? []).forEach(f => f(x as never))
  const p: Plugin = {
    laden: async () => ({ text: localStorage.getItem(K) ?? undefined, alt: localStorage.getItem(K + '-alt') ?? undefined }),
    sichern: async ({ text }) => { const v = localStorage.getItem(K); if (v) localStorage.setItem(K + '-alt', v); localStorage.setItem(K, text) },
    loeschen: async () => localStorage.clear(),
    datei: async ({ name, text }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); return { ok: true } },
    netz: async o => { const r = await fetch('/__netz/' + o.ziel + (o.pfad ? '/' + encodeURIComponent(o.pfad) : ''), { method: 'POST', body: o.koerper ?? '' }); if (r.headers.get('x-netz') !== '1') throw Error('Im Browser gibt es kein Netz.'); const t = await r.text(); return o.ziel === 'el/tts' && r.ok ? { status: r.status, text: '', b64: t } : { status: r.status, text: t } },
    abbrechen: async () => {}, schluessel: async () => ({ or: localStorage.getItem('k-or') === '1', el: localStorage.getItem('k-el') === '1' }),
    schluesselEingeben: async ({ name }) => { localStorage.setItem('k-' + name, '1'); return { ok: true } }, schluesselWeg: async ({ name }) => localStorage.removeItem('k-' + name),
    schutz: async () => ({ moeglich: true }), wach: async () => {}, weckerErlaubt: async () => ({ ok: true }), wecker: async () => {}, weckerWeg: async () => {}, weckerStand: async () => ({ at: 0 }), ton: async () => {}, erinnern: async () => {},
    hinaus: async () => {}, scannen: async () => { throw Error('Die Kamera zum Scannen gibt es nur in der App.') }, diktat: async () => { throw Error('Diktat gibt es nur in der App.') }, waageStart: async () => { throw Error('Bluetooth gibt es nur in der App.') }, waageStopp: async () => {},
    uhr: async () => ({ da: false, erlaubt: false, tage: [] }), uhrErlauben: async () => ({ ok: false }),
    addListener: async (e: string, f: (x: never) => void) => { (hoerer[e] ??= []).push(f); return { remove: async () => { hoerer[e] = hoerer[e].filter(q => q !== f) } } }
  }
  return new Proxy(p, { get: (t, k) => w.__geraet?.[k as keyof Plugin] ?? t[k as keyof Plugin] })
}
export const NATIV = Capacitor.isNativePlatform()
export const G: Plugin = NATIV ? registerPlugin<Plugin>('Geraet') : typeof window === 'undefined' ? ({} as Plugin) : web()
