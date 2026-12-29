/* Einen mitgebrachten Trainingsplan lesen: aus dem Hevy-Verlauf, aus eingefügtem Text oder aus dem, was die KI auf Bildern erkennt.
 * Hevy exportiert Trainings, aber keine Routinen. Die Routine steckt im Namen der Trainings („GK A“). */
import { AUSF } from './ausfuehrung.ts'
import { abstand } from './datum.ts'
import { HEVY_DE } from './hevy-namen.ts'
import { uebName, zugeordnet } from './import.ts'
import { HEVY_TITLE_MAP } from './opengym.js'
import { DEV } from './cardio.ts'
import { eigeneId, stelleBereit } from './eigene.ts'
import { EINHEITEN, PAUSE_S, belegt, bereiche, proWoche, wdhU } from './plan.ts'
import { leererPlan } from './split.ts'
import { feld, text } from './pruefer.ts'
import type { Aktion, CardioTag, Daten, EigeneUebung, EinheitName, PlanTitel, Profil, Slot, Wochentage, Workout } from './typen.ts'
import { GRUPPEN, UE, passtGeraet } from './uebungen.ts'
import { TAGE, verteile } from './woche.ts'

/** id leer: Die App kennt die Übung nicht. Sie bleibt als eigene Übung im Plan, wenn die Person sie nicht zuordnet. nr: Kennung aus dem Verlauf. */
export interface PlanZeile { roh: string; id: string; v: number; s: number; lo: number; hi: number; sicher: boolean; sek?: boolean; nr?: string; p?: string[] }
export interface PlanEinheit { titel: string; an: boolean; tage: number[]; l: PlanZeile[] }
export interface PlanFund { quelle: string; e: PlanEinheit[]; c: CardioTag[]; hinweis: string }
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
  ['(einbein|single leg|one leg|leg press single).*(beinpresse|leg press|single)|(beinpresse|leg press).*(einbein|single|one leg)', '2611'], ['step ?ups?|aufsteig', '0431'], ['hackenschmidt|hack squat', '0743'], ['bulgari|split squat', '0410'], ['(waden|calf|calves).*(sitz|seated)|(sitz|seated).*(waden|calf)', '0594'], ['(waden|calf|calves).*(beinpresse|leg press)|calf press', '0738'], ['(waden|calf|calves).*(kurzhantel|dumbbell)', '0417'], ['waden|calf|calves', '0605'],
  ['beinpresse|leg press', '0739'], ['goblet.*kettle', '0534'], ['goblet', '1760'], ['ausfallschritte?|lunges?', '0336'], ['sumo.*(squat|kniebeuge)', '5121'], ['(kniebeuge|squat).*(multipresse|smith)|(multipresse|smith).*(kniebeuge|squat)', '0750'], ['(liegend|lying).*(beinbeug|leg curl)|(beinbeug|leg curl).*(liegend|lying)', '0586'], ['beinbeug|beincurl|leg curl|hamstring curl', '0599'], ['beinstreck|leg extension', '0585'], ['kniebeuge|squat', '0043'],
  ['pull through', '1206'], ['swings?( |$)', '0549'], ['hyperext|back extension|rueckenstreck', '0489'], ['shrug|schulterheben', '0406'], ['(rumaen|romanian|rdl).*(langhantel|barbell)', '0085'], ['rumaen|romanian|rdl', '1459'], ['kreuzheben|deadlift', '0032'], ['hip thrust.*(masch|machine)', '2146'], ['hip thrusts?|hueftheben', '1060'], ['(einbein|single leg|one leg).*(glute bridge|bruecke)|(glute bridge|bruecke).*(einbein|single leg)', '6000'], ['glute bridges?|beckenheben|schulterbruecke', '3013'], ['adduk|adduct', '0598'], ['abduk|abduct', '0597'],
  ['(schraeg|incline).*(brustpresse|chest press|maschine|machine)', '1479'], ['(schraeg|incline).*(langhantel|barbell)', '0047'], ['(schraeg|incline).*(bank|bench|press|druecken)', '0314'], ['(bank|bench).*(multipresse|smith)', '0748'], ['(bank|bench).*(kurzhantel|dumbbell|kh)', '0289'], ['bankdruecken|bench press', '0025'], ['brustpresse|chest press', '0577'],
  ['(reverse|rear delt|hintere schulter|umgekehrt).*(fly|flieg|pec deck|masch|machine)', '0602'], ['(fly|flys|flies|fliegende|crossover).*(kabel|cable)|(kabel|cable).*(fly|flys|flies|fliegende|crossover)', '1269'], ['(fly|flys|flies|fliegende).*(kurzhantel|dumbbell|kh)|(kurzhantel|dumbbell).*(fly|flys|flies|fliegende)', '0308'], ['butterfly|pec deck|fliegende|chest fly', '1030'], ['liegestuetz|push up|pushup', '0662'],
  ['arnold', '0287'], ['(schulter|shoulder|overhead).*(langhantel|barbell)|military', '0091'], ['(schulter|shoulder|overhead).*(kurzhantel|dumbbell|kh)', '0405'], ['schulterpresse|schulterdruecken|shoulder press|overhead press', '0603'], ['face ?pull', '7744'], ['(vorgebeugt|bent over).*(seitheb|raise|lateral)', '0380'], ['(seitheb|lateral raise|side raise).*(kabel|cable)|(kabel|cable).*(seitheb|lateral raise|side raise)', '0178'], ['seitheb|lateral raise|side raise', '0334'],
  ['(gestreckt|straight arm).*(pulldown|latz|pull down|kabel)|(pulldown|latzieh|ueberzug).*(gestreckt|straight arm)', '0238'], ['klimmzug|klimmzueg|pull up|pullup|chin up', '0652'], ['latzug|latziehen|lat pull|lat zug|pulldown', '0150'], ['(einarm|one arm|single arm|kurzhantel|dumbbell).*(ruder|row)', '0292'], ['(langhantel|barbell|bent over|vorgebeugt|t bar).*(ruder|row)', '0027'], ['(ruder|row).*(masch|machine)', '2265'], ['(ruder|row).*(kabel|cable|sitz|seated)|(kabel|cable|sitz|seated).*(ruder|row)', '2661'], ['rudern|(^| )rows?( |$)', '2661'],
  ['(?=.*(trizeps|triceps))(kickback.*(kabel|cable)|(kabel|cable).*kickback)', '4566'], ['(trizeps|triceps).*kickback|kickback.*(trizeps|triceps)', '0333'], ['(ueber ?kopf|overhead).*(kurzhantel|dumbbell|kh)|(kurzhantel|dumbbell|kh).*(ueber ?kopf|overhead)', '0430'], ['(trizeps|triceps).*(ueber ?kopf|overhead)|(ueber ?kopf|overhead).*(trizeps|triceps|extension)', '0194'], ['(^| )dips?( |$)', '0814'], ['skull ?crusher|french press|(trizeps|triceps).*(liegend|lying)|(liegend|lying).*(trizeps|triceps)', '0351'], ['(trizeps|triceps).*(druecken|press|kabel|cable|seil)|pushdown|trizeps|triceps', '0201'],
  ['preacher|armpolster|scott', '0402'], ['hammer', '0312'], ['(curl).*(kabel|cable)|(kabel|cable).*curl', '0868'], ['curls?( |$)|bizeps|biceps', '0294'], ['(haeng|hanging).*(knie|knee|bein|leg)|knieheben|knee raise|leg raise|beinheben', '9819'], ['(liegend|lying|boden|floor).*(leg raise|beinheben)|(leg raise|beinheben).*(liegend|lying|boden|floor)', '1163'], ['crunch.*(masch|machine)|bauchmaschine|ab machine', '0595'], ['crunch.*(kabel|cable)|(kabel|cable).*crunch', '0175'], ['crunch|sit ?up', '0274'], ['dead ?bugs?', '0276'], ['(side|seit).*plank|seitstuetz|plank.*(seit|side)', '0715'], ['planks?( |$)|unterarmstuetz', '0463'], ['russian twist', '0687'], ['mountain ?climber|bergsteiger', '0630'], ['bird ?dogs?', '1241'], ['pallof', '1202'], ['ab ?wheel|bauchroller|rollout', '0857'], ['farmer', '2917']
] as [string, string][]).map(([r, id]) => { const m = /^\(([^()]*)\)\.\*\(([^()]*)\)$/.exec(r); return [new RegExp(m ? `${r}|(${m[2]}).*(${m[1]})` : r), id] }) // zwei Teile gelten in jeder Reihenfolge
/* Griff und Stand aus dem Namen. */
const WORT: [RegExp, RegExp][] = [[/weit|wide|breit/, /weit|breit/i], [/neutral/, /neutral/i], [/eng|close|narrow/, /eng/i], [/untergriff|reverse grip|underhand/, /untergriff/i], [/seil|rope/, /seil/i], [/v griff|v bar/, /v-griff/i], [/sz|ez/, /sz-/i]]
/* Wörter, die nur Gerät, Haltung oder Anzahl beschreiben. Bleibt nach dem Treffer nur so etwas übrig, ist die Übung eindeutig. */
const FUELL = /^(an|am|auf|der|dem|die|das|im|in|mit|vom|zum|the|with|on|at|a|und|and|per|each|je|pro|seite|seiten|side|bein|leg|arm|links|rechts|left|right|e?s|en|er|ern|machine|maschine|geraet|multistation|kabel|kabelzug|kabelturm|cable|seil|rope|stange|bar|kurzhanteln?|dumbbells?|kh|db|langhantel|barbell|lh|bb|koerpergewicht|bodyweight|sitzend|sitzen|sitz|seated|sitting|stehend|standing|liegend|lying|klassisch|normal|eng|weit|breit|wide|close|narrow|grip|griff|neutral|obergriff|untergriff|front|vorne|vorn|box|bank|bench|leicht|langsam|optional|oder|or|kettlebells?|split|walking|hip|hueft|smith|multipresse|deadlifts?|kreuzheben|curls?|press|presses|presse|druecken|strecken|heben|ziehen|rows?|rudern|extensions?|raises?|pulldowns?|pushdowns?|squats?|kniebeugen?|holds?|halten|\d+)$/
const GERAETWORT: [RegExp, number[]][] = [[/kurzhantel|dumbbell|(^| )(kh|db)( |$)/, [2]], [/langhantel|barbell/, [5]], [/kettlebell/, [8]], [/kabel|cable/, [1, 4]], [/smith|multipresse/, [7]]]
const eindeutig = (f: string, r: RegExp, id: string): boolean => { const m = r.exec(f); if (!m || GERAETWORT.some(([w, g]) => w.test(f) && !UE[id].g.some(x => g.includes(x)))) return false; let a = m.index, b = a + m[0].length; while (a > 0 && f[a - 1] !== ' ') a--; while (b < f.length && f[b] !== ' ') b++; return (f.slice(0, a) + f.slice(b)).split(' ').every(w => !w || FUELL.test(w)) }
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
  const x = (nr ? vonNummer(nr) : null) ?? vonNummer(zugeordnet(klar)) ?? vonNummer(HEVY_TITLE_MAP[klar.toLowerCase()] ?? '') ?? (u => u ? { id: u.id, v: 0, sicher: true } : null)(Object.values(UE).find(u => flach(u.n) === f)) ?? (n => n ? { id: n[1], v: 0, sicher: eindeutig(f, n[0], n[1]) } : null)(NAMEN.find(([r]) => r.test(f)))
  if (!x) return null
  const v = griff(x.id, klar)
  return { ...x, v: x.v || (v ?? 0), sicher: x.sicher && (!!nr || !(HEVY_DE[klar] ?? '').endsWith('?')) }
}
const mitte = (l: number[]): number => { const s = [...l].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)] ?? 0 }
const ganz = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(x) || lo))
/** Eine Spanne bleibt, eine einzelne Zahl auch: 3 × 12 heißt 3 × 12. Nur Werte aus dem Verlauf bekommen den üblichen Bereich. */
function spanne(id: string, lo: number, hi: number, p: Profil, sek: boolean, ausVerlauf: boolean): [number, number] {
  const u = UE[id], max = sek ? 600 : 100
  if (!lo && !hi) return sek ? [30, 45] : u ? wdhU(u, p.goal) : [8, 12]
  if (lo && hi > lo) return [ganz(lo, 1, max), ganz(hi, 1, max)]
  const r = ganz(lo || hi, 1, max), l = bereiche(u?.art ?? 2, 1)
  return sek || !ausVerlauf ? [r, r] : [...l].sort((a, b) => Math.abs((a[0] + a[1]) / 2 - r) - Math.abs((b[0] + b[1]) / 2 - r))[0]
}
interface Roh { n: string; s: number; lo: number; hi: number; sek?: boolean; nr?: string; ki?: string; p?: string[] }
function zeile(q: Roh, p: Profil, ausVerlauf = false): PlanZeile {
  let x = findeUebung(q.n, q.nr)
  if ((!x || !x.sicher) && q.ki && UE[q.ki]) x = { id: q.ki, v: griff(q.ki, q.n) ?? 0, sicher: x?.id === q.ki }
  const sek = !!q.sek || !!(x && UE[x.id].sek), [a, b] = spanne(x?.id ?? '', q.lo, q.hi, p, sek, ausVerlauf)
  return { roh: text(q.n, 80), id: x?.id ?? '', v: x?.v ?? 0, s: ganz(q.s || 3, 1, 5), lo: a, hi: b, sicher: !!x?.sicher, ...(sek && !(x && UE[x.id].sek) ? { sek: true } : {}), ...(q.nr ? { nr: q.nr } : {}), ...(q.p?.length ? { p: q.p } : {}) }
}
/** Doppelte Übungen einer Einheit zusammenlegen, höchstens fünf Einheiten vorwählen. */
function fertig(quelle: string, e: { titel: string; l: PlanZeile[]; an?: boolean; tage?: number[] }[], hinweis = '', c: CardioTag[] = []): PlanFund | null {
  let n = 0
  const o = e.map(x => ({ titel: text(x.titel, 40), an: x.an !== false, tage: x.tage ?? [], l: x.l.filter((z, i) => z.roh && (!z.id || x.l.findIndex(q => q.id === z.id) === i)).slice(0, MAX_UEBUNGEN) })).filter(x => x.l.length).slice(0, 8).map(x => ({ ...x, an: x.an && n++ < EINHEITEN.length }))
  // Lauter unbekannte Namen sind kein Plan, sondern irgendein Text
  return o.some(x => x.l.some(z => z.id)) || (!o.length && c.length) ? { quelle, e: o, c: c.slice(0, 7), hinweis } : null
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
    return { titel: name(l), an, l: n.map(([id, q]) => zeile({ n: uebName(id, d), s: mitte(q.s), lo: mitte(q.r), hi: 0, nr: id }, d.profil, true)) }
  }), 'Sätze und Wiederholungen sind der übliche Wert aus deinen letzten Trainings.')
}

