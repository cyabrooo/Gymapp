import type { App } from '../App.tsx'
import { FIGS } from '../teile.tsx'
import { aktuell, tagSumme, ziele } from '../../kern/ernaehrung.ts'
import { heutigePlan } from '../../kern/plan.ts'
export type B = ReturnType<typeof basis>
const TITEL: Record<string, string> = { eigen: 'Lebensmittel anlegen', figs: 'Wer soll dich coachen?', sources: 'Worauf sich das stützt', search: 'Suchen', scan: 'Barcode scannen', photo: 'Foto-Schätzung', prep: 'Meal Prep', cook: 'Kochen', gewicht: 'Gewicht eintragen', waage: 'Waage', akte: 'Was ich mir merke', einkauf: 'Einkaufsliste', lizenz: 'Quellen und Lizenzen' }
const IC = { today: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', plan: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', food: 'M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3c-3 2-3 9 0 10v8', coach: 'M4 5h16v11H10l-5 4v-4H4z', stats: 'M4 19V11M10 19V5M16 19v-6M21 19H3' } as const
export function basis(a: App) {
  const s = a.state, d = a.d, h = a.heute(), acc = d.einst.akzent, kg = aktuell(d), g = ziele(d.profil, kg, a.jahr(), d.kadj), modus = a.modus(), unit = s.unit ?? d.naechste
  const pick = <T extends object>(on: unknown, tap: () => void, x: T) => ({ ...x, on: !!on, tap, bg: on ? acc : '#232723', fg: on ? '#10140A' : '#F3F5F0', ring: on ? 'inset 0 0 0 2px ' + acc : 'none' })
  const einst = a.einst
  const schalter = (rows: [string, string, boolean, () => void][]) => rows.map(([t, x, on, tap], i) => ({ t, d: x, on, tap, line: i ? '1px solid #2B302B' : '0', bg: on ? acc : '#4A514A', knob: on ? '#10140A' : '#F3F5F0', x: on ? '23px' : '3px' }))
  const fig = { ...FIGS[d.einst.fig], smile: s.tk === 'talk' ? 0 : 1, open: s.tk === 'talk' ? 1 : 0 }, liste = heutigePlan(d, unit, modus), sum = tagSumme(d, h)
  return {
    acc, g, kg, h, d, s, pick, einst, schalter, fig, liste, sum, modus, unit, coachName: fig.name,
    isOnb: s.screen === 'onboarding', isApp: ['today', 'plan', 'food', 'coach', 'stats', 'settings'].includes(s.screen), isWork: s.screen === 'work' && !!d.laufend, isDone: s.screen === 'done', isRun: s.screen === 'run' && !!d.lauf, isCheck: s.screen === 'check', isTalk: s.screen === 'talk',
    isToday: s.screen === 'today', isPlan: s.screen === 'plan', isFood: s.screen === 'food' && !g.ed, foodEd: s.screen === 'food' && g.ed, isCoach: s.screen === 'coach', isStats: s.screen === 'stats', isSettings: s.screen === 'settings', ed: g.ed, noEd: !g.ed, locked: g.lock, unlocked: !g.lock,
    help: 'Hier zählen wir keine Kalorien und setzen keine Gewichtsziele. Das bleibt so, auch mit ärztlicher Freigabe fürs Training.',
    toast: s.toast, sheet: !!s.sheet, closeSheet: () => a.zurueck(), speicherFehler: s.speicherFehler,
    sheetTitle: s.sheet === 'newrec' ? (s.nr.id ? 'Rezept bearbeiten' : 'Neues Rezept') : s.sheet === 'import' ? (s.vor ? 'Vorschau' : 'Daten aus anderer App') : s.sheet === 'ex' ? a.name(s.info?.x.id ?? '') : s.sheet === 'amount' ? s.am?.x.n ?? '' : s.sheet === 'recipes' ? s.rec?.n ?? 'Rezepte' : s.sheet === 'backup' ? (s.bk.neu ? 'Backup speichern' : 'Backup einspielen') : s.sheet === 'frage' ? s.fr?.titel ?? '' : TITEL[s.sheet ?? ''] ?? '',
    tabs: ([['Heute', 'today'], ['Training', 'plan'], ['Essen', 'food'], ['Coach', 'coach'], ['Verlauf', 'stats']] as const).map(([t, k]) => ({ t, i: IC[k], c: s.screen === k ? acc : '#A3AA9E', cur: s.screen === k ? 'page' as const : undefined, tap: () => a.geh(k, k === 'food' ? { tag: h } : {}) })),
    goSettings: () => a.geh('settings'), goFood: () => a.geh('food', { tag: h }), goToday: () => a.geh('today'), openSources: () => a.set({ sheet: 'sources' }), openTalk: () => a.gespraechAuf(),
    amAlles: (e: { target: HTMLInputElement }) => e.target.select()
  }
}
