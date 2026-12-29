/* Wochen-Check: neun Fragen, höchstens zwei Änderungen, festes Antwortformat. Rechnet ohne KI. */
import { abstand, de, montag, plus } from './datum.ts'
import { ziele, aktuell, korrektur, verbrauch } from './ernaehrung.ts'
import { sicherheit } from './sicherheit.ts'
import { e1rm, verlauf } from './steigerung.ts'
import type { Daten } from './typen.ts'
import { SPOTS, UE } from './uebungen.ts'

export interface Frage { t: string; o: string[]; k: number }
/* k: 0 Training, 1 Schlaf, 2 Hunger, 3 Erholung, 4 Schmerz, 5 Bremse, 6 Ort, 7 Essen, 8 nächste Woche, 9 Notiz */
export function fragen(w: (number | null)[], goal: number, ed: boolean): Frage[] {
  const l: Frage[] = [
    { t: 'Wie war dein Training?', o: ['Zu leicht', 'Genau richtig', 'Zu hart'], k: 0 }, { t: 'Wie hast du geschlafen?', o: ['Gut', 'Mittel', 'Schlecht'], k: 1 },
    { t: 'Wie erholt warst du vor dem Training?', o: ['Frisch', 'Etwas müde', 'Erschöpft'], k: 3 }, { t: 'Wie oft hast du nach Plan gegessen?', o: ['Fast immer', 'Etwa zur Hälfte', 'Selten'], k: 7 },
    { t: 'Wie war dein Hunger?', o: ['Normal', 'Stark'], k: 2 }, { t: 'Hattest du Schmerzen?', o: ['Keine', 'Kurz, wieder weg', 'Anhaltend'], k: 4 }, { t: 'Wo tut es weh?', o: [...SPOTS, 'Woanders'], k: 6 },
    { t: 'Was hat dich am meisten gebremst?', o: ['Nichts', 'Zeit', 'Stress', 'Reisen', 'Krankheit'], k: 5 }, { t: 'Wie sieht deine nächste Woche aus?', o: ['Wie immer', 'Wenig Zeit', 'Ich bin unterwegs'], k: 8 }, { t: 'Was soll ich noch wissen?', o: [], k: 9 }
  ]
  return l.filter(x => (x.k !== 7 || !ed) && (x.k !== 2 || (!ed && goal === 0)) && (x.k !== 6 || w[4] === 2))
}

