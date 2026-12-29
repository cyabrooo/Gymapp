/* Einen mitgebrachten Trainingsplan lesen: aus dem Hevy-Verlauf, aus eingefügtem Text oder aus dem, was die KI auf Bildern erkennt.
 * Hevy exportiert Trainings, aber keine Routinen. Die Routine steckt im Namen der Trainings („GK A“). */
import { AUSF } from './ausfuehrung.ts'
import { abstand } from './datum.ts'
import { HEVY_DE } from './hevy-namen.ts'
import { uebName, zugeordnet } from './import.ts'
import { HEVY_TITLE_MAP } from './opengym.js'
import { EINHEITEN, PAUSE_S, belegt, bereiche, proWoche, wdh } from './plan.ts'
import { leererPlan } from './split.ts'
import { feld, text } from './pruefer.ts'
import type { Daten, EinheitName, PlanTitel, Profil, Slot, Workout } from './typen.ts'
import { UE, passtGeraet } from './uebungen.ts'

/** id leer: Die Übung kennt die App nicht, die Person ordnet sie zu oder lässt sie weg. */
export interface PlanZeile { roh: string; id: string; v: number; s: number; lo: number; hi: number; sicher: boolean }
export interface PlanEinheit { titel: string; an: boolean; l: PlanZeile[] }
export interface PlanFund { quelle: string; e: PlanEinheit[]; hinweis: string }
export const MAX_UEBUNGEN = 10, MAX_TEXT = 8000

