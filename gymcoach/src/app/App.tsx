/* Die App: hält Daten und Zustand, speichert, und führt aus, was die Bildschirme auslösen. */
import { Component } from 'react'
import { abstand, de, plus, tag, zahl } from '../kern/datum.ts'
import { regelantwort } from '../kern/antworten.ts'
import { entschluesseln, pwFehler, verschluesseln } from '../kern/backup.ts'
import { termine } from '../kern/erinnerung.ts'
import { aktuell, tagSumme, trend, ziele } from '../kern/ernaehrung.ts'
import { lies, uebName, type Vorschau } from '../kern/import.ts'
import { buche, frei } from '../kern/kosten.ts'
import { pruefeDaten } from '../kern/laden.ts'
import { ausOff, ean, flach, merke, mitWerten, ohneLaden, suche, vomFoto } from '../kern/lebensmittel.ts'
import { variante } from '../kern/ausfuehrung.ts'
import { art, hoeher, leiter, passend, tiefer } from '../kern/stufen.ts'
import { auswertungFaellig } from '../kern/leistung.ts'
import { EINHEITEN, PAUSE_S, alternative, baueplan, belegt, danach, geeignet, heutigePlan, neuerSlot, planLeer } from '../kern/plan.ts'
import { feld, klein, pruefeAktion, verstoss, wende } from '../kern/pruefer.ts'
import { sicherheit } from '../kern/sicherheit.ts'
import { blockFaellig, tauschVorschlag } from '../kern/langfrist.ts'
import { verlauf, zielgewicht } from '../kern/steigerung.ts'
import { leereDaten, type Aktion, type Daten, type EinheitName, type Gegessen, type CardioTag, type MahlzeitName, MAHLZEITEN, type Laufend, type Lebensmittel, type Nachricht, type Rezept, type Slot, type Ziel } from '../kern/typen.ts'
import { UE, inSek, wdhT, type Uebung } from '../kern/uebungen.ts'
import { Leser, NAMEN, meins, start as waageBefehle } from '../kern/waage.ts'
import { auswerten, checkWoche, faellig } from '../kern/wochencheck.ts'
import { DEV } from '../kern/cardio.ts'
import { TAGE, cardioText, dran, laufPhasen, saubereTage, verteileReihum } from '../kern/woche.ts'
import { stelleBereit } from '../kern/eigene.ts'
import { rezepte } from '../kern/rezepte.ts'
import { ueberrasche } from '../kern/kuechen.ts'
import { fragCoach, kiAuswertung, kiPlan, kiRezept, liesFoto, liesPlan } from '../ki/coach.ts'
import { hoer, sprich, stimmen } from '../ki/eleven.ts'
import { hoere, type Hoerer } from '../ki/mikrofon.ts'
import { SPLITS, empfehlung, leererPlan, splitVon, titelVon } from '../kern/split.ts'
import { GEDULD, offenerSatz } from '../kern/ohr.ts'
import { alsAktion, alsFund, alsPlan, ausKi, ausText, ausVerlauf, beurteile, type PlanFund } from '../kern/planimport.ts'
import { KiFehler, modelle, testeKey } from '../ki/openrouter.ts'
import { G } from '../geraet/bruecke.ts'
import { verkleinern, waehle, waehleMehrere } from '../geraet/bild.ts'
import { scanne } from '../geraet/scan.ts'
import { ansicht, type V } from './ansicht.ts'
import { Figur3D } from './figur3d.ts'
import { Rahmen } from './Rahmen.tsx'
import { FIGS } from './teile.tsx'
import { start, type Blatt, type Schirm, type U } from './zustand.ts'

const MAX_FRAGE = 6000
const fehlertext = (e: unknown): string => e instanceof KiFehler || e instanceof Error ? e.message : String(e)
const ZIEL: Record<Ziel, string> = { training: 'Training', woche: 'Wochentage', essen: 'Essen', scannen: 'Strichcode scannen', tellerfoto: 'Teller-Foto', gewicht: 'Gewicht', wochencheck: 'Wochen-Check', rezepte: 'Rezepte', erfolge: 'Erfolge', muskeln: 'Muskelansicht', cardio: 'Cardio', split: 'Split', einstellungen: 'Einstellungen', import: 'Plan mitbringen' }
/** Zustimmung zu dem, was der Coach zuletzt vorgeschlagen hat. */
const JA = /^(?:ja|jap|jo|ok(?:ay)?|gerne?|passt|einverstanden|mach(?:s| das| es| den plan)?|übernehmen|übernimm(?: ihn| das| es| den plan)?|los|bitte)(?:[\s,.!]+(?:ja|ok(?:ay)?|bitte|gerne?|genau|so|mach(?: das| es)?|übernehmen|übernimm(?: ihn| das| es| den plan)?|passt))*[\s.!]*$/i
type Reaktion = Omit<Nachricht, 'at' | 'me'>
export class App extends Component<{ jetzt?: () => number }, U> {
  jetzt = this.props.jetzt ?? Date.now
  d: Daten = leereDaten(new Date(this.jetzt()).getFullYear())
  state: U = start(tag(this.jetzt()))
  v: V = {}
  figur = new Figur3D(() => this.v.figStand, n => this.set({ msel: this.state.msel === n ? 0 : n }), () => this.set({ mErr: true }))
  private halt = (): void => { // Stoppuhr für gehaltene Übungen: läuft ab, piept, hakt ab. Bei zwei Seiten kommt die andere gleich danach
    const z = this.state.hz!, l = this.d.laufend, x = l?.plan[z.ex], e = this.d.einst; if (!l || !x || l.ex !== z.ex) return this.set({ hz: null })
    G.ton({ ton: e.tms.snd ? e.ton : -1, vib: e.tms.vib }).catch(() => {})
    if (UE[x.id]?.proSeite && z.s === 1) { this.say('Seite wechseln'); return this.set({ hz: { ...z, s: 2, end: this.jetzt() + 5000 + l.sets[z.ex][z.j].r * 1000 } }) }
    this.set({ hz: null }); if (!l.sets[z.ex][z.j].done) this.abhaken(z.j)
  }
  halten = (j: number): void => { const l = this.d.laufend!; if (this.state.hz) return this.set({ hz: null }); if (l.restEnd) this.pauseAb(0); this.set({ hz: { ex: l.ex, j, s: 1, end: this.jetzt() + 3000 + l.sets[l.ex][j].r * 1000 } }) }
  private takt = 0
  private toastAus = 0
  private schreibt = 0
  private offen = false
  private kette: Promise<unknown> = Promise.resolve()
  private hoerer: Hoerer | null = null
  private audio: HTMLAudioElement | null = null
  private lauf = 0 // zählt Gespräche und Diktate, damit alte Antworten nicht mehr sprechen
  private leser = new Leser()
  private weg: (() => void)[] = []
  private uhrLaeuft = false

  heute = (): string => tag(this.jetzt())
  jahr = (): number => new Date(this.jetzt()).getFullYear()
  set = (o: Partial<U>): void => this.setState(o as U)
  name = (id: string): string => uebName(id, this.d)
  modus = (): 'voll' | 'kurz' | 'reise' => { const m = this.d.heuteModus; return m && m.d === this.heute() ? m.m : this.d.reise ? 'reise' : this.d.kurz ? 'kurz' : 'voll' }
  umfeld = { d: () => this.d, buchen: (v: Daten['verbrauch']) => this.tu(d => { d.verbrauch = v }), jetzt: () => this.jetzt() }
  ziele = () => ziele(this.d.profil, aktuell(this.d), this.jahr(), this.d.kadj)

  /* ---------- Speichern ---------- */
  tu = (f: (d: Daten) => void, sofort = false): void => {
    const tage = this.d.tage.join(); f(this.d); if (this.d.tage.join() !== tage) this.d.tageAb = this.heute()
    this.offen = true; clearTimeout(this.schreibt)
    if (sofort) this.sichere(); else this.schreibt = window.setTimeout(this.sichere, 250)
    this.setState(s => ({ n: s.n + 1 }))
  }
  sichere = (): Promise<unknown> => {
    clearTimeout(this.schreibt)
    if (!this.offen || !this.state.bereit) return this.kette
    this.offen = false
    const text = JSON.stringify(this.d)
    return this.kette = this.kette.then(() => G.sichern({ text })).then(() => { if (this.state.speicherFehler) this.set({ speicherFehler: '' }) }, () => { this.offen = true; this.set({ speicherFehler: 'Speichern klappt gerade nicht. Gib bitte Speicherplatz frei, sonst gehen neue Einträge verloren.' }) })
  }
  say = (t: string): void => { clearTimeout(this.toastAus); this.set({ toast: t }); this.toastAus = window.setTimeout(() => this.set({ toast: '' }), 3200) }

  async componentDidMount(): Promise<void> {
    let text: string | undefined, alt: string | undefined, vorher = ''
    try { ({ text, alt } = await G.laden()) } catch { vorher = 'lesen' }
    const a = text ? pruefeDaten(text) : null, b = !a && alt ? pruefeDaten(alt) : null
    if (a || b) this.d = (a ?? b)!
    // Beide Stände unlesbar: nichts überschreiben, bevor die Person entschieden hat
    if (!a && !b && (text || alt || vorher)) return this.set({ vorher: 'Deine gespeicherten Daten lassen sich nicht lesen. Spiel ein Backup ein oder fang neu an.', bereit: false })
    const s: Partial<U> = { bereit: true, screen: this.d.profil.fertig ? this.d.lauf ? 'run' : 'today' : 'onboarding' }
    if (this.d.laufend) Object.assign(s, { screen: 'work' })
    await new Promise<void>(ok => this.setState(s as U, () => { ok(); if (b) { this.offen = true; this.sichere(); this.say('Der letzte Stand war beschädigt. Ich habe den davor geladen.') } }))
    const da = async (e: 'zurueck' | 'wieder', f: () => void) => { const h = await G.addListener(e, f); this.weg.push(() => h.remove()) }
    da('zurueck', this.zurueckTaste); da('wieder', this.wieder)
    const w = await G.addListener('waage', this.waageMeldung); this.weg.push(() => w.remove())
    document.addEventListener('visibilitychange', this.sicht); this.weg.push(() => document.removeEventListener('visibilitychange', this.sicht))
    this.takt = window.setInterval(this.tick, 500)
    if (this.d.einst.shareV === 1) { if (this.d.profil.fertig) this.schreib({ me: false, t: 'Neu: Ich sehe jetzt alle deine Daten, also Training, Ziele, Essen, Gewicht und den Gesundheits-Check. So kann ich besser planen. Einschränken kannst du das unter Einstellungen, KI, Denken.', tag: 'Hinweis der App' }); this.tu(d => { d.einst.shareV = 2 }, true) }
    this.schutz(); this.erinnern(); this.wieder(); await this.schluesselStand(); this.planFehlt()
  }
  componentWillUnmount(): void { clearInterval(this.takt); clearTimeout(this.toastAus); this.stille(); this.weg.forEach(f => f()) }
  componentDidUpdate(_: unknown, v: U): void {
    const s = this.state
    if (v.screen !== s.screen || v.step !== s.step || v.sub !== s.sub || v.setTab !== s.setTab) document.querySelectorAll('[data-rolle]').forEach(e => { e.scrollTop = 0 })
    if (s.screen === 'coach' && s.ct === 0 && v.n !== s.n && s.denkt !== v.denkt) document.querySelector('[data-ende]')?.scrollIntoView({ block: 'end' })
    this.figur.male()
  }
  sicht = (): void => { if (document.visibilityState === 'hidden') { this.sichere(); if (this.state.live) this.auflegen('') } }
  wieder = async (): Promise<void> => {
    const l = this.d.laufend
    if (l?.restEnd && l.restEnd > this.jetzt() - 6e5) { const { at } = await G.weckerStand({ id: 'pause' }).catch(() => ({ at: 0 })); if (at > l.restEnd) this.tu(d => { if (d.laufend) d.laufend.restEnd = at }) }
    if (this.d.einst.uhr) this.uhrLesen(false)
    this.set({ n: this.state.n + 1 })
  }
  private tick = (): void => {
    const s = this.state, l = this.d.laufend, t = this.jetzt()
    if (s.hz && t >= s.hz.end) return this.halt()
    if (l?.restEnd && t >= l.restEnd) {
      const t0 = l.restEnd, e = this.d.einst; this.tu(d => { if (d.laufend) d.laufend.restEnd = 0 })
      if (!e.tms.lock && t - t0 < 5000 && document.visibilityState === 'visible') G.ton({ ton: e.tms.snd ? e.ton : -1, vib: e.tms.vib }).catch(() => {})
      return
    }
    const kt = s.kt.filter(k => k.end > t), tag1 = this.heute()
    if (kt.length < s.kt.length) { this.say(s.kt.find(k => k.end <= t)!.l + ' ist fertig'); return this.set({ kt }) }
    if (s.live) this.setState(x => ({ ls: Math.floor((t - this.liveAb) / 1000), n: x.n + 1 }))
    else if (l?.restEnd || s.hz || kt.length || (this.d.lauf && s.screen === 'run')) this.setState(x => ({ n: x.n + 1 }))
    else if (tag1 !== this.tagJetzt) { this.tagJetzt = tag1; this.set({ tag: tag1, day: 6 }) }
  }
  private tagJetzt = this.heute()
  private liveAb = 0