const MAL = /(\d{1,2})\s*(?:x|×|\*|sätze?\s*(?:à|a|zu|mit|x|×)?|sets?\s*(?:of|x|×)?)\s*(\d{1,3})?(?:\s*(?:-|–|—|bis|to)\s*(\d{1,3}))?/i
const SATZ = /^(?:set|satz)\s*\d+\s*:?\s*(.*)$/i, SEK = /\d\s*(?:s|sek\.?|sekunden|sec|seconds?)(?![a-zäöü])/i
const TAG = /(?:^|[^a-zäöü])(mo(?:ntag|nday)?|di(?:enstag)?|tue(?:sday)?|mi(?:ttwoch)?|wed(?:nesday)?|do(?:nnerstag)?|thu(?:rsday)?|fr(?:eitag|iday)?|sa(?:mstag|turday)?|sonnabend|so(?:nntag)?|sun(?:day)?)(?![a-zäöü])/gi
const TAGNR: Record<string, number> = { mo: 0, di: 1, tu: 1, mi: 2, we: 2, do: 3, th: 3, fr: 4, sa: 5, so: 6, su: 6 }
/** Wochentage in einer Überschrift. Kürzel wie „Do“ zählen nur am Anfang, sonst wäre „Mo“ überall. */
export function tageAus(t: string): number[] {
  const o: number[] = []
  for (const m of t.matchAll(TAG)) { const w = m[1].toLowerCase(), voll = w.length > 3; if (!voll && (m.index ?? 0) > 0 && !o.length) continue; const n = w === 'sonnabend' ? 5 : TAGNR[w.slice(0, 2)]; if (n !== undefined && !o.includes(n)) o.push(n) }
  return o
}
const DATUM = /\d{4}|\d:\d\d/
const NUR_MUSKEL = /^(?:bizeps|trizeps|waden|biceps|triceps|calves)(?:$|\s*(?:und|&|\+|,|and))/i
const ohneTag = (t: string): string => t.replace(TAG, ' ').replace(/^\s*(?:und|&|\/|,)\s*/i, '').replace(/^[\s:–—\-,.]+|[\s:–—\-,]+$/g, '').replace(/\s+/g, ' ')
const LAUF = /laufband|treadmill|cardio|ausdauer|joggen|laufen|walking|spazier|stepper|treppensteiger|crosstrainer|ellipt|fahrrad|ergometer|bike|rudergerät|rowing machine/i, MIN = /(\d{1,3})(?:\s*(?:-|–|—|bis)\s*(\d{1,3}))?\s*(?:min(?:uten?|\.)?|′|')(?![a-zäöü])/i, PROZ = /(\d{1,2})(?:[.,]\d)?(?:\s*%?\s*(?:-|–|—|bis)\s*(\d{1,2}))?(?:[.,]\d)?\s*(?:%|prozent)/i
export const geraetAus = (t: string): number => /stepper|treppe|stair/i.test(t) ? 1 : /fahrrad|ergometer|bike|rad(?![a-z])/i.test(t) ? 2 : /cross|ellipt/i.test(t) ? 3 : /ruder|rowing/i.test(t) ? 4 : 0
/** Ein Cardio-Tag aus rohen Angaben. Alles in vernünftigen Grenzen, sonst null. */
export function cardioTag(q: { t: number; n: string; dev: number; auf: number; lo: number; hi: number; ab: number; st?: [number, number]; h?: string }): CardioTag | null {
  const lo = ganz(q.lo || q.hi, 0, 180), hi = Math.max(lo, ganz(q.hi || lo, 0, 180)); if (!lo) return null
  return { t: q.t >= 0 && q.t < 7 ? q.t : -1, dev: DEV[q.dev] ? q.dev : 0, n: text(q.n, 40) || 'Cardio', auf: q.auf > 0 ? ganz(q.auf, 1, 20) : 0, lo, hi, ab: q.ab > 0 ? ganz(q.ab, 1, 20) : 0, ...(q.st && q.st[1] > 0 ? { st: [ganz(q.st[0], 0, 15) * (q.st[0] > 0 ? 1 : 0), ganz(q.st[1], 1, 15)] as [number, number] } : {}), ...(q.h ? { h: text(q.h, 160) } : {}) }
}
/** Eingefügter Text: eine Übung je Zeile, „Bankdrücken 3x8-12“, Wochentage als Überschrift, Cardio mit Minuten, oder der Text aus Hevy. */
export function ausText(t: string, p: Profil): PlanFund | null {
  type Block = { titel: string; tage: number[]; roh: (Roh & { r: number[] })[]; min: { m: [number, number]; t: string }[]; st?: [number, number] }
  const e: Block[] = [], neu = (titel: string, tage: number[] = []): Block => { const b = { titel, tage, roh: [], min: [] }; e.push(b); return b }
  const zeilen = t.slice(0, MAX_TEXT).split(/\r?\n/).map(z => z.replace(/[*_#`]+/g, '').replace(/^[\s•\-–·]+|^\s*\d+[.)]\s+|^\s*\d\s+(?=[A-ZÄÖÜ])(?!Min|Sek|S[äe]t)/g, '').trim()).filter(z => z && !/https?:\/\/|hevy/i.test(z))
  const mitTagen = zeilen.some(z => !MAL.test(z) && tageAus(z).length && z.length <= 60 && !DATUM.test(z)); let letzter = '', geraet = ''
  for (const z of zeilen) {
    const b = e[e.length - 1], s = SATZ.exec(z), letzte = b?.roh[b.roh.length - 1]
    if (s) { if (letzte) { const r = /(?:x|×)\s*(\d+)/i.exec(s[1]) ?? /(\d+)\s*(?:wdh|wiederh|reps)/i.exec(s[1]); letzte.s++; if (r) letzte.r.push(Number(r[1])) } continue }
    const m = MAL.exec(z), min = m ? null : MIN.exec(z), proz = m ? null : PROZ.exec(z), tage = m ? [] : tageAus(z), kopf = !m && tage.length > 0 && z.length <= 60 && !DATUM.test(z)
    if (kopf) { const rest = min ? z.replace(MIN, ' ') : z, titel = ohneTag(proz ? rest.replace(PROZ, ' ') : rest); neu(titel || TAGE[tage[0]], tage); letzter = '' }
    if (min || proz) { const c = e[e.length - 1] ?? neu('Cardio'); if (min) c.min.push({ m: [Number(min[1]), Number(min[2]) || Number(min[1])], t: z }); if (proz) c.st = [Number(proz[1]), Number(proz[2]) || Number(proz[1])]; continue }
    if (kopf) continue
    if (!m && LAUF.test(z) && z.length <= 40) { geraet = z; if (b && !b.roh.length && !b.min.length) b.titel = ohneTag(`${b.titel} ${z}`); else if (!mitTagen) neu(z); continue }
    const sek = SEK.test(z), n = (m ? z.replace(m[0], ' ') : z).replace(/\d+(?:[.,]\d+)?\s*(?:kg|lbs?|wdh\.?|wiederholungen|reps?|s|sek\.?|sekunden|sec)(?![a-zäöü])|@.*$/gi, ' ').replace(/(?:wdh\.?|wiederholungen|reps?|sek\.?|sekunden|sec)(?![a-zäöü])/gi, ' ').replace(/(?:je|pro|per|each)\s+(?:seite|bein|arm|side|leg)/gi, ' ').replace(m && sek ? /(?:^|\s)s(?=\s|$)/g : /a^/, ' ').replace(/\(\s*\)/g, ' ').replace(/\s*[:,;|–—-]\s*$|^\s*[:,;|–—-]\s*/g, '').replace(/\s+/g, ' ').trim()
    const wert = { s: Number(m?.[1]) || 0, lo: Number(m?.[2]) || 0, hi: Number(m?.[3]) || 0, ...(sek ? { sek } : {}) }
    if (!n) { if (m && letzte && !letzte.s) Object.assign(letzte, wert); else if (m && letzter) { (b ?? neu('Einheit 1')).roh.push({ n: letzter, ...wert, r: [] }); letzter = '' } continue }
    if (!m && (!findeUebung(n)?.sicher || NUR_MUSKEL.test(n))) {
      if (n.length <= 40 && /[a-zäöü]/i.test(n) && !/[.!?]$|\d{4}|\d:\d\d/.test(n)) { letzter = n; if (!mitTagen) { if (b && !b.roh.length && !b.min.length) b.titel = n; else neu(n) } }
      continue
    }
    const x = m ? /^(.*?)\s*[:–—]\s+.*$/.exec(n) : null // „Leg Press: Oberschenkel und Gesäß“
    ;(b ?? neu('Einheit 1')).roh.push({ n: x && !findeUebung(n)?.sicher && findeUebung(x[1]) ? x[1] : n, ...wert, r: [] }); letzter = ''
  }
  const c = e.filter(x => !x.roh.length && x.min.length).flatMap(x => {
    const auf = x.min.find(q => /aufw|warm/i.test(q.t)), ab = x.min.find(q => /abk|ausk|ausl|cool/i.test(q.t)), rest = x.min.filter(q => q !== auf && q !== ab), h = rest.sort((a, b) => b.m[1] - a.m[1])[0] ?? auf
    return h ? (x.tage.length ? x.tage : [-1]).flatMap(tag => cardioTag({ t: tag, n: x.titel, dev: geraetAus(x.titel + ' ' + h.t + ' ' + geraet), auf: h === auf ? 0 : auf?.m[0] ?? 0, lo: h.m[0], hi: h.m[1], ab: ab?.m[0] ?? 0, st: x.st }) ?? []) : []
  })
  return fertig('Aus deinem Text', e.filter(x => x.roh.length).map(x => ({ titel: x.titel, tage: x.tage, l: x.roh.map(y => zeile({ ...y, lo: y.lo || mitte(y.r) }, p)) })), '', c)
}

/** Was die KI gelesen hat, auf Bildern oder im Gespräch. Bekannte Namen ordnet die App selbst zu, die KI hilft nur beim Rest. */
export function ausKi(x: unknown, p: Profil, quelle = 'Vom Bild gelesen'): { fund: PlanFund | null; fehler: string[] } {
  const o = feld(x)
  if (o.istPlan === false) return { fund: null, fehler: [] }
  const z = (v: unknown) => Math.max(0, Number(v) || 0), l = (v: unknown) => (Array.isArray(v) ? v : []).map(feld), tage = (v: unknown) => (Array.isArray(v) ? v : [v]).flatMap(q => tageAus(text(q, 40)))
  const c = l(o.cardio).flatMap(q => { const t = tage(q.tage); return (t.length ? t : [-1]).flatMap(tag => cardioTag({ t: tag, n: text(q.titel, 40), dev: DEV.includes(String(q.geraet)) ? DEV.indexOf(String(q.geraet)) : geraetAus(String(q.geraet)), auf: z(q.aufwaermen), lo: z(q.von), hi: z(q.bis), ab: z(q.abkuehlen), st: z(q.steigungBis) ? [z(q.steigungVon), z(q.steigungBis)] : undefined, h: text(q.hinweis, 160) }) ?? []) })
  const fund = fertig(quelle, l(o.einheiten).map((e, i) => ({ titel: ohneTag(text(e.titel, 60)) || 'Einheit ' + (i + 1), tage: (t => t.length ? t : tage(e.titel))(tage(e.tage)), l: l(e.uebungen).map(u => zeile({ n: text(u.name, 80), s: z(u.saetze), lo: z(u.von), hi: z(u.bis), sek: u.einheit === 'Sekunden', ki: String(u.id ?? ''), p: GRUPPEN.includes(String(u.muskel)) && u.muskel ? [String(u.muskel)] : [] }, p)) })), text(o.hinweis, 200), c)
  return { fund, fehler: fund ? [] : ['einheiten braucht mindestens eine Einheit mit Übungen, oder istPlan ist false.'] }
}

/** Gewählte Einheiten als Plan, dazu feste Tage, Cardio, eigene Übungen und Geräte, die der Plan voraussetzt. */
export function alsPlan(f: PlanFund, p: Profil): { plan: Record<EinheitName, Slot[]>; titel: PlanTitel; gear: number[]; tage: Wochentage; cardio: CardioTag[]; eigen: EigeneUebung[] } {
  const plan = leererPlan(), titel: PlanTitel = {}, gear = new Set<number>(), eigen: EigeneUebung[] = [], tg: { e: EinheitName; tage: number[] }[] = []
  f.e.filter(e => e.an && e.l.length).slice(0, EINHEITEN.length).forEach((e, i) => {
    const n = EINHEITEN[i]; titel[n] = e.titel; tg.push({ e: n, tage: e.tage })
    for (const z of e.l) {
      let id = z.id
      if (!UE[id]) { id = z.nr || eigeneId(z.roh); const x = { id, n: z.roh, ...(z.p ? { p: z.p } : {}), ...(z.sek ? { sek: true } : {}) }; eigen.push(x); stelleBereit([x]) }
      const u = UE[id]; if (!u || plan[n].some(x => x.id === id)) continue
      plan[n].push({ id, s: z.s, lo: z.lo, hi: z.hi, art: u.art, v: z.v, ...(z.sek && !u.sek ? { sek: true } : {}) }); if (!passtGeraet(u, p.gear)) gear.add(u.g[0])
    }
  })
  const w = verteile(tg, f.c)
  return { plan, titel, gear: [...gear], tage: w.tage, cardio: w.cardio, eigen }
}
export const alsAktion = (f: PlanFund, p: Profil, grund = ''): Extract<Aktion, { typ: 'plan' }> => ({ typ: 'plan', ...alsPlan(f, p), hand: true, grund })

/** Zurück in die Vorschau, um einen Vorschlag vor dem Übernehmen anzupassen. */
export const alsFund = (a: Extract<Aktion, { typ: 'plan' }>): PlanFund => ({ quelle: 'Vorschlag deines Coachs', hinweis: '', c: a.cardio ?? [], e: belegt(a.plan).map(e => ({ titel: a.titel?.[e] ?? 'Einheit ' + e, an: true, tage: (a.tage ?? []).flatMap((x, i) => x === e ? [i] : []), l: a.plan[e].map(x => { const n = a.eigen?.find(y => y.id === x.id); return { roh: n?.n ?? UE[x.id]?.n ?? '', id: n ? '' : x.id, v: x.v ?? 0, s: x.s, lo: x.lo, hi: x.hi, sicher: !n, ...(x.sek || n?.sek ? { sek: true } : {}), ...(n ? { nr: n.id, ...(n.p ? { p: n.p } : {}) } : {}) } }) })) })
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
