/* Datenmodell der App. Alles liegt in einem Dokument auf dem Handy (geraet/speicher.ts). */
export type EinheitName = 'A' | 'B' | 'C' | 'D' | 'E'
export type PlanTitel = Partial<Record<EinheitName, string>>
export type MahlzeitName = 'Frühstück' | 'Mittagessen' | 'Abendessen' | 'Snacks'
export const MAHLZEITEN: MahlzeitName[] = ['Frühstück', 'Mittagessen', 'Abendessen', 'Snacks']

export interface Profil {
  fertig: boolean
  health: Record<number, boolean>
  cleared: boolean
  goal: number // 0 Fett verlieren, 1 halten, 2 Muskeln, 3 Kraft und Fitness
  sex: number // 0 Mann, 1 Frau
  jahr: number // Geburtsjahr
  cm: number
  kg: number
  exp: number // 0 Anfang, 1 Wiedereinstieg, 2 regelmäßig
  days: number
  split: number // 0 der Coach entscheidet, 1 bis 5 siehe kern/split.ts
  dur: number
  fokus: number // 0 ausgewogen, 1 Gesäß und Beine, 2 Oberkörper
  gear: Record<number, boolean>
  dislikes: string
  diet: number // 0 alles, 1 vegetarisch, 2 vegan
  allergy: Record<number, boolean>
  wks: number
  why: string
  life: Record<number, boolean>
  start: string // Beginn der Etappe
  startKg: number
}

/** v: Nummer der Ausführung (kern/ausfuehrung.ts). g: warum der Coach die Übung gewählt hat. */
export interface Slot { id: string; s: number; lo: number; hi: number; art: PausenArt; v?: number; g?: string; sek?: boolean } // sek: lo und hi sind Sekunden, sonst sagt es die Übung
export type PausenArt = 0 | 1 | 2 | 3 // große Bein-, große Oberkörper-, kleinere, kleine Übung

export interface Satz { w: number; r: number; done?: boolean; rir?: number | null }
export interface Eintrag { id: string; sets: Satz[]; v?: number }
export interface Workout { d: string; start: number; end: number; unit: string; modus: 'voll' | 'kurz' | 'reise' | 'import'; entries: Eintrag[]; name?: string }
export interface Laufend { unit: EinheitName; modus: 'voll' | 'kurz' | 'reise'; start: number; ex: number; plan: Slot[]; sets: Satz[][]; warm: boolean; restEnd: number; px: Record<number, number>; note: string }

export interface Naehr { k: number; p: number; c: number; f: number }
export interface Lebensmittel extends Naehr { n: string; id: string; q: 'BLS' | 'OFF' | 'eigen' | 'KI'; port?: [string, number][]; ean?: string }
export interface Zutat extends Naehr { n: string; g: number; ref?: string; sicher?: boolean; ki?: boolean; teil?: string } // teil: Soße, Gewürze. ki: Werte von der KI geschätzt. Nährwerte für g Gramm
export interface Gegessen extends Naehr { n: string; g: number | null; prep?: number; ref?: string; po?: number; rz?: number } // po: Portionen (leer = 1), rz: Rezept dazu
export interface Rezept { id: number; n: string; por: number; it: Zutat[]; st?: Schritt[]; min?: number; shot?: boolean; ml?: number[]; ki?: boolean; kurz?: string; kueche?: string; notiz?: string }
export interface Schritt { t: string; min: number; tip: string }
export interface Vorrat { id: number; n: string; per: Naehr; total: number; left: number; am: string }

export interface Cardio { d: string; at: number; dev: string; m: number; r: string; auf?: boolean }
/** Geplantes Cardio an einem Wochentag, 0 Montag. Hauptteil lo bis hi Minuten, st: Steigung in Prozent. */
export interface CardioTag { t: number; dev: number; n: string; auf: number; lo: number; hi: number; ab: number; st?: [number, number]; h?: string }
/** Einheit je Wochentag, Montag zuerst. Leer: Die Einheiten laufen ohne feste Tage im Wechsel. */
export type Wochentage = (EinheitName | '')[]
export interface EigeneUebung { id: string; n: string; p?: string[]; sek?: boolean }
export interface Gewicht { d: string; w: number; at: number; src: 'hand' | 'waage' | 'import' }
export interface Nachricht { me: boolean; t: string; src?: string; tag?: string; at: number; akt?: Aktion | null; bilder?: number; erl?: string; zur?: { vor: string; nach: string } } // erl: was der Coach umgesetzt hat, zur: Planstand vor und nach dem, was der Coach geändert hat
export interface Merkposten { t: string; at: number }

