import type { App } from '../App.tsx'
import type { B } from './basis.ts'
import { abstand, alsDatum, de, montag, plus } from '../../kern/datum.ts'
import { trend } from '../../kern/ernaehrung.ts'
import { bis, kraftkurve, RAENGE, spiel, spruenge, stand, type Wertung, XP } from '../../kern/level.ts'
import type { Satz, Workout } from '../../kern/typen.ts'

const FARBE = ['#A3AA9E', '#5EE0D0', '#B6F03C', '#7DB7FF', '#C9B8FF', '#FFC94D'], ZR: [string, number, string][] = [['1 M', 30, 'im letzten Monat'], ['3 M', 91, 'in 3 Monaten'], ['6 M', 182, 'in 6 Monaten'], ['12 M', 365, 'in 12 Monaten'], ['Alles', 0, 'seit Beginn']]
const NOTE: Record<string, [string, string]> = { S: ['Überragend', '#FFC94D'], A: ['Stark', '#C9B8FF'], B: ['Solide', '#7DB7FF'], C: ['Dranbleiben zählt', '#A3AA9E'], '–': ['Startwert gesetzt', '#A3AA9E'] }
const zeit = (m: number) => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + Math.round(m % 60) + ' min' : '') : Math.round(m) + ' min', kg = (x: number) => de(Math.round(x)) + ' kg'
const kurz = (t: string, jahr = false) => alsDatum(t).toLocaleDateString('de-DE', jahr ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }), satz = (s: Satz) => `${de(s.w, 2)} kg × ${s.r}`
export function erfolge(a: App, { s, d, acc, g, h, pick, locked }: B) {
  if (s.screen !== 'stats' && s.screen !== 'done') return { erf: null, plus1: null }
  const sp = spiel(d.workouts, d.cardio, d.profil.days, h), F = FARBE[sp.rang], alle = [...d.workouts].filter(w => sp.w.has(w)).sort((x, y) => y.start - x.start)
  const neu = alle[0] && sp.w.get(alle[0]), auf = neu ? { vor: stand(sp.xp - neu.xp).level, nach: sp.level } : null
  const satzZu = (w: Wertung) => w.delta === null ? 'Dein erster Wert für diese Übungen. Ab jetzt zählt jeder Schritt.' : w.rekorde.length ? `${w.rekorde.length === 1 ? 'Ein neuer Rekord' : w.rekorde.length + ' neue Rekorde'}. So wächst du.` : w.delta >= 1 ? `Im Schnitt ${de(w.delta, 0)} % stärker als beim Mal davor.` : w.delta >= -3 ? 'Deine Kraft ist stabil. Das ist die Basis für den nächsten Rekord.' : 'Weniger Kraft als beim Mal davor. Das kommt vor, das Training zählt trotzdem.'
  const karte = (w: Workout) => {
    const q = sp.w.get(w)!, offen = s.woAuf === w.start, l = w.entries.filter(e => e.sets.length).map(e => ({ id: e.id, n: a.name(e.id), t: `${e.sets.length} ${e.sets.length === 1 ? 'Satz' : 'Sätze'}`, b: (b => b.w ? satz(b) : b.r + ' Wdh.')([...e.sets].sort((x, y) => y.w - x.w || y.r - x.r)[0]), rek: q.rekorde.includes(e.id) }))
    return { k: w.start, n: w.name || (w.unit ? 'Einheit ' + w.unit : 'Training'), d: w.d === h ? 'Heute' : w.d === plus(h, -1) ? 'Gestern' : alsDatum(w.d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', ...(w.d.slice(0, 4) === h.slice(0, 4) ? {} : { year: 'numeric' }) }), zeit: q.min ? zeit(q.min) : '?', kg: kg(q.kg), rek: q.rekorde.length, xp: q.xp, note: q.note, nT: NOTE[q.note][0], nF: NOTE[q.note][1], satz: satzZu(q), l, offen, tap: () => a.set({ woAuf: offen ? 0 : w.start }) }
  }
  if (s.screen === 'done') return { erf: null, plus1: neu && auf ? { xp: neu.xp, note: neu.note, nF: NOTE[neu.note][1], nT: NOTE[neu.note][0], satz: satzZu(neu), hoch: auf.nach > auf.vor ? `Level ${auf.nach} erreicht` : '', bar: Math.round(sp.da / sp.ziel * 100) + '%', rest: `Noch ${de(sp.ziel - sp.da)} Punkte bis Level ${sp.level + 1}`, F } : null }
  // Zeitraum und Kennzahl
  const [, tage, wort] = ZR[s.zr], erstes = [...d.workouts.map(w => w.d), ...d.gewicht.map(x => x.d)].sort()[0] ?? h, ab = tage ? plus(h, -tage) : erstes, ws = alle.filter(w => w.d >= ab && w.d <= h), kz = g.ed && s.kz === 1 ? 0 : s.kz
  let kopf = '', unter = '', linie: { d: string; v: number }[] = [], balken: { t: string; v: number; al: string }[] = [], fmt = (x: number) => de(x, 1)
  if (kz === 0) {
    const k = kraftkurve(d.workouts), vor = k.filter(p => p.d < ab).pop(), im = k.filter(p => p.d >= ab), roh = vor && im.length ? [{ d: plus(ab, -1), v: vor.v }, ...im] : im, b0 = roh[0]?.v ?? 1
    linie = roh.map(p => ({ d: p.d, v: (p.v / b0 - 1) * 100 })); fmt = x => (x > 0 ? '+' : '') + de(x, 0) + ' %'
    const e = linie.at(-1)?.v ?? 0, m = Math.max(0, ...linie.map(p => p.v))
    if (linie.length > 1) { kopf = e >= .5 ? `${de(e, 0)} % stärker` : e > -1.5 ? 'Kraft gehalten' : `${de(m - e, 0)} % bis zum Bestwert`; unter = e >= .5 ? `${wort}, über alle deine Übungen` : e > -1.5 ? (d.profil.goal === 0 ? 'Beim Abnehmen ist das ein Erfolg.' : 'Der nächste Rekord ist drin.') : 'Den Stand hattest du schon. Du holst ihn dir zurück.' }
  } else if (kz === 1) {
    linie = trend(d.gewicht).filter(x => x.d >= ab && x.d <= h).map(x => ({ d: x.d, v: x.t })); fmt = x => de(x, 1) + ' kg'
    if (linie.length > 1) { const e = linie.at(-1)!.v - linie[0].v; kopf = Math.abs(e) < .3 ? 'Gewicht stabil' : `${de(Math.abs(e), 1)} kg ${e < 0 ? 'leichter' : 'schwerer'}`; unter = `${wort}. Von ${fmt(linie[0].v)} auf ${fmt(linie.at(-1)!.v)}, Tagesschwankungen herausgerechnet` }
  } else {
    const W = tage > 0 && tage < 100, teile: { t: string; v: number; al: string }[] = [], v = (w: Workout) => kz === 2 ? sp.w.get(w)!.kg : sp.w.get(w)!.min, z = kz === 2 ? kg : zeit
    if (W) for (let m = montag(ab); m <= h; m = plus(m, 7)) { const e = plus(m, 6), x = ws.filter(w => w.d >= m && w.d <= e).reduce((q, w) => q + v(w), 0); teile.push({ t: kurz(m), v: x, al: 'Woche ab ' + kurz(m) + ': ' + z(x) }) }
    else for (let [j, m] = ab.split('-').map(Number); `${j}-${String(m).padStart(2, '0')}` <= h.slice(0, 7); m === 12 ? (j++, m = 1) : m++) { const k = `${j}-${String(m).padStart(2, '0')}`, x = ws.filter(w => w.d.startsWith(k)).reduce((q, w) => q + v(w), 0), t = kurz(k + '-01', true); teile.push({ t, v: x, al: t + ': ' + z(x) }) }
    const sum = ws.reduce((q, w) => q + v(w), 0); balken = sum ? teile.slice(-24) : []
    if (sum) { kopf = kz === 2 ? kg(sum) + ' bewegt' : zeit(sum) + ' trainiert'; unter = `${wort}, in ${ws.length} ${ws.length === 1 ? 'Training' : 'Trainings'}. Ein Balken ist ${W ? 'eine Woche' : 'ein Monat'}` }
  }
  const lv = linie.map(p => p.v), lo = Math.min(...lv), hi = Math.max(...lv), pu = Math.max((hi - lo) * .12, kz === 1 ? .4 : 1.5), y0 = lo - pu, y1 = hi + pu, x0 = linie[0]?.d ?? ab, sp0 = Math.max(1, abstand(x0, h)), X = (t: string) => +(4 + abstand(x0, t) / sp0 * 270).toFixed(1), Y = (v: number) => +(130 - (v - y0) / (y1 - y0) * 120).toFixed(1), pts = linie.map(p => X(p.d) + ',' + Y(p.v)).join(' '), bm = Math.max(1, ...balken.map(b => b.v))
  // Diese Woche
  const mo = montag(h), wo = alle.filter(w => w.d >= mo), n = d.profil.days, cm = d.cardio.filter(c => c.d >= mo && c.d <= h).reduce((q, c) => q + c.m, 0), rk = wo.reduce((q, w) => q + sp.w.get(w)!.rekorde.length, 0), auftrag = (t: string, da: number, z: number, x: string, e = '') => ({ t, v: `${Math.min(da, z)} von ${z}${e}`, p: Math.min(100, da / z * 100) + '%', ok: da >= z, x })
  const T = alle.length, stufe = (v: number, l: number[]) => l.find(x => x > v) ?? 0, ab1 = (t: string, v: number, l: number[], e = '') => { const z = stufe(v, l), da = l.filter(x => x <= v).pop(); return { t, da: da ? de(da) + e : '', p: z ? Math.min(100, v / z * 100) + '%' : '100%', d: z ? `${de(Math.floor(v))} von ${de(z)}${e}` : 'Alles geschafft' } }
  return {
    plus1: null, vMain: s.sub === 0, zurUeb: () => a.set({ sub: 0 }),
    erf: {
      F, rang: RAENGE[sp.rang][0], titel: RAENGE[sp.rang][2], level: sp.level, xpT: `${de(sp.da)} von ${de(sp.ziel)} Punkten bis Level ${sp.level + 1}`, bar: Math.round(sp.da / sp.ziel * 100) + '%', naechst: sp.naechster ? `Rang ${RAENGE[sp.rang + 1][0]} ab Level ${sp.naechster}` : 'Höchster Rang erreicht',
      werte: [{ v: de(T), t: T === 1 ? 'Training' : 'Trainings' }, { v: de(sp.rekorde), t: sp.rekorde === 1 ? 'Rekord' : 'Rekorde' }, { v: de(sp.serie), t: sp.serie === 1 ? 'Woche in Folge' : 'Wochen in Folge' }],
      letztes: alle[0] ? { ...karte(alle[0]), offen: true } : null, mehr: alle.slice(1, 1 + s.woN).map(karte), nochMehr: alle.length > 1 + s.woN, mehrTap: () => a.set({ woN: s.woN + 10 }), aeltere: alle.length - 1,
      auftraege: locked ? [] : [auftrag(`${n} Trainings`, wo.length, n, `+${XP.woche} Punkte Bonus`), auftrag('Einen Rekord schlagen', rk, 1, `+${XP.rekord} Punkte`), auftrag('60 min Cardio', cm, 60, '+60 Punkte', ' min')],
      zrs: ZR.map(([t], i) => pick(s.zr === i, () => a.set({ zr: i }), { t, al: i === 4 ? 'Alles' : t.replace('M', i ? 'Monate' : 'Monat') })), kzs: [['Stärke', 0], ['Gewicht', 1], ['Volumen', 2], ['Zeit', 3]].filter(([, i]) => i !== 1 || !g.ed).map(([t, i]) => pick(kz === i, () => a.set({ kz: i as number }), { t: t as string })),
      kopf, unter, leer: kopf ? '' : kz === 1 ? 'In diesem Zeitraum fehlen Messungen. Wieg dich zwei- bis dreimal pro Woche, dann wächst hier deine Kurve.' : kz === 0 ? 'Dafür brauche ich zwei Trainings mit gleichen Übungen in diesem Zeitraum. Wähle oben einen längeren.' : 'In diesem Zeitraum gibt es kein Training. Wähle oben einen längeren.',
      linie: linie.length > 1 ? { pts, flaeche: `4,140 ${pts} ${X(linie.at(-1)!.d)},140`, ex: X(linie.at(-1)!.d), ey: Y(lv.at(-1)!), raster: [hi, (hi + lo) / 2, lo].filter((v, i, l) => !i || fmt(v) !== fmt(l[i - 1])).map(v => ({ y: Y(v), t: fmt(v) })), von: kurz(x0, sp0 > 200), bis: 'heute' } : null,
      balken: balken.map(b => ({ al: b.al, h: b.v ? Math.max(3, b.v / bm * 120) + 'px' : '2px', c: b.v ? acc : '#333833' })), bVon: balken[0]?.t, bBis: balken.at(-1)?.t, bMax: balken.length ? 'Bester Balken: ' + (kz === 2 ? kg(bm) : zeit(bm)) : '',
      spr: spruenge(d.workouts, ab).slice(0, 3).map(x => ({ id: x.id, n: a.name(x.id), t: `${satz(x.a)}  →  ${satz(x.b)}`, p: '+' + de(x.p, 0) + ' %' })), sprT: 'Deine größten Sprünge ' + wort,
      abz: [ab1('Trainings', T, [1, 10, 25, 50, 100, 200, 365, 500]), ab1('Rekorde', sp.rekorde, [1, 10, 25, 50, 100, 250, 500]), ab1('Bewegtes Gewicht', sp.kg / 1000, [1, 10, 50, 100, 250, 500, 1000, 2500], ' t'), ab1('Beste Serie in Wochen', sp.beste, [2, 4, 8, 12, 26, 52])],
      details: [['Kraft', 1], ['Körper', 3], ['Cardio', 2], ['Erholung', 4]].filter(([, i]) => i !== 3 || !g.ed).map(([t, i]) => ({ t: t as string, tap: () => a.set({ sub: i as number }) })),
      regel: `Punkte: bis ${XP.training} pro Training, ${XP.rekord} pro Rekord, ${XP.woche} fürs Wochenziel, 1 pro Minute Cardio. Level ${sp.level + 1} braucht ${de(bis(sp.level))} Punkte. Abnehmen bringt keine Punkte, damit Eile sich nicht lohnt.`
    }
  }
}
