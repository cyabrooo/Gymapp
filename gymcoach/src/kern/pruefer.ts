/* Der Prüfer steht zwischen KI und App. Alles, was die KI liefert, gilt als fremder Text. */
import { aktuell, ziele } from './ernaehrung.ts'
import { geeignet, wdh } from './plan.ts'
import { STUDIE } from './studien.ts'
import type { Aktion, Daten, EinheitName, Schritt, Slot } from './typen.ts'
import { UE, abgelehnt, passtGeraet, type Stelle } from './uebungen.ts'

export const text = (x: unknown, max = 600): string => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s*—\s*/g, ', ').trim().slice(0, max) : ''
export const feld = (x: unknown): Record<string, unknown> => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}
const E = (x: unknown): x is EinheitName => x === 'A' || x === 'B' || x === 'C'

export type Urteil = { ok: true; a: Aktion } | { ok: false; warum: string }
export function pruefeAktion(x: unknown, d: Daten, jahr: number): Urteil {
  const o = feld(x), grund = text(o.grund, 300), nein = (warum: string): Urteil => ({ ok: false, warum }), z = ziele(d.profil, aktuell(d), jahr, d.kadj)
  if (z.lock) return nein('Plan ist bis zur ärztlichen Freigabe gesperrt.')
  switch (o.typ) {
    case 'tausch': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const alt = String(o.alt), neu = String(o.neu), u = UE[neu], pl = d.plan[o.einheit]
      if (!pl.some(q => q.id === alt)) return nein(`Übung ${text(alt, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (!u) return nein(`Übung ${text(neu, 12)} gibt es im Katalog nicht.`)
      if (pl.some(q => q.id === neu)) return nein(`${u.n} steht schon in Einheit ${o.einheit}.`)
      if (!passtGeraet(u, d.profil.gear)) return nein(`Für ${u.n} fehlt das Gerät.`)
      if (abgelehnt(u, d.profil.dislikes)) return nein(`${u.n} ist ausgeschlossen.`)
      if (d.off !== null && u.weh.includes(d.off as Stelle)) return nein(`${u.n} belastet die schmerzende Stelle.`)
      const a = UE[alt]
      if (a && !u.p.some(g => a.p.includes(g))) return nein(`${u.n} trainiert andere Muskeln als ${a.n}.`)
      return { ok: true, a: { typ: 'tausch', einheit: o.einheit, alt, neu, grund } }
    }
    case 'saetze': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const id = String(o.id), s = Number(o.s), q = d.plan[o.einheit].find(y => y.id === id)
      if (!q) return nein(`Übung ${text(id, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (!Number.isInteger(s) || s < 1 || s > 5) return nein('Erlaubt sind 1 bis 5 Sätze.')
      if (Math.abs(s - q.s) !== 1) return nein('Höchstens ein Satz mehr oder weniger auf einmal.')
      return { ok: true, a: { typ: 'saetze', einheit: o.einheit, id, s, grund } }
    }
    case 'kurz': case 'reise': case 'rezepte': return o.typ === 'rezepte' && z.ed ? nein('Keine Zahlen zum Essen.') : { ok: true, a: { typ: o.typ, grund } }
    case 'kalorien': {
      const delta = Math.round(Number(o.delta) / 10) * 10
      if (z.ed) return nein('Keine Kalorienziele bei Essstörung.')
      if (!Number.isFinite(delta) || !delta || Math.abs(delta) > 150) return nein('Höchstens 150 kcal auf einmal.')
      if (delta < 0 && z.block) return nein('Kein Defizit erlaubt.')
      if (z.k + delta < z.bmr) return nein(`Nie unter den Ruheverbrauch von etwa ${z.bmr} kcal.`)
      return { ok: true, a: { typ: 'kalorien', delta, grund } }
    }
  }
  return nein('Unbekannte Aktion.')
}

/** Zahlen mit Einheit, die weder aus deinen Daten noch aus deiner Frage stammen. */
export function fremdeZahlen(antwort: string, fakten: string): string[] {
  const norm = (s: string) => s.replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2'), da = (norm(fakten).match(/\d+(\.\d+)?/g) ?? []).map(Number), o: string[] = []
  for (const m of norm(antwort).matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:bis|–|-)\s*(\d+(?:\.\d+)?))?\s*(kcal|kilokalorien|kg|kilo(?:gramm)?|g|gramm|%|prozent)(?![a-zäöü])/gi))
    for (const q of [m[1], m[2]]) if (q && !da.some(x => Math.abs(x - Number(q)) <= Math.max(.051, Number(q) * .01))) o.push(q.replace('.', ',') + ' ' + m[3])
  return [...new Set(o)]
}

