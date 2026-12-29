/* Denken über OpenRouter. Eine Anfrage nach der anderen, immer unter dem eigenen Limit. */
import { G } from '../geraet/bruecke.ts'
import { buche, frei } from '../kern/kosten.ts'
import type { Daten } from '../kern/typen.ts'

export class KiFehler extends Error { art: string; constructor(art: string, t: string) { super(t); this.art = art } }
export interface Modell { name?: string; id: string; created?: number; pricing?: { prompt?: string; completion?: string }; architecture?: { input_modalities?: string[] }; supported_parameters?: string[] }
export type Aufgabe = 'plan' | 'kurz' | 'bild'
const REIHE: Record<'claude' | 'neon' | 'flash', [string, RegExp]> = {
  claude: ['anthropic/claude-sonnet-5.6', /^anthropic\/claude-sonnet-[\d.-]+$/],
  neon: ['google/gemini-4-neon', /^google\/gemini-[\d.]+-neon$/],
  flash: ['google/gemini-3.8-flash', /^google\/gemini-[\d.]+-flash$/]
}
export const MODELLE: { rolle: string; name: string; warum: string; plan: keyof typeof REIHE; kurz: keyof typeof REIHE }[] = [
  { rolle: 'Empfohlen', name: 'Claude Sonnet und Gemini Flash', warum: 'Claude macht Pläne, Rezepte und schwierige Fragen. Gemini übernimmt Fotos und kurze Fragen.', plan: 'claude', kurz: 'flash' },
  { rolle: 'Weniger Falschangaben', name: 'Gemini Neon und Gemini Flash', warum: 'Rät in Wissenstests seltener, kostet bei Plänen mehr.', plan: 'neon', kurz: 'flash' },
  { rolle: 'Am günstigsten', name: 'Nur Gemini Flash', warum: 'Ein Modell für alles. Bei Plänen vermutlich schwächer.', plan: 'flash', kurz: 'flash' }
]
let liste: Modell[] | null = null
export async function modelle(): Promise<Modell[]> {
  if (liste) return liste
  const r = await netz('or/modelle'), d = JSON.parse(r) as { data?: Modell[] }
  if (!Array.isArray(d.data) || !d.data.length) throw new KiFehler('antwort', 'OpenRouter hat keine Modellliste geliefert.')
  return liste = d.data
}
export function waehleModell(l: Modell[], w: number, a: Aufgabe, extra: Record<string, string> = {}): Modell | null {
  const nimm = (k: keyof typeof REIHE) => l.find(m => m.id === extra[k] && REIHE[k][1].test(m.id)) ?? l.find(m => m.id === REIHE[k][0]) ?? l.filter(m => REIHE[k][1].test(m.id)).sort((x, y) => (y.created ?? 0) - (x.created ?? 0))[0]
  const q = MODELLE[w] ?? MODELLE[0], m = nimm(a === 'plan' ? q.plan : q.kurz) ?? nimm('flash') ?? nimm('claude') ?? null
  return m
}
/** Neueres Modell derselben Reihe. Gewechselt wird nur von Hand. */
export function neueres(l: Modell[], w: number, extra: Record<string, string>): { reihe: string; m: Modell } | null {
  for (const k of [MODELLE[w].plan, MODELLE[w].kurz]) {
    const jetzt = l.find(m => m.id === (extra[k] ?? REIHE[k][0])), n = l.filter(m => REIHE[k][1].test(m.id)).sort((a, b) => (b.created ?? 0) - (a.created ?? 0))[0]
    if (jetzt && n && (n.created ?? 0) > (jetzt.created ?? 0)) return { reihe: k, m: n }
  }
  return null
}
/** Grobe Monatskosten: 60 Planfragen und 90 kurze Fragen oder Fotos, je rund 6.000 Token Eingabe. Die Ausgabe enthält das Nachdenken, das mitbezahlt wird (Annahme: 1.500 und 500 Token). */
export function monatskosten(l: Modell[], w: number, extra: Record<string, string>): number | null {
  const a = waehleModell(l, w, 'plan', extra), b = waehleModell(l, w, 'kurz', extra)
  return a && b ? 60 * (6000 * preis(a).e + 2100 * preis(a).a) + 90 * (6000 * preis(b).e + 850 * preis(b).a) : null
}
const preis = (m: Modell) => ({ e: Number(m.pricing?.prompt) || 0, a: Number(m.pricing?.completion) || 0 })
async function netz(ziel: 'or/chat' | 'or/modelle' | 'or/key', koerper?: string): Promise<string> {
  let r
  for (let i = 0; !r; i++) try { r = await G.netz({ ziel, koerper }) } catch (e) {
    const t = String((e as Error)?.message ?? e)
    if (/schl(ü|ue)ssel/i.test(t)) throw new KiFehler('key', 'Es ist noch kein OpenRouter-Schlüssel hinterlegt.')
    if (/zu lange/.test(t)) throw new KiFehler('netz', 'Die KI hat zu lange gebraucht. Versuch es noch einmal.')
    if (i) throw new KiFehler('netz', 'Keine Verbindung zur KI. Dein Plan läuft ohne sie weiter.' + (/\((.+)\)/.exec(t)?.[0] ? ' ' + /\((.+)\)/.exec(t)![0] : ''))
    await new Promise(ok => setTimeout(ok, 600)) // Funkloch oder abgerissene Leitung: genau ein zweiter Versuch
  }
  if (r.status === 200) return r.text
  throw ausStatus(r.status)
}
function ausStatus(status: number): KiFehler {
  const t: Record<number, [string, string]> = { 401: ['key', 'OpenRouter nimmt den Schlüssel nicht an. Prüf ihn in den Einstellungen.'], 402: ['guthaben', 'Dein OpenRouter-Guthaben reicht nicht mehr.'], 403: ['key', 'OpenRouter hat die Anfrage abgelehnt.'], 404: ['modell', 'Kein passender Anbieter gefunden. Schalte „Nur Anbieter ohne Speicherung“ probeweise aus.'], 408: ['netz', 'Die KI hat zu lange gebraucht.'], 429: ['voll', 'Gerade zu viele Anfragen. Versuch es in einer Minute noch einmal.'] }
  const [a, s] = t[status] ?? ['dienst', 'Die KI ist gerade gestört. Dein Plan läuft ohne sie weiter.']
  return new KiFehler(a, s)
}
export async function testeKey(): Promise<string> {
  const d = (JSON.parse(await netz('or/key')) as { data?: { limit_remaining?: number | null } }).data
  return typeof d?.limit_remaining === 'number' ? `Verbindung steht, noch ${d.limit_remaining.toFixed(2).replace('.', ',')} $ auf diesem Schlüssel` : 'Verbindung steht'
}

