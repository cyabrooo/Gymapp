import type { App } from '../App.tsx'
import type { B } from './basis.ts'
import { alsDatum, de, kurzTag, lang, montag, plus } from '../../kern/datum.ts'
import { trend } from '../../kern/ernaehrung.ts'
import { erholung } from '../../kern/erholung.ts'
import { dauer, einheitTitel } from '../../kern/plan.ts'
import { faellig } from '../../kern/wochencheck.ts'
export function heute(a: App, { s, d, acc, g, h, liste, sum, modus, unit, leer }: B) {
  const mo = montag(h), er = erholung(d, h), fertig = d.workouts.some(w => w.d === h && w.modus !== 'import'), t = trend(d.gewicht), s28 = t.filter(x => x.d > plus(h, -28)), w = s28.map(x => x.t), lo = Math.min(...w), hi = Math.max(...w)
  const auto = d.anpassungen.find(x => x.id && !x.gesehen), wiegt = d.gewicht.some(x => x.d === h), min = Math.min(dauer(liste) + (modus === 'voll' ? 5 : 0), modus === 'voll' ? d.profil.dur : 35), due = faellig(d, h) && !g.lock
  return {
    ohnePlan: leer && !g.lock && !d.laufend,
    heuteLang: lang(h), week: Array.from({ length: 7 }, (_, i) => { const x = plus(mo, i), on = x === h, da = d.workouts.some(q => q.d === x), c = d.cardio.some(q => q.d === x && !q.auf); return { t: kurzTag(x), n: alsDatum(x).getDate(), bg: on ? acc : 'transparent', fg: on ? '#10140A' : '#F3F5F0', dot: da ? acc : c ? '#8FB8FF' : 'transparent' } }),
    coachLine: g.lock ? 'Hol dir erst die ärztliche Freigabe, dann legen wir los.' : d.laufend ? 'Dein Training wartet noch auf dich.' : leer ? s.planL ? 'Ich baue gerade deinen Plan.' : 'Sobald dein Plan steht, legen wir los.' : fertig ? 'Einheit erledigt. Jetzt zählt Erholung.' : er.wert !== null && er.wert < 40 ? 'Du bist nicht gut erholt. Nimm heute die Kurzversion oder mach Pause.' : `Heute passt Einheit ${unit}.`,
    unitZeile: modus === 'reise' ? 'Reiseversion' : `Einheit ${unit}${d.planTitel[unit] ? ', ' + d.planTitel[unit] : ''}`, unitTitle: modus === 'reise' ? 'Unterwegs, ohne Geräte' : einheitTitel(liste) || (leer ? 'Noch kein Plan' : 'Kein passendes Training'), unitMin: min, startLabel: d.laufend ? 'Training fortsetzen' : modus === 'reise' ? 'Reiseversion starten' : modus === 'kurz' ? 'Kurzversion starten' : 'Training starten', startWorkout: () => a.trainingStart(), goCardio: () => a.geh('plan', { kind: 1 }),
    modes: ([['Komplett', 'voll'], ['Kurz', 'kurz'], ['Reise', 'reise']] as const).map(([x, m]) => ({ t: x, on: modus === m, tap: () => a.tu(q => { q.heuteModus = { d: h, m } }), bg: modus === m ? '#10140A' : 'transparent', fg: modus === m ? '#F3F5F0' : '#10140A' })),
    schnell: [...(g.ed ? [] : [{ t: 'Essen', i: 'plus', tap: () => a.sheet('search', { query: '', rec: null, addTo: null, edit: -1, tag: h, meal: a.mahlzeit() }) }, { t: 'Teller-Foto', i: 'bild', tap: () => a.sheet('photo', { rec: null, addTo: null, edit: -1, tag: h, meal: a.mahlzeit(), kiF: '', bild: '', foto: null, fotoIt: [], fotoL: '' }) }, { t: 'Gewicht', i: 'runter', tap: () => a.gewichtAuf() }]), { t: 'Fragen', i: 'spark', tap: () => a.geh('coach', { ct: 0 }) }],
    wkRemind: due && d.einst.rm.on && s.later !== h, wkLater: () => a.spaeter(), protLeft: Math.max(0, Math.round(g.p - sum.p)), kcalLeft: de(Math.max(0, Math.round(g.k - sum.k))), kcalPct: Math.min(100, Math.round(sum.k / g.k * 100)) + '%',
    trendNow: t.length ? de(t[t.length - 1].t, 1) + ' kg' : 'Noch keine Messung', hatSpark: s28.length > 1, spark: s28.map((x, i) => (i * 146 / (s28.length - 1) + 2).toFixed(1) + ',' + (47 - (x.t - lo) / (hi - lo || 1) * 42).toFixed(1)).join(' '), gewichtAuf: () => a.gewichtAuf(), gewichtCta: wiegt ? 'Heute schon eingetragen, ändern' : 'Heutiges Gewicht eintragen',
    schlafFrage: d.schlaf[h] === undefined, schlafV: de(s.schlaf, 2) + ' h', schlafM: () => a.set({ schlaf: Math.max(0, s.schlaf - .25) }), schlafP: () => a.set({ schlaf: Math.min(16, s.schlaf + .25) }), schlafOk: () => { a.tu(x => { x.schlaf[h] = s.schlaf }); a.say('Schlaf eingetragen') }, schlafCta: d.schlaf[h] === undefined ? 'Eintragen' : 'Ändern',
    hasAuto: !!auto && !g.lock, autoText: auto?.t ?? '', undoAuto: () => auto && a.rueckgaengig(auto.at, auto.id!), autoOk: () => a.tu(x => { x.anpassungen.forEach(q => { q.gesehen = true }) }), due
  }
}