  /* ---------- Wege ---------- */
  geh = (screen: Schirm, more: Partial<U> = {}): void => { this.stille(); this.set({ screen, sheet: null, addTo: null, live: false, tk: 'idle', ...more }) }
  zurueck = (): void => {
    const s = this.state
    if (s.sheet === 'waage') { G.waageStopp().catch(() => {}); return this.set({ sheet: null }) }
    if (s.sheet === 'recipes' && s.rec) return this.set({ rec: null })
    if (s.sheet === 'wahl' && s.wz) return this.set({ sheet: 'planimp', wz: null })
    if (s.sheet === 'wahl' && s.wt && s.info) return this.set({ sheet: 'ex', wt: null })
    if (s.sheet === 'planimp' && s.pi) return this.set({ sheet: null })
    if (s.sheet === 'newrec' && s.back) return this.set({ sheet: 'prep', back: false, addTo: null })
    if (s.sheet === 'newrec') return this.set({ sheet: 'recipes', rec: null, addTo: null })
    if (s.sheet === 'cook') return this.set({ sheet: 'recipes' })
    if (s.addTo && s.sheet) return this.set({ sheet: s.addTo === 'zut' ? 'recipes' : s.addTo === 'tag' ? 'eintrag' : 'newrec', addTo: null, edit: -1 })
    if (s.sheet) return this.set({ sheet: null, addTo: null, bk: { ...s.bk, p: '', p2: '', roh: '', f: '' } })
    if (s.screen === 'onboarding') return s.step ? this.set({ step: s.step - 1 }) : this.d.profil.fertig ? this.geh('settings') : undefined
    if (s.screen === 'talk') { this.stille(); return this.geh(s.from) }
    if (s.screen === 'check') { this.diktatAus(); return this.geh('coach', { ct: 1 }) }
    if (s.screen === 'run') return this.geh('today')
    if (s.screen === 'plan' && s.pe) return this.set({ pe: false, pz: [], auf: '' })
    if (s.screen === 'plan' && s.pv) return this.set({ pv: 0 })
    if (s.screen === 'stats' && s.sub) return this.set({ sub: 0 })
    this.geh('today')
  }
  zurueckTaste = (): void => { const s = this.state; if (!s.sheet && (s.screen === 'today' || (s.screen === 'onboarding' && !s.step && !this.d.profil.fertig))) { this.sichere(); G.hinaus() } else this.zurueck() }

  /* ---------- Einrichtung ---------- */
  startgewicht = (kg: number): void => this.tu(d => { d.profil.kg = kg })
  private planSchluessel = ''
  eingerichtet = (): void => {
    const erst = !this.d.profil.fertig, h = this.heute(), g = this.ziele(), alt = this.planSchluessel, neu = this.planKey(), anders = !erst && !planLeer(this.d) && this.planAnders()
    this.tu(d => {
      const p = d.profil
      if (g.ed && p.goal !== 3) p.goal = 3
      if (erst) { if (!d.gewicht.length && !g.ed) d.gewicht.push({ d: h, w: p.kg, at: this.jetzt(), src: 'hand' }); p.start = h; p.startKg = aktuell(d) }
      if (anders) { const ok = new Set(geeignet(p).map(u => u.id)); for (const e of EINHEITEN) d.plan[e] = d.plan[e].filter(x => ok.has(x.id)); d.vorschlag = null }
      if (!erst && alt && alt.split('#')[0] !== neu.split('#')[0]) { p.start = h; p.startKg = aktuell(d); d.kadj = 0; d.kadjAm = '' }
      p.fertig = true
    }, true)
    this.geh('today', { step: 0 }); this.erinnern(); this.schutz()
    if (erst) G.weckerErlaubt().catch(() => {})
    this.planSchluessel = ''
    if (!anders) this.planFehlt()
    else if (this.kiDa()) this.planBauen(this.d.planVon === 'hand' || this.d.planHand)
    else this.say('Übungen, die nicht mehr passen, sind aus dem Plan entfernt')
  }
  planAnders = (): boolean => !!this.planSchluessel && this.planSchluessel !== this.planKey()
  private planKey = () => { const p = this.d.profil; return `${p.goal},${p.wks}#${JSON.stringify([p.gear, p.dislikes, p.exp, p.dur, p.fokus, p.days, p.split])}` }
  neuEinrichten = (): void => { this.planSchluessel = this.planKey(); this.geh('onboarding', { step: 1 }) }

  /* ---------- Training ---------- */
  trainingStart = (e?: EinheitName): void => {
    if (this.d.laufend) return this.geh('work')
    if (this.ziele().lock) return this.say('Erst die ärztliche Freigabe bestätigen')
    const unit = e ?? this.state.unit ?? dran(this.d, this.heute()), modus = this.modus(), plan = heutigePlan(this.d, unit, modus), h = this.heute()
    if (!plan.length) return this.say('Für heute bleibt keine passende Übung übrig')
    const sets = plan.map(x => { const z = zielgewicht(x, this.d, h), v = verlauf(this.d.workouts, x.id), l = v[v.length - 1]?.sets; return Array.from({ length: x.s }, (_, j) => ({ w: z.w, r: (z.grund === 'gleich' || z.grund === 'ohne') && l?.[j] ? Math.max(x.lo, Math.min(x.hi, l[j].r + (inSek(x) ? 5 : 1))) : x.lo, done: false, rir: null })) })
    this.tu(d => { d.laufend = { unit, modus, start: this.jetzt(), ex: 0, plan, sets, warm: modus !== 'reise', restEnd: 0, px: {}, note: '' } }, true)
    this.geh('work', { rir: null }); this.wach(true)
  }
  wach = (an: boolean): void => { G.wach({ an }).catch(() => {}) }
  inEinheit = (f: (l: Laufend) => void): void => this.tu(d => { if (d.laufend) f(d.laufend) }, true)
  pause = (l: Laufend): number => this.d.einst.pm ? this.d.einst.restDef : PAUSE_S[l.plan[l.ex].art] + (l.px[l.ex] ?? 0)
  pauseAb = (sek: number): void => {
    const e = this.d.einst, l = this.d.laufend
    if (!l) return
    const at = this.jetzt() + sek * 1000, i = l.sets[l.ex].findIndex(s => !s.done), n = i >= 0 ? `${this.name(l.plan[l.ex].id)}, Satz ${i + 1}` : l.plan[l.ex + 1] ? this.name(l.plan[l.ex + 1].id) : 'Letzter Satz geschafft'
    this.inEinheit(x => { x.restEnd = sek > 0 ? at : 0 })
    if (sek <= 0) G.weckerWeg({ id: 'pause' }).catch(() => {})
    else if (e.tms.lock) G.wecker({ id: 'pause', at, titel: 'Pause vorbei', text: n, ton: e.tms.snd ? e.ton : -1, vib: e.tms.vib, knoepfe: true }).catch(() => this.say('Der Alarm bei gesperrtem Handy braucht die Berechtigung „Wecker“'))
  }
  abhaken = (j: number): void => {
    const l = this.d.laufend!, s = l.sets[l.ex][j]
    if (s.done) { this.inEinheit(x => { x.sets[x.ex][j].done = false; x.sets[x.ex][j].rir = null }); this.pauseAb(0); return this.set({ rir: null }) }
    this.inEinheit(x => { x.sets[x.ex][j].done = true; x.note = '' }); this.set({ rir: j }); this.pauseAb(this.pause(l))
  }
  reserve = (i: number): void => {
    const j = this.state.rir, l = this.d.laufend
    if (j === null || !l) return
    const x = l.plan[l.ex], st = leiter(x.id, this.d), inc = st.length, mehr = l.sets[l.ex].some((q, k) => k > j && !q.done), neu = (w: number) => i === 3 ? hoeher(w, st) : i === 0 ? tiefer(w, st) : w, offen = l.sets[l.ex].filter((q, k) => k > j && !q.done), ab = offen.length ? neu(offen[0].w) : 0, d = inc && offen.length ? ab - offen[0].w : 0, laenger = i === 0 && mehr && !this.d.einst.pm && !l.px[l.ex], kg = de(ab, 2) + ' kg'
    this.inEinheit(o => {
      o.sets[o.ex][j].rir = [0, 2, 3, 4][i]
      o.sets[o.ex].forEach((q, k) => { if (k > j && !q.done) q.w = inc ? neu(q.w) : q.w })
      if (laenger) { o.px[o.ex] = 30 }
      o.note = d && mehr ? (d > 0 ? `Das war leicht. Die nächsten Sätze: ${kg}.` : `Das war am Limit. Die nächsten Sätze: ${kg}${laenger ? ' und 30 Sekunden mehr Pause.' : '.'}`) : !inc ? (i === 3 ? inSek(x) ? 'Das war leicht. Halte beim nächsten Satz 5 Sekunden länger.' : 'Das war leicht. Mach die nächsten Wiederholungen langsamer.' : 'Passt. Weiter so.') : i === 3 ? 'Das war leicht. Beim nächsten Mal wird es schwerer.' : i === 0 ? 'Das war am Limit. Gut, dass es der letzte Satz war.' : 'Passt genau. Das Gewicht bleibt.'
    })
    if (laenger && l.restEnd) this.pauseAb((l.restEnd - this.jetzt()) / 1000 + 30)
    this.set({ rir: null })
    // Übung geschafft: gleich zur nächsten mit offenen Sätzen
    const q = this.d.laufend!
    if (!q.sets[q.ex].every(x => x.done)) return
    const n = [...q.plan.keys()].map(k => (q.ex + 1 + k) % q.plan.length).find(k => q.sets[k].some(x => !x.done))
    if (n === undefined) return
    if (q.note) this.say(q.note)
    this.inEinheit(o => { o.ex = n; o.note = '' }); this.set({ ed: null }); document.querySelectorAll('[data-rolle]').forEach(e => { e.scrollTop = 0 })
  }
  /** Gerät besetzt: Diese Übung kommt nach der nächsten offenen dran. */
  besetzt = (): void => {
    const l = this.d.laufend; if (!l || l.ex >= l.plan.length - 1 || l.sets[l.ex].some(s => s.done)) return
    this.inEinheit(o => { const i = o.ex, t = <T,>(x: T[]) => { [x[i], x[i + 1]] = [x[i + 1], x[i]] }; t(o.plan); t(o.sets); o.px = {}; o.note = '' })
    this.set({ ed: null, rir: null }); this.say('Kommt danach dran')
  }
  /** neu leer: die naheliegende Alternative. ziel: aus der Bearbeitung heraus, ohne offenes Übungsblatt. */
  tausche = (neu = '', i: U['wt'] = this.state.info): void => {
    if (!i) return
    const p = this.d.profil, reihe = i.work ? this.d.laufend!.plan : this.d.plan[i.e!], u = neu ? UE[neu] : alternative(i.x.id, p, reihe.map(x => x.id), this.d.off)
    if (!u || reihe.some(x => x.id === u.id)) return
    const n: Slot = { ...neuerSlot(u, p), s: i.x.s }, lo = n.lo
    if (i.work) this.inEinheit(l => { const w = zielgewicht(n, this.d, this.heute()).w; l.plan[i.i] = n; l.sets[i.i] = l.sets[i.i].map(() => ({ w, r: lo, done: false, rir: null })) })
    else this.planTu(d => { d.plan[i.e!] = d.plan[i.e!].map(x => x.id === i.x.id ? { ...n, s: x.s } : x) })
    this.set({ sheet: null }); this.say('Getauscht gegen ' + u.n + (i.work ? ', nur für heute' : ''))
  }
  fertigTrainiert = (): void => {
    const l = this.d.laufend
    if (!l) return
    const alle = l.sets.flat(), done = alle.filter(s => s.done), h = tag(l.start), neu: string[] = []
    this.tu(d => {
      if (done.length) {
        d.workouts.push({ d: h, start: l.start, end: this.jetzt(), unit: l.unit, modus: l.modus, entries: l.plan.map((x, i) => ({ id: x.id, ...(x.v === undefined ? {} : { v: x.v }), sets: l.sets[i].filter(s => s.done) })).filter(e => e.sets.length) })
        if (l.unit === d.naechste) d.naechste = danach(d.plan, l.unit)
        // Kleines macht die App selbst, protokolliert und rückgängig
        for (const x of l.plan) {
          if (!d.workouts[d.workouts.length - 1].entries.some(e => e.id === x.id)) continue
          delete d.fest[x.id]
          const z = zielgewicht(x, d, this.heute())
          if ((z.grund === 'hoch' || z.grund === 'runter') && z.w !== z.alt) { const t = `${this.name(x.id)}: ${de(z.alt, 1)} auf ${de(z.w, 1)} kg.`; d.anpassungen.unshift({ at: this.jetzt() + neu.length, t: t + ' ' + z.text, id: x.id, altW: z.alt, neuW: z.w }); neu.push(t) }
        }
        d.anpassungen = d.anpassungen.slice(0, 60)
        // Großes nur als Vorschlag
        const neuer = tauschVorschlag(d, this.heute())
        if (neuer) { d.vorschlag = neuer; d.tauschAm = this.heute() }
        d.heuteModus = null
      }
      d.laufend = null
    }, true)
    G.weckerWeg({ id: 'pause' }).catch(() => {}); this.wach(false)
    if (done.length && auswertungFaellig(this.d, this.heute()) && !faellig(this.d, this.heute())) this.auswerten()
    if (!done.length) { this.geh('today'); return this.say('Kein Satz abgehakt, nichts gespeichert') }
    this.set({ screen: 'done', sheet: null, rir: null, unit: null, fertig: { unit: l.unit, done: done.length, all: alle.length, kg: done.reduce((q, x) => q + x.w * x.r, 0), text: neu.length ? 'Nächstes Mal: ' + neu.join(' ') : done.length === alle.length ? 'Alle Sätze geschafft. Die App steigert, sobald du überall die obere Wiederholungszahl erreichst.' : 'Offene Sätze zählen nicht als Rückschritt. Die Gewichte bleiben gleich.' } })
    if (this.d.einst.rd === 2 && this.d.einst.rm.on && faellig(this.d, this.heute())) G.erinnern({ at: [this.jetzt() + 15 * 6e4, ...(this.d.einst.rm.again ? [this.jetzt() + 24 * 36e5] : [])], titel: 'Zeit für deinen Wochen-Check', text: 'Keine zwei Minuten, dann steht deine nächste Woche.' }).catch(() => {})
  }
  rueckgaengig = (at: number, id: string): void => { const a = this.d.anpassungen.find(x => x.at === at); if (a?.zurueck) { const { e, x } = a.zurueck; this.tu(d => { d.plan[e] = d.plan[e].map(q => q.id === x.id ? x : q); d.anpassungen = d.anpassungen.filter(q => q.at !== at) }, true); return this.say(this.name(id) + ' ist wieder wie vorher') } if (!a || a.altW === undefined) return; this.tu(d => { d.fest[id] = { w: a.altW!, n: verlauf(d.workouts, id).length }; d.anpassungen = d.anpassungen.filter(x => x.at !== at) }, true); this.say(this.name(id) + ' wieder auf ' + de(a.altW, 1) + ' kg') }