export interface Nachricht { role: 'system' | 'user' | 'assistant'; content: string | object[] }
/* Alle vorgesehenen Modelle denken vor der Antwort nach, das lässt sich nicht abschalten. max_tokens gilt für beides zusammen.
 * Ist der Platz zu knapp, kommt eine leere, aber bezahlte Antwort zurück. Darum bekommt das Nachdenken eigenen Platz. */
const DENKEN: Record<Aufgabe, { effort: 'low' | 'medium'; platz: number }> = { plan: { effort: 'medium', platz: 8000 }, kurz: { effort: 'low', platz: 4000 }, bild: { effort: 'low', platz: 5000 } }
const MIN_PLATZ = 1200
export interface Anfrage { a: Aufgabe; nachrichten: Nachricht[]; schema: object; name: string; max: number }
let schlange: Promise<unknown> = Promise.resolve()
/** buchen schreibt die echten Kosten ins Dokument und liefert den neuen Stand. */
export function frage(q: Anfrage, daten: () => Daten, buchen: (v: Daten['verbrauch']) => void): Promise<unknown> {
  const lauf = async () => {
    const d = daten(), rest = frei(d, 'T')
    if (rest <= 0) throw new KiFehler('limit', 'Dein Limit fürs Denken ist erreicht. Dein Plan läuft nach festen Regeln weiter.')
    const m = waehleModell(await modelle(), d.einst.modell, q.a, d.einst.extra)
    if (!m) throw new KiFehler('modell', 'Keins der vorgesehenen Modelle ist bei OpenRouter verfügbar.')
    const p = preis(m), zeichen = q.nachrichten.reduce((s, n) => s + (typeof n.content === 'string' ? n.content.length : JSON.stringify(n.content).replace(/data:image[^"]+/g, '').length + 4500 * n.content.filter(c => 'image_url' in c).length), 0)
    const ein = zeichen / 3 * p.e, { effort, platz } = DENKEN[q.a]
    for (let runde = 0; ; runde++) {
      const uebrig = frei(daten(), 'T') - ein, max = Math.min(q.max + platz * (runde + 1), p.a ? Math.floor(uebrig / p.a) : Infinity)
      if (uebrig <= 0 || max < q.max + MIN_PLATZ) throw new KiFehler('limit', 'Diese Anfrage könnte dein Monatslimit fürs Denken überschreiten. Ich antworte nach festen Regeln.')
      const t = await netz('or/chat', JSON.stringify({ model: m.id, messages: q.nachrichten, max_tokens: max, reasoning: { effort: runde ? 'low' : effort, exclude: true }, usage: { include: true }, response_format: { type: 'json_schema', json_schema: { name: q.name, strict: true, schema: q.schema } }, provider: { require_parameters: true, data_collection: 'deny', ...(d.einst.kis.zdr ? { zdr: true } : {}) } }))
      let o: { choices?: { finish_reason?: string; error?: { code?: unknown }; message?: { content?: unknown } }[]; usage?: { cost?: number; prompt_tokens?: number; completion_tokens?: number }; error?: { code?: unknown } }
      try { o = JSON.parse(t) } catch { buchen(buche(daten(), 'T', ein + max * p.a)); throw new KiFehler('antwort', 'Die Antwort der KI war unlesbar.') }
      const w = o.choices?.[0], f = o.error ?? w?.error, k = Number(o.usage?.cost ?? NaN)
      if (!f || o.usage) buchen(buche(daten(), 'T', k >= 0 ? k : (o.usage?.prompt_tokens ?? zeichen / 3) * p.e + (o.usage?.completion_tokens ?? max) * p.a))
      if (f) throw ausStatus(Number(f.code) || 500) // OpenRouter meldet späte Fehler mit Status 200 im Text
      const c = w?.message?.content
      try { if (typeof c === 'string' && c.trim()) return JSON.parse(c.replace(/^\s*```(?:json)?|```\s*$/g, '')) } catch { if (w?.finish_reason !== 'length') throw new KiFehler('antwort', 'Die Antwort der KI war unvollständig.') }
      if (w?.finish_reason !== 'length') throw new KiFehler('antwort', 'Die KI hat nichts geantwortet.')
      if (runde) throw new KiFehler('antwort', 'Die KI ist mit dem Nachdenken nicht fertig geworden. Stell die Frage bitte etwas kürzer.')
    }
  }
  const p = schlange.then(lauf, lauf)
  schlange = p.catch(() => {})
  return p
}