/* Fast dieselbe Übung unter anderer Katalognummer. Die Vorschau markiert sie zum Prüfen. */
const NAH: Record<string, [string, number]> = {
  2267: ['0739', 0], '0579': ['0150', 0], 6392: ['0150', 2], '0180': ['2661', 0], 1205: ['2661', 0], 1454: ['0603', 0], '0587': ['0603', 0], '0192': ['0178', 0], '0596': ['1030', 0], '0576': ['0577', 0], '0571': ['2265', 0], '0581': ['2265', 0], '0584': ['0334', 0], '0396': ['0334', 0],
  '0592': ['0402', 0], '0070': ['0402', 0], 1032: ['0868', 0], 1033: ['0201', 0], '0757': ['0047', 0], '0752': ['0032', 0], 1597: ['0085', 0], 3110: ['1060', 0], 1165: ['0091', 0], '0290': ['0405', 0], '0766': ['0603', 0], '0099': ['0410', 0], 2315: ['0738', 0], '0472': ['9819', 0], '0826': ['9819', 0], 2963: ['9819', 0],
  1326: ['0652', 0], '0017': ['0652', 0], '0841': ['0652', 0], 1429: ['0652', 0], '0251': ['0814', 0], '0019': ['0814', 0], '0009': ['0814', 0], 1755: ['0814', 0], 1451: ['0814', 0], 3869: ['1269', 0], '0179': ['1269', 0], '0308': ['1030', 0], 1875: ['0743', 0], '0046': ['0743', 0], '0606': ['0027', 0], 1194: ['2265', 0], 1359: ['0027', 0]
}
const flach = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim()
/* Namen, die in keiner Liste stehen. Von genau nach allgemein, der erste Treffer gilt. */
const NAMEN: [RegExp, string][] = ([
  ['(einbein|single leg|one leg|leg press single).*(beinpresse|leg press|single)|(beinpresse|leg press).*(einbein|single|one leg)', '2611'], ['hackenschmidt|hack squat', '0743'], ['bulgari|split squat', '0410'], ['(waden|calf|calves).*(sitz|seated)|(sitz|seated).*(waden|calf)', '0594'], ['(waden|calf|calves).*(beinpresse|leg press)|calf press', '0738'], ['(waden|calf|calves).*(kurzhantel|dumbbell)', '0417'], ['waden|calf|calves', '0605'],
  ['beinpresse|leg press', '0739'], ['goblet.*kettle', '0534'], ['goblet', '1760'], ['ausfallschritt|lunge', '0336'], ['(kniebeuge|squat).*(multipresse|smith)|(multipresse|smith).*(kniebeuge|squat)', '0750'], ['(liegend|lying).*(beinbeug|leg curl)|(beinbeug|leg curl).*(liegend|lying)', '0586'], ['beinbeug|beincurl|leg curl|hamstring curl', '0599'], ['beinstreck|leg extension', '0585'], ['kniebeuge|squat', '0043'],
  ['pull through', '1206'], ['(rumaen|romanian|rdl).*(langhantel|barbell)', '0085'], ['rumaen|romanian|rdl', '1459'], ['kreuzheben|deadlift', '0032'], ['hip thrust.*(masch|machine)', '2146'], ['hip thrust|hueftheben', '1060'], ['glute bridge', '6000'], ['adduk|adduct', '0598'], ['abduk|abduct', '0597'],
  ['(schraeg|incline).*(brustpresse|chest press|maschine|machine)', '1479'], ['(schraeg|incline).*(langhantel|barbell)', '0047'], ['(schraeg|incline).*(bank|bench|press|druecken)', '0314'], ['(bank|bench).*(multipresse|smith)', '0748'], ['(bank|bench).*(kurzhantel|dumbbell|kh)', '0289'], ['bankdruecken|bench press', '0025'], ['brustpresse|chest press', '0577'],
  ['(reverse|rear delt|hintere schulter|umgekehrt).*(fly|flieg|pec deck|masch|machine)', '0602'], ['(fly|flys|flies|fliegende|crossover).*(kabel|cable)|(kabel|cable).*(fly|flys|flies|fliegende|crossover)', '1269'], ['butterfly|pec deck|fliegende|chest fly', '1030'], ['liegestuetz|push up|pushup', '0662'],
  ['arnold', '0287'], ['(schulter|shoulder|overhead).*(langhantel|barbell)|military', '0091'], ['(schulter|shoulder|overhead).*(kurzhantel|dumbbell|kh)', '0405'], ['schulterpresse|schulterdruecken|shoulder press|overhead press', '0603'], ['face ?pull', '7744'], ['(vorgebeugt|bent over).*(seitheb|raise|lateral)', '0380'], ['(seitheb|lateral raise|side raise).*(kabel|cable)|(kabel|cable).*(seitheb|lateral raise|side raise)', '0178'], ['seitheb|lateral raise|side raise', '0334'],
  ['klimmzug|klimmzueg|pull up|pullup|chin up', '0652'], ['latzug|latziehen|lat pull|lat zug|pulldown', '0150'], ['(einarm|one arm|single arm|kurzhantel|dumbbell).*(ruder|row)', '0292'], ['(langhantel|barbell|bent over|vorgebeugt|t bar).*(ruder|row)', '0027'], ['(ruder|row).*(masch|machine)', '2265'], ['(ruder|row).*(kabel|cable|sitz|seated)|(kabel|cable|sitz|seated).*(ruder|row)', '2661'], ['rudern|(^| )rows?( |$)', '2661'],
  ['kickback.*(kabel|cable)|(kabel|cable).*kickback', '4566'], ['kickback', '0333'], ['(ueber ?kopf|overhead).*(kurzhantel|dumbbell|kh)|(kurzhantel|dumbbell|kh).*(ueber ?kopf|overhead)', '0430'], ['(trizeps|triceps).*(ueber ?kopf|overhead)|(ueber ?kopf|overhead).*(trizeps|triceps|extension)', '0194'], ['(^| )dips?( |$)', '0814'], ['trizeps|triceps|pushdown', '0201'],
  ['preacher|armpolster|scott', '0402'], ['hammer', '0312'], ['(curl).*(kabel|cable)|(kabel|cable).*curl', '0868'], ['curls?( |$)|bizeps|biceps', '0294'], ['(haeng|hanging).*(knie|knee|bein|leg)|knieheben|knee raise|leg raise|beinheben', '9819'], ['crunch.*(masch|machine)|bauchmaschine|ab machine', '0595'], ['crunch', '0175'], ['dead ?bug', '0276']
] as [string, string][]).map(([r, id]) => [new RegExp(r), id])
/* Griff und Stand aus dem Namen. */
const WORT: [RegExp, RegExp][] = [[/weit|wide|breit/, /weit|breit/i], [/neutral/, /neutral/i], [/eng|close|narrow/, /eng/i], [/untergriff|reverse grip|underhand/, /untergriff/i], [/seil|rope/, /seil/i], [/v griff|v bar/, /v-griff/i], [/sz|ez/, /sz-/i]]
function griff(id: string, roh: string): number | null {
  const t = flach(roh)
  for (const [in_, aus] of WORT) if (in_.test(t)) { const i = AUSF[id]?.findIndex(q => aus.test(q.n)) ?? -1; if (i >= 0) return i }
  return null
}
const vonNummer = (id: string): { id: string; v: number; sicher: boolean } | null => {
  if (UE[id]) return { id, v: 0, sicher: true }
  for (const [b, l] of Object.entries(AUSF)) { const v = l.findIndex(q => q.clip === id); if (v > 0) return { id: b, v, sicher: true } }
  return NAH[id] ? { id: NAH[id][0], v: NAH[id][1], sicher: false } : null
}
/** Fremder Übungsname oder Katalognummer auf den eigenen Katalog. sicher: wörtlich bekannt, nicht nur ähnlich. */
export function findeUebung(roh: string, nr = ''): { id: string; v: number; sicher: boolean } | null {
  const klar = roh.trim(), f = flach(klar)
  if (!nr && /wrist|unterarm|handgelenk/.test(f)) return null // sonst wird aus dem Unterarmcurl ein Bizepscurl
  if (nr && !vonNummer(nr) && /wrist|unterarm|handgelenk/.test(f)) return null
  const x = (nr ? vonNummer(nr) : null) ?? vonNummer(zugeordnet(klar)) ?? vonNummer(HEVY_TITLE_MAP[klar.toLowerCase()] ?? '') ?? (u => u ? { id: u.id, v: 0, sicher: true } : null)(Object.values(UE).find(u => flach(u.n) === f)) ?? (n => n ? { id: n[1], v: 0, sicher: false } : null)(NAMEN.find(([r]) => r.test(f)))
  if (!x) return null
  const v = griff(x.id, klar)
  return { ...x, v: x.v || (v ?? 0), sicher: x.sicher && (!!nr || !(HEVY_DE[klar] ?? '').endsWith('?')) }
}
const mitte = (l: number[]): number => { const s = [...l].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)] ?? 0 }
const ganz = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(x) || lo))
/** Eine Spanne bleibt, wie sie ist. Eine einzelne Zahl bekommt den üblichen Bereich, in dem sie liegt. */
function spanne(id: string, lo: number, hi: number, p: Profil): [number, number] {
  const u = UE[id]
  if (!lo && !hi) return u ? wdh(u.art, p.goal) : [8, 12]
  if (lo && hi > lo) return [ganz(lo, 1, 50), ganz(hi, 2, 50)]
  const r = lo || hi, l = bereiche(u?.art ?? 2, 1)
  return [...l].sort((a, b) => Math.abs((a[0] + a[1]) / 2 - r) - Math.abs((b[0] + b[1]) / 2 - r))[0]
}
function zeile(roh: string, s: number, lo: number, hi: number, p: Profil, nr = '', kiId = ''): PlanZeile {
  let x = findeUebung(roh, nr)
  if ((!x || !x.sicher) && UE[kiId]) x = { id: kiId, v: griff(kiId, roh) ?? 0, sicher: false }
  const [a, b] = spanne(x?.id ?? '', lo, hi, p)
  return { roh: text(roh, 80), id: x?.id ?? '', v: x?.v ?? 0, s: ganz(s || 3, 1, 5), lo: a, hi: b, sicher: !!x?.sicher }
}
/** Doppelte Übungen einer Einheit zusammenlegen, höchstens fünf Einheiten vorwählen. */
function fertig(quelle: string, e: { titel: string; l: PlanZeile[]; an?: boolean }[], hinweis = ''): PlanFund | null {
  let n = 0
  const o = e.map(x => ({ titel: text(x.titel, 40), an: x.an !== false, l: x.l.filter((z, i) => z.roh && (!z.id || x.l.findIndex(q => q.id === z.id) === i)).slice(0, MAX_UEBUNGEN) })).filter(x => x.l.some(z => z.id)).slice(0, 8).map(x => ({ ...x, an: x.an && n++ < EINHEITEN.length }))
  return o.length ? { quelle, e: o, hinweis } : null
}