  /* ---------- Plan ---------- */
  kiDa = (): boolean => this.state.keys.or && frei(this.d, 'T') > 0
  /** Noch kein Plan, aber ein Schlüssel: Der Coach legt von selbst los. */
  planFehlt = (): void => { if (this.d.profil.fertig && planLeer(this.d) && this.d.planVon !== 'hand' && !this.ziele().lock && this.kiDa()) this.planBauen(false) }
  /** Der Coach baut den Plan. Klappt es nicht, bleibt alles, wie es ist, und die Person entscheidet. */
  planBauen = async (vorschlag: boolean, block = false): Promise<void> => {
    if (this.state.planL) return
    if (this.ziele().lock) return this.say('Erst die ärztliche Freigabe bestätigen')
    if (!this.state.keys.or) return this.keyAuf()
    this.set({ planL: true, planF: '' })
    try {
      const r = await kiPlan(this.umfeld, block), h = this.heute(), grund = r.grund || 'Aus deinen Angaben und deinem Verlauf gebaut.'
      this.tu(d => { if (vorschlag) d.vorschlag = { typ: 'plan', plan: r.plan, titel: r.titel, grund }; else { this.merkePlan(d); d.plan = r.plan; d.planTitel = r.titel; this.tageNeu(d); d.naechste = belegt(r.plan)[0]; d.planVon = 'ki'; d.planGrund = grund; d.kiPlanAm = h; d.vorschlag = null } }, true)
      this.say(vorschlag ? 'Der Vorschlag liegt beim Coach' : 'Dein Coach hat deinen Plan erstellt')
    } catch (e) { this.set({ planF: fehlertext(e) }) }
    this.set({ planL: false })
  }
  /** Etappe geschafft: Der Coach schlägt den nächsten Block vor. Er gilt erst nach dem OK. */
  blockWeiter = async (): Promise<void> => {
    const h = this.heute()
    if (this.state.planL || !this.kiDa() || this.ziele().lock || !blockFaellig(this.d, h)) return
    await this.planBauen(true, true)
    if (this.d.vorschlag?.typ !== 'plan') return
    this.tu(d => { d.blockAm = h }, true)
    this.schreib({ me: false, t: 'Deine Etappe ist geschafft. Ich habe dir den nächsten Block gebaut. Schau ihn dir im Coach-Bereich an und nimm ihn an, wenn er passt. Willst du ein anderes Ziel, ändere es vorher unter Profil.', tag: 'Aus deinen Daten' })
  }
  /** Die Mahlzeit, die um diese Zeit am wahrscheinlichsten ist. */
  mahlzeit = (): MahlzeitName => { const t = new Date(this.jetzt()), h = t.getHours() + t.getMinutes() / 60; return h < 4 || h >= 21.5 ? 'Snacks' : h < 10.5 ? 'Frühstück' : h < 14.5 ? 'Mittagessen' : h < 17 ? 'Snacks' : 'Abendessen' }
  keyAuf = (): Promise<void> => this.schluessel('or')
  planNeu = (): void => {
    if (this.ziele().lock) return this.say('Erst die ärztliche Freigabe bestätigen')
    if (!this.state.keys.or) return this.set({ sheet: 'frage', fr: { titel: 'Plan neu erstellen', cta: 'Schlüssel eintragen', t: 'Dafür braucht dein Coach den OpenRouter-Schlüssel. Ohne ihn änderst du den Plan von Hand: Tippe eine Übung an oder füge eine hinzu.', ja: () => { this.set({ sheet: null }); this.keyAuf() } } })
    this.set({ sheet: 'frage', fr: { titel: 'Plan neu erstellen', cta: 'Vorschlag erstellen', t: `Dein Coach baut den Plan neu, aus deinen Angaben und dem Verlauf. Split: ${SPLITS[splitVon(this.d.profil) - 1].t}. Die App prüft jede Übung. Dein Plan ändert sich erst, wenn du den Vorschlag annimmst.`, ja: () => { this.geh('coach', { ct: 0 }); this.planBauen(true) } } })
  }
  planVorlage = (): void => { this.tu(d => { this.merkePlan(d); d.plan = baueplan(d.profil, new Set(d.workouts.flatMap(w => w.entries.map(e => e.id)))); d.planTitel = titelVon(d.profil); this.tageNeu(d); d.naechste = 'A'; d.planVon = 'regel'; d.planGrund = '' }, true); this.set({ planF: '' }); this.geh('plan', { pv: 0 }); this.say('Vorlage geladen. Tippe eine Übung an, um sie zu ändern.') }
  /** Jede Planänderung von Hand läuft hier durch: merkt sich den Stand fürs Rückgängig und hält die nächste Einheit gültig. */
  /** Alles, was zum Plan gehört, als ein Stück zum Vergleichen und Zurückholen. */
  stand = (): string => { const d = this.d; return JSON.stringify([d.plan, d.planTitel, d.tage, d.cardioPlan, d.heuteModus]) }
  private standSetzen = (x: string): void => this.tu(d => { [d.plan, d.planTitel, d.tage, d.cardioPlan, d.heuteModus] = JSON.parse(x) as [Daten['plan'], Daten['planTitel'], Daten['tage'], CardioTag[], Daten['heuteModus']]; if (!d.plan[d.naechste].length) d.naechste = belegt(d.plan)[0] ?? 'A' }, true)
  /** Neuer Plan, gleiche Wochentage: Die Einheiten verteilen sich neu auf die gewohnten Tage. */
  private tageNeu = (d: Daten): void => { if (d.tage.some(Boolean)) d.tage = verteileReihum(belegt(d.plan), d.profil.days, d.tage, d.cardioPlan) }
  planTu = (f: (d: Daten) => void): void => {
    const alt = this.stand()
    this.tu(d => { f(d); saubereTage(d); if (!d.plan[d.naechste].length && !planLeer(d)) d.naechste = danach(d.plan, d.naechste) }, true)
    if (this.stand() === alt) return
    this.tu(d => { d.planHand = true }, true); this.set({ pz: [...this.state.pz, alt].slice(-30) })
  }
  planZurueck = (): void => { const l = this.state.pz, x = l[l.length - 1]; if (!x) return; this.standSetzen(x); this.set({ pz: l.slice(0, -1), unit: null }) }
  /** Bevor ein ganzer Plan ersetzt wird: den alten behalten. */
  private merkePlan = (d: Daten): void => { if (!planLeer(d)) d.planAlt = { plan: d.plan, planTitel: d.planTitel, planVon: d.planVon, planGrund: d.planGrund, planHand: d.planHand, tage: d.tage, cardioPlan: d.cardioPlan }; d.planHand = false }
  planVorher = (): void => {
    if (!this.d.planAlt) return
    this.tu(d => { const a = d.planAlt!; d.planAlt = { plan: d.plan, planTitel: d.planTitel, planVon: d.planVon, planGrund: d.planGrund, planHand: d.planHand, tage: d.tage, cardioPlan: d.cardioPlan }; Object.assign(d, { tage: [], cardioPlan: [], ...a }); if (!d.plan[d.naechste].length) d.naechste = danach(d.plan, d.naechste) }, true)
    this.set({ pz: [], unit: null }); this.say('Dein voriger Plan gilt wieder')
  }
  /* Plan mitbringen */
  planHolen = (): void => { if (this.ziele().lock) return this.say('Erst die ärztliche Freigabe bestätigen'); this.set({ sheet: 'planimp', pi: null, piT: '', piF: '', piL: false }) }
  planAusVerlauf = (): void => { const f = ausVerlauf(this.d); if (f) this.set({ sheet: 'planimp', pi: f, piF: '' }); else this.set({ piF: 'In deinen übernommenen Trainings finde ich keine Einheiten mit festem Namen. Nimm Screenshots oder Text.' }) }
  planAusText = (): void => { const f = ausText(this.state.piT, this.d.profil); this.set(f ? { pi: f, piF: '' } : { piF: 'Darin erkenne ich keine Übungen. Schreib eine Übung je Zeile, zum Beispiel „Bankdrücken 3x8-12“.' }) }
  planAusBildern = async (da?: string[]): Promise<void> => {
    if (this.state.piL) return
    if (!this.state.keys.or) { this.set({ sheet: 'planimp', piF: 'Um Bilder zu lesen, braucht die App deinen OpenRouter-Schlüssel. Du gibst ihn unter Einstellungen, KI ein. Text und Hevy-Trainings gehen ohne.' }); return }
    try {
      const b = da ?? await this.bilderWahl(6); if (!b.length) return
      this.set({ sheet: 'planimp', pi: null, piL: true, piF: '', anh: [] })
      const f = await liesPlan(this.umfeld, b)
      this.set(f ? { piL: false, pi: f } : { piL: false, piF: 'Auf den Bildern erkenne ich keinen Trainingsplan. Am besten klappt es mit der geöffneten Routine, auf der Übungen und Sätze stehen.' })
    } catch (e) { this.set({ piL: false, piF: fehlertext(e) }) }
  }
  planUebernehmen = (): void => {
    const f = this.state.pi; if (!f) return
    const x = alsAktion(f, this.d.profil); if (planLeer(x)) return this.say('Wähle mindestens eine Einheit mit Übungen')
    if (this.ausfuehren(x, true)) this.geh('plan', { kind: 0, pv: 0, pe: false, unit: null, pi: null, planF: '' })
  }
  /** Regeln zuerst, dann das Urteil des Coachs. fremd: ein Plan aus der Vorschau, der noch nicht gilt. */
  planBewerten = async (fremd?: PlanFund): Promise<void> => {
    if (this.belegt || this.state.denkt) return
    const plan = fremd ? alsPlan(fremd, this.d.profil).plan : this.d.plan, u = beurteile(plan, this.d.profil)
    if (planLeer({ plan })) return this.say('Da ist noch kein Plan')
    this.geh('coach', { ct: 0 }); this.belegt = true
    this.schreib({ me: true, t: fremd ? 'Bewerte bitte den Plan, den ich mitgebracht habe.' : 'Bewerte bitte meinen Trainingsplan.' }); this.set({ denkt: true })
    const fest = [...u.gut, ...u.offen].join(' ')
    this.schreib({ me: false, t: fest, tag: 'Nach den Regeln der App, 6 bis 20 Sätze pro Muskel und Woche' })
    if (this.kiDa()) try {
      const r = await fragCoach(this.umfeld, 'Bewerte den Trainingsplan in DATEN: Was passt zu meinem Ziel, was fehlt, was würdest du als Erstes ändern?', [], false, { plan: fremd ? Object.fromEntries(belegt(plan).map(e => [e, plan[e].map(x => ({ id: x.id, name: this.name(x.id), ausfuehrung: variante(x.id, x.v)?.n, saetze: x.s, wdh: wdhT(x, ' bis ') }))])) : undefined, pruefung: u, nochNichtUebernommen: !!fremd })
      this.schreib({ me: false, t: r.text, src: r.src, tag: r.tag, akt: fremd ? null : r.akt })
    } catch (e) { this.schreib({ me: false, t: fehlertext(e), tag: '' }) }
    this.belegt = false; this.set({ denkt: false })
  }
  planSelbst = (): void => { this.tu(d => { if (planLeer(d)) { d.planTitel = titelVon(d.profil); d.planVon = 'hand'; d.planGrund = '' } }, true); this.geh('plan', { kind: 0, pv: 0, sheet: 'wahl', wt: null, wz: null, wq: '' }) }
  /** Split übernehmen. Der Coach und die Vorlage füllen ihn, oder die Person selbst. Der alte Plan bleibt zurückholbar. */
  splitNehmen = (n: number, tage: number, wie: 'ki' | 'vorlage' | 'leer'): void => {
    if (this.ziele().lock) return this.say('Erst die ärztliche Freigabe bestätigen')
    this.tu(d => { d.profil.days = tage; d.profil.split = n === empfehlung({ days: tage, exp: d.profil.exp }).n ? 0 : n }, true)
    this.set({ unit: null, pz: [] })
    if (wie === 'vorlage') return this.planVorlage()
    if (wie === 'ki') { const da = !planLeer(this.d); if (da) this.geh('coach', { ct: 0 }); else this.set({ sheet: null }); void this.planBauen(da); return }
    this.tu(d => { this.merkePlan(d); d.plan = leererPlan(); d.planTitel = titelVon(d.profil); d.planVon = 'hand'; d.planGrund = ''; d.naechste = 'A'; d.tage = [] }, true)
    this.geh('plan', { kind: 0, pv: 0, pe: true })
  }
  splitFragen = (n: number, tage: number): void => { const e = empfehlung({ days: tage, exp: this.d.profil.exp }).n; this.geh('coach', { ct: 0 }); void this.frag(`Ich trainiere ${tage} Tage pro Woche. ${n === e ? `Warum rätst du mir zu ${SPLITS[e - 1].t}?` : `Ist ${SPLITS[n - 1].t} besser für mich als ${SPLITS[e - 1].t}?`}`, []) }
  einheitDazu = (): void => { const n = EINHEITEN.find(e => !this.d.plan[e].length && !this.d.planTitel[e]); if (!n) return; this.planTu(d => { d.planTitel[n] = 'Eigene Einheit' }); this.set({ unit: n }) }
  einheitWeg = (e: EinheitName): void => { this.planTu(d => { const l = EINHEITEN.filter(x => x !== e), p = leererPlan(), t: Daten['planTitel'] = {}; l.forEach((x, i) => { p[EINHEITEN[i]] = d.plan[x]; if (d.planTitel[x]) t[EINHEITEN[i]] = d.planTitel[x] }); if (d.naechste > e) d.naechste = EINHEITEN[EINHEITEN.indexOf(d.naechste) - 1]; d.tage = d.tage.map(x => x && x !== e ? EINHEITEN[l.indexOf(x)] : ''); d.plan = p; d.planTitel = t }); this.set({ unit: null }) }
  uebungDazu = (e: EinheitName, id: string): void => {
    const x = neuerSlot(UE[id], this.d.profil)
    this.planTu(d => { if (planLeer(d)) { d.planVon = 'hand'; d.planGrund = ''; if (!Object.keys(d.planTitel).length) d.planTitel = titelVon(d.profil) } d.plan[e] = [...d.plan[e], x] })
    if (this.state.pe) return this.set({ sheet: null, planF: '' })
    this.set({ sheet: 'ex', info: { x, e, i: this.d.plan[e].length - 1, work: false }, vid: true, planF: '' })
  }
  uebungWeg = (e: EinheitName, id: string): void => { this.planTu(d => { d.plan[e] = d.plan[e].filter(x => x.id !== id) }); this.set({ sheet: null }); this.say(this.name(id) + ' entfernt') }
  uebungSchieben = (e: EinheitName, id: string, um: number): void => this.planTu(d => { const l = [...d.plan[e]], i = l.findIndex(x => x.id === id), z = i + um; if (i < 0 || z < 0 || z >= l.length) return; [l[i], l[z]] = [l[z], l[i]]; d.plan[e] = l })
  saetze = (e: EinheitName, id: string, s: number): void => this.planTu(d => { d.plan[e] = d.plan[e].map(x => x.id === id ? { ...x, s: Math.max(1, Math.min(5, s)) } : x) })
  /** Ändert die offene Übung: im Plan dauerhaft, im laufenden Training und in der Reiseversion nur dort. */
  /** Gewichtsstufen: Kurzhanteln gelten fürs ganze Studio, alles andere nur für diese Übung. Offene Sätze ziehen mit. */
  stufe = (id: string, s: string): void => {
    this.tu(d => {
      const k = art(id) === 'hantel' ? 'hantel' : id
      if (s) d.stufen[k] = s; else delete d.stufen[k]
      d.laufend?.plan.forEach((x, i) => { if (x.id !== id && !(k === 'hantel' && art(x.id) === 'hantel')) return; const l = leiter(x.id, d); if (l.length) d.laufend!.sets[i].forEach(q => { if (!q.done) q.w = passend(q.w, l) }) })
    }, true)
  }
  uebungAendern = (o: Partial<Slot>): void => {
    const i = this.state.info
    if (!i) return
    if (o.v !== undefined) o = { ...o, g: undefined } // die Begründung galt der alten Ausführung
    const x = { ...i.x, ...o }
    if (i.work) this.inEinheit(l => {
      const alt = l.plan[i.i]; if (!alt) return
      l.plan[i.i] = { ...alt, ...o }
      if (o.v !== undefined && !l.sets[i.i].some(q => q.done)) { const w = zielgewicht(l.plan[i.i], this.d, this.heute()).w; l.sets[i.i] = l.sets[i.i].map(q => ({ ...q, w })) }
    })
    else if (i.e) this.planTu(d => { d.plan[i.e!] = d.plan[i.e!].map(q => q.id === x.id ? { ...q, ...o } : q) })
    this.set({ info: { ...i, x } })
  }
  aktTitel = (a: Aktion): string => {
    switch (a.typ) {
      case 'tausch': return `${this.name(a.neu)}${a.v ? ` (${variante(a.neu, a.v)?.n})` : ''} statt ${this.name(a.alt)} in Einheit ${a.einheit}`
      case 'saetze': return `${this.name(a.id)}: ${a.s} Sätze in Einheit ${a.einheit}`
      case 'wdh': return `${this.name(a.id)}: ${a.lo === a.hi ? a.lo : a.lo + ' bis ' + a.hi} ${UE[a.id]?.sek ? 'Sekunden' : 'Wiederholungen'} in Einheit ${a.einheit}`
      case 'ausfuehrung': return `${this.name(a.id)}: ${variante(a.id, a.v)?.n} in Einheit ${a.einheit}`
      case 'dazu': return `${this.name(a.id)} dazu, ${a.s} × ${wdhT(a)}, in Einheit ${a.einheit}`
      case 'weg': return `${this.name(a.id)} raus aus Einheit ${a.einheit}`
      case 'platz': return `${this.name(a.id)} auf Platz ${a.platz} in Einheit ${a.einheit}`
      case 'tag': return `Einheit ${a.einheit} ${a.tag < 0 ? 'ohne festen Tag' : 'am ' + TAGE[a.tag]}`
      case 'cardio': return a.c.hi ? `Cardio am ${TAGE[a.c.t]}: ${cardioText(a.c)}` : `Kein Cardio mehr am ${TAGE[a.c.t]}`
      case 'planen': return 'Neuen Plan vom Coach bauen lassen'
      case 'zeig': return ZIEL[a.ziel] + ' öffnen'
      case 'paket': return a.l.map(this.aktTitel).join('. ')
      case 'kurz': return 'Heute die Kurzversion'
      case 'reise': return 'Heute die Reiseversion'
      case 'kalorien': return `Kalorienziel ${a.delta > 0 ? '+' : '−'}${Math.abs(a.delta)} kcal`
      case 'rezepte': return 'Passende Rezepte zeigen'
      case 'plan': return belegt(a.plan).map(e => `${e}: ${a.plan[e].map(x => this.name(x.id)).join(', ')}`).join('. ')
    }
  }
  /** auftrag: Die Person will genau das, getippt oder gesagt. Dann hält nur noch Schmerz, Sperre oder Unsinn auf. */
  ausfuehren = (a: Aktion, auftrag = false, leise = false): boolean => {
    if (a.typ === 'rezepte') { this.geh('food', { sheet: 'recipes', rec: null, rt: 1, tag: this.heute() }); return true }
    const u = pruefeAktion(a, this.d, this.jahr(), auftrag); if (!u.ok) { if (!leise) this.say(u.warum); return false }
    if (a.typ === 'zeig') { this.zeig(a.ziel); return true }
    if (a.typ === 'planen') { this.geh('coach', { ct: 0 }); void this.planBauen(!planLeer(this.d)); return true }
    const h = this.heute(), alt = this.stand()
    this.tu(d => {
      if (a.typ !== 'plan') return wende(d, a, h)
      if (d.profil.start && abstand(d.profil.start, h) >= d.profil.wks * 7) { d.bloecke++; d.profil.start = h; d.profil.startKg = aktuell(d) }
      this.merkePlan(d); d.plan = a.plan; d.planTitel = a.titel ?? titelVon(d.profil); d.naechste = belegt(a.plan)[0] ?? 'A'; d.kiPlanAm = h; d.planVon = a.hand ? 'hand' : 'ki'; d.planGrund = a.grund; d.heuteModus = null
      if (d.vorschlag && d.vorschlag.typ !== 'kalorien') d.vorschlag = null
      if (a.eigen?.length) { d.eigeneUeb = [...d.eigeneUeb.filter(x => !a.eigen!.some(y => y.id === x.id)), ...a.eigen]; stelleBereit(d.eigeneUeb) }
      for (const m of d.chat) if (m.akt?.typ === 'plan') m.akt = null // Vorschläge im Chat sind damit erledigt oder überholt
      for (const g of a.gear ?? []) d.profil.gear[g] = true
      if (a.hand) { d.tage = a.tage ?? []; d.cardioPlan = a.cardio ?? []; d.profil.days = Math.max(2, Math.min(6, d.tage.filter(Boolean).length || d.profil.days)) } else this.tageNeu(d)
    }, true)
    this.set({ ...(a.typ === 'plan' ? { unit: null, tw: null } : {}), ...(this.stand() !== alt ? { pz: a.typ === 'plan' ? [] : [...this.state.pz, alt].slice(-30) } : {}) })
    if (auftrag && a.typ !== 'plan' && a.typ !== 'kurz' && a.typ !== 'reise' && a.typ !== 'kalorien') this.tu(d => { d.planHand = true }, true)
    if (!leise) this.say(a.typ === 'plan' ? a.gear?.length ? 'Dein Plan steht. Die nötigen Geräte habe ich ergänzt.' : a.hand ? 'Dein Plan steht' : 'Dein neuer Plan steht' : a.typ === 'kurz' || a.typ === 'reise' ? 'Für heute eingestellt' : 'Übernommen'); return true
  }
  /** Bereich der App öffnen, wenn jemand den Coach fragt, wo etwas ist. */
  zeig = (z: Ziel): void => {
    const h = this.heute(), essen = { tag: h, meal: this.mahlzeit(), rec: null, addTo: null, edit: -1 }
    if (z === 'training') this.geh('plan'); else if (z === 'woche') this.geh('plan', { sheet: 'woche' }); else if (z === 'cardio') this.geh('plan', { kind: 1 }); else if (z === 'muskeln') this.geh('plan', { kind: 0, pv: 1 }); else if (z === 'split') this.geh('plan', { sheet: 'split', sp: null, sd: null })
    else if (z === 'essen') this.geh('food', essen); else if (z === 'scannen') this.geh('food', { ...essen, sheet: 'scan' }); else if (z === 'tellerfoto') this.geh('food', { ...essen, sheet: 'photo', bild: '', foto: null, fotoIt: [], fotoL: '' }); else if (z === 'rezepte') this.geh('food', { ...essen, sheet: 'recipes', rt: 1 })
    else if (z === 'gewicht') { this.geh('today'); this.gewichtAuf() } else if (z === 'wochencheck') this.geh('coach', { ct: 1 }); else if (z === 'erfolge') this.geh('stats', { sub: 0 }); else if (z === 'einstellungen') this.geh('settings'); else { this.geh('plan'); this.planHolen() }
  }

