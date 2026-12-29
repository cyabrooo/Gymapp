/* Plan ändern: Split wählen, Übungen bearbeiten, einen Plan mitbringen. */
import type { App } from '../App.tsx'
import type { B } from './basis.ts'
import { TAGE, cardioText } from '../../kern/woche.ts'
import { AUSF, clipVon, variante } from '../../kern/ausfuehrung.ts'
import { einheiten, planLeer, tauschliste } from '../../kern/plan.ts'
import { MAX_TEXT, type PlanFund, type PlanZeile } from '../../kern/planimport.ts'
import { SPLITS, empfehlung, haeufigkeit, urteilSplit } from '../../kern/split.ts'
import { GERAETE, UE, wdhT } from '../../kern/uebungen.ts'
type Ev = { target: { value: string } }
export function plan(a: App, { s, d, acc, g, modus, unit, pick, leer }: B) {
  const p = d.profil, l = d.plan[unit], pe = s.pe && modus !== 'reise' && !g.lock
  // Übung wählen: dazu, tauschen oder einer fremden Übung zuordnen
  const auf = s.sheet === 'wahl', wt = s.wt, wz = s.wz, z = wz && s.pi?.e[wz[0]]?.l[wz[1]], alles = { ...p, dislikes: '', gear: Object.fromEntries(GERAETE.map((_, i) => [i, true])) }
  const da = wt ? (wt.work ? d.laufend?.plan ?? [] : d.plan[wt.e!]).map(x => x.id) : wz ? s.pi!.e[wz[0]].l.map(x => x.id) : l.map(x => x.id), worte = s.wq.toLowerCase().split(/\s+/).filter(Boolean)
  const nimm = (id: string) => () => { if (z) piTu(f => { Object.assign(f.e[wz![0]].l[wz![1]], { id, v: 0, sicher: true }) }, { sheet: 'planimp', wz: null }); else if (wt) a.tausche(id, wt); else a.uebungDazu(unit, id) }
  const gruppen = !auf ? [] : tauschliste(wt ? wt.x.id : z ? z.id || null : null, z ? alles : p, da, z ? null : d.off).map(q => ({ n: !wt && !z ? q.n : q.n, l: q.l.filter(u => { const t = (u.n + ' ' + u.m + ' ' + u.p.join(' ')).toLowerCase(); return worte.every(w => t.includes(w)) }).map(u => ({ n: u.n, d: `${u.p.join(', ')}${AUSF[u.id].length > 1 ? `, ${AUSF[u.id].length} Ausführungen` : ''}`, tap: nimm(u.id) })) })).filter(q => q.l.length)
  // Mitgebrachter Plan
  function piTu(f: (x: PlanFund) => void, mehr: object = {}) { const x = structuredClone(s.pi!); f(x); a.set({ pi: x, ...mehr }) }
  const an = s.pi?.e.filter(e => e.an).length ?? 0, offen = s.pi?.e.filter(e => e.an).flatMap(e => e.l) ?? [], hevy = d.workouts.some(w => w.modus === 'import' && w.name), zeile = (x: PlanZeile, i: number, j: number) => ({ n: x.id ? UE[x.id].n : x.roh, bild: x.id && !UE[x.id].eigen ? clipVon(x) : '', v: x.id ? variante(x.id, x.v)?.n ?? '' : '', roh: x.id && x.roh !== UE[x.id].n ? x.roh : '', neu: !x.id, ok: x.sicher, auf: s.auf === `${i}-${j}`, klapp: () => a.set({ auf: s.auf === `${i}-${j}` ? '' : `${i}-${j}` }), passt: () => piTu(f => { f.e[i].l[j].sicher = true }), s: x.s, wdh: wdhT(x), waehle: () => a.set({ sheet: 'wahl', wz: [i, j], wt: null, wq: '' }), minus: () => piTu(f => { f.e[i].l[j].s = Math.max(1, x.s - 1) }), plus: () => piTu(f => { f.e[i].l[j].s = Math.min(5, x.s + 1) }), weg: () => piTu(f => { f.e[i].l.splice(j, 1); if (!f.e[i].l.length) f.e.splice(i, 1) }) })
  // Split
  const tage = s.sd ?? p.days, em = empfehlung({ days: tage, exp: p.exp }), sp = s.sp ?? (p.split || em.n)
  return {
    peUnits: einheiten(d).map(t => pick(unit === t, () => a.set({ unit: t, auf: '' }), { t: 'Einheit ' + t })),
    // Bearbeiten
    pe, peAn: () => a.set({ pe: true, pv: 0, pz: [] }), peAus: () => a.set({ pe: false, pz: [], auf: '' }), kannPe: !leer && modus !== 'reise' && !g.lock, peZurueck: s.pz.length ? () => a.planZurueck() : undefined, planVorher: d.planAlt ? () => a.sheet('frage', { fr: { titel: 'Vorigen Plan zurückholen', cta: 'Zurückholen', t: 'Dein jetziger Plan wird gegen den davor getauscht. Du kannst jederzeit wieder wechseln.', ja: () => a.planVorher() } }) : undefined,
    peTitel: d.planTitel[unit] ?? '', peSetTitel: (e: Ev) => a.tu(x => { x.planTitel[unit] = e.target.value.slice(0, 40) }), peNeu: einheiten(d).length < 5 ? () => a.einheitDazu() : undefined, peWeg: einheiten(d).length > 1 ? () => a.sheet('frage', { fr: { titel: `Einheit ${unit} entfernen`, cta: 'Entfernen', rot: true, t: 'Alle Übungen dieser Einheit fallen aus dem Plan. Deine bisherigen Trainings bleiben.', ja: () => a.einheitWeg(unit) } }) : undefined,
    peZeilen: pe ? l.map((x, i) => ({ n: a.name(x.id), v: variante(x.id, x.v)?.n ?? '', s: x.s, wdh: wdhT(x), auf: s.auf === x.id, klapp: () => a.set({ auf: s.auf === x.id ? '' : x.id }), tap: () => a.set({ sheet: 'ex', info: { x, e: unit, i, work: false }, vid: true }), minus: () => a.saetze(unit, x.id, x.s - 1), plus: () => a.saetze(unit, x.id, x.s + 1), hoch: i ? () => a.uebungSchieben(unit, x.id, -1) : undefined, runter: i < l.length - 1 ? () => a.uebungSchieben(unit, x.id, 1) : undefined, tausch: () => a.set({ sheet: 'wahl', wt: { x, e: unit, i, work: false }, wz: null, wq: '' }), weg: () => a.uebungWeg(unit, x.id) })) : [],
    planHolen: () => a.planHolen(), planBewerten: () => a.planBewerten(),
    // Übung wählen
    shWahl: auf, wq: s.wq, wqSet: (e: Ev) => a.set({ wq: e.target.value.slice(0, 40) }), wahl: gruppen, wahlLeer: auf && !gruppen.length, wahlT: z ? `„${z.roh}“ ist in dieser App …` : wt ? wt.work ? 'Nur für heute. Dein Plan bleibt.' : 'Die neue Übung übernimmt Platz und Sätze.' : 'Für Einheit ' + unit + ', passend zu deinen Geräten.',
    // Mitbringen
    shPlanimp: s.sheet === 'planimp', piWahl: !s.pi && !s.piL, piL: s.piL, piF: s.piF, piT: s.piT, piSetT: (e: Ev) => a.set({ piT: e.target.value.slice(0, MAX_TEXT), piF: '' }), piLies: () => a.planAusText(), piBild: () => { void a.planAusBildern() }, piHevyT: hevy ? 'Aus meinen Hevy-Trainings' : 'Hevy-Datei importieren', piHevyD: hevy ? 'Trainings mit gleichem Namen werden zu Einheiten.' : 'Erst die CSV-Datei mit deinen Trainings, daraus entsteht der Plan.', piHevy: () => hevy ? a.planAusVerlauf() : a.sheet('import', { imp: 0, vor: null, impF: '' }),
    piDa: !!s.pi, piQuelle: s.pi?.quelle ?? '', piHinweis: [s.pi?.hinweis, !s.pi ? '' : offen.every(x => x.sicher) ? 'Alles erkannt.' : (n => n ? `${n === 1 ? 'Eine Übung' : n + ' Übungen'} bitte kurz prüfen.` : '')(offen.filter(x => x.id && !x.sicher).length)].filter(Boolean).join(' '), piNeu: offen.filter(x => !x.id).length ? 'Übungen, die ich noch nicht kenne, laufen als eigene Übung mit. Es fehlt nur der Clip.' : '', piTage: [{ v: '-1', t: 'Kein Tag' }, ...TAGE.map((t, i) => ({ v: String(i), t }))],
    piC: s.pi?.c.map((c, i) => ({ n: c.n, x: cardioText(c), tag: String(c.t), setTag: (ev: Ev) => piTu(f => { f.c[i].t = Number(ev.target.value) }), weg: () => piTu(f => { f.c.splice(i, 1) }) })) ?? [], piE: s.pi?.e.map((e, i) => ({ t: e.titel, set: (ev: Ev) => piTu(f => { f.e[i].titel = ev.target.value.slice(0, 40) }), tag: String(e.tage[0] ?? -1), setTag: (ev: Ev) => piTu(f => { const t = Number(ev.target.value); f.e[i].tage = t < 0 ? [] : [t] }), an: e.an, tap: () => piTu(f => { f.e[i].an = !f.e[i].an }), bg: e.an ? acc : '#4A514A', knob: e.an ? '#10140A' : '#F3F5F0', x: e.an ? '23px' : '3px', l: e.an ? e.l.map((x, j) => zeile(x, i, j)) : [] })) ?? [],
    piGo: () => a.planUebernehmen(), piGoT: 'Plan übernehmen', piKann: an > 0, piUrteil: () => { if (s.pi) void a.planBewerten(s.pi) }, piWeg: () => a.set({ pi: null, piF: '' }),
    // Split
    splitAuf: () => a.sheet('split', { sp: null, sd: null }), splitZeile: p.split ? `${p.split}er-Split, ${SPLITS[p.split - 1].t}` : `Empfehlung: ${SPLITS[empfehlung(p).n - 1].t}`, shSplit: s.sheet === 'split', spTage: [2, 3, 4, 5, 6].map(n => pick(tage === n, () => a.set({ sd: n }), { t: String(n) })), spRat: `${em.n}er-Split, ${SPLITS[em.n - 1].t}`, spGrund: em.grund,
    splits: SPLITS.map(q => pick(sp === q.n, () => a.set({ sp: q.n }), { t: `${q.n}er-Split: ${q.t}`, d: q.d, u: urteilSplit(q.n, tage), c: haeufigkeit(q.n, tage) >= 2 ? acc : haeufigkeit(q.n, tage) >= 1 ? '#FFB13D' : '#FF9B8A', rat: em.n === q.n })),
    spKi: s.keys.or, spLos: (w: 'ki' | 'vorlage' | 'leer') => () => a.splitNehmen(sp, tage, w), spFrage: () => a.splitFragen(sp, tage), spHat: !planLeer(d),
    // Interview
    splitOpts: [pick(!p.split, () => a.tu(x => { x.profil.split = 0 }), { t: 'Coach entscheidet' }), ...SPLITS.map(q => pick(p.split === q.n, () => a.tu(x => { x.profil.split = q.n }), { t: `${q.n}er: ${q.t}` }))], splitInfo: p.split ? `${SPLITS[p.split - 1].d} ${urteilSplit(p.split, p.days)}${p.split === empfehlung(p).n ? ' Das empfiehlt dir auch dein Coach.' : ` Dein Coach rät zu: ${SPLITS[empfehlung(p).n - 1].t}.`}` : `Dein Coach rät zu: ${SPLITS[empfehlung(p).n - 1].t}. ${empfehlung(p).grund}`
  }
}
