/* Hören und Sprechen über ElevenLabs. Neuestes Modell zuerst; lehnt ElevenLabs es ab, gilt bis zum Neustart das bewährte. */
import { G } from '../geraet/bruecke.ts'
import { KiFehler } from './openrouter.ts'
export const MODELL = { hoeren: 'Scribe v3', sprechen: 'Eleven v4 Turbo' }
let neuH = true, neuS = true
/* Listenpreise aus dem Dezember 2026, bewusst nicht zu niedrig angesetzt. ElevenLabs meldet keine Kosten zurück, deshalb rechnet die App damit. */
export const PREIS = { zeichen: .05 / 1000, sekunde: .22 / 3600 }
export const JE_MINUTE = .08
const FEST: [string, string] = ['JBFqnCBsd6RMkjVDRZzb', 'EXAVITQu4vr4xnSDxMaL']
export interface Stimme { id: string; n: string; frau: boolean }
async function netz(ziel: 'el/stimmen' | 'el/tts' | 'el/stt', koerper?: string, pfad?: string) {
  let r
  try { r = await G.netz({ ziel, koerper, pfad }) } catch (e) { throw new KiFehler('netz', /schl(ü|ue)ssel/i.test(String(e)) ? 'Es ist noch kein ElevenLabs-Schlüssel hinterlegt.' : 'Keine Verbindung zu ElevenLabs.') }
  if (r.status === 200) return r
  throw new KiFehler(r.status === 401 ? 'key' : [400, 404, 422].includes(r.status) ? 'abgelehnt' : 'dienst', r.status === 401 ? 'ElevenLabs lehnt ab: Schlüssel falsch, Recht fehlt oder Kontingent leer.' : r.status === 429 ? 'ElevenLabs hat gerade zu viele Anfragen.' : [400, 404, 422].includes(r.status) ? 'ElevenLabs nimmt die Anfrage nicht an.' : 'ElevenLabs ist gerade gestört.')
}
export async function stimmen(): Promise<Stimme[]> {
  const o = JSON.parse((await netz('el/stimmen')).text) as { voices?: { voice_id?: string; name?: string; labels?: { gender?: string } }[] }
  return (o.voices ?? []).filter(v => v.voice_id && v.name).slice(0, 60).map(v => ({ id: String(v.voice_id), n: String(v.name).split(' - ')[0].slice(0, 24), frau: v.labels?.gender === 'female' }))
}
export async function sprich(t: string, fig: number, art: number, stimme?: string): Promise<{ b64: string; kosten: number }> {
  const v = { stability: [.75, .5, .35][art] ?? .5, similarity_boost: .75 }, ab = (o: object) => netz('el/tts', JSON.stringify({ text: t.slice(0, 1500), language_code: 'de', ...o }), stimme || FEST[fig] || FEST[0])
  let r
  if (neuS) try { r = await ab({ model_id: 'eleven_v4_turbo', voice_settings: v }) } catch (e) { if (!(e instanceof KiFehler) || e.art !== 'abgelehnt') throw e }
  if (!r) { r = await ab({ model_id: 'eleven_flash_v2_5', voice_settings: { ...v, speed: [.92, 1, 1.08][art] ?? 1 } }); neuS = false; MODELL.sprechen = 'Eleven Flash v2.5' } // v4 kennt kein Tempo
  if (!r.b64) throw new KiFehler('antwort', 'ElevenLabs hat keinen Ton geliefert.')
  return { b64: r.b64, kosten: Math.min(1500, t.length) * PREIS.zeichen }
}
export async function hoer(b64: string, sek: number): Promise<{ text: string; kosten: number }> {
  let r
  if (neuH) try { r = await netz('el/stt', b64) } catch (e) { if (!(e instanceof KiFehler) || e.art !== 'abgelehnt') throw e }
  if (!r) { r = await netz('el/stt', b64, 'v2'); neuH = false; MODELL.hoeren = 'Scribe v2' }
  const o = JSON.parse(r.text) as { text?: string }
  return { text: String(o.text ?? '').replace(/\([^)]*\)/g, '').trim(), kosten: sek * PREIS.sekunde }
}