  /* ---------- Cardio ---------- */
  laufZeit = (): number => { const l = this.d.lauf; return l ? Math.max(0, Math.floor(((l.seit || this.jetzt()) - l.start - l.pause) / 1000)) : 0 }
  laufStart = (plan?: CardioTag): void => { if (this.ziele().lock) return; if (this.d.lauf) return this.geh('run'); const s = this.state; this.tu(d => { d.lauf = plan ? { dev: plan.dev, sty: 1, min: plan.auf + plan.lo + plan.ab, plan: { ...plan }, start: this.jetzt(), pause: 0, seit: 0 } : { dev: d.einst.dev, sty: s.sty, min: s.cmin, start: this.jetzt(), pause: 0, seit: 0 } }, true); this.wach(true); this.geh('run') }
  laufEnde = (r: string): void => {
    const l = this.d.lauf
    if (!l) return
    const m = Math.round(Math.min(this.laufZeit(), 6 * 3600) / 60), d1 = tag(l.start)
    this.tu(d => { if (m > 0) d.cardio.push({ d: d1, at: l.start, dev: DEV[l.dev], m, r }); d.lauf = null }, true); this.wach(false)
    if (m > 0) { this.geh('stats', { sub: 2 }); this.say(m + ' min gespeichert') } else { this.geh('today'); this.say('Unter einer Minute, nicht gespeichert') }
  }

