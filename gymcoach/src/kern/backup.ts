/* Verschlüsseltes Backup: AES-256-GCM, Schlüssel per PBKDF2 aus deinem Passwort. API-Schlüssel sind nie dabei,
 * die Oberfläche kennt sie nicht einmal. */
import { pruefeDaten } from './laden.ts'
import type { Daten } from './typen.ts'
const RUNDEN = 600_000, b64 = (a: Uint8Array): string => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) }
const von = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), c => c.charCodeAt(0))
const key = async (pw: string, salz: Uint8Array<ArrayBuffer>, n: number, u: 'encrypt' | 'decrypt') => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: n }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [u])
export const pwFehler = (pw: string): string | null => pw.length < 10 ? 'Nimm mindestens 10 Zeichen.' : null
export async function verschluesseln(d: Daten, pw: string): Promise<string> {
  const salz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), kopf = `gymcoach-backup-1:${RUNDEN}`
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(kopf) }, await key(pw, salz, RUNDEN, 'encrypt'), new TextEncoder().encode(JSON.stringify({ ...d, laufend: null })))
  return JSON.stringify({ gymcoach: 1, runden: RUNDEN, salz: b64(salz), iv: b64(iv), daten: b64(new Uint8Array(c)) })
}
export async function entschluesseln(t: string, pw: string): Promise<{ d: Daten } | { fehler: string }> {
  let o: { gymcoach?: number; runden?: number; salz?: string; iv?: string; daten?: string }
  try { o = JSON.parse(t) } catch { return { fehler: 'Das ist kein Backup dieser App.' } }
  const n = Number(o?.runden)
  if (o?.gymcoach !== 1 || !o.salz || !o.iv || !o.daten || !(n >= 100_000 && n <= 5_000_000)) return { fehler: 'Das ist kein Backup dieser App.' }
  let klar: ArrayBuffer
  try { klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: von(o.iv), additionalData: new TextEncoder().encode(`gymcoach-backup-1:${n}`) }, await key(pw, von(o.salz), n, 'decrypt'), von(o.daten)) } catch { return { fehler: 'Passwort falsch oder Datei beschädigt.' } }
  const d = pruefeDaten(new TextDecoder().decode(klar))
  return d ? { d } : { fehler: 'Der Inhalt des Backups ist beschädigt.' }
}