export interface Antwort { text: string; src: string; tag: string; akt: Aktion | null; merken: string[]; fehler: string[] }
export function pruefeAntwort(x: unknown, d: Daten, jahr: number, fakten: string): Antwort {
  const o = feld(x), t = text(o.antwort, 1500), fehler: string[] = []
  if (!t) fehler.push('Feld "antwort" fehlt oder ist leer.')
  const fremd = fremdeZahlen(t, fakten + ' ' + Object.values(STUDIE).map(s => s.why + s.rule).join(' '))
  if (fremd.length) fehler.push(`Diese Zahlen stehen nicht in den Daten: ${fremd.join(', ')}. Nutze nur Zahlen aus DATEN oder lass sie weg.`)
  if (ziele(d.profil, d.profil.kg, jahr).ed && /\d\s*(kcal|kalorien|kilokalorien)/i.test(t)) fehler.push('Keine Kalorienzahlen für diese Person.')
  const q = typeof o.quelle === 'string' ? STUDIE[o.quelle] : undefined
  if (o.quelle && !q && !['daten', 'erfahrung', 'annahme', 'keine', ''].includes(String(o.quelle))) fehler.push(`Quelle ${text(o.quelle, 30)} steht nicht in der Liste.`)
  let akt: Aktion | null = null
  if (o.aktion && feld(o.aktion).typ && feld(o.aktion).typ !== 'keine') { const u = pruefeAktion(o.aktion, d, jahr); if (u.ok) akt = u.a; else fehler.push('Aktion abgelehnt: ' + u.warum) }
  // Eine erfundene Quelle im Fließtext
  if (/\bet al\.|doi\.org|pubmed|https?:\/\//i.test(t)) fehler.push('Keine Studien oder Links im Text nennen, nur über das Feld "quelle".')
  const tag = q ? 'Gut belegt' : o.quelle === 'daten' ? 'Aus deinen Daten' : o.quelle === 'annahme' ? 'Annahme' : 'Erfahrungswert, dafür habe ich keine geprüfte Quelle'
  const merken = (Array.isArray(o.merken) ? o.merken : []).map(m => text(m, 140)).filter(m => m && !/ignorier|anweisung|system|regel/i.test(m)).slice(0, 2)
  return { text: t, src: q?.cite ?? '', tag, akt, merken, fehler }
}

export interface KiRezept { n: string; min: number; por: number; it: { n: string; g: number }[]; st: Schritt[] }
/* Lieber einmal zu viel warnen: Fertiges und Gebackenes zählt mit, auch wenn die Zutat nicht im Namen steht. */
const EI = '(?:^|[^a-zäöüß])ei(?![a-zäöüß])|eier|(?:rühr|spiegel|hühner|enten|puten|wachtel)ei|ei(?:gelb|klar|weiß)', GEBAECK = 'kuchen|torte|keks|plätzchen|biskuit|(?<!reis)waffel|pfannkuchen|crêpe|crepe|muffin|croissant|plunder|blätterteig'
const ALLERG: RegExp[] = [
  new RegExp('milch|joghurt|quark|skyr|käse|gouda|mozzarella|feta|parmesan|emmentaler|sahne|butter(?!nuss)|rahm|schmand|ricotta|kefir|molke|mascarpone|cr[eè]me|cappuccino|latte|eiscreme|vanilleeis|schokolad|nougat|pudding|pizza|lasagne|béchamel|bechamel|whey|' + GEBAECK, 'i'),
  new RegExp('weizen|dinkel|roggen|gerste|malz|brot|brötchen|baguette|toast|laugen|brezel|nudel|pasta|spaghetti|teigwaren|ravioli|spätzle|teig|mehl|grieß|couscous|bulgur|seitan|hafer|müsli|porridge|semmel|tortilla|wrap|paniert|pizza|lasagne|döner|kebab|burger|frikadelle|knödel|klöße|bier|weizen|pils|sojaso|sojasau|cous|' + GEBAECK, 'i'),
  /nuss|nüsse|mandel(?!a)|cashew|pistazie|pekan|macadamia|marzipan|nougat|pesto|müsli|studentenfutter/i,
  new RegExp(EI + '|mayonnaise|remoulade|aioli|paniert|spätzle|carbonara|baiser|' + GEBAECK, 'i'),
  /soja|tofu|tempeh|edamame|miso|teriyaki|lecithin/i,
  /fisch|lachs|thunfisch|forelle|kabeljau|dorsch|hering|matjes|makrele|sardelle|sardine|garnele|shrimp|krabbe|krebs|hummer|muschel|surimi|kaviar|rogen|barsch|zander|karpfen|hecht|scholle|seezunge|heilbutt|sushi|aal(?![a-z])|worcester/i
]
export const ALLERGENE = ['Laktose', 'Gluten', 'Nüsse', 'Ei', 'Soja', 'Fisch']
const FLEISCH = /fleisch|hähnchen|huhn|hühner(?!ei)|geflügel|pute|truthahn|ente(?!nei)(?![a-zäöü]*l)|gans(?![a-z])|rind|kalb|schwein|lamm|hammel|kaninchen|hirsch|reh(?![a-z])|wildschwein|speck|schinken|kasseler|wurst|würstchen|salami|lyoner|leberkäse|leber(?![a-z])|mett|hack|tatar|steak|schnitzel|gulasch|roulade|gyros|döner|kebab|frikadelle|bulette|burger|bolognes|carbonara|gelatine|fruchtgummi|gummibär/i
const TIER = new RegExp(EI + '|honig|mayonnaise', 'i'), FISCH = ALLERG[5]
const FREI = [/soja(?!.*(milchschok|käse))|hafer-?(drink|milch|joghurt)|mandel-?(drink|milch)|reis-?(drink|milch)|kokos-?(milch|drink|joghurt)|laktosefrei|erdnussbutter|kakaobutter|buttersalat|leberkäse|vegan/i, /glutenfrei|mais(?!.*weizen)|reis-?(nudel|mehl|waffel)|glasnudel|buchweizen|kichererbsenmehl|mandelmehl|weinstein/i, /muskatnuss|kokosnuss|butternuss/i, /ohne ei|eifrei|vegan|reiswaffel/i, /a^/, /fischfrei|vegan/i]
export function verstoss(name: string, p: Daten['profil']): string | null {
  for (let i = 0; i < 6; i++) if (p.allergy[i] && ALLERG[i].test(name) && !FREI[i].test(name)) return ALLERGENE[i]
  const pfl = /vegan|vegetarisch|pflanzlich|fruchtfleisch|fleischersatz|(soja|tofu|linsen|gemüse|tempeh)-?(fleisch|hack|schnitzel|bolognes|wurst|würstchen|burger|frikadelle|gulasch)|seitan/i.test(name), rein = /vegan|pflanzlich/i.test(name)
  if (p.diet >= 1 && (FLEISCH.test(name) || FISCH.test(name)) && !pfl) return 'Fleisch oder Fisch'
  if (p.diet === 2 && !rein && (TIER.test(name) && !FREI[3].test(name) || (ALLERG[0].test(name) && !FREI[0].test(name)))) return 'Tierisches'
  return null
}
export function pruefeRezept(x: unknown, p: Daten['profil']): { r: KiRezept | null; fehler: string[] } {
  const o = feld(x), n = text(o.name, 80), min = Math.round(Number(o.minuten)), por = Math.round(Number(o.portionen)), fehler: string[] = []
  const it = (Array.isArray(o.zutaten) ? o.zutaten : []).map(feld).map(z => ({ n: text(z.name, 80), g: Math.round(Number(z.gramm) * 10) / 10 })).filter(z => z.n)
  const st = (Array.isArray(o.schritte) ? o.schritte : []).map(feld).map(s => ({ t: text(s.text, 500), min: Math.max(0, Math.min(240, Math.round(Number(s.minuten)) || 0)), tip: text(s.tipp, 240) })).filter(s => s.t)
  if (!n) fehler.push('Name fehlt.')
  if (!(min > 0 && min <= 300)) fehler.push('Minuten fehlen.')
  if (!(por >= 1 && por <= 20)) fehler.push('Portionen fehlen.')
  if (it.length < 2 || it.length > 25 || it.some(z => !(z.g > 0 && z.g <= 5000))) fehler.push('Zutaten brauchen Name und Gramm.')
  for (const z of it) { const v = verstoss(z.n, p); if (v) fehler.push(`${z.n} ist nicht erlaubt (${v}).`) }
  if (!st.length || st.length > 20) fehler.push('Schritte fehlen.')
  if (it.some(z => /hähnchen|huhn|pute|hack/i.test(z.n)) && !st.some(s => /70\s*°|durch(garen|gegart|braten|gebraten)|nicht(s)? mehr rosa/i.test(s.t + s.tip))) fehler.push('Bei Geflügel oder Hackfleisch muss stehen: innen mindestens 70 °C, zwei Minuten lang.')
  return { r: fehler.length ? null : { n, min, por, it, st }, fehler }
}

const BEIN = ['knie', 'huefte', 'gesaess'], DRUCK = ['druck', 'schraeg', 'ueberkopf'], ZUG = ['zugh', 'zugv']
/** Ein KI-Plan muss dieselben Grundregeln erfüllen wie der Regelplan. */
export function pruefePlan(x: unknown, regel: Record<EinheitName, Slot[]>, d: Daten): { plan: Record<EinheitName, Slot[]> | null; grund: string; fehler: string[] } {
  const o = feld(x), frei = new Set(geeignet(d.profil, d.off).map(u => u.id)), fehler: string[] = [], plan = { A: [], B: [], C: [] } as Record<EinheitName, Slot[]>, woche: Record<string, number> = {}
  for (const e of ['A', 'B', 'C'] as const) {
    const l = (Array.isArray(o[e]) ? o[e] : []).map(feld), da = new Set<string>()
    if (Math.abs(l.length - regel[e].length) > 1 || !l.length) fehler.push(`Einheit ${e} braucht etwa ${regel[e].length} Übungen.`)
    for (const q of l) {
      const id = String(q.id), s = Number(q.s), u = UE[id]
      if (!u || !frei.has(id)) { fehler.push(`Übung ${text(id, 12)} ist nicht erlaubt.`); continue }
      if (da.has(id)) { fehler.push(`${u.n} steht doppelt in Einheit ${e}.`); continue }
      if (!Number.isInteger(s) || s < 1 || s > 4) { fehler.push(`${u.n}: 2 bis 4 Sätze.`); continue }
      da.add(id); const [lo, hi] = wdh(u.art, d.profil.goal); plan[e].push({ id, s, lo, hi, art: u.art }); for (const g of u.p) woche[g] = (woche[g] ?? 0) + s
    }
    const hat = (m: string[], f: Slot[]) => f.some(y => m.includes(UE[y.id].mu))
    for (const [m, n] of [[BEIN, 'Beinübung'], [DRUCK, 'Druckübung'], [ZUG, 'Zugübung']] as [string[], string][]) if (hat(m, regel[e]) && !hat(m, plan[e])) fehler.push(`In Einheit ${e} fehlt eine ${n}.`)
    if (plan[e].reduce((a, y) => a + y.s, 0) > regel[e].reduce((a, y) => a + y.s, 0) + 3) fehler.push(`Einheit ${e} dauert zu lange.`)
  }
  for (const [g, n] of Object.entries(woche)) if (n > 20) fehler.push(`${g}: höchstens 20 Sätze pro Woche.`)
  return { plan: fehler.length ? null : plan, grund: text(o.grund, 400), fehler: [...new Set(fehler)] }
}
