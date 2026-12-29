/* Verlauf aus anderen Apps übernehmen. Lesen und Abgleich macht openGym, hier kommen die deutschen
 * Hevy-Namen dazu und die Umwandlung in unser Datenmodell. */
import { EXIDX, HEVY_TITLE_MAP, choiceOpts, mergeImport, nameKey, parseImportFile } from './opengym.js'
import { HEVY_DE } from './hevy-namen.ts'
import type { Cardio, Daten, Gewicht, Workout } from './typen.ts'
import { UE } from './uebungen.ts'

const picks = (): Map<string, { name: string; id: string }> => {
  const m = new Map<string, { name: string; id: string }>()
  for (const [n, z] of Object.entries(HEVY_DE)) { const e = z.replace(/\?$/, ''), id = e[0] === '#' ? e.slice(1) : HEVY_TITLE_MAP[e]; if (id && EXIDX[id]) m.set(nameKey(n), { name: n, id }) }
  return m
}
export interface Vorschau { art: 'training' | 'gewicht'; quelle: string; zeilen: { t: string; v: string }[]; unbekannt: string[]; annahmen: string[]; workouts: Workout[]; gewicht: Gewicht[]; cardio: Cardio[]; eigene: { id: string; n: string }[]; neu: number }
export const MAX_DATEI = 30e6
const FEHLER: Record<string, string> = { empty: 'Die Datei ist leer.', unrecognised: 'Dieses Format kenne ich nicht. Nimm bitte die CSV-Datei aus dem Export der App.', opengym: 'Das ist eine openGym-Datei. Bitte nimm die CSV-Datei der anderen App.' }

export function lies(roh: string, d: Daten): Vorschau | { fehler: string } {
  if (roh.length > MAX_DATEI) return { fehler: 'Die Datei ist zu groß.' }
  try {
    const S = { unit: 'kg', customEx: d.eigeneUeb.map(x => ({ ...x })), workouts: [], exWeights: {}, bodyweight: [] } as unknown as Parameters<typeof mergeImport>[0], P = picks()
    const p = parseImportFile(roh, choiceOpts(S, { picks: P }))
    if (p.error) return { fehler: FEHLER[String(typeof p.error === 'object' ? p.error.error : p.error)] ?? 'Die Datei sieht beschädigt aus.' }
    mergeImport(S, p)
    const cardio: Cardio[] = (Array.isArray(S.activities) ? S.activities as Record<string, unknown>[] : []).flatMap(a => {
      const m = Math.round(Number(a.min ?? (Number(a.dur) / 60)) || 0), t = String(a.d ?? '')
      return m > 0 && m < 1440 && /^\d{4}-\d\d-\d\d$/.test(t) ? [{ d: t, at: Number(a.start) || 0, dev: String(a.name ?? a.sport ?? 'Cardio').slice(0, 40), m, r: 'Mittel' }] : []
    }).filter(c => !d.cardio.some(x => x.d === c.d && x.m === c.m))
    if (p.kind === 'bodyweight') {
      const alle = (S.bodyweight ?? []).filter(b => b.w >= 30 && b.w <= 300), tage = new Set(d.gewicht.map(g => g.d))
      const g: Gewicht[] = alle.filter(b => !tage.has(b.d)).map(b => ({ d: b.d, w: b.w, at: b.t || Date.parse(b.d + 'T08:00'), src: 'import' as const }))
      if (!alle.length && !cardio.length) return { fehler: 'In der Datei steckt kein Körpergewicht.' }
      return { art: 'gewicht', quelle: p.source ?? '', zeilen: [...(alle.length ? [{ t: 'Messungen', v: String(alle.length) }, { t: 'Davon neu', v: String(g.length) }] : []), ...(cardio.length ? [{ t: 'Cardio-Einheiten', v: String(cardio.length) }] : [])], unbekannt: [], annahmen: [], workouts: [], gewicht: g, cardio, eigene: [], neu: g.length + cardio.length }
    }
    const da = new Set(d.workouts.map(w => w.d))
    const alle: Workout[] = (S.workouts ?? []).map(w => ({
      d: w.d, start: w.start || Date.parse(w.d + 'T12:00'), end: w.end || w.start || Date.parse(w.d + 'T13:00'), unit: '', modus: 'import' as const, name: String(w.name ?? w.n ?? '').slice(0, 60),
      entries: w.entries.map(e => ({ id: e.id, sets: e.sets.filter(s => !s.warm && s.type !== 'warmup' && (s.r ?? 0) > 0).map(s => ({ w: Math.max(0, Number(s.w) || 0), r: Number(s.r) || 0, done: true, rir: s.rir ?? null })) })).filter(e => e.sets.length)
    })).filter(w => w.entries.length)
    const neu = alle.filter(w => !da.has(w.d)), ids = new Set(alle.flatMap(w => w.entries.map(e => e.id)))
    const leer = (S.workouts ?? []).reduce((a, w) => a + w.entries.reduce((b, e) => b + e.sets.filter(q => !((q.r ?? 0) > 0)).length, 0), 0)
    if (!alle.length && !cardio.length) return { fehler: 'In der Datei stecken keine Trainings.' }
    const eigene = S.customEx.filter(c => ids.has(c.id)).map(c => ({ id: c.id, n: String(c.n).slice(0, 80) }))
    const annahmen = Object.entries(HEVY_DE).filter(([n, z]) => z.endsWith('?') && roh.includes(`"${n}"`)).map(([n]) => n)
    const m = (t: string) => new Date(t + 'T12:00').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }), s = alle.map(w => w.d).sort()
    return {
      art: 'training', quelle: p.source ?? '', unbekannt: eigene.map(c => c.n), annahmen, workouts: neu, gewicht: [], cardio, eigene, neu: neu.length + cardio.length,
      zeilen: [{ t: 'Trainings', v: String(alle.length) }, { t: 'Sätze', v: alle.reduce((a, w) => a + w.entries.reduce((b, e) => b + e.sets.length, 0), 0).toLocaleString('de-DE') }, ...(leer ? [{ t: 'Ohne Wiederholung, ausgelassen', v: String(leer) }] : []), { t: 'Übungen erkannt', v: `${ids.size - eigene.length} von ${ids.size}` }, ...(s.length ? [{ t: 'Zeitraum', v: m(s[0]) === m(s[s.length - 1]) ? m(s[0]) : `${m(s[0])} bis ${m(s[s.length - 1])}` }] : []), ...(cardio.length ? [{ t: 'Cardio-Einheiten', v: String(cardio.length) }] : []), { t: 'Davon neu', v: String(neu.length) }]
    }
  } catch { return { fehler: 'Die Datei ließ sich nicht lesen. An deinen Daten hat sich nichts geändert.' } }
}
export const uebName = (id: string, d: Pick<Daten, 'eigeneUeb'>): string => UE[id]?.n ?? d.eigeneUeb.find(x => x.id === id)?.n ?? (namenDe[id] ?? EXIDX[id]?.n ?? 'Übung').replace(/ v\. ?\d+$/, '')
let namenDe: Record<string, string> = {}
export const setzeNamen = (x: Record<string, string>): void => { namenDe = x }
/** Katalogkennung, auf die ein deutscher Hevy-Name gelegt wurde. */
export const zugeordnet = (n: string): string => { const e = (HEVY_DE[n] ?? '').replace(/\?$/, ''); return e[0] === '#' ? e.slice(1) : HEVY_TITLE_MAP[e] ?? '' }