  /* ---------- Gewicht, Waage, Uhr ---------- */
  gewichtAuf = (): void => { const w = this.d.gewicht.find(x => x.d === this.heute())?.w ?? aktuell(this.d); this.set({ sheet: 'gewicht', gw: de(w, 1) }) }
  wiege = (w: number, src: 'hand' | 'waage'): void => {
    if (!(w >= 30 && w <= 300)) return this.say('Bitte ein Gewicht zwischen 30 und 300 kg')
    const h = this.heute(); this.tu(d => { d.gewicht = d.gewicht.filter(x => x.d !== h); d.gewicht.push({ d: h, w: Math.round(w * 100) / 100, at: this.jetzt(), src }) }, true)
    this.set({ sheet: null }); this.say(de(w, 1) + ' kg gespeichert')
  }
  waageAuf = (): void => this.set({ sheet: 'waage', waage: { s: 'neu', kg: null, t: 'Stell die Runstar R5 auf einen harten Boden, schalte Bluetooth ein und tippe auf „Messung starten“. Dann barfuß drauf und still stehen. Die Hersteller-App muss geschlossen sein.' } })
  waageStart = async (): Promise<void> => {
    const p = this.d.profil; this.leser = new Leser(); this.set({ waage: { s: 'sucht', kg: null, t: 'Ich suche die Waage. Stell dich jetzt drauf, damit sie aufwacht.' } })
    try { await G.waageStart({ namen: NAMEN, befehle: waageBefehle(!p.sex, this.jahr() - p.jahr, p.cm, new Date(this.jetzt())) }) } catch (e) { this.set({ waage: { s: 'neu', kg: null, t: fehlertext(e) } }) }
  }
  waageMeldung = (m: { art: string; hex?: string; text?: string }): void => {
    const w = this.state.waage
    if (this.state.sheet !== 'waage' || w.s === 'frage' || w.s === 'ende') return
    if (m.art === 'verbunden') return this.set({ waage: { ...w, t: 'Verbunden. Bleib ruhig stehen.' } })
    if (m.art === 'fehler') return this.set({ waage: { s: 'neu', kg: null, t: m.text || 'Die Waage hat sich nicht gemeldet.' } })
    if (m.art !== 'daten' || !m.hex) return
    const x = this.leser.lies(m.hex)
    if (!x) return
    if (!x.fertig) return this.set({ waage: { ...w, kg: x.kg } })
    G.waageStopp().catch(() => {})
    const t = trend(this.d.gewicht), l = t.length ? t[t.length - 1] : null
    if (l && abstand(l.d, this.heute()) <= 30 && meins(x.kg, l.w)) { this.set({ waage: { s: 'ende', kg: x.kg, t: '' } }); return this.wiege(x.kg, 'waage') }
    this.set({ waage: { s: 'frage', kg: x.kg, t: 'Das weicht von deinem letzten Wert ab. Ist die Messung von dir?' } })
  }
  uhrLesen = async (laut: boolean): Promise<void> => {
    if (this.uhrLaeuft) return
    this.uhrLaeuft = true
    try {
      const r = await G.uhr({ seit: plus(this.heute(), -35) }); this.set({ uhr: r.da && r.erlaubt })
      if (!r.da) { if (laut) this.say('Auf diesem Handy fehlt Health Connect') } else if (!r.erlaubt) { if (laut) this.say('Ohne deine Freigabe in Health Connect geht es nicht') } else {
        this.tu(d => { d.einst.uhr = true; for (const x of r.tage) { if (x.schlaf && x.schlaf > 1 && x.schlaf < 20) d.schlaf[x.d] = Math.round(x.schlaf * 4) / 4; if (x.rhr || x.hrv) d.vitals[x.d] = { ...(x.rhr ? { rhr: Math.round(x.rhr) } : {}), ...(x.hrv ? { hrv: Math.round(x.hrv) } : {}) } } })
        if (laut) this.say(r.tage.length ? 'Uhr verbunden' : 'Verbunden, aber noch ohne Daten')
      }
    } catch { if (laut) this.say('Health Connect antwortet nicht') } finally { this.uhrLaeuft = false }
  }
  uhrVerbinden = async (): Promise<void> => { if (this.d.einst.uhr) { this.tu(d => { d.einst.uhr = false; d.vitals = {} }); this.set({ uhr: false }); return this.say('Uhr getrennt') } try { await G.uhrErlauben() } catch { /* meldet uhrLesen */ } this.uhrLesen(true) }

