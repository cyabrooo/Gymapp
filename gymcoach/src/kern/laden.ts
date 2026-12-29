/* Gespeichertes Dokument lesen: fehlende Felder ergänzen, Fremdes verwerfen, nie abstürzen. */
import { NAMEN, leererPlan } from './split.ts'
import { stelleBereit } from './eigene.ts'
import { leereDaten, type CardioTag, type Daten } from './typen.ts'
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
function mische(soll: unknown, ist: unknown): unknown {
  if (Array.isArray(soll)) return Array.isArray(ist) ? ist : soll
  if (obj(soll)) { if (!obj(ist)) return soll; const o: Record<string, unknown> = {}; for (const k of new Set([...Object.keys(soll), ...Object.keys(ist)])) if (k !== '__proto__') o[k] = k in soll ? mische(soll[k], ist[k]) : ist[k]; return o }
  if (soll === null) return ist === undefined ? null : ist
  return typeof ist === typeof soll && (typeof ist !== 'number' || Number.isFinite(ist)) ? ist : soll
}
export function pruefeDaten(t: string): Daten | null {
  let x: unknown
  try { x = JSON.parse(t) } catch { return null }
  if (!obj(x) || x.v !== 1 || !obj(x.profil)) return null
  const d = mische(leereDaten(new Date().getFullYear()), x) as Daten
  // Bis 1.4 waren nur Training und Ziele frei. Einmal alles freigeben, danach gilt, was die Person einstellt
  if (!(obj(x.einst) && typeof x.einst.shareV === 'number')) { d.einst.share = { 0: true, 1: true, 2: true, 3: true, 4: true }; d.einst.shareV = 1 }
  // Bis 1.4 gab es nur A, B und C. Fehlende Einheiten sind leer
  const voll = (x: unknown): Daten['plan'] => { const o = leererPlan(); if (obj(x)) for (const k of NAMEN) if (Array.isArray(x[k])) o[k] = x[k] as Daten['plan']['A']; return o }
  if (d.planAlt) { if (obj(d.planAlt) && obj(d.planAlt.plan)) { d.planAlt.plan = voll(d.planAlt.plan); if (!obj(d.planAlt.planTitel)) d.planAlt.planTitel = {} } else d.planAlt = null }
  if (d.vorschlag?.typ === 'plan') d.vorschlag.plan = voll(d.vorschlag.plan)
  if (d.naechste && !NAMEN.includes(d.naechste)) d.naechste = 'A'
  const zeile = (l: unknown[], ...k: string[]) => l.filter(y => obj(y) && k.every(q => y[q] !== undefined && y[q] !== null))
  d.workouts = (zeile(d.workouts, 'd', 'entries') as unknown as Daten['workouts']).filter(w => Array.isArray(w.entries) && w.entries.every(e => e && Array.isArray(e.sets)))
  d.gewicht = (zeile(d.gewicht, 'd', 'w') as unknown as Daten['gewicht']).filter(g => g.w > 0 && g.w < 500)
  d.cardio = zeile(d.cardio, 'd', 'm') as unknown as Daten['cardio']
  d.chat = zeile(d.chat, 't') as unknown as Daten['chat']
  d.buch = (zeile(d.buch, 'n', 'it') as unknown as Daten['buch']).filter(b => Array.isArray(b.it) && b.por > 0)
  d.ideen = (zeile(d.ideen, 'n', 'it') as unknown as Daten['ideen']).filter(b => Array.isArray(b.it) && b.por > 0)
  d.ansagen = zeile(d.ansagen, 'd', 't') as unknown as Daten['ansagen']
  if (!Array.isArray(d.check.wk) || d.check.wk.length !== 9) d.check.wk = Array(9).fill(null)
  d.plan = voll(d.plan)
  if (!obj(x.planTitel)) d.planTitel = Object.fromEntries(NAMEN.filter(k => d.plan[k].length).map(k => [k, 'Ganzkörper'])) // so waren alle Pläne bis 1.4
  // Feste Tage und Cardio-Plan gibt es seit 1.6
  const tage = (l: unknown): Daten['tage'] => Array.isArray(l) && l.length === 7 && l.some(Boolean) ? l.map(e => NAMEN.includes(e) ? e : '') : []
  const cardio = (l: unknown): CardioTag[] => (zeile(Array.isArray(l) ? l : [], 't', 'dev', 'lo', 'hi') as unknown as CardioTag[]).filter(c => c.t >= 0 && c.t < 7 && c.hi > 0)
  d.tage = tage(d.tage); d.cardioPlan = cardio(d.cardioPlan)
  if (d.planAlt) { d.planAlt.tage = tage(d.planAlt.tage); d.planAlt.cardioPlan = cardio(d.planAlt.cardioPlan) }
  d.eigeneUeb = zeile(d.eigeneUeb, 'id', 'n') as unknown as Daten['eigeneUeb']; stelleBereit(d.eigeneUeb)
  if (d.laufend && (!Array.isArray(d.laufend.plan) || !Array.isArray(d.laufend.sets) || d.laufend.plan.length !== d.laufend.sets.length)) d.laufend = null
  return d
}
