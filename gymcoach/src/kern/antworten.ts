/* Antworten ohne KI: für die häufigsten Fragen, wenn kein Schlüssel, kein Netz oder kein Limit da ist. */
import { de } from './datum.ts'
import { aktuell, tagSumme, ziele } from './ernaehrung.ts'
import { heutigePlan, planLeer } from './plan.ts'
import { zielgewicht } from './steigerung.ts'
import { SPLITS, empfehlung } from './split.ts'
import { STUDIE } from './studien.ts'
import type { Aktion, Daten } from './typen.ts'
import { UE } from './uebungen.ts'
export interface Regelantwort { t: string; tag: string; src?: string; akt?: Aktion }
const E = 'Erfahrungswert', D = 'Aus deinen Daten'
export const SCHNELL = ['Was trainiere ich heute?', 'Welcher Split passt zu mir?', 'Heute nur 30 Minuten', 'Warum so viel Protein?', 'Mein Knie zwickt', 'Eine Woche verpasst', 'Heute Abend Restaurant', 'Bin im Hotel', '10 kg in 4 Wochen?']
export function regelantwort(frage: string, d: Daten, heute: string, jahr: number): Regelantwort | null {
  const f = frage.toLowerCase(), z = ziele(d.profil, aktuell(d), jahr, d.kadj), s = tagSumme(d, heute)
  if (z.lock && /train|übung|plan|einheit|kurz|hotel|reise/.test(f)) return { t: 'Dein Training ist gesperrt, bis du die ärztliche Freigabe im Profil bestätigst. Danach geht es mit deinem Plan weiter.', tag: E }
  if (/split|push.?pull|ganzkörper|oberkörper.*unterkörper|wie oft .*train/.test(f)) { const e = empfehlung(d.profil); return { t: `Ich rate dir zu ${SPLITS[e.n - 1].t}. ${e.grund} Wählen kannst du trotzdem frei: unter „Training“, „Split wählen“.`, tag: 'Gut belegt', src: STUDIE.schoenfeld2016freq?.cite } }
  if (/schmerz|zwick|tut .*weh|verletz|knie|schulter .*(weh|zieh)|rücken .*(weh|zieh)/.test(f)) return { t: 'Lass heute jede Übung weg, die den Schmerz auslöst, der Rest geht weiter. Bei Schwellung, starkem oder bleibendem Schmerz bitte zu Arzt oder Physiotherapie. Hält es an, trag es im Wochen-Check ein. Dann setzen die belastenden Übungen aus.', tag: E }
  if (/hotel|unterwegs|reise|ohne geräte/.test(f)) return { t: 'Mach die Reiseversion: etwa 30 Minuten, ohne Geräte. Tippe unten, dann stelle ich sie für heute ein.', tag: E, akt: { typ: 'reise', grund: 'Du bist unterwegs.' } }
  if (/(\d+|wenig|kaum|keine) ?(min|zeit)|kurz/.test(f)) return { t: 'Nimm die Kurzversion: Die ersten drei Übungen decken Beine, Drücken und Ziehen ab. Tippe unten, dann stelle ich sie für heute ein.', tag: E, akt: { typ: 'kurz', grund: 'Du hast heute wenig Zeit.' } }
  if (/verpasst|ausgefallen|pause gemacht|nicht trainiert|lange nicht/.test(f)) return { t: 'Kein Problem. Mach einfach mit der nächsten Einheit weiter. Nach zwei Wochen Pause nehme ich beim ersten Training automatisch etwas Gewicht heraus. Nachholen musst du nichts.', tag: E }
  if (/restaurant|essen gehen|kantine|einladung/.test(f)) return { t: 'Bestell zuerst die Proteinquelle: Fisch, Fleisch, Tofu oder Hülsenfrüchte. Dazu Gemüse und eine Beilage, Soße extra. ' + (z.ed ? 'Genieß den Abend.' : 'Trag das Essen danach grob ein. Ein Abend entscheidet nichts, der Wochenschnitt zählt.'), tag: E }
  if (/\d+ ?(kg|kilo).*(woche|monat)|schnell.*abnehm/.test(f) && !z.ed) return { t: 'Große Sprünge plane ich nicht. Sie kosten Muskeln und halten selten. ' + (z.k < z.tdee ? `Mit deinem Plan sind etwa ${de((z.tdee - z.k) * 7 / 7700, 1)} kg pro Woche realistisch.` : 'Dein aktuelles Ziel ist nicht auf Abnehmen eingestellt.'), tag: 'Annahme aus deinen Werten', src: STUDIE.garthe2011?.cite }
  if (/protein|eiweiß/.test(f) && !z.ed) return { t: `Genug Protein hilft zusammen mit Krafttraining, Muskeln zu halten und aufzubauen. Dein Ziel sind ${z.p} g am Tag, ${Math.max(0, Math.round(z.p - s.p))} g fehlen heute noch.`, tag: 'Gut belegt', src: STUDIE.morton2018?.cite }
  if (/was .*(ess|koch)|hunger|rezept|kalorien/.test(f) && !z.ed) return { t: `Heute sind noch ${de(Math.max(0, Math.round(z.k - s.k)))} kcal und ${Math.max(0, Math.round(z.p - s.p))} g Protein offen. Ich zeige dir Rezepte, die dazu passen.`, tag: D, akt: { typ: 'rezepte', grund: 'Passende Rezepte für den Rest des Tages.' } }
  if (/müde|erschöpft|schlapp|schlecht geschlafen|kaputt/.test(f)) return { t: 'Dann mach heute die Kurzversion und lass bei jedem Satz drei Wiederholungen Reserve. Fühlst du dich krank oder hast Fieber, fällt das Training aus.', tag: E, akt: { typ: 'kurz', grund: 'Du bist heute müde.' } }
  if (/was .*(train|übung|heute)|einheit|plan heute/.test(f)) { if (planLeer(d)) return { t: 'Dein Trainingsplan ist noch nicht erstellt. Unter „Training“ baut ihn der Coach für dich, oder du stellst ihn selbst zusammen.', tag: D }; const l = heutigePlan(d); return l.length ? { t: `Einheit ${d.naechste}: ` + l.map(x => { const w = zielgewicht(x, d, heute).w; return `${UE[x.id].n} ${x.s} × ${x.lo} bis ${x.hi}${w ? ' mit ' + de(w, 1) + ' kg' : ''}` }).join(', ') + '.', tag: D } : null }
  return null
}