/** Trainings mit gleichem Namen sind eine Routine. Es zählt, was in den letzten Malen wirklich dran war. */
export function ausVerlauf(d: Pick<Daten, 'workouts' | 'profil' | 'eigeneUeb'>): PlanFund | null {
  const m = new Map<string, Workout[]>()
  for (const w of d.workouts) if (w.modus === 'import' && w.name) { const k = flach(w.name).replace(/ /g, ''); if (k) m.set(k, [...(m.get(k) ?? []), w]) }
  const alle = [...m.values()].map(l => l.sort((a, b) => b.start - a.start)), neu = alle.reduce((a, l) => l[0].d > a ? l[0].d : a, '')
  // Alte Pläne bleiben draußen: Ein Name zählt, wenn er in den letzten acht Wochen vor dem letzten Training vorkam
  const jetzt = alle.filter(l => abstand(l[0].d, neu) <= 56 && (l.length > 1 || alle.length <= 3)).sort((a, b) => b.length - a.length).slice(0, 8)
  const name = (l: Workout[]) => { const z = new Map<string, number>(); for (const w of l) z.set(w.name!, (z.get(w.name!) ?? 0) + 1); return [...z].sort((a, b) => b[1] - a[1])[0][0] }, k = (l: Workout[]) => flach(l[0].name!).replace(/ /g, '')
  const g = jetzt.map((l, i) => ({ l, i })).sort((a, b) => Number(a.i > 2) - Number(b.i > 2) || k(a.l).localeCompare(k(b.l), 'de', { numeric: true }))
  return fertig('Aus deinen Hevy-Trainings', g.map(({ l }) => {
    const an = abstand(l[0].d, neu) <= 28 && l.length >= jetzt[0].length * .3, w = l.slice(0, 4), da = new Map<string, { pos: number[]; s: number[]; r: number[] }>()
    for (const x of w) x.entries.forEach((e, i) => { const q = da.get(e.id) ?? { pos: [], s: [], r: [] }; q.pos.push(i); q.s.push(e.sets.length); q.r.push(...e.sets.map(z => z.r)); da.set(e.id, q) })
    const oft = [...da].filter(([, q]) => q.pos.length >= Math.ceil(w.length / 2)), n = (oft.length ? oft : [...da]).sort(([, a], [, b]) => a.pos.reduce((x, y) => x + y) / a.pos.length - b.pos.reduce((x, y) => x + y) / b.pos.length)
    return { titel: name(l), an, l: n.map(([id, q]) => zeile(uebName(id, d), mitte(q.s), mitte(q.r), 0, d.profil, id)) }
  }), 'Sätze und Wiederholungen sind der übliche Wert aus deinen letzten Trainings.')
}