  /* ---------- Essen ---------- */
  trage = (l: Gegessen[], quelle?: Lebensmittel): void => {
    const s = this.state
    this.tu(d => { const t = d.essen[s.tag] ??= {}; (t[s.meal] ??= []).push(...l); if (quelle) d.zuletzt = merke(d.zuletzt, quelle) }, true)
    this.geh('food', { tag: s.tag }); this.say('In ' + s.meal + ' eingetragen')
  }
  // Beim Austauschen bleibt die Menge, sonst gilt die übliche Portion
  menge = (x: Lebensmittel, g?: number): void => { const s = this.state, alt = s.addTo === 'zut' || s.addTo === 'tag' ? s.am?.g : undefined; this.set({ sheet: 'amount', am: { x, g: alt ?? de(g ?? x.port?.[0]?.[1] ?? 100, 1) } }) }
  /** Offenes Rezept ändern, auch dort, wo es gespeichert ist. */
  rezeptAendern = (r: Rezept): void => { this.set({ rec: r }); const neu = (l: Rezept[]) => l.map(x => x.id === r.id ? r : x); this.tu(d => { d.buch = neu(d.buch); d.ideen = neu(d.ideen) }, true) }
  /** Eintrag im Tagebuch ersetzen, verschieben oder löschen (neu = null). Vorgekochtes geht beim Löschen zurück in den Vorrat. */
  eintrag = (neu: Gegessen | null, meal: MahlzeitName): void => {
    const e = this.state.ein, t = this.state.tag
    if (!e) return
    this.tu(d => {
      const l = d.essen[t]?.[e.m], x = l?.[e.i]; if (!l || !x) return
      if (!neu) { l.splice(e.i, 1); const v = d.vorrat.find(w => w.id === x.prep); if (v) v.left = Math.min(v.total, v.left + 1); return }
      if (meal === e.m) l[e.i] = neu; else { l.splice(e.i, 1); (d.essen[t]![meal] ??= []).push(neu) }
    }, true)
    this.set({ sheet: null, ein: null, addTo: null, edit: -1 }); this.say(neu ? 'Eintrag geändert' : 'Eintrag gelöscht')
  }
  code = async (roh: string): Promise<void> => {
    const c = ean(roh)
    if (!c) return this.set({ scanT: 'Das ist kein gültiger Strichcode. Er hat 8, 12 oder 13 Ziffern, prüf bitte die Zahlen.' })
    const da = [...this.d.eigen, ...this.d.zuletzt].find(x => x.ean === c)
    if (da) return this.menge(da)
    this.set({ scanT: 'Ich schlage nach …' })
    try {
      const r = await G.netz({ ziel: 'off/produkt', pfad: c }), o = feld(JSON.parse(r.text || '{}')), x = r.status === 200 ? ausOff({ ...feld(o.product), code: c }) : null
      if (this.state.sheet !== 'scan') return
      if (x) return this.menge(x)
      if (r.status !== 200 && r.status !== 404) throw Error()
      this.eigenAuf(c, 'Dieses Produkt fehlt in der Datenbank oder ist unvollständig. Fotografier die Nährwerttabelle oder tippe die Werte ab, dann kennt die App es ab jetzt.')
    } catch { if (this.state.sheet === 'scan') this.set({ scanT: 'Keine Verbindung zu Open Food Facts. Schon einmal gescannte Produkte gehen auch offline.' }) }
  }
  scannen = async (): Promise<void> => { try { const c = await scanne(); if (c) this.code(c) } catch (e) { this.set({ scanT: fehlertext(e) }) } }
  private offUhr = 0
  /** Findet das Handy nichts, sucht die App nach kurzer Tipppause selbst online. */
  sucheText = (t: string): void => {
    const query = t.slice(0, 60); this.set({ query }); clearTimeout(this.offUhr)
    const q = query.trim(); if (q.length > 3 && (!suche(q, this.d, 1).length || ohneLaden(q) !== flach(q))) this.offUhr = window.setTimeout(() => { if (this.state.sheet === 'search' && this.state.query.trim() === q && this.state.off.q !== q) this.offSuche() }, 1200)
  }
  offSuche = async (): Promise<void> => {
    const q = this.state.query.trim()
    if (q.length < 3 || this.state.off.laeuft) return
    this.set({ off: { q, res: [], info: 'Ich suche …', laeuft: true } })
    let res: Lebensmittel[] = [], info = ''
    try { let r = await G.netz({ ziel: 'off/suche', pfad: q }); if (r.status !== 200) { await new Promise(ok => setTimeout(ok, 2000)); r = await G.netz({ ziel: 'off/suche', pfad: q }) } if (r.status !== 200) throw Error(); const o = feld(JSON.parse(r.text)); res = (Array.isArray(o.products) ? o.products : Array.isArray(o.hits) ? o.hits : []).map(ausOff).filter(x => !!x).filter(x => ohneLaden(q).split(' ').every(w => flach(x.n).includes(w))).slice(0, 15); info = res.length ? 'Quelle: Open Food Facts. Von Freiwilligen gepflegt, bitte mit der Packung vergleichen.' : 'Nichts gefunden.' } catch { info = 'Open Food Facts antwortet gerade nicht.' }
    this.set({ off: { q, res, info, laeuft: false } })
  }
  eigenAuf = (c = '', info = ''): void => this.set({ sheet: 'eigen', eg: { n: c ? '' : this.state.query.trim(), k: '', p: '', c: '', f: '', ean: c, info, liest: false } })
  eigenSpeichern = (): void => {
    const e = this.state.eg, x: Lebensmittel = { n: e.n.trim(), id: 'eigen' + this.jetzt(), q: 'eigen', k: zahl(e.k), p: zahl(e.p), c: zahl(e.c), f: zahl(e.f), ...(e.ean ? { ean: e.ean } : {}) }
    this.tu(d => { d.eigen = [x, ...d.eigen.filter(y => y.n !== x.n)] }, true); this.menge(x)
  }
  private async foto(kamera: boolean): Promise<string | null> { const f = await waehle('image/*', kamera); if (!f) return null; if (f.size > 40e6) throw Error('Das Bild ist zu groß.'); try { return await verkleinern(f) } catch { throw Error('Dieses Bildformat kann ich nicht lesen.') } }
  etikett = async (): Promise<void> => {
    const up = (o: Partial<U['eg']>) => this.set({ eg: { ...this.state.eg, ...o } })
    try { const b = await this.foto(true); if (!b) return; up({ liest: true, info: '' }); const r = await liesFoto(this.umfeld, b); if (r.art !== 'etikett') return up({ liest: false, info: 'Auf dem Foto erkenne ich keine Nährwerttabelle.' }); up({ liest: false, n: this.state.eg.n || r.n, k: String(r.per.k), p: de(r.per.p, 1), c: de(r.per.c, 1), f: de(r.per.f, 1), info: 'Vom Foto gelesen. Bitte mit der Packung vergleichen.' }) } catch (e) { up({ liest: false, info: fehlertext(e) }) }
  }
  tellerfoto = async (kamera: boolean): Promise<void> => {
    try {
      const b = await this.foto(kamera)
      if (!b) return
      this.set({ bild: b, foto: null, fotoIt: [], fotoL: 'Ich schaue mir dein Essen an …' })
      const r = await liesFoto(this.umfeld, b)
      if (this.state.bild !== b) return
      if (r.art !== 'essen' && r.art !== 'rezept') return this.set({ fotoL: r.art === 'etikett' ? 'Das ist eine Nährwerttabelle. Leg das Produkt unter Suchen, Selbst anlegen an.' : 'Darauf erkenne ich kein Essen. Versuch es mit einem anderen Foto.' })
      this.set({ foto: r, fotoL: '', fotoIt: r.it.map(i => vomFoto(i, this.d)) })
    } catch (e) { this.set({ fotoL: fehlertext(e) }) }
  }
  rezeptfoto = async (): Promise<void> => {
    try { const b = await this.foto(true); if (!b) return; this.set({ shotL: true }); const r = await liesFoto(this.umfeld, b); if (!r.it.length) throw Error('Auf dem Foto erkenne ich kein Rezept.'); this.set({ shotL: false, nr: { ...this.state.nr, n: this.state.nr.n.trim() || r.n, por: r.por, it: r.it.map(i => vomFoto(i, this.d)), shot: true } }) } catch (e) { this.set({ shotL: false }); this.say(fehlertext(e)) }
  }
  private kocht = false
  rezeptKi = async (): Promise<void> => {
    const s = this.state, g = this.ziele()
    if (s.kiL || this.kocht) return
    if (!s.keys.or) return this.set({ kiF: 'Dafür braucht die App deinen OpenRouter-Schlüssel. Du gibst ihn unter Profil, KI ein.' })
    this.kocht = true; this.set({ kiL: true, kiF: '' })
    try {
      const anteil = { 'Frühstück': .25, Mittagessen: .35, Abendessen: .35, Snacks: .12 }[s.meal], rest = Math.max(0, g.k - tagSumme(this.d, s.tag).k), k = Math.round(Math.min(Math.max(rest, g.k * .12), g.k * anteil) / 10) * 10
      // Was die Person kennt: eigene Rezepte, frühere Ideen und die festen Vorschläge. Das Neueste zuerst.
      const d = this.d, kennt = [...new Map([...d.ideen, ...d.buch, ...rezepte(d.profil)].reverse().map(x => [x.n, x])).values()].reverse(), kueche = s.ku || ueberrasche([...d.ideen, ...d.buch].map(x => x.kueche), d.ideen.length ? d.ideen.length : this.jetzt() / 864e5)
      const r = await kiRezept(this.umfeld, { mahlzeit: s.meal, zeit: ['egal', 'höchstens 20 Minuten', '21 bis 40 Minuten', 'über 40 Minuten'][s.tf], wunsch: s.wish, kueche, aroma: s.ar, kcal: k, protein: Math.round(g.p * anteil), kennt })
      const it = r.it.map(i => ({ ...mitWerten(i, this.d), teil: i.teil })), x: Rezept = { id: -this.jetzt(), n: r.n, por: r.por, it, st: r.st, min: r.min, ki: true, ml: [Math.max(0, MAHLZEITEN.indexOf(s.meal))], kurz: r.kurz, kueche, notiz: r.notiz }
      this.tu(y => { y.ideen = [x, ...y.ideen].slice(0, 40) }, true)
      this.setState(q => ({ kiL: false, ...(q.sheet === 'recipes' && !q.rec ? { rec: x, pers: 1 } : {}) }) as U)
    } catch (e) { this.set({ kiL: false, kiF: fehlertext(e) }) }
    this.kocht = false
  }
  kochTimer = (l: string, min: number): void => { const at = this.jetzt() + min * 6e4, e = this.d.einst; this.set({ kt: [...this.state.kt, { l, end: at }] }); G.wecker({ id: 'koch-' + l, at, titel: l + ' ist fertig', text: this.state.rec?.n ?? 'Kochen', ton: e.tms.snd ? e.ton : -1, vib: e.tms.vib }).catch(() => {}) }
  kochTimerWeg = (l: string): void => { this.set({ kt: this.state.kt.filter(x => x.l !== l) }); G.weckerWeg({ id: 'koch-' + l }).catch(() => {}) }

  /* ---------- Coach ---------- */
  private schreib = (m: Omit<Nachricht, 'at'>): void => this.tu(d => { d.chat = [...d.chat, { ...m, at: this.jetzt() }].slice(-200) }, true)
  /** Eine Frage, eine geprüfte Antwort. Feste Sicherheitstexte zuerst, dann was die App selbst kann, dann KI, sonst Regeln. */
  antworte = async (q: string, bilder: string[] = [], kurz = false): Promise<Reaktion> => {
    const fest = sicherheit(q)
    if (fest) return { t: fest.text, tag: 'Fester Sicherheitshinweis' }
    const h = this.heute(), j = this.jahr(), wartet = this.d.chat.slice(-3).findLast(m => !m.me)
    if (!bilder.length && wartet?.akt && JA.test(q.trim())) { const x = wartet.akt; if (x.typ === 'zeig' || x.typ === 'rezepte' || x.typ === 'planen') { this.tu(() => { wartet.akt = null }, true); window.setTimeout(() => this.ausfuehren(x, true), kurz ? 1500 : 300); return { t: 'Mache ich.', tag: '' } } const r = this.erledige(x, 'Erledigt.', ''); if (r.erl) this.tu(() => { wartet.akt = null }, true); return r }
    // Ein ganzer eingefügter Plan braucht keine KI: lesen, zeigen, ein Tipp genügt
    const plan = !bilder.length && q.split('\n').length >= 4 && !this.ziele().lock ? ausText(q, this.d.profil) : null
    if (plan && plan.e.reduce((n, e) => n + e.l.filter(x => x.id).length, 0) >= 4 && !/bewert|meinung|hältst du|findest du|verbesser|\?/i.test(q)) return { t: 'Ich habe deinen Plan gelesen. Schau kurz drüber und übernimm ihn mit einem Tipp.', tag: 'Von der App gelesen, ohne KI', akt: alsAktion(plan, this.d.profil) }
    if (!this.state.keys.or) return regelantwort(q, this.d, h, j) ?? { t: 'Darauf kann ich ohne KI nicht antworten. Trag unter Einstellungen, KI deinen OpenRouter-Schlüssel ein, dann reden wir richtig. Plan, Training und Essen laufen auch so.', tag: '' }
    try {
      const r = await fragCoach(this.umfeld, q, bilder, kurz, undefined, this.seite)
      if (r.merken.length) this.tu(d => { for (const t of r.merken) if (!d.akte.some(m => m.t === t)) d.akte = [{ t, at: this.jetzt() }, ...d.akte].slice(0, 40) })
      if (r.akt && r.auftrag && klein(r.akt) && !(r.akt.typ === 'zeig' && kurz)) {
        if (r.akt.typ === 'zeig') { const x = r.akt; window.setTimeout(() => this.ausfuehren(x, true), 900); return { t: r.text, src: r.src, tag: r.tag } }
        return { ...this.erledige(r.akt, r.text, r.tag), src: r.src }
      }
      return { t: r.text, src: r.src, tag: r.tag, akt: r.akt }
    } catch (e) { const r = bilder.length ? null : regelantwort(q, this.d, h, j), f = fehlertext(e); return r ? { ...r, tag: `${r.tag}, ohne KI: ${f}` } : { t: f, tag: '' } }
  }
  /** Der Coach setzt es gleich um. Stand davor und danach gehen mit, damit „Rückgängig“ genau das zurücknimmt. */
  private erledige = (x: Aktion, t: string, tag: string): Reaktion => {
    const vor = this.stand(), titel = this.aktTitel(x)
    if (!this.ausfuehren(x, true, true)) return { t: 'Das passt nicht mehr zu deinem jetzigen Plan. Sag mir noch einmal, was ich ändern soll.', tag: '' }
    const nach = this.stand()
    this.tu(d => { for (const m of d.chat) delete m.zur }) // nur das Letzte lässt sich zurücknehmen, das hält die Daten klein
    return { t, tag, akt: null, erl: titel, ...(x.typ === 'plan' || x.typ === 'kalorien' ? {} : { zur: { vor, nach } }) }
  }
  zurueckNehmen = (at: number): void => {
    const m = this.d.chat.find(x => x.at === at && x.zur); if (!m?.zur) return
    if (this.stand() !== m.zur.nach) { this.tu(() => { delete m.zur }); return this.say('Der Plan hat sich seitdem geändert. Rückgängig geht unter Training, Ändern.') }
    this.standSetzen(m.zur.vor); this.tu(() => { delete m.zur; m.erl = 'Zurückgenommen: ' + m.erl }, true); this.set({ pz: this.state.pz.slice(0, -1) }); this.say('Rückgängig gemacht')
  }
  /** Knopf unter einer Nachricht oder im Gespräch: umsetzen und die Nachricht abhaken. */
  annehmen = (x: Aktion): void => {
    const m = this.d.chat.findLast(y => !y.me && JSON.stringify(y.akt) === JSON.stringify(x))
    if (['zeig', 'rezepte', 'planen'].includes(x.typ)) { this.ausfuehren(x, true); if (m) this.tu(() => { m.akt = null }); return }
    const r = this.erledige(x, '', ''); if (!r.erl) return this.say(r.t)
    this.say(x.typ === 'plan' ? 'Dein Plan steht' : 'Übernommen'); if (m) this.tu(() => { m.akt = null; m.erl = r.erl; m.zur = r.zur }, true)
  }
  anpassen = (x: Extract<Aktion, { typ: 'plan' }>): void => this.set({ sheet: 'planimp', pi: alsFund(x), piF: '', auf: '' })
  private seite = '' // was die Person sah, als sie die Coach-Leiste benutzt hat
  private belegt = false
  frag = async (q0: string, bilder: string[] = this.state.anh): Promise<void> => {
    const q = q0.trim().slice(0, MAX_FRAGE) || (bilder.length ? 'Schau dir das bitte an. Ist es ein Trainingsplan, trag ihn für mich ein.' : '')
    if (this.belegt || this.state.denkt || !q) return
    document.querySelector<HTMLElement>('[data-frage]')?.blur()
    this.belegt = true // sofort, nicht erst nach dem Neuzeichnen: sonst zahlt ein Doppeltipp doppelt
    const s = this.state; this.seite = { today: 'Heute', plan: `Training, Einheit ${s.unit ?? dran(this.d, this.heute())}`, food: 'Essen', stats: 'Erfolge' }[s.screen as string] ?? ''
    if (s.screen !== 'coach' || s.ct) this.geh('coach', { ct: 0 })
    this.schreib({ me: true, t: q, ...(bilder.length ? { bilder: bilder.length } : {}) }); this.set({ draft: '', anh: [], denkt: true })
    const a = await this.antworte(q, bilder); this.belegt = false; this.schreib({ me: false, ...a }); this.set({ denkt: false })
  }
  /** Bilder aus der Galerie, auch Screenshots. Verkleinert und ohne Aufnahmedaten. */
  bilderWahl = async (n: number): Promise<string[]> => { const l = (await waehleMehrere('image/*')).slice(0, n); if (l.some(f => f.size > 40e6)) throw Error('Das Bild ist zu groß.'); try { return await Promise.all(l.map(f => verkleinern(f, 1600))) } catch { throw Error('Dieses Bildformat kann ich nicht lesen.') } }
  anhaengen = async (): Promise<void> => {
    if (!this.state.keys.or) return this.say('Für Bilder braucht der Coach den OpenRouter-Schlüssel, unter Einstellungen, KI')
    try { const b = await this.bilderWahl(4); if (b.length) this.set({ anh: [...this.state.anh, ...b].slice(0, 4) }) } catch (e) { this.say(fehlertext(e)) }
  }
  spaeter = (): void => { const h = this.heute(), x = new Date(this.jetzt()); let morgen = false; x.setHours(18, 0, 0, 0); if (x.getTime() < this.jetzt() + 3e5) { x.setDate(x.getDate() + 1); x.setHours(9, 0, 0, 0); morgen = true } this.set({ later: h }); G.wecker({ id: 'check', at: x.getTime(), titel: 'Zeit für deinen Wochen-Check', text: 'Keine zwei Minuten, dann steht deine nächste Woche.', ton: -1, vib: false }).catch(() => {}); this.say(morgen ? 'Ich erinnere dich morgen um 9:00 Uhr' : 'Ich erinnere dich heute um 18:00 Uhr') }
  erinnern = (): void => { G.erinnern({ at: termine(this.d, this.jetzt()), titel: 'Zeit für deinen Wochen-Check', text: 'Keine zwei Minuten, dann steht deine nächste Woche.' }).catch(() => {}) }
  checkUebernehmen = (): void => {
    const h = this.heute(), f = auswerten(this.d, h, this.jahr()), W = this.d.check.wk
    this.tu(d => {
      d.vol = 0; d.kurz = false; d.reise = false; d.heuteModus = null; if (W[4] === 0) d.off = null
      Object.assign(d, f.setzen)
      if (f.sperren) { d.profil.health[0] = true; d.profil.cleared = false }
      d.protokolle = [...d.protokolle, { woche: checkWoche(d, h), fazit: f.zeilen, fokus: f.fokus, at: this.jetzt() }].slice(-60)
      d.check = { wk: Array(9).fill(null), iv: 0, note: '', offen: false }
    }, true)
    this.erinnern(); this.say(f.sperren ? 'Plan gesperrt' : 'Plan für nächste Woche steht')
    if (!f.sperren) this.auswerten(f.zeilen.filter(z => !sicherheit(z.d)))
  }

