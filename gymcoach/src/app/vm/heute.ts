import type { App } from '../App.tsx'
import type { B } from './basis.ts'
import { alsDatum, de, kurzTag, lang, montag, plus } from '../../kern/datum.ts'
import { trend } from '../../kern/ernaehrung.ts'
import { erholung } from '../../kern/erholung.ts'
import { dauer, einheitTitel } from '../../kern/plan.ts'
import { heuteDran } from '../../kern/woche.ts'
import { faellig } from '../../kern/wochencheck.ts'
export function heute(a: App, { s, d, acc, g, h, liste, sum, modus, unit, leer }: B) {
  const mo = montag(h), er = erholung(d, h), fertig = d.workouts.some(w => w.d === h && w.modus !== 'import'), t = trend(d.gewicht), s28 = t.filter(x => x.d > plus(h, -28)), w = s28.map(x => x.t), lo = Math.min(...w), hi = Math.max(...w)
  const auto = d.anpassungen.find(x => x.id && !x.gesehen), wiegt = d.gewicht.some(x => x.d === h), min = Math.min(dauer(liste) + (modus === 'voll' ? 5 : 0), modus === 'voll' ? d.profil.dur : 35), due = faellig(d, h) && !g.lock
  return {
    ohnePlan: leer && !g.lock && !d.laufend,
    heuteLang: lang(h),
    coachLine: g.lock ? 'Hol dir erst die ärztliche Freigabe, dann legen wir los.' : d.laufend ? 'Dein Training wartet noch auf dich.' : leer ? s.planL ? 'Ich baue gerade deinen Plan.' : 'Sobald dein Plan steht, legen wir los.' : fertig ? 'Einheit erledigt. Jetzt zählt Erholung.' : er.wert !== null && er.wert < 40 ? 'Du bist nicht gut erholt. Nimm heute die Kurzversion oder mach Pause.' : heuteDran(d, h) === 'cardio' ? 'Heute ist Cardio dran. So schnell, dass du noch reden kannst.' : heuteDran(d, h) === 'frei' ? 'Ruhetag. Muskeln wachsen in der Pause.' : heuteDran(d, h) === 'fertig' ? 'Alles erledigt. Jetzt zählt Erholung.' : `Heute passt Einheit ${unit}.`,
    essenAuf: () => a.sheet('search', { query: '', rec: null, addTo: null, edit: -1, tag: h, meal: a.mahlzeit() }), fotoAuf: () => a.sheet('photo', { rec: null, addTo: null, edit: -1, tag: h, meal: a.mahlzeit(), kiF: '', bild: '', foto: null, fotoIt: [], fotoL: '' }), goCardio: () => a.geh('today'), freiesCardio: () => a.geh('plan', { kind: 1, tw: null }),
    wkRemind: due && d.einst.rm.on && s.later !== h, wkLater: () => a.spaeter(), protLeft: Math.max(0, Math.round(g.p - sum.p)), kcalLeft: de(Math.max(0, Math.round(g.k - sum.k))), kcalPct: Math.min(100, Math.round(sum.k / g.k * 100)) + '%',
    trendNow: t.length ? de(t[t.length - 1].t, 1) + ' kg' : 'Noch keine Messung', hatSpark: s28.length > 1, spark: s28.map((x, i) => (i * 146 / (s28.length - 1) + 2).toFixed(1) + ',' + (47 - (x.t - lo) / (hi - lo || 1) * 42).toFixed(1)).join(' '), gewichtAuf: () => a.gewichtAuf(), gewichtCta: wiegt ? 'Heute eingetragen' : 'Heute eintragen',
    schlafFrage: d.schlaf[h] === undefined, schlafV: de(s.schlaf, 2) + ' h', schlafM: () => a.set({ schlaf: Math.max(0, s.schlaf - .25) }), schlafP: () => a.set({ schlaf: Math.min(16, s.schlaf + .25) }), schlafOk: () => { a.tu(x => { x.schlaf[h] = s.schlaf }); a.set({ sheet: null }); a.say('Schlaf eingetragen') }, shSchlaf: s.sheet === 'schlaf', schlafAuf: () => a.sheet('schlaf', { schlaf: d.schlaf[h] ?? s.schlaf }), schlafT: d.schlaf[h] === undefined ? '–' : de(d.schlaf[h], 2) + ' h', schlafCta: d.schlaf[h] === undefined ? 'Heute eintragen' : 'Letzte Nacht',
    hasAuto: !!auto && !g.lock, autoText: auto?.t ?? '', undoAuto: () => auto && a.rueckgaengig(auto.at, auto.id!), autoOk: () => a.tu(x => { x.anpassungen.forEach(q => { q.gesehen = true }) }), due
  }
}