const MAL = /(\d{1,2})\s*(?:x|×|\*|sätze?\s*(?:à|a|zu|mit|x|×)?|sets?\s*(?:of|x|×)?)\s*(\d{1,3})?(?:\s*(?:-|–|bis|to)\s*(\d{1,3}))?/i
const SATZ = /^(?:set|satz)\s*\d+\s*:?\s*(.*)$/i
/** Eingefügter Text: eine Übung je Zeile, „Bankdrücken 3x8-12“, oder der Text aus Hevy mit „Satz 1: 60 kg x 10“. */
export function ausText(t: string, p: Profil): PlanFund | null {
  const e: { titel: string; roh: { n: string; s: number; lo: number; hi: number; r: number[] }[] }[] = []
  const einheit = () => e[e.length - 1] ?? (e.push({ titel: 'Einheit 1', roh: [] }), e[0])
  for (const z0 of t.slice(0, MAX_TEXT).split(/\r?\n/)) {
    const z = z0.replace(/^[\s•*\-–·]+|^\s*\d+[.)]\s+/g, '').trim()
    if (!z || /https?:\/\/|hevy/i.test(z)) continue
    const s = SATZ.exec(z), l = einheit().roh, letzte = l[l.length - 1]
    if (s) { if (letzte) { const r = /(?:x|×)\s*(\d+)/i.exec(s[1]) ?? /(\d+)\s*(?:wdh|wiederh|reps)/i.exec(s[1]); letzte.s++; if (r) letzte.r.push(Number(r[1])) } continue }
    const m = MAL.exec(z), n = (m ? z.replace(m[0], ' ') : z).replace(/\d+(?:[.,]\d+)?\s*(?:kg|lbs?|wdh\.?|wiederholungen|reps?)(?![a-zäöü])|@.*$/gi, ' ').replace(/(?:wdh\.?|wiederholungen|reps?)(?![a-zäöü])/gi, ' ').replace(/\s*[:,;|–-]\s*$|^\s*[:,;|–-]\s*/g, '').replace(/\s+/g, ' ').trim()
    if (!n) { if (m && letzte && !letzte.s) { letzte.s = Number(m[1]); letzte.lo = Number(m[2]) || 0; letzte.hi = Number(m[3]) || 0 } continue }
    if (!m && !findeUebung(n)) { if (n.length <= 40 && /[a-zäöü]/i.test(n) && !/\d{4}|\d:\d\d/.test(n)) { if (e.length && !l.length) e[e.length - 1].titel = n; else e.push({ titel: n, roh: [] }) } continue }
    l.push({ n, s: m ? Number(m[1]) : 0, lo: Number(m?.[2]) || 0, hi: Number(m?.[3]) || 0, r: [] })
  }
  return fertig('Aus deinem Text', e.map(x => ({ titel: x.titel, l: x.roh.map(y => zeile(y.n, y.s, y.lo || mitte(y.r), y.hi, p)) })))
}

