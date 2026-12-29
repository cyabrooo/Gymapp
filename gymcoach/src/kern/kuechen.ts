/* Küchenrichtungen und Geschmack für die KI-Rezepte. Die Hinweise sind Handwerk, keine fertigen Rezepte. */
import { flach } from './lebensmittel.ts'
import type { Naehr, Rezept } from './typen.ts'

/** Name auf dem Knopf, Hinweis für die KI. */
export const KUECHEN: [string, string][] = [
  ['Deutsch', 'Hausmannskost, leicht gemacht: Majoran, Kümmel, Muskat, Senf, Meerrettich, Petersilie, Gewürzgurke, Röstzwiebeln, Bratensoße ohne Sahne'],
  ['Polnisch', 'polnische Klassiker, leicht gemacht: Majoran, Dill, Piment, Lorbeer, geräucherte Paprika, Knoblauch, Sauerkraut, Rote Bete, Magerquark wie Twaróg, saure Gurke. Zum Beispiel Bigos, Gołąbki, Kopytka, Placki, Pierogi-Füllung als Pfanne'],
  ['Italienisch', 'Oregano, Basilikum, Rosmarin, Fenchelsaat, Knoblauch, Chili, Balsamico, Parmesan in kleiner Menge, lange geröstetes Tomatenmark'],
  ['Asiatisch', 'jedes Mal ein anderes Land (China, Korea, Japan, Thailand, Vietnam): Ingwer, Knoblauch, Sojasoße, Reisessig, Gochujang, Fischsoße, Limette, Sesam, Fünf-Gewürze, Frühlingszwiebel, Glasur mit Stärke'],
  ['Türkisch', 'Kreuzkümmel, Pul Biber, geräucherte Paprika, Sumach, Minze, Knoblauchjoghurt, Tomatenmark, Zitrone, Petersilie'],
  ['Mexikanisch', 'geräucherte Paprika, Kreuzkümmel, Oregano, Chipotle, Koriander, Limette, schnelle Salsa, schwarze Bohnen, Mais'],
  ['Indisch', 'Garam Masala, Kurkuma, Kreuzkümmel, Koriandersaat, Kardamom, Ingwer, Knoblauch, Joghurtmarinade, geröstete Gewürze, Soße mit Joghurt statt Sahne'],
  ['Griechisch', 'Oregano, Zitrone, Knoblauch, Minze, Dill, Zimt in Hackgerichten, Tzatziki, Feta in kleiner Menge, Ofengemüse'],
  ['Amerikanisch', 'Diner und BBQ, leicht gemacht: geräucherte Paprika, Knoblauch- und Zwiebelpulver, Cayenne, Senf, Gurkenwasser, Burgersoße aus Skyr, Smash-Technik'],
  ['Spanisch', 'geräucherte Paprika (Pimentón), Safran oder Kurkuma, Knoblauch, Sherryessig, Petersilie, Kichererbsen, Paprika, Garnelen']
]
export const AROMEN: [string, string][] = [
  ['Rauchig', 'rauchig: geräucherte Paprika, Kreuzkümmel, kräftig angeröstet'], ['Scharf', 'scharf: Chili, Cayenne oder Gochujang, mit etwas Süße und Säure ausbalanciert'],
  ['Kräuter', 'frisch: viele frische Kräuter, Zitrone, leicht'], ['Knoblauch', 'kräftig nach Knoblauch, kurz gebraten statt verbrannt'], ['Cremig', 'cremig ohne Sahne: Skyr, Frischkäse light, pürierter Blumenkohl oder weiße Bohnen'], ['Süß-scharf', 'süß-scharf mit klebriger Glasur aus wenig Honig, Sojasoße und Chili']
]
/** Überraschung heißt: die Richtung, die am längsten nicht dran war. */
export function ueberrasche(zuletzt: (string | undefined)[], zahl: number): string {
  const alt = KUECHEN.map(k => k[0]), rang = (k: string) => { const i = zuletzt.indexOf(k); return i < 0 ? 99 : i }, best = Math.max(...alt.map(rang)), l = alt.filter(k => rang(k) === best)
  return l[Math.abs(Math.floor(zahl)) % l.length]
}
const GANZ = /^(ei|eier|eigelb)\b|tortilla|wrap|toast|brötchen|brot|fladen|bagel/i
const rund = (g: number) => g >= 60 ? Math.round(g / 5) * 5 : g >= 5 ? Math.round(g) : Math.round(g * 2) / 2
/** Mengen gleichmäßig anpassen, bis die Portion zum Ziel passt. Stückware bleibt ganz, das Protein bleibt über dem Mindestwert. */
export function aufsZiel<T extends { n: string; g: number; per: Naehr }>(it: T[], por: number, kcal: number | null, protein: number | null, werte: (x: T) => Naehr): T[] {
  const s = it.map(werte).reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p }), { k: 0, p: 0 }), k = s.k / por
  if (!kcal || Math.abs(k / kcal - 1) <= .06) return it
  const fest = it.filter(x => GANZ.test(x.n)).reduce((a, x) => a + werte(x).k, 0) / por
  let q = (kcal - fest) / Math.max(1, k - fest)
  if (protein && s.p / por * q < protein && q < 1) q = Math.min(1, protein / (s.p / por))
  q = Math.max(.7, Math.min(1.35, q))
  return it.map(x => GANZ.test(x.n) ? x : { ...x, g: Math.max(.5, rund(x.g * q)) })
}
const FUELL = /^(mit|und|auf|aus|vom|von|der|die|das|dazu|ohne|leicht|leichte|schnelle|cremige|cremiger|cremiges|knusprige|bowl|pfanne|art|frisch|frische|wuerzige)$/
const stamm = (w: string) => w.replace(/(en|er|es|e|n|s)$/, '')
const worte = (t: string) => new Set(flach(t).split(' ').filter(w => w.length > 2 && !FUELL.test(w)).map(stamm))
type Kurz = Pick<Rezept, 'n'> & { it: { n: string; g: number; k?: number; per?: { k: number } }[] }
/** Die Zutaten, die das Gericht ausmachen: die drei mit den meisten Kalorien. */
export const haupt = (r: Kurz): string[] => [...r.it].map(x => ({ n: x.n.replace(/\(.*?\)|,.*$/g, '').trim(), k: x.k ?? (x.per?.k ?? 0) * x.g / 100 })).sort((a, b) => b.k - a.k).slice(0, 3).map(x => x.n)
const gleich = (a: Set<string>, b: Set<string>) => { const s = [...a].filter(x => b.has(x)).length; return a.size + b.size - s ? s / (a.size + b.size - s) : 0 }
/** Fast dasselbe Gericht? Dann nennt die Funktion das alte. */
export function zuAehnlich(r: Kurz, alt: Kurz[]): string | null {
  const n = worte(r.n), h = worte(haupt(r).join(' '))
  return alt.find(x => gleich(n, worte(x.n)) >= .6 || (gleich(h, worte(haupt(x).join(' '))) >= .75 && gleich(n, worte(x.n)) >= .3))?.n ?? null
}