/* Was die KI vorschlagen darf. Mehr gibt es nicht, und jede Aktion läuft durch kern/pruefer.ts. */
export type Aktion =
  | { typ: 'tausch'; einheit: EinheitName; alt: string; neu: string; v?: number; grund: string }
  | { typ: 'wdh'; einheit: EinheitName; id: string; lo: number; hi: number; grund: string }
  | { typ: 'ausfuehrung'; einheit: EinheitName; id: string; v: number; grund: string }
  | { typ: 'saetze'; einheit: EinheitName; id: string; s: number; grund: string }
  | { typ: 'kurz'; grund: string }
  | { typ: 'reise'; grund: string }
  | { typ: 'kalorien'; delta: number; grund: string }
  | { typ: 'rezepte'; grund: string }
  | { typ: 'dazu'; einheit: EinheitName; id: string; v: number; s: number; lo: number; hi: number; grund: string }
  | { typ: 'weg'; einheit: EinheitName; id: string; grund: string }
  | { typ: 'platz'; einheit: EinheitName; id: string; platz: number; grund: string }
  | { typ: 'tag'; einheit: EinheitName; tag: number; grund: string } // -1: ohne festen Tag
  | { typ: 'cardio'; c: CardioTag; grund: string } // hi 0: Cardio an diesem Tag streichen
  | { typ: 'planen'; grund: string } // Coach baut einen neuen Plan
  | { typ: 'zeig'; ziel: Ziel; grund: string }
  | { typ: 'paket'; l: Aktion[]; grund: string }
  | { typ: 'plan'; plan: Record<EinheitName, Slot[]>; titel?: PlanTitel; tage?: Wochentage; cardio?: CardioTag[]; eigen?: EigeneUebung[]; gear?: number[]; hand?: boolean; grund: string } // hand: von der Person mitgebracht
export const ZIELE = ['training', 'woche', 'essen', 'scannen', 'tellerfoto', 'gewicht', 'wochencheck', 'rezepte', 'erfolge', 'muskeln', 'cardio', 'split', 'einstellungen', 'import'] as const
export type Ziel = typeof ZIELE[number]

export interface Anpassung { at: number; t: string; id?: string; altW?: number; neuW?: number; gesehen?: boolean; zurueck?: { e: EinheitName; x: Slot } } // zurueck: Zeile im Plan vor der Änderung
export type Lage = 'auf_kurs' | 'zu_langsam' | 'zu_schnell' | 'unklar'
export interface Auswertung { at: number; lage: Lage; t: string; src: string; tag: string; ch: string[] }
export interface Protokoll { woche: string; fazit: { t: string; d: string }[]; fokus: string; at: number }

export interface Einstellungen {
  akzent: string; fig: number; stimme: number; stimmeId: Record<number, string>; ton: number
  tms: { snd: boolean; lock: boolean; vib: boolean }
  pm: number; restDef: number
  sec: { lock: boolean; shot: boolean }
  share: Record<number, boolean>
  shareV: number // 2: alles freigegeben ist der Anfangszustand, 1: gerade umgestellt, noch nicht gesagt
  geduld: number // wie lange der Coach beim Sprechen wartet, siehe kern/ohr.ts
  kis: { ask: boolean; zdr: boolean }
  modell: number
  capT: string; capV: string
  rm: { on: boolean; again: boolean }; rd: number; rt2: number
  dev: number; pers: number; laut: boolean
  extra: Record<string, string> // von Hand bestätigtes neueres Modell je Reihe
  uhr: boolean
  neu: number // zuletzt gezeigter Hinweis auf Neues
}

