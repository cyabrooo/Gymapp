import type { App } from '../App.tsx'
import type { B } from './basis.ts'
import { alsDatum, de, plus, zahl } from '../../kern/datum.ts'
import { CHECK, ziele } from '../../kern/ernaehrung.ts'
import { ALLERGENE } from '../../kern/pruefer.ts'
import { SPLITS, splitVon } from '../../kern/split.ts'
import { planLeer } from '../../kern/plan.ts'
import { GERAETE } from '../../kern/uebungen.ts'
import type { Profil } from '../../kern/typen.ts'
export function einrichtung(a: App, { s, d, acc, g, kg, pick }: B) {
  const p = d.profil, step = s.step, last = step === 7, j = a.jahr()
  const pr = (o: Partial<Profil>) => a.tu(x => { Object.assign(x.profil, o) })
  const one = <K extends keyof Profil>(t: string[], k: K, w?: Profil[K][]) => t.map((x, i) => { const v = (w ? w[i] : i) as Profil[K]; return pick(p[k] === v, () => pr({ [k]: v } as Partial<Profil>), { t: x }) })
  const many = (t: string[], k: 'health' | 'life' | 'gear' | 'allergy') => t.map((x, i) => pick(p[k][i], () => pr({ [k]: { ...p[k], [i]: !p[k][i] } }), { t: x }))
  const koerper: [string, number, number, number, number, string, (v: number) => void][] = [
    ['Alter', j - p.jahr, 1, 18, 90, '', v => pr({ jahr: j - Math.round(v) })], ['Größe', p.cm, 1, 140, 215, 'cm', v => pr({ cm: Math.round(v) })],
    ['Gewicht', Math.round(kg * 10) / 10, 1, 40, 250, 'kg', v => a.startgewicht(v)]]
  // Etappe rechnet ab ihrem Start, nicht jeden Tag neu
  const st = p.start || a.heute(), k0 = p.startKg || kg, z0 = ziele(p, k0, j, d.kadj), dk = (z0.k - z0.tdee) * 7 * p.wks / 7700, gew = !g.ed && !g.block && (p.goal === 0 || p.goal === 2)
  const bleibt = p.fertig && !planLeer(d) && !a.planAnders(), ki = s.keys.or, hand = (d.planVon === 'hand' || d.planHand) && !planLeer(d)
  return {
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['s' + i, step === i])), onbBack: step > 0 || p.fertig, onbPct: step / 7 * 100 + '%', onbCount: step ? step + ' von 7' : '', prevStep: () => a.zurueck(), nextStep: () => last ? a.eingerichtet() : a.set({ step: step + 1 }), onbCta: step === 0 ? 'Einrichten' : last ? 'Los geht’s' : 'Weiter',
    plates: [70, 105, 145, 170, 145, 105, 70].map((h, i) => ({ h: h + 'px', c: i === 3 ? acc : '#2B302B' })),
    health: many(CHECK, 'health').map(q => ({ ...q, bg: q.on ? acc : '#333833' })), healthFlag: Object.values(p.health).some(Boolean), cleared: p.cleared, toggleCleared: () => pr({ cleared: !p.cleared }), clearedLabel: p.cleared ? 'Freigabe bestätigt' : 'Ich habe eine ärztliche Freigabe',
    goals: [['Fett verlieren', 'Moderates Defizit, Muskeln halten'], ['Halten und straffer werden', 'Gewicht bleibt etwa gleich'], ['Muskeln aufbauen', 'Leichter Überschuss, langsam zunehmen'], ['Kraft und Fitness', 'Leistung zählt, nicht die Waage']].map((x, i) => pick(p.goal === i || (g.ed && p.goal !== 3 && i === 3), () => pr({ goal: i }), { t: x[0], d: x[1] })).slice(g.ed ? 3 : 0),
    wksOpts: one(['4 Wochen', '8 Wochen', '12 Wochen'], 'wks', [4, 8, 12]), why: p.why, setWhy: (e: { target: { value: string } }) => pr({ why: e.target.value.slice(0, 200) }), sexes: one(['Männlich', 'Weiblich'], 'sex'),
    body: koerper.slice(0, g.ed ? 2 : 3).map(([t, v, dd, mi, ma, un, f]) => ({ t, un, v: s.ed?.f === t ? s.ed.t : de(v, 1), set: (e: { target: { value: string } }) => { const r = e.target.value.replace(/[^\d.,]/g, '').slice(0, 5), z = zahl(r); a.set({ ed: { f: t, t: r } }); if (z >= mi && z <= ma) f(z) }, fertig: () => a.set({ ed: null }), minus: () => f(Math.max(mi, v - dd)), plus: () => f(Math.min(ma, v + dd)) })),
    kcalGoal: de(g.k), protGoal: g.p, goalNote: g.note, exps: one(['Anfang', 'Wiedereinstieg', 'Regelmäßig dabei'], 'exp'), dayOpts: one(['2', '3', '4', '5', '6'], 'days', [2, 3, 4, 5, 6]), durs: one(['45 min', '60 min', '75 min'], 'dur', [45, 60, 75]), fokusOpts: one(['Ausgewogen', 'Gesäß und Beine', 'Oberkörper'], 'fokus'), life: many(['Viel unterwegs', 'Schichtarbeit', 'Viel Stress', 'Wenig Schlaf'], 'life'),
    gear: many(GERAETE, 'gear'), dislikes: p.dislikes, setDislikes: (e: { target: { value: string } }) => pr({ dislikes: e.target.value.slice(0, 300) }), diets: one(['Alles', 'Vegetarisch', 'Vegan'], 'diet'), allergies: many(ALLERGENE, 'allergy'),
    readyTitle: g.lock || !ki ? 'Fast fertig' : 'Alles bereit', planLine: g.lock ? 'Wartet auf Freigabe' : bleibt ? 'Dein Plan bleibt, wie er ist' : ki ? 'Dein Coach erstellt jetzt deinen Plan' : 'Noch kein Plan', planSub: g.lock ? 'Essen eintragen geht schon.' : bleibt ? 'An deinen Angaben zum Training hat sich nichts geändert.' : ki ? `Aus deinen Antworten, sobald du auf „Los geht’s“ tippst: ${p.days} Einheiten pro Woche, ${SPLITS[splitVon(p) - 1].t}, je etwa ${p.dur} min, mit genauem Griff und Stand.${hand ? ' Deinen eigenen Plan ersetzt er erst mit deinem OK.' : ''}` : 'Mit dem OpenRouter-Schlüssel baut der Coach deinen Plan aus diesen Antworten. Ohne Schlüssel stellst du ihn gleich selbst zusammen.', planKey: !g.lock && !ki && !bleibt, planKeyTap: () => a.keyAuf(),
    stage: 'Etappe bis ' + alsDatum(plus(st, p.wks * 7)).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }), stageMain: gew ? 'Gewicht: etwa ' + de(k0) + ' auf ' + de(k0 + dk) + ' kg' : 'Bei den Hauptübungen die obere Wiederholungszahl schaffen',
    stageSub: 'Dazu mindestens ' + Math.round(p.wks * p.days * .85) + ' von ' + p.wks * p.days + ' Einheiten.' + (gew ? ' Das Gewicht ist eine Schätzung, kein Versprechen.' : '')
  }
}