  /** Der Coach wertet aus: Kleines stellt er selbst um, mit Rückgängig. Großes wird ein Vorschlag. */
  auswerten = async (fazit: { t: string; d: string }[] = [], vonHand = false): Promise<void> => {
    if (this.state.ausL || this.ziele().lock || planLeer(this.d)) return
    if (!this.kiDa()) { if (vonHand) this.set({ ausF: this.state.keys.or ? 'Dein Limit fürs Denken ist erreicht.' : 'Dafür braucht dein Coach den OpenRouter-Schlüssel.' }); return }
    this.set({ ausL: true, ausF: '' })
    try {
      const x = await kiAuswertung(this.umfeld, fazit), at = this.jetzt(), ch: string[] = []
      x.klein.forEach((k, i) => {
        if (!('einheit' in k) || !('id' in k) || !pruefeAktion(k, this.d, this.jahr()).ok) return
        const alt = this.d.plan[k.einheit].find(q => q.id === k.id)!, t = this.aktTitel(k)
        this.ausfuehren(k); ch.push(t)
        this.tu(d => { d.anpassungen = [{ at: at + i, t: t + '. ' + k.grund, id: k.id, zurueck: { e: k.einheit, x: { ...alt } } }, ...d.anpassungen].slice(0, 60) })
      })
      this.tu(d => { d.auswertung = { ...x.a, at, ch }; d.ansagen = [...d.ansagen, { d: tag(at), lage: x.a.lage, t: x.a.t }].slice(-12); if (x.gross) d.vorschlag = x.gross }, true)
      this.schreib({ me: false, t: x.a.t + (ch.length ? ' Umgestellt: ' + ch.join('. ') + '.' : ''), src: x.a.src, tag: x.a.tag })
      this.say(x.gross ? 'Dein Coach hat einen Vorschlag für dich' : ch.length ? 'Dein Coach hat den Plan angepasst' : 'Dein Coach hat deine Leistung ausgewertet')
    } catch (e) { this.set({ ausF: fehlertext(e) }) }
    this.set({ ausL: false })
    this.blockWeiter()
  }

  /* ---------- Stimme ---------- */
  private tonWeg: (() => void) | null = null
  private tonAus = (): void => { const a = this.audio; this.audio = null; a?.pause(); this.tonWeg?.(); this.tonWeg = null }
  stille = (): void => { this.lauf++; clearTimeout(this.wartet); this.hoerer?.stopp(); this.hoerer = null; this.tonAus(); this.gesagt = ''; this.bereitA = null; this.redet = false; this.offenT = 0; if (this.state.dic !== 'aus') this.set({ dic: 'aus' }) }
  private kostet = (k: number) => this.tu(d => { d.verbrauch = buche(d, 'V', k) })
  private geduld = (): number => (GEDULD[this.d.einst.geduld] ?? GEDULD[1])[1]
  diktatAus = (): void => { if (this.state.dic !== 'aus') { this.hoerer?.stopp(); this.hoerer = null; this.lauf++; this.set({ dic: 'aus', dicF: '' }) } }
  diktat = async (fertig: (t: string) => void): Promise<void> => {
    if (this.state.dic === 'an') { this.set({ dic: 'liest' }); this.hoerer?.fertig(); this.hoerer = null; return }
    if (this.state.dic === 'liest') return
    const nr = ++this.lauf; this.set({ dicF: '' })
    if (!this.state.keys.el || frei(this.d, 'V') <= 0) { try { const { text } = await G.diktat(); if (nr === this.lauf && text) fertig(text) } catch (e) { this.set({ dicF: fehlertext(e) }) } return }
    try {
      this.hoerer = await hoere({ einmal: true, geduld: Math.max(2500, this.geduld()), fehler: t => this.set({ dic: 'aus', dicF: t }), satz: async (b, sek) => {
        if (nr !== this.lauf) return
        this.set({ dic: 'liest' })
        try { const r = await hoer(b, sek); this.kostet(r.kosten); if (nr === this.lauf) { if (r.text) fertig(r.text); this.set({ dic: 'aus', dicF: r.text ? '' : 'Ich habe nichts verstanden.' }) } } catch (e) { if (nr === this.lauf) this.set({ dic: 'aus', dicF: fehlertext(e) }) }
      } })
      if (nr !== this.lauf) { this.hoerer.stopp(); this.hoerer = null } else this.set({ dic: 'an' })
    } catch { this.set({ dic: 'aus', dicF: 'Ohne Mikrofon-Berechtigung geht das Diktat nicht. Du findest sie in den Android-Einstellungen der App.' }) }
  }
  gespraechAuf = (): void => { const s = this.state; this.stille(); this.set({ screen: 'talk', sheet: null, from: s.screen === 'talk' ? s.from : s.screen, tk: 'idle', tq: '', ta: 'Hallo! Was möchtest du wissen?', act: null, live: false, ls: 0, dicF: '' }) }
  auflegen = (t: string): void => { this.stille(); this.set({ live: false, tk: 'idle', tq: '', act: null, ta: t }) }
  /* Zuhören hat Vorrang: Was jemand sagt, während die Aufnahme übersetzt wird oder der Coach nachdenkt, geht nicht verloren.
   * gesagt sammelt alles bis zur Antwort. Eine fertige Antwort wartet, bis klar ist, ob noch etwas kommt. */
  private gesagt = ''
  private redet = false // gerade spricht die Person
  private offenT = 0 // Aufnahmen, die noch übersetzt werden
  private wartet = 0
  private runde = 0
  private bereitA: Reaktion | null = null
  anrufen = async (): Promise<void> => {
    if (this.state.live) return this.auflegen('Bis zum nächsten Mal.')
    if (!this.state.keys.el) return this.set({ ta: 'Zum Sprechen braucht die App deinen ElevenLabs-Schlüssel. Du gibst ihn unter Profil, KI, Sprechen ein. Tippen kannst du unten trotzdem.' })
    if (frei(this.d, 'V') <= 0) return this.set({ ta: 'Dein Limit fürs Sprechen ist erreicht. Schriftlich bin ich weiter da.' })
    this.stille(); const nr = ++this.lauf
    let kette: Promise<unknown> = Promise.resolve()
    try {
      const h = await hoere({ einmal: false, geduld: this.geduld(), fehler: t => this.auflegen(t),
        beginnt: () => { if (nr !== this.lauf) return; clearTimeout(this.wartet); this.redet = true; this.audio?.pause(); this.set({ tk: 'listen' }) },
        satz: (b, sek) => { if (nr !== this.lauf) return; this.redet = false; this.offenT++; this.set({ tk: 'think' }); kette = kette.then(() => this.verstehe(b, sek, nr)) } })
      if (nr !== this.lauf) return h.stopp()
      this.hoerer = h; this.liveAb = this.jetzt(); this.set({ live: true, ls: 0, tk: 'idle', tq: '', act: null, ta: 'Ich bin da. Erzähl einfach, ich lasse dich ausreden.' })
    } catch { this.set({ ta: 'Ich darf das Mikrofon nicht benutzen. Erlaube es in den Android-Einstellungen der App.' }) }
  }
  private verstehe = async (b: string, sek: number, nr: number): Promise<void> => {
    if (nr !== this.lauf) return
    let t = ''
    try { const r = await hoer(b, sek); this.kostet(r.kosten); t = r.text } catch (e) { if (nr === this.lauf) this.auflegen(fehlertext(e)); return }
    if (nr !== this.lauf) return
    this.offenT--
    if (t) { this.tonAus(); this.runde++; this.bereitA = null; this.gesagt = (this.gesagt + ' ' + t).trim(); this.set({ tq: this.gesagt, ta: '', act: null }) }
    if (this.redet || this.offenT) return
    if (!t) { // nur ein Geräusch: weiter, wo wir waren
      if (this.audio) { this.hoerer?.leise(true); this.set({ tk: 'talk' }); this.audio.play().catch(() => this.tonAus()); return }
      if (this.bereitA) { const a = this.bereitA; this.bereitA = null; return void this.antwortZeigen(a, nr) }
      return this.set({ tk: this.gesagt ? 'think' : 'idle' })
    }
    if (offenerSatz(this.gesagt) && this.geduld() !== Infinity) { this.set({ tk: 'listen' }); this.wartet = window.setTimeout(() => { if (nr === this.lauf && !this.redet && !this.offenT) this.denke(nr) }, 4000); return }
    void this.denke(nr)
  }
  geduldSetzen = (i: number): void => { this.einst(x => { x.geduld = i }); this.hoerer?.warte(this.geduld()) }
  /** Fertig-Knopf: jetzt antworten, ohne auf eine Pause zu warten. */
  gesagtFertig = (): void => { clearTimeout(this.wartet); if (this.redet) this.hoerer?.fertig(); else if (this.gesagt && this.state.tk === 'listen') void this.denke(this.lauf) }
  /** Der Coach soll aufhören zu reden. */
  genug = (): void => { this.tonAus(); this.hoerer?.leise(false); this.set({ tk: 'idle' }) }
  private denke = async (nr: number, bilder: string[] = []): Promise<void> => {
    const r = ++this.runde, q = this.gesagt.slice(0, 6000); this.set({ tk: 'think' })
    const a = await this.antworte(q, bilder, true)
    if (nr !== this.lauf) return
    if (r !== this.runde) return // inzwischen kam noch etwas dazu, die nächste Runde antwortet auf alles
    if ((this.redet || this.offenT) && !a.erl) { this.bereitA = a; return }
    await this.antwortZeigen(a, nr)
  }
  private antwortZeigen = async (a: Reaktion, nr: number): Promise<void> => {
    this.schreib({ me: true, t: this.gesagt.slice(0, 6000) }); this.schreib({ me: false, ...a }); this.gesagt = ''
    const r = this.runde
    this.set({ ta: a.t, act: a.akt ?? null, tk: 'talk' })
    if (this.state.sound && this.state.keys.el) await this.spreche(a.t, nr)
    if (nr === this.lauf && r === this.runde && !this.redet && !this.offenT) this.set({ tk: 'idle' })
  }
  /** Getippter Satz oder Bild im Gespräch. */
  sag = async (q: string, bilder: string[] = []): Promise<void> => {
    clearTimeout(this.wartet); this.tonAus(); this.bereitA = null; this.gesagt = q
    this.set({ tq: q, ta: '', act: null }); await this.denke(this.lauf, bilder)
  }
  spreche = async (t: string, nr = ++this.lauf): Promise<void> => {
    const e = this.d.einst
    if (frei(this.d, 'V') <= 0) { this.say('Limit fürs Sprechen erreicht'); if (this.state.live) this.auflegen(t); return }
    try {
      const r = await sprich(t, e.fig, e.stimme, e.stimmeId[e.fig]); this.kostet(r.kosten)
      if (nr !== this.lauf || this.redet || this.offenT) return
      const a = new Audio('data:audio/mpeg;base64,' + r.b64); this.audio = a; this.hoerer?.leise(true)
      // Anhalten beendet nichts: War es nur ein Geräusch, redet der Coach an derselben Stelle weiter
      await new Promise<void>(ok => { this.tonWeg = ok; a.onended = a.onerror = () => ok(); a.play().catch(() => ok()) })
      if (this.audio === a) { this.audio = null; this.tonWeg = null }
      if (!this.audio) this.hoerer?.leise(false)
    } catch (x) { this.say(fehlertext(x)) }
  }
  gespraechFoto = async (): Promise<void> => { const live = this.state.live; try { const b = await this.bilderWahl(4); if (!b.length) return; if (live && !this.state.live) await this.anrufen(); await this.sag('Schau dir das bitte an. Was hältst du davon?', b) } catch (e) { this.set({ ta: fehlertext(e) }) } }
  probe = (): void => { if (!this.state.keys.el) return this.say('Erst den ElevenLabs-Schlüssel eintragen'); this.stille(); this.spreche(`Hallo, ich bin ${FIGS[this.d.einst.fig].name}. Wie lief dein Training?`) }
  stimmenLaden = async (): Promise<void> => { if (!this.state.keys.el) return this.say('Erst den ElevenLabs-Schlüssel eintragen'); try { const l = await stimmen(); this.set({ stimmen: l }); this.say(l.length ? l.length + ' Stimmen geladen' : 'In deinem Konto sind keine Stimmen') } catch (e) { this.say(fehlertext(e)) } }

