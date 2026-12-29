/* Flüchtiger Zustand der Oberfläche. Was einen Neustart überleben muss, steht in kern/typen.ts. */
import type { Foto } from '../ki/coach.ts'
import type { Stimme } from '../ki/eleven.ts'
import type { PlanFund } from '../kern/planimport.ts'
import type { Vorschau } from '../kern/import.ts'
import type { Aktion, EinheitName, Lebensmittel, MahlzeitName, Rezept, Slot, Zutat } from '../kern/typen.ts'
export type Schirm = 'onboarding' | 'today' | 'plan' | 'food' | 'coach' | 'stats' | 'settings' | 'work' | 'done' | 'run' | 'check' | 'talk'
export type Blatt = 'sources' | 'import' | 'figs' | 'ex' | 'wahl' | 'planimp' | 'split' | 'woche' | 'aendern' | 'anders' | 'mehr' | 'schlaf' | 'search' | 'eigen' | 'recipes' | 'newrec' | 'cook' | 'prep' | 'scan' | 'amount' | 'photo' | 'gewicht' | 'waage' | 'akte' | 'einkauf' | 'eintrag' | 'backup' | 'frage' | 'lizenz'
export interface NeuRezept { id: number; n: string; por: number; it: Zutat[]; st?: Rezept['st']; min?: number; shot?: boolean }
export interface U {
  n: number; bereit: boolean; screen: Schirm; from: Schirm; sheet: Blatt | null; step: number; toast: string; speicherFehler: string
  ed: { f: string; t: string } | null // gerade getippte Zahl: Feldname und Rohtext
  ausL: boolean; ausF: string; planL: boolean; planF: string // Coach baut gerade, letzter Fehler
  unit: EinheitName | null; tw: number | null; kind: number; pv: number; mw: number; mfig: number | null; msel: number; mErr: boolean
  sty: number; cmin: number; info: { x: Slot; e: EinheitName | null; i: number; work: boolean } | null; vid: boolean; slow: boolean
  rir: number | null; rfrage: boolean; fertig: { unit: string; done: number; all: number; kg: number; text: string } | null
  pe: boolean; pz: string[]; wq: string; wt: { x: Slot; e: EinheitName | null; i: number; work: boolean } | null; wz: [number, number] | null // Plan bearbeiten: an, Rückgängig-Stapel, Suche, Tausch dieser Übung, Zeile der Vorschau
  sp: number | null; sd: number | null // Split-Auswahl, noch nicht übernommen: Split und Tage
  pi: PlanFund | null; piT: string; piF: string; piL: boolean; auf: string; hz: { ex: number; j: number; end: number; s: number } | null; anh: string[] // mitgebrachter Plan, Bilder an der nächsten Frage
  tag: string; meal: MahlzeitName; query: string; addTo: 'rec' | 'zut' | 'tag' | null; edit: number; ein: { m: MahlzeitName; i: number; v: string; meal: MahlzeitName } | null; back: boolean; am: { x: Lebensmittel; g: string } | null
  off: { q: string; res: Lebensmittel[]; info: string; laeuft: boolean }; ean: string; scanT: string
  eg: { n: string; k: string; p: string; c: string; f: string; ean: string; info: string; liest: boolean }
  rt: number; tf: number; wish: string; rec: Rezept | null; pers: number; ci: number; kt: { l: string; end: number }[]; ku: string; ar: string; kiL: boolean; kiF: string
  nr: NeuRezept; shotL: boolean; pt: number; pq: boolean; pr: string | null; pd: number; pp: number; own: { n: string; k: string; p: string; c: string; f: string }; eatId: number | null
  bild: string; foto: Foto | null; fotoIt: Zutat[]; fotoL: string
  ct: number; draft: string; denkt: boolean; dic: 'aus' | 'an' | 'liest'; dicF: string; later: string
  tk: 'idle' | 'listen' | 'think' | 'talk'; tq: string; ta: string; live: boolean; ls: number; sound: boolean; act: Aktion | null; actT: string; actGo: (() => void) | null
  zr: number; kz: number; woN: number; woAuf: number; range: number; sub: number; day: number; lift: number; schlaf: number
  setTab: number; prov: number; keys: { or: boolean; el: boolean }; stimmen: Stimme[]; uhr: boolean | null; waage: { t: string; kg: number | null; s: 'neu' | 'sucht' | 'frage' | 'ende' }
  gw: string; imp: number | null; vor: Vorschau | null; impF: string; bk: { neu: boolean; p: string; p2: string; f: string; roh: string; l: boolean }
  fr: { titel: string; t: string; cta: string; rot?: boolean; ja: () => void } | null; vorher: string
}
export const LEER = { n: '', k: '', p: '', c: '', f: '' }
export const start = (heute: string): U => ({
  n: 0, bereit: false, screen: 'today', from: 'today', sheet: null, step: 0, toast: '', speicherFehler: '', ed: null, ausL: false, ausF: '', planL: false, planF: '', unit: null, tw: null, kind: 0, pv: 0, mw: 0, mfig: null, msel: 0, mErr: false, sty: 0, cmin: 30, info: null, vid: true, slow: false, rir: null, rfrage: false, fertig: null, pe: false, pz: [], wq: '', wt: null, wz: null, sp: null, sd: null, pi: null, piT: '', piF: '', piL: false, auf: '', hz: null, anh: [],
  tag: heute, meal: 'Mittagessen', query: '', addTo: null, edit: -1, ein: null, back: false, am: null, off: { q: '', res: [], info: '', laeuft: false }, ean: '', scanT: '', eg: { ...LEER, ean: '', info: '', liest: false }, rt: 0, tf: 0, wish: '', rec: null, pers: 1, ci: 0, kt: [], ku: '', ar: '', kiL: false, kiF: '',
  nr: { id: 0, n: '', por: 2, it: [] }, shotL: false, pt: 0, pq: false, pr: null, pd: 4, pp: 1, own: { ...LEER }, eatId: null, bild: '', foto: null, fotoIt: [], fotoL: '', ct: 0, draft: '', denkt: false, dic: 'aus', dicF: '', later: '', tk: 'idle', tq: '', ta: '', live: false, ls: 0, sound: true, act: null, actT: '', actGo: null,
  zr: 1, kz: 0, woN: 3, woAuf: 0, range: 28, sub: 0, day: 6, lift: 0, schlaf: 7.5, setTab: 0, prov: 0, keys: { or: false, el: false }, stimmen: [], uhr: null, waage: { t: '', kg: null, s: 'neu' }, gw: '', imp: null, vor: null, impF: '', bk: { neu: true, p: '', p2: '', f: '', roh: '', l: false }, fr: null, vorher: ''
})