export interface Fazit { zeilen: { t: string; d: string }[]; fokus: string; setzen: Partial<Pick<Daten, 'vol' | 'kurz' | 'reise' | 'off' | 'kadj' | 'kadjAm'>>; sperren: boolean }
export function auswerten(d: Daten, heute: string, jahr: number): Fazit {
  const W = d.check.wk, note = d.check.note.trim(), p = d.profil, z = ziele(p, aktuell(d), jahr, d.kadj), von = plus(heute, -6)
  const wo = d.workouts.filter(w => w.modus !== 'import' && w.d >= von && w.d <= heute), n = wo.length
  let best = '', bestP = .5
  for (const id of new Set(wo.flatMap(w => w.entries.map(e => e.id)))) {
    const v = verlauf(d.workouts, id), neu = Math.max(0, ...v.filter(q => q.d >= von).map(q => e1rm(q.sets))), alt = Math.max(0, ...v.filter(q => q.d < von).slice(-3).map(q => e1rm(q.sets)))
    const pr = alt ? (neu / alt - 1) * 100 : 0
    if (pr > bestP && UE[id]) { bestP = pr; best = `${UE[id].n} ${de(pr, 1)} % stärker als zuletzt.` }
  }
  const schlecht = W[1] === 2, muede = W[3] === 2, hart = W[0] === 2, weh = W[4] === 2, krank = W[5] === 4, stress = W[5] === 2, essen = !z.ed && (W[7] ?? 0) > 0, alarm = sicherheit(note)?.fall === 'notruf'
  const hunger = W[2] === 1 && W[7] === 0 && p.goal === 0 && !z.block && !z.ed, leicht = hart && (schlecht || muede)
  const mehr = !weh && W[0] === 0 && W[1] === 0 && W[3] === 0 && !krank && !stress && W[8] === 0 && n >= p.days - 1
  const ort = W[6] !== null && W[6] < 3 ? SPOTS[W[6]] : null, k = korrektur(d, heute, jahr), echt = verbrauch(d, heute, z.bmr), mehrEssen = Math.max(100, k?.delta ?? 0), satt = hunger && (!d.kadjAm || abstand(d.kadjAm, heute) >= 21) && !(k && k.delta < 0) && (!echt || echt.proWoche <= (z.k - d.kadj - z.tdee) * 7 / 7700) && z.k + mehrEssen <= (echt?.kcal ?? z.tdee) * .9, setzen: Fazit['setzen'] = {}, ch: string[] = []
  const add = (ok: unknown, t: string, o: Fazit['setzen']) => { if (ok && ch.length < 2) { ch.push(t); Object.assign(setzen, o) } }
  if (!alarm) {
    add(weh && ort, 'Übungen, die ' + (W[6] === 0 ? 'das Knie' : W[6] === 1 ? 'die Schulter' : 'den Rücken') + ' belasten, setzen aus, bis das abgeklärt ist.', { off: W[6] })
    add(krank, 'Leichter Wiedereinstieg: ein Satz weniger pro Übung. Mit Fieber kein Training.', { vol: -1 })
    add(!krank && leicht, 'Leichtere Woche: ein Satz weniger pro Übung, die Gewichte bleiben.', { vol: -1 })
    add(W[8] === 1, 'Alle Einheiten laufen als Kurzversion: drei Übungen, etwa 30 Minuten.', { kurz: true })
    add(W[8] === 2, 'Du trainierst unterwegs mit der Reiseversion, ohne Geräte.', { reise: true })
    add(mehr, 'Die ersten zwei Übungen bekommen je einen Satz mehr.', { vol: 1 })
    add(satt, `${mehrEssen} kcal mehr pro Tag gegen den starken Hunger.`, { kadj: d.kadj + mehrEssen, kadjAm: heute })
    add(!satt && !essen && k && !(k.delta < 0 && (schlecht || stress || krank)), k?.text ?? '', { kadj: d.kadj + (k?.delta ?? 0), kadjAm: heute })
  }
  const fokus = alarm ? 'Lass das sofort abklären. Bei akuten Beschwerden: 112.' : weh ? 'Mach einen Termin bei Arzt oder Physiotherapie.' : krank ? 'Fang erst wieder an, wenn du dich gesund fühlst.' : schlecht ? 'Geh an fünf Abenden zur gleichen Zeit ins Bett.' : essen ? 'Koch einmal vor, für drei Tage.' : W[8] === 2 ? 'Mach unterwegs mindestens zwei Einheiten.' : W[8] === 1 ? 'Trag die kurzen Einheiten fest in den Kalender ein.' : W[5] === 1 ? 'Nimm am vollsten Tag die Kurzversion, statt die Einheit zu streichen.' : hunger && !satt ? 'Iss zu jeder Mahlzeit eine Portion Gemüse und 30 g Protein. Das Kalorienziel bleibt.' : stress || muede ? 'Geh an drei Tagen zehn Minuten raus, ohne Handy.' : `Trag deine ${p.days} Einheiten fest in den Kalender ein.`
  const zeilen = [
    { t: 'Fazit', d: alarm ? 'Kein Training, bis eine Ärztin oder ein Arzt draufgeschaut hat.' : weh ? 'Der Schmerz geht vor.' : krank ? 'Erst gesund werden, dann wieder steigern.' : leicht ? 'Training und Erholung passen gerade nicht zusammen.' : essen && W[7] === 2 ? 'Beim Essen hakt es noch.' : n === 0 ? 'Diese Woche gab es kein Training. Wir machen einfach weiter.' : 'Du bist auf Kurs.' },
    { t: 'Was gut lief', d: [n ? `${n} von ${p.days} Einheiten geschafft.` : '', best, !z.ed && W[7] === 0 ? 'Beim Essen fast immer im Plan.' : ''].filter(Boolean).join(' ') || 'Du hast dir Zeit für den Check genommen.' },
    { t: 'Was bremst', d: alarm ? 'Die Warnzeichen aus deiner Notiz.' : weh ? 'Anhaltender Schmerz' + (ort ? ': ' + ort : '') + '.' : krank ? 'Du warst krank.' : schlecht ? 'Zu wenig Schlaf.' : muede ? 'Du gehst erschöpft ins Training.' : essen ? 'Das Essen lief nur ' + (W[7] === 1 ? 'zur Hälfte' : 'selten') + ' nach Plan.' + (W[2] === 1 ? ' Das Kalorienziel ändere ich erst, wenn wir es wirklich getestet haben.' : '') : stress ? 'Viel Stress.' : W[5] === 1 ? 'Wenig Zeit.' : W[5] === 3 ? 'Reisen.' : hart ? 'Die Woche war hart. Eine Woche ist aber noch kein Trend.' : W[4] === 1 ? 'Kurzer Schmerz. Das beobachten wir.' : 'Gerade nichts.' },
    { t: 'Anpassung', d: alarm ? 'Dein Plan ist gesperrt, bis das ärztlich abgeklärt ist.' : ch.length ? ch.join(' ') : weh ? 'Lass jede Übung weg, die den Schmerz auslöst.' : 'Keine. Der Plan bleibt.' },
    { t: 'Fokus der nächsten Woche', d: fokus }, ...(note ? [{ t: 'Deine Notiz', d: note }] : [])
  ]
  return { zeilen, fokus, setzen, sperren: alarm }
}

/** Schlüssel der laufenden Check-Woche: der Tag, ab dem sie fällig ist. */
export function checkWoche(d: Daten, heute: string): string {
  const mo = montag(heute)
  if (d.einst.rd !== 0) return mo
  const so = plus(mo, 6)
  return heute >= so ? so : plus(so, -7)
}
/** Fällig ab dem gewählten Tag, einmal pro Woche. Ein Wechsel des Tages macht keinen zweiten Check auf. */
export function faellig(d: Daten, heute: string): boolean {
  if (!d.profil.fertig || heute < plus(d.profil.start, 5)) return false
  const l = d.protokolle[d.protokolle.length - 1], mo = montag(heute)
  if (l && abstand(l.woche, checkWoche(d, heute)) < 5) return false
  return d.einst.rd !== 2 || d.workouts.filter(w => w.modus !== 'import' && w.d >= mo).length >= d.profil.days || heute >= plus(mo, 6)
}