  /* ---------- Einstellungen ---------- */
  schluesselStand = async (): Promise<void> => { try { const keys = await G.schluessel(); await new Promise<void>(ok => this.setState({ keys }, ok)) } catch { /* bleibt aus */ } }
  schluessel = async (name: 'or' | 'el'): Promise<void> => {
    if (this.state.keys[name]) { await G.schluesselWeg({ name }); await this.schluesselStand(); return this.say('Schlüssel gelöscht') }
    try { const { ok } = await G.schluesselEingeben({ name }); await this.schluesselStand(); if (ok) { await this.keyTest(name); if (name === 'or') this.planFehlt() } } catch (e) { this.say(fehlertext(e)) }
  }
  keyTest = async (name: 'or' | 'el'): Promise<void> => { try { if (name === 'or') { this.say(await testeKey()); this.preise() } else { const l = await stimmen(); this.set({ stimmen: l }); this.say('Verbindung steht') } } catch (e) { this.say(fehlertext(e)) } }
  mliste: Awaited<ReturnType<typeof modelle>> = []
  preise = async (): Promise<void> => { if (this.mliste.length || !this.state.keys.or) return; try { this.mliste = await modelle(); this.set({ n: this.state.n + 1 }) } catch { /* ohne Preise */ } }
  schutz = async (): Promise<void> => { const s = this.d.einst.sec; try { const r = await G.schutz({ sperre: s.lock && this.d.profil.fertig, bild: s.shot }); if (!r.moeglich && s.lock && this.d.profil.fertig) { this.tu(d => { d.einst.sec.lock = false }); this.say('Für die App-Sperre brauchst du zuerst eine Bildschirmsperre auf dem Handy') } } catch { /* Browser */ } }
  datei = async (): Promise<void> => {
    this.set({ impF: '' }); const f = await waehle('.csv,text/csv,text/comma-separated-values,text/plain,application/json,.json')
    if (!f) return
    if (f.size > 30e6) return this.set({ impF: 'Die Datei ist zu groß.' })
    const v = lies(await f.text(), this.d); if ('fehler' in v) this.set({ impF: v.fehler }); else this.set({ vor: v })
  }
  importiere = (v: Vorschau): void => {
    const h = this.heute(), vor0 = !this.d.gewicht.some(g => g.src === 'import')
    this.tu(d => {
      d.workouts = [...d.workouts, ...v.workouts.filter(w => w.d <= h)].sort((a, b) => a.start - b.start); d.cardio.push(...v.cardio.filter(c => c.d <= h)); d.gewicht = [...d.gewicht, ...v.gewicht.filter(g => g.d <= h)].sort((a, b) => a.at - b.at); d.eigeneUeb = [...d.eigeneUeb.filter(x => !v.eigene.some(y => y.id === x.id)), ...v.eigene]; stelleBereit(d.eigeneUeb)
      if (vor0 && v.gewicht.length && !d.profil.fertig) d.profil.kg = Math.round(aktuell(d) * 10) / 10
    }, true)
    this.set({ sheet: null, vor: null }); this.say(v.neu ? (v.neu === 1 ? '1 neuer Eintrag' : v.neu + ' neue Einträge') + ' übernommen' : 'Alles war schon da')
    const plan = v.workouts.length && this.d.profil.fertig && !this.ziele().lock ? ausVerlauf(this.d) : null
    if (plan) this.set({ sheet: 'frage', fr: { titel: 'Dein alter Plan ist dabei', cta: 'Plan ansehen', t: `In deinen Trainings stecken die Einheiten ${plan.e.filter(e => e.an).map(e => e.titel).join(', ')}. Willst du sie als Plan weiter nutzen? Du kannst vorher alles prüfen und ändern.`, ja: () => this.planAusVerlauf() } })
    // Mit dem alten Verlauf plant der Coach besser: vor dem ersten eigenen Training gleich noch einmal
    if (v.workouts.length && this.d.profil.fertig && this.kiDa() && !plan && this.d.planVon !== 'hand' && !this.d.planHand && !this.d.workouts.some(w => w.modus !== 'import')) this.planBauen(false)
  }
  backup = async (): Promise<void> => {
    const b = this.state.bk, up = (o: Partial<U['bk']>) => this.set({ bk: { ...this.state.bk, ...o } })
    if (b.l) return
    if (b.neu) {
      const f = pwFehler(b.p) ?? (b.p !== b.p2 ? 'Die Passwörter sind verschieden.' : null)
      if (f) return up({ f })
      up({ f: '', l: true })
      try { const r = await G.datei({ name: `gym-coach-${this.heute()}.gymcoach`, text: await verschluesseln(this.d, b.p) }); this.set({ bk: { neu: true, p: '', p2: '', f: '', roh: '', l: false }, ...(r.ok ? { sheet: null } : {}) }); if (r.ok) this.say('Backup gespeichert') } catch { up({ l: false, f: 'Die Datei ließ sich nicht speichern.' }) }
      return
    }
    up({ f: '', l: true })
    const r = await entschluesseln(b.roh, b.p)
    if ('fehler' in r) return up({ l: false, f: r.fehler })
    this.set({ bk: { neu: false, p: '', p2: '', f: '', roh: '', l: false }, sheet: 'frage', fr: { titel: 'Backup einspielen', cta: 'Ersetzen', rot: true, t: `Das Backup enthält ${r.d.workouts.length} Trainings und ${r.d.gewicht.length} Gewichtswerte. Es ersetzt alles, was jetzt in der App steht.`, ja: () => { this.d = r.d; this.setState({ ...start(this.heute()), bereit: true, keys: this.state.keys, screen: r.d.profil.fertig ? 'today' : 'onboarding' }, () => { this.offen = true; this.sichere(); this.schutz(); this.erinnern(); this.say('Backup eingespielt') }) } } })
  }
  backupDatei = async (): Promise<void> => { const f = await waehle('*/*'); if (!f) return; if (f.size > 60e6) return this.say('Die Datei ist zu groß'); this.set({ sheet: 'backup', bk: { neu: false, p: '', p2: '', f: '', roh: await f.text(), l: false } }) }
  allesLoeschen = (): void => this.set({ sheet: 'frage', fr: { titel: 'Alle Daten löschen', cta: 'Endgültig löschen', rot: true, t: 'Trainings, Essen, Gewicht, Chat und beide API-Schlüssel verschwinden von diesem Handy. Ohne Backup lässt sich das nicht zurückholen.', ja: async () => {
    clearTimeout(this.schreibt); this.stille(); this.offen = false; await this.kette
    await G.loeschen(); await G.schluesselWeg({ name: 'or' }); await G.schluesselWeg({ name: 'el' }); await G.erinnern({ at: [], titel: '', text: '' }).catch(() => {}); await G.weckerWeg({ id: 'pause' }).catch(() => {})
    this.d = leereDaten(this.jahr()); this.setState({ ...start(this.heute()), bereit: true, screen: 'onboarding' }, () => this.schutz())
  } } })
  einst = (f: (e: Daten['einst']) => void): void => this.tu(d => f(d.einst))
  sheet = (sheet: Blatt, o: Partial<U> = {}): void => this.set({ sheet, ...o })

  render() {
    const s = this.state
    if (s.vorher) return <div className="app" style={{ padding: 24, justifyContent: 'center', gap: 16, display: 'flex', flexDirection: 'column' }}><h1 style={{ fontSize: 26, margin: 0 }}>Daten nicht lesbar</h1><p style={{ margin: 0 }}>{s.vorher}</p>
      <button className="not" onClick={() => this.setState({ vorher: '', bereit: true, screen: 'onboarding' }, () => this.backupDatei())}>Backup einspielen</button><button className="not" onClick={() => this.setState({ vorher: '', bereit: true, screen: 'onboarding' })}>Neu anfangen</button></div>
    if (!s.bereit) return <div className="app" />
    return <Rahmen v={this.v = ansicht(this)} />
  }
}
