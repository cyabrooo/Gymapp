/* Der Prüfer steht zwischen KI und App. Alles, was die KI liefert, gilt als fremder Text. */
import { aktuell, ziele } from './ernaehrung.ts'
import { AUSF } from './ausfuehrung.ts'
import { DEV } from './cardio.ts'
import { bereicheU, dauer, geeignet, proWoche, uebungszahl, wdhU } from './plan.ts'
import { NAMEN, leererPlan, teile } from './split.ts'
import { abstand } from './datum.ts'
import { verlauf } from './steigerung.ts'
import { STUDIE } from './studien.ts'
import { TAGE, saubereTage, verteile } from './woche.ts'
import { ZIELE, type Ziel, type Aktion, type Auswertung, type CardioTag, type Daten, type EinheitName, type Lage, type Schritt, type Slot, type Naehr } from './typen.ts'
import { UE, abgelehnt, passtGeraet, type Stelle } from './uebungen.ts'

export const text = (x: unknown, max = 600): string => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s*—\s*/g, ', ').trim().slice(0, max) : ''
export const feld = (x: unknown): Record<string, unknown> => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}
const E = (x: unknown): x is EinheitName => NAMEN.includes(x as EinheitName)

export type Urteil = { ok: true; a: Aktion } | { ok: false; warum: string }
const wdhAus = (o: Record<string, unknown>): [number, number] | null => { const m = /^(\d{1,3})(?:\s*(?:-|–|bis)\s*(\d{1,3}))?$/.exec(typeof o.wdh === 'string' ? o.wdh.trim() : `${o.lo}-${o.hi}`); return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null }
/** auftrag: Die Person hat genau das verlangt. Dann gilt ihr Wille, nur Schmerz, Sperre und Unsinn halten auf. */
export function pruefeAktion(x: unknown, d: Daten, jahr: number, auftrag = false): Urteil {
  const o = feld(x), grund = text(o.grund, 300), nein = (warum: string): Urteil => ({ ok: false, warum }), z = ziele(d.profil, aktuell(d), jahr, d.kadj)
  if (o.typ === 'zeig') return ZIELE.includes(o.ziel as Ziel) ? { ok: true, a: { typ: 'zeig', ziel: o.ziel as Ziel, grund } } : nein('Diesen Bereich gibt es nicht.')
  if (z.lock) return nein('Plan ist bis zur ärztlichen Freigabe gesperrt.')
  const bereich = (u: (typeof UE)[string]): [number, number] | string => {
    const w = wdhAus(o), l = bereicheU(u, d.profil.exp)
    if (auftrag && w) return w[0] >= 1 && w[1] >= w[0] && w[1] <= (u.sek ? 600 : 50) ? w : `${u.n}: Diese Zahl ergibt keinen Sinn.`
    return l.find(b => w && b[0] === w[0] && b[1] === w[1]) ?? `${u.n}: Erlaubte ${u.sek ? 'Sekunden' : 'Wiederholungen'} sind ${l.map(b => b.join('-')).join(', ')}.`
  }
  const passt = (u: (typeof UE)[string]): string => d.off !== null && u.weh.includes(d.off as Stelle) ? `${u.n} belastet die schmerzende Stelle.` : auftrag ? '' : !passtGeraet(u, d.profil.gear) ? `Für ${u.n} fehlt das Gerät.` : abgelehnt(u, d.profil.dislikes) ? `${u.n} ist ausgeschlossen.` : ''
  switch (o.typ) {
    case 'tausch': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const alt = String(o.alt), neu = String(o.neu), u = UE[neu], pl = d.plan[o.einheit]
      if (!pl.some(q => q.id === alt)) return nein(`Übung ${text(alt, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (!u) return nein(`Übung ${text(neu, 12)} gibt es im Katalog nicht.`)
      if (pl.some(q => q.id === neu)) return nein(`${u.n} steht schon in Einheit ${o.einheit}.`)
      const f = passt(u); if (f) return nein(f)
      const a = UE[alt]
      if (!auftrag && a && !u.p.some(g => a.p.includes(g))) return nein(`${u.n} trainiert andere Muskeln als ${a.n}.`)
      const v = Number(o.v)
      return { ok: true, a: { typ: 'tausch', einheit: o.einheit, alt, neu, v: AUSF[neu]?.[v] ? v : 0, grund } }
    }
    case 'dazu': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const id = String(o.id || o.neu), u = UE[id], pl = d.plan[o.einheit]
      if (!u) return nein(`Übung ${text(id, 12)} gibt es im Katalog nicht.`)
      if (pl.some(q => q.id === id)) return nein(`${u.n} steht schon in Einheit ${o.einheit}.`)
      if (pl.length >= 10) return nein(`Einheit ${o.einheit} hat schon 10 Übungen.`)
      const f = passt(u); if (f) return nein(f)
      const w = wdhAus(o) ? bereich(u) : wdhU(u, d.profil.goal); if (typeof w === 'string') return nein(w)
      const s = Number(o.s) || 3, v = Number(o.v); if (!Number.isInteger(s) || s < 1 || s > 5) return nein('Erlaubt sind 1 bis 5 Sätze.')
      return { ok: true, a: { typ: 'dazu', einheit: o.einheit, id, v: AUSF[id]?.[v] ? v : 0, s, lo: w[0], hi: w[1], grund } }
    }
    case 'weg': case 'platz': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const id = String(o.id || o.alt), pl = d.plan[o.einheit], n = Number(o.platz)
      if (!pl.some(q => q.id === id)) return nein(`Übung ${text(id, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (o.typ === 'platz') return Number.isInteger(n) && n >= 1 && n <= pl.length ? { ok: true, a: { typ: 'platz', einheit: o.einheit, id, platz: n, grund } } : nein(`Platz 1 bis ${pl.length} ist möglich.`)
      return pl.length < 2 ? nein('Das ist die letzte Übung der Einheit.') : { ok: true, a: { typ: 'weg', einheit: o.einheit, id, grund } }
    }
    case 'tag': {
      if (!E(o.einheit) || !d.plan[o.einheit].length) return nein('Diese Einheit gibt es nicht.')
      const n = typeof o.tag === 'number' ? o.tag : TAGE.indexOf(String(o.tag))
      return n < -1 || n > 6 ? nein('Unbekannter Wochentag.') : { ok: true, a: { typ: 'tag', einheit: o.einheit, tag: n, grund } }
    }
    case 'cardio': {
      const q = feld(o.c), direkt = typeof q.t === 'number', t = direkt ? Number(q.t) : TAGE.indexOf(String(o.tag)), st = /^(\d{1,2})(?:\s*(?:-|–|bis)\s*(\d{1,2}))?$/.exec(String(o.steigung ?? '')), min = Math.round(Number(o.min))
      if (!(t >= 0 && t < 7)) return nein('Cardio braucht einen Wochentag.')
      if (direkt) return { ok: true, a: { typ: 'cardio', c: o.c as unknown as CardioTag, grund } }
      if (!min) return d.cardioPlan.some(c => c.t === t) ? { ok: true, a: { typ: 'cardio', c: { t, dev: 0, n: 'Cardio', auf: 0, lo: 0, hi: 0, ab: 0 }, grund } } : nein(`Am ${TAGE[t]} ist kein Cardio geplant.`)
      if (min < 5 || min > 180) return nein('Cardio: 5 bis 180 Minuten.')
      const auf = min >= 20 ? 5 : 0, dev = Math.max(0, DEV.indexOf(String(o.geraet)))
      return { ok: true, a: { typ: 'cardio', c: { t, dev, n: st && Number(st[2] ?? st[1]) >= 3 ? 'Steigung' : 'Ausdauer', auf, lo: min - 2 * auf, hi: min - 2 * auf, ab: auf, ...(st && dev === 0 ? { st: [Math.min(15, Number(st[1])), Math.min(15, Number(st[2] ?? st[1]))] as [number, number] } : {}) }, grund } }
    }
    case 'planen': return { ok: true, a: { typ: 'planen', grund } }
    case 'paket': {
      // Der Reihe nach auf einer Kopie prüfen, damit „raus damit und dafür das“ aufgeht
      const l: Aktion[] = [], k = structuredClone(d)
      for (const q of (Array.isArray(o.l) ? o.l : []).slice(0, 10)) { const u = pruefeAktion(q, k, jahr, auftrag); if (!u.ok) return u; if (['paket', 'plan', 'planen', 'zeig', 'rezepte'].includes(u.a.typ)) return nein('Das geht nur einzeln.'); wende(k, u.a, ''); l.push(u.a) }
      return !l.length ? nein('Keine Änderung.') : l.length === 1 ? { ok: true, a: l[0] } : { ok: true, a: { typ: 'paket', l, grund } }
    }
    case 'plan': {
      const p = o as unknown as Extract<Aktion, { typ: 'plan' }>, da = NAMEN.flatMap(e => p.plan?.[e] ?? [])
      if (!da.length || da.some(q => !UE[q.id] && !p.eigen?.some(y => y.id === q.id))) return nein('Der Plan enthält unbekannte Übungen.')
      return p.hand || da.every(q => !passt(UE[q.id])) ? { ok: true, a: p } : nein('Der Vorschlag passt nicht mehr zu deinen Angaben.')
    }
    case 'wdh': case 'ausfuehrung': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const id = String(o.id), q = d.plan[o.einheit].find(y => y.id === id), u = UE[id]
      if (!q || !u) return nein(`Übung ${text(id, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (o.typ === 'ausfuehrung') { const v = Number(o.v); return !Number.isInteger(v) || !AUSF[id]?.[v] ? nein(`${u.n}: Diese Ausführung gibt es nicht.`) : v === (q.v ?? 0) ? nein(`${u.n} läuft schon so.`) : { ok: true, a: { typ: 'ausfuehrung', einheit: o.einheit, id, v, grund } } }
      const w = bereich(u); if (typeof w === 'string') return nein(w)
      return w[0] === q.lo && w[1] === q.hi ? nein(`${u.n} hat diesen Bereich schon.`) : { ok: true, a: { typ: 'wdh', einheit: o.einheit, id, lo: w[0], hi: w[1], grund } }
    }
    case 'saetze': {
      if (!E(o.einheit)) return nein('Unbekannte Einheit.')
      const id = String(o.id), s = Number(o.s), q = d.plan[o.einheit].find(y => y.id === id)
      if (!q) return nein(`Übung ${text(id, 12)} steht nicht in Einheit ${o.einheit}.`)
      if (!Number.isInteger(s) || s < 1 || s > 5) return nein('Erlaubt sind 1 bis 5 Sätze.')
      if (s === q.s) return nein('Das sind schon so viele Sätze.')
      if (!auftrag && Math.abs(s - q.s) !== 1) return nein('Höchstens ein Satz mehr oder weniger auf einmal.')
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

/** Setzt eine geprüfte Aktion am Plan um. Alles andere (Seiten öffnen, Plan bauen lassen) macht die Oberfläche. */
export function wende(d: Daten, a: Aktion, heute: string): void {
  const zeile = (e: EinheitName, id: string, f: (x: Slot) => Slot) => { d.plan[e] = d.plan[e].map(x => x.id === id ? f(x) : x) }
  switch (a.typ) {
    case 'paket': a.l.forEach(x => wende(d, x, heute)); return
    case 'tausch': { const u = UE[a.neu], [lo, hi] = wdhU(u, d.profil.goal); zeile(a.einheit, a.alt, x => ({ id: a.neu, s: x.s, lo, hi, art: u.art, v: a.v ?? 0 })); d.tauschAm = heute; return }
    case 'saetze': return zeile(a.einheit, a.id, x => ({ ...x, s: a.s }))
    case 'wdh': return zeile(a.einheit, a.id, x => ({ ...x, lo: a.lo, hi: a.hi }))
    case 'ausfuehrung': return zeile(a.einheit, a.id, x => ({ ...x, v: a.v, g: a.grund || undefined }))
    case 'dazu': d.plan[a.einheit] = [...d.plan[a.einheit], { id: a.id, s: a.s, lo: a.lo, hi: a.hi, art: UE[a.id].art, v: a.v }]; return
    case 'weg': d.plan[a.einheit] = d.plan[a.einheit].filter(x => x.id !== a.id); return
    case 'platz': { const l = [...d.plan[a.einheit]], i = l.findIndex(x => x.id === a.id), [x] = l.splice(i, 1); l.splice(a.platz - 1, 0, x); d.plan[a.einheit] = l; return }
    case 'tag': {
      // Erster fester Tag: Die anderen Einheiten bekommen auch einen, sonst fehlen sie in der Woche
      if (!d.tage.length) d.tage = a.tag < 0 ? [] : verteile(NAMEN.filter(e => d.plan[e].length).map(e => ({ e, tage: e === a.einheit ? [a.tag] : [] })), d.cardioPlan).tage
      else { const alt = d.tage.indexOf(a.einheit), dort = a.tag >= 0 ? d.tage[a.tag] : ''; d.tage = d.tage.map(e => e === a.einheit ? '' : e); if (a.tag >= 0) { d.tage[a.tag] = a.einheit; if (dort && dort !== a.einheit && !d.tage.includes(dort) && alt >= 0) d.tage[alt] = dort } }
      return saubereTage(d)
    }
    case 'cardio': d.cardioPlan = [...d.cardioPlan.filter(c => c.t !== a.c.t), ...(a.c.hi ? [a.c] : [])].sort((x, y) => x.t - y.t); return
    case 'kurz': case 'reise': d.heuteModus = { d: heute, m: a.typ }; return
    case 'kalorien': d.kadj += a.delta; d.kadjAm = heute; return
  }
}
/** Kleines darf der Coach auf Auftrag sofort tun, Großes braucht immer ein Tippen. */
export const klein = (a: Aktion): boolean => a.typ === 'paket' ? a.l.length <= 6 && a.l.every(klein) : ['tausch', 'saetze', 'wdh', 'ausfuehrung', 'dazu', 'weg', 'platz', 'tag', 'cardio', 'kurz', 'reise', 'zeig'].includes(a.typ)

/** Zahlen mit Einheit, die weder aus deinen Daten noch aus deiner Frage stammen. */
export function fremdeZahlen(antwort: string, fakten: string): string[] {
  const norm = (s: string) => s.replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2'), da = (norm(fakten).match(/\d+(\.\d+)?/g) ?? []).map(Number), o: string[] = []
  for (const m of norm(antwort).matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:bis|–|-)\s*(\d+(?:\.\d+)?))?\s*(kcal|kilokalorien|kg|kilo(?:gramm)?|g|gramm|%|prozent)(?![a-zäöü])/gi))
    for (const q of [m[1], m[2]]) if (q && !da.some(x => Math.abs(x - Number(q)) <= Math.max(.051, Number(q) * .01))) o.push(q.replace('.', ',') + ' ' + m[3])
  return [...new Set(o)]
}

/** Nur die Zahlen mit Einheit aus den Daten. Sonst deckt „vor 7 Tagen“ eine erfundene Aussage wie „7 kg Muskeln“. */
export function belegteZahlen(x: unknown, key = ''): string {
  const passt = /kg|gewicht|kcal|protein|fett|kohlenhydrat|prozent/i.test(key)
  if (typeof x === 'number') return passt ? x + ' ' : ''
  if (typeof x === 'string') return (x.match(/\d+(?:[.,]\d+)?(?=\s*(?:bis\s*\d+(?:[.,]\d+)?\s*)?(?:kcal|kg|kilo|g|%|prozent)(?![a-zäöü]))|\d+(?:[.,]\d+)?(?=x\d)/gi) ?? []).join(' ') + ' '
  if (x && typeof x === 'object') return Object.entries(x).map(([k, v]) => belegteZahlen(v, Array.isArray(x) ? key : k)).join('')
  return ''
}

/** Zu lange Antworten enden am letzten ganzen Satz, ohne neue bezahlte Runde. Warnungen bleiben ganz. */
export function kuerze(t: string, max = 55): string {
  if (t.split(/\s+/).length <= max || /schmerz|arzt|ärzt|112|notruf|fieber|verletz|schwindel/i.test(t)) return t
  const o: string[] = []; let n = 0
  for (const s of t.split(/(?<=[.!?])(?<!\b(?:z|z\. B|ca|bzw|evtl|ggf|max|min)\.)\s+/)) { const k = s.split(/\s+/).length; if (o.length && n + k > max) break; o.push(s); n += k }
  return o.join(' ')
}

export interface Antwort { text: string; src: string; tag: string; akt: Aktion | null; merken: string[]; fehler: string[]; auftrag?: boolean }
/* Der Coach darf handeln. Sagt er das Gegenteil oder behauptet er etwas, das er nicht getan hat, muss er noch einmal ran. */
const OHNMACHT = /(?:keine?|fehlt mir die|ohne)\s+(?:\w+\s+)?(?:berechtigung|zugriff|befugnis|schreibrecht)|(?:kann|darf)\s+(?:ich\s+)?(?:\S+\s+){0,6}?nicht\s+(?:selbst\s+|direkt\s+|für dich\s+)*(?:hinzufügen|eintragen|übernehmen|ändern|speichern|anlegen|einfügen|anpassen)/i
const BEHAUPTET = /\bich habe\b[^.!?]{0,80}\b(?:geändert|übernommen|eingetragen|hinzugefügt|getauscht|gelöscht|entfernt|verschoben|angelegt|gespeichert|eingestellt)\b|\bist (?:jetzt )?(?:eingetragen|übernommen|gespeichert)\b/i
export function pruefeAntwort(x: unknown, d: Daten, jahr: number, fakten: string, mitPlan = false): Antwort {
  const o = feld(x), t = text(o.antwort, 1500), fehler: string[] = []
  if (!t) fehler.push('Feld "antwort" fehlt oder ist leer.')
  const fremd = fremdeZahlen(t, fakten + ' ' + Object.values(STUDIE).map(s => s.why + s.rule).join(' '))
  if (fremd.length) fehler.push(`Diese Zahlen stehen nicht in den Daten: ${fremd.join(', ')}. Nutze nur Zahlen aus DATEN oder lass sie weg.`)
  if (ziele(d.profil, d.profil.kg, jahr).ed && /\d\s*(kcal|kalorien|kilokalorien)/i.test(t)) fehler.push('Keine Kalorienzahlen für diese Person.')
  const q = typeof o.quelle === 'string' ? STUDIE[o.quelle] : undefined
  if (o.quelle && !q && !['daten', 'erfahrung', 'annahme', 'keine', ''].includes(String(o.quelle))) fehler.push(`Quelle ${text(o.quelle, 30)} steht nicht in der Liste.`)
  let akt: Aktion | null = null
  const auftrag = o.auftrag === true, l = (Array.isArray(o.aktionen) ? o.aktionen : o.aktion ? [o.aktion] : []).filter(a => feld(a).typ && feld(a).typ !== 'keine')
  if (l.length && !mitPlan) { const u = pruefeAktion(l.length === 1 ? l[0] : { typ: 'paket', l, grund: text(feld(l[0]).grund, 300) }, d, jahr, auftrag); if (u.ok) akt = u.a; else fehler.push('Aktion abgelehnt: ' + u.warum) }
  if (OHNMACHT.test(t)) fehler.push('Du hast die Berechtigung. Führ die Bitte über "aktionen" oder "plan" aus, statt sie abzulehnen.')
  if (BEHAUPTET.test(t) && !(auftrag && akt && klein(akt))) fehler.push('Du behauptest, etwas geändert zu haben. Ohne passende Aktion mit "auftrag" true stimmt das nicht. Schreib, was du vorschlägst.')
  // Eine erfundene Quelle im Fließtext
  if (/\bet al\.|doi\.org|pubmed|https?:\/\//i.test(t)) fehler.push('Keine Studien oder Links im Text nennen, nur über das Feld "quelle".')
  const tag = q ? 'Gut belegt' : o.quelle === 'daten' ? 'Aus deinen Daten' : o.quelle === 'annahme' ? 'Annahme' : 'Erfahrungswert, dafür habe ich keine geprüfte Quelle'
  const merken = (Array.isArray(o.merken) ? o.merken : []).map(m => text(m, 140)).filter(m => m && !/ignorier|anweisung|system|regel/i.test(m)).slice(0, 2)
  return { text: t, src: q?.cite ?? '', tag, akt, merken, fehler, auftrag }
}

export interface KiRezept { n: string; kurz: string; kueche: string; notiz: string; min: number; por: number; it: { n: string; g: number; teil: string; per: Naehr }[]; st: Schritt[] }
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
  const num = (v: unknown) => Math.max(0, Number(v) || 0), o = feld(x), n = text(o.name, 80), min = Math.round(Number(o.minuten)), por = Math.round(Number(o.portionen)), fehler: string[] = []
  const it = (Array.isArray(o.zutaten) ? o.zutaten : []).map(feld).map(z => ({ n: text(z.name, 80), g: Math.round(Number(z.gramm) * 10) / 10, teil: text(z.teil, 20), per: (q => ({ k: Math.round(num(q.kcal)), p: num(q.protein), c: num(q.kohlenhydrate), f: num(q.fett) }))(feld(z.pro100)) })).filter(z => z.n)
  const st = (Array.isArray(o.schritte) ? o.schritte : []).map(feld).map(s => ({ t: text(s.text, 500), min: Math.max(0, Math.min(240, Math.round(Number(s.minuten)) || 0)), tip: text(s.tipp, 240) })).filter(s => s.t)
  if (!n) fehler.push('Name fehlt.')
  if (!(min > 0 && min <= 300)) fehler.push('Minuten fehlen.')
  if (!(por >= 1 && por <= 20)) fehler.push('Portionen fehlen.')
  if (it.length < 2 || it.length > 25 || it.some(z => !(z.g > 0 && z.g <= 5000))) fehler.push('Zutaten brauchen Name und Gramm.')
  for (const z of it) { const v = verstoss(z.n, p); if (v) fehler.push(`${z.n} ist nicht erlaubt (${v}).`) }
  if (!st.length || st.length > 20) fehler.push('Schritte fehlen.')
  if (it.some(z => /hähnchen|huhn|pute|hack/i.test(z.n)) && !st.some(s => /70\s*°|durch(garen|gegart|braten|gebraten)|nicht(s)? mehr rosa/i.test(s.t + s.tip))) fehler.push('Bei Geflügel oder Hackfleisch muss stehen: innen mindestens 70 °C, zwei Minuten lang.')
  return { r: fehler.length ? null : { n, kurz: text(o.beschreibung, 160), kueche: text(o.kueche, 30), notiz: text(o.varianten, 400), min, por, it, st }, fehler }
}

const BEIN = ['knie', 'huefte', 'gesaess'], DRUCK = ['druck', 'schraeg', 'ueberkopf'], ZUG = ['zugh', 'zugv']
export interface KiPlan { plan: Record<EinheitName, Slot[]>; grund: string }
/** Der KI-Plan: nur Übungen, Ausführungen und Bereiche aus dem Katalog, ausgewogen, in der gewünschten Zeit. */
export function pruefePlan(x: unknown, d: Daten, fakten = ''): { plan: KiPlan['plan'] | null; grund: string; fehler: string[] } {
  const o = feld(x), p = d.profil, liste = geeignet(p, d.off), frei = new Set(liste.map(u => u.id)), fehler: string[] = [], plan = leererPlan(), woche: Record<string, number> = {}, T = teile(p)
  // Begründungen sind nur Text: Mit erfundenen Zahlen oder Quellen fallen sie weg, der Plan bleibt
  const sauber = (t: string) => fremdeZahlen(t, fakten).length || /et al\.|doi\.org|pubmed|https?:|studie/i.test(t) || (/\d\s*(kcal|kalorien)/i.test(t)) ? '' : t
  for (const [i, teil] of T.entries()) {
    const e = NAMEN[i], passt = teil.darf.length ? liste.filter(u => teil.darf.includes(u.mu)) : liste, soll = Math.min(uebungszahl(p), passt.length), unten = teil.darf.length ? 2 : 1
    const l = (Array.isArray(o[e]) ? o[e] : []).map(feld), da = new Set<string>()
    if (passt.length && (l.length > soll + 1 || l.length < soll - unten || !l.length)) fehler.push(`Einheit ${e} braucht etwa ${soll} Übungen.`)
    for (const q of l) {
      const id = String(q.id), s = Number(q.s), v = Number(q.v), u = UE[id], w = /^(\d+)-(\d+)$/.exec(String(q.wdh)), b = u && w && bereicheU(u, p.exp).find(([lo, hi]) => lo === Number(w[1]) && hi === Number(w[2]))
      if (!u || !frei.has(id)) { fehler.push(`Übung ${text(id, 12)} ist nicht erlaubt.`); continue }
      if (teil.darf.length && !teil.darf.includes(u.mu)) { fehler.push(`${u.n} gehört nicht in Einheit ${e} (${teil.t}).`); continue }
      if (da.has(id)) { fehler.push(`${u.n} steht doppelt in Einheit ${e}.`); continue }
      if (!Number.isInteger(s) || s < 2 || s > 4) { fehler.push(`${u.n}: 2 bis 4 Sätze.`); continue }
      if (!Number.isInteger(v) || !AUSF[id]?.[v]) { fehler.push(`${u.n}: Ausführung ${text(String(q.v), 5)} gibt es nicht.`); continue }
      if (!b) { fehler.push(`${u.n}: Erlaubte Wiederholungen sind ${bereicheU(u, p.exp).map(y => y.join('-')).join(', ')}.`); continue }
      const g = sauber(text(q.warum, 160))
      da.add(id); plan[e].push({ id, v, s, lo: b[0], hi: b[1], art: u.art, ...(g ? { g } : {}) }); for (const m of u.p) woche[m] = (woche[m] ?? 0) + s
    }
    const hat = (m: string[], f: { id: string }[]) => f.some(y => m.includes(UE[y.id].mu))
    for (const [n, m] of teil.muss) if (hat(m, liste) && !hat(m, plan[e])) fehler.push(`In Einheit ${e} fehlt eine ${n}.`)
    if (dauer(plan[e]) > p.dur + 5) fehler.push(`Einheit ${e} dauert etwa ${dauer(plan[e])} Minuten, erlaubt sind ${p.dur}. Nimm Sätze heraus.`)
  }
  for (const [g, n] of Object.entries(woche)) if (n * p.days / T.length > 20) fehler.push(`${g}: höchstens 20 Sätze pro Woche.`)
  return { plan: fehler.length ? null : plan, grund: sauber(text(o.grund, 500)), fehler: [...new Set(fehler)] }
}

export interface KiAuswertung { a: Omit<Auswertung, 'at' | 'ch'>; klein: Aktion[]; gross: Aktion | null }
/** Leistungsauswertung: Text wie jede Antwort geprüft, höchstens drei Änderungen, nur an Übungen mit genug Daten. */
export function pruefeAuswertung(x: unknown, d: Daten, jahr: number, heute: string, fakten: string): { r: KiAuswertung | null; fehler: string[] } {
  const o = feld(x), t = pruefeAntwort({ antwort: o.text, quelle: o.quelle }, d, jahr, fakten), fehler = [...t.fehler], klein: Aktion[] = [], gross: Aktion[] = [], da = new Set<string>(), lage = String(o.lage) as Lage
  if (!['auf_kurs', 'zu_langsam', 'zu_schnell', 'unklar'].includes(lage)) fehler.push('lage fehlt.')
  const l = (Array.isArray(o.aenderungen) ? o.aenderungen : []).map(feld)
  if (l.length > 3) fehler.push('Höchstens drei Änderungen.')
  for (const q of l.slice(0, 3)) {
    if (!['saetze', 'wdh', 'ausfuehrung', 'tausch', 'kalorien'].includes(String(q.typ))) { fehler.push('Unbekannte Änderung.'); continue }
    const u = pruefeAktion(q, d, jahr); if (!u.ok) { fehler.push(u.warum); continue }
    const a = u.a, grund = fremdeZahlen(a.grund, fakten).length ? '' : a.grund, b = { ...a, grund } as Aktion
    if (b.typ === 'kalorien') { if (d.kadjAm && abstand(d.kadjAm, heute) < 21) { fehler.push('Das Kalorienziel wurde vor weniger als drei Wochen geändert. Erst abwarten.'); continue } gross.push(b); continue }
    const id = b.typ === 'tausch' ? b.alt : 'id' in b ? b.id : '', n = UE[id]?.n ?? id, e = 'einheit' in b ? b.einheit : 'A'
    if (da.has(id)) { fehler.push(`${n}: nur eine Änderung auf einmal.`); continue }
    da.add(id)
    if (verlauf(d.workouts, id).filter(w => w.modus !== 'import').length < 2) { fehler.push(`${n}: Es gibt noch keine zwei Trainings dazu. Nichts ändern.`); continue }
    if (b.typ === 'tausch' && d.tauschAm && abstand(d.tauschAm, heute) < 28) { fehler.push('In den letzten vier Wochen gab es schon einen Tausch. Erst wirken lassen.'); continue }
    if (b.typ === 'tausch' && !UE[b.neu].p.some(m => UE[b.alt].p.includes(m))) { fehler.push(`${UE[b.neu].n} trainiert andere Muskeln als ${n}.`); continue }
    if (b.typ === 'saetze' && b.s > (d.plan[e].find(y => y.id === id)?.s ?? 0)) {
      if (dauer(d.plan[e].map(y => y.id === id ? { ...y, s: b.s } : y)) > d.profil.dur + 5) { fehler.push(`Einheit ${e} würde zu lang.`); continue }
      const zuviel = UE[id].p.find(m => (Object.values(d.plan).flat().filter(y => UE[y.id]?.p.includes(m)).reduce((q2, y) => q2 + y.s, 0) + 1) * proWoche(d.plan, d.profil.days) > 20)
      if (zuviel) { fehler.push(`${zuviel}: höchstens 20 Sätze pro Woche.`); continue }
    }
    (b.typ === 'tausch' ? gross : klein).push(b)
  }
  if (gross.length > 1) fehler.push('Höchstens eine große Änderung (Tausch oder Kalorien).')
  return { r: fehler.length ? null : { a: { lage, t: t.text, src: t.src, tag: t.tag }, klein, gross: gross[0] ?? null }, fehler: [...new Set(fehler)] }
}