export interface Daten {
  v: 1
  profil: Profil
  plan: Record<EinheitName, Slot[]>
  naechste: EinheitName
  reise: boolean
  kurz: boolean
  vol: number // -1 leichtere Woche, 0 normal, 1 mehr
  kadj: number // Korrektur des Kalorienziels
  kadjAm: string
  off: number | null // Schmerzstelle, deren Übungen aussetzen
  fest: Record<string, { w: number; n: number }> // von Hand oder per Rückgängig gehaltenes Gewicht, n = Einheiten beim Setzen
  laufend: Laufend | null
  lauf: { dev: number; sty: number; min: number; start: number; pause: number; seit: number; plan?: CardioTag } | null // Cardio: pause = Summe in ms, seit = Pausenbeginn
  heuteModus: { d: string; m: 'voll' | 'kurz' | 'reise' } | null
  kiPlanAm: string
  tauschAm: string // letzter Tausch oder Vorschlag dazu, danach vier Wochen Ruhe
  blockAm: string // zuletzt einen neuen Block vorgeschlagen
  bloecke: number // abgeschlossene Blöcke
  planVon: '' | 'ki' | 'hand' | 'regel' // leer: Stand vor 1.2, dann war es der Regelplan
  planGrund: string
  planTitel: PlanTitel // Name je Einheit, etwa „Push“ oder „GK A“
  planHand: boolean // von Hand geändert, seit der Plan steht
  tage: Wochentage
  cardioPlan: CardioTag[]
  tageAb: string // seit wann diese Wochentage gelten, Früheres ist nicht versäumt
  planAlt: { plan: Record<EinheitName, Slot[]>; planVon: Daten['planVon']; planGrund: string; planTitel: PlanTitel; planHand: boolean; tage?: Wochentage; cardioPlan?: CardioTag[] } | null // der Plan davor, zum Zurückholen
  workouts: Workout[]
  cardio: Cardio[]
  gewicht: Gewicht[]
  schlaf: Record<string, number>
  vitals: Record<string, { rhr?: number; hrv?: number }>
  essen: Record<string, Partial<Record<MahlzeitName, Gegessen[]>>>
  vorrat: Vorrat[]
  buch: Rezept[]
  ideen: Rezept[] // was die KI zuletzt geschrieben hat, auch damit sie sich nicht wiederholt
  einkauf: { n: string; g: number; ok: boolean }[]
  eigen: Lebensmittel[]
  zuletzt: Lebensmittel[]
  chat: Nachricht[]
  akte: Merkposten[]
  anpassungen: Anpassung[]
  vorschlag: Aktion | null
  abgelehnt: string[]
  check: { wk: (number | null)[]; iv: number; note: string; offen: boolean }
  protokolle: Protokoll[]
  stufen: Record<string, string> // Gewichtsstufen: 'hantel' fürs ganze Studio, sonst je Übung
  ansagen: { d: string; lage: Lage; t: string }[] // die letzten Aufträge des Coachs, damit er sich nicht wiederholt
  auswertung: Auswertung | null // letzte Leistungsauswertung des Coachs
  eigeneUeb: EigeneUebung[]
  einst: Einstellungen
  verbrauch: { monat: string; T: number; V: number }
}

export const leereDaten = (jahr: number): Daten => ({
  v: 1,
  profil: { fertig: false, health: {}, cleared: false, goal: 0, sex: 0, jahr: jahr - 30, cm: 175, kg: 75, exp: 1, days: 3, split: 0, dur: 60, fokus: 0, gear: { 0: true, 1: true, 2: true, 3: true, 4: true, 6: true }, dislikes: '', diet: 0, allergy: {}, wks: 8, why: '', life: {}, start: '', startKg: 0 },
  plan: { A: [], B: [], C: [], D: [], E: [] }, naechste: 'A', reise: false, kurz: false, vol: 0, kadj: 0, kadjAm: '', off: null, fest: {}, laufend: null, lauf: null, heuteModus: null, kiPlanAm: '', tageAb: '', tauschAm: '', blockAm: '', bloecke: 0, planVon: '', planGrund: '', planTitel: {}, planHand: false, tage: [], cardioPlan: [], planAlt: null,
  workouts: [], cardio: [], gewicht: [], schlaf: {}, vitals: {}, essen: {}, vorrat: [], buch: [], ideen: [], einkauf: [], eigen: [], zuletzt: [], chat: [], akte: [], anpassungen: [], vorschlag: null, abgelehnt: [],
  check: { wk: Array(9).fill(null), iv: 0, note: '', offen: false }, protokolle: [], stufen: {}, ansagen: [], auswertung: null, eigeneUeb: [],
  einst: { akzent: '#B6F03C', fig: 0, stimme: 0, stimmeId: {}, ton: 0, tms: { snd: true, lock: true, vib: true }, pm: 0, restDef: 120, sec: { lock: true, shot: true }, share: { 0: true, 1: true, 2: true, 3: true, 4: true }, shareV: 2, geduld: 1, kis: { ask: true, zdr: true }, modell: 0, capT: '3', capV: '4', rm: { on: true, again: true }, rd: 0, rt2: 2, dev: 0, pers: 1, laut: true, extra: {}, uhr: false, neu: 0 },
  verbrauch: { monat: '', T: 0, V: 0 }
})