/** Was die KI auf Bildern gelesen hat. Bekannte Namen ordnet die App selbst zu, die KI hilft nur beim Rest. */
export function ausKi(x: unknown, p: Profil): { fund: PlanFund | null; fehler: string[] } {
  const o = feld(x)
  if (o.istPlan === false) return { fund: null, fehler: [] }
  const z = (v: unknown) => Math.max(0, Number(v) || 0)
  const fund = fertig('Vom Bild gelesen', (Array.isArray(o.einheiten) ? o.einheiten : []).map(feld).map((e, i) => ({ titel: text(e.titel, 40) || 'Einheit ' + (i + 1), l: (Array.isArray(e.uebungen) ? e.uebungen : []).map(feld).map(u => zeile(text(u.name, 80), z(u.saetze), z(u.von), z(u.bis), p, '', String(u.id ?? ''))) })), text(o.hinweis, 200))
  return { fund, fehler: fund ? [] : ['einheiten braucht mindestens eine Einheit mit Übungen, oder istPlan ist false.'] }
}

/** Gewählte Einheiten als Plan, dazu Geräte, die der Plan voraussetzt. */
export function alsPlan(f: PlanFund, p: Profil): { plan: Record<EinheitName, Slot[]>; titel: PlanTitel; gear: number[] } {
  const plan = leererPlan(), titel: PlanTitel = {}, gear = new Set<number>()
  f.e.filter(e => e.an).filter(e => e.l.some(z => UE[z.id])).slice(0, EINHEITEN.length).forEach((e, i) => { titel[EINHEITEN[i]] = e.titel; for (const z of e.l) { const u = UE[z.id]; if (!u || plan[EINHEITEN[i]].some(x => x.id === u.id)) continue; plan[EINHEITEN[i]].push({ id: u.id, s: z.s, lo: z.lo, hi: z.hi, art: u.art, v: z.v }); if (!passtGeraet(u, p.gear)) gear.add(u.g[0]) } })
  return { plan, titel, gear: [...gear] }
}

export interface Urteil { gut: string[]; offen: string[]; saetze: Record<string, number>; minuten: number[] }
const ZIEL: [string, string[]][] = [['Brust', ['Brust']], ['Rücken', ['Latissimus', 'Oberer Rücken']], ['Schultern', ['Schultern', 'Hintere Schulter']], ['Oberschenkel vorn', ['Oberschenkel vorn']], ['Beinrückseite', ['Beinrückseite']], ['Gesäß', ['Gesäß']]]
/** Prüfung nach festen Regeln: Umfang pro Woche, Lücken, Dauer. Grundlage für das Urteil des Coachs, geht auch ohne KI. */
export function beurteile(plan: Daten['plan'], p: Profil): Urteil {
  const l = belegt(plan), x7 = proWoche(plan, p.days), M: Record<string, number> = {}, gut: string[] = [], offen: string[] = []
  // Je Muskelgruppe zählt ein Satz nur einmal, auch wenn er zwei ihrer Teile trifft
  for (const [n, t] of ZIEL) M[n] = Math.round(l.flatMap(e => plan[e]).reduce((a, x) => a + (UE[x.id]?.p.some(g => t.includes(g)) ? x.s : 0), 0) * x7)
  const fehlt = ZIEL.filter(([n]) => !M[n]).map(([n]) => n), wenig = ZIEL.filter(([n]) => M[n] > 0 && M[n] < 6).map(([n]) => n), viel = ZIEL.filter(([n]) => M[n] > 20).map(([n]) => n)
  const minuten = l.map(e => Math.round((plan[e].reduce((q, x) => q + x.s * (45 + PAUSE_S[x.art]), 0) / 60 + 5 + plan[e].length) / 5) * 5), lang = l.filter((_, i) => minuten[i] > p.dur + 10)
  if (fehlt.length) offen.push('Gar nicht dabei: ' + fehlt.join(', ') + '.')
  if (wenig.length) offen.push('Unter 6 Sätzen pro Woche: ' + wenig.map(n => `${n} (${M[n]})`).join(', ') + '.')
  if (viel.length) offen.push('Über 20 Sätze pro Woche: ' + viel.map(n => `${n} (${M[n]})`).join(', ') + '.')
  if (lang.length) offen.push(`Zu lang für deine ${p.dur} Minuten: Einheit ${lang.map(e => `${e} (etwa ${minuten[l.indexOf(e)]} min)`).join(', ')}.`)
  const voll = ZIEL.filter(([n]) => M[n] >= 6 && M[n] <= 20).map(([n]) => n)
  if (voll.length) gut.push('Guter Umfang: ' + voll.map(n => `${n} (${M[n]} Sätze)`).join(', ') + '.')
  if (!lang.length) gut.push('Die Einheiten passen in deine Zeit.')
  return { gut, offen, saetze: M, minuten }
}
