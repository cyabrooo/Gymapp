/* Wann hat jemand ausgeredet? Bekommt alle 50 ms einen Pegel und meldet Beginn, Ende und Dazwischenreden.
 * Reine Rechnung ohne Mikrofon, damit sich Pausen, leise Satzenden und Lärm testen lassen. */
export const TAKT = 50
/** Wartezeit nach dem letzten Wort. Unendlich: Nur der Knopf beendet den Satz. */
export const GEDULD: [string, number][] = [['Kurz', 1200], ['Normal', 2200], ['Lang', 4000], ['Per Knopf', Infinity]]
export const LAENGSTENS = 120e3
export type OhrMeldung = '' | 'beginn' | 'ende' | 'unterbrich'

export class Ohr {
  spricht = false
  ruhig = true // niemand setzt gerade an, die Aufnahme darf neu beginnen
  private letzte: number[] = []; private boden = .006; private spitze = 0
  private laut = 0; private still = 0; private rede = 0; private dauer = 0; private folge = 0
  private coach = false; private seitCoach = 0; private echo = 0
  geduld: number
  constructor(geduld: number) { this.geduld = geduld }
  neu(): void { this.spricht = false; this.ruhig = true; this.laut = this.still = this.rede = this.dauer = this.folge = this.spitze = 0 }
  /** Der Coach redet: Sein Echo aus dem Lautsprecher darf ihn nicht selbst unterbrechen. */
  coachRedet(an: boolean): void { this.coach = an; this.seitCoach = 0; this.echo = 0; if (!this.spricht) this.laut = 0 }
  takt(pegel: number): OhrMeldung {
    // Grundrauschen: leises Fünftel der letzten vier Sekunden. Während jemand spricht, darf es kaum steigen
    this.letzte.push(pegel); if (this.letzte.length > 80) this.letzte.shift()
    const q = [...this.letzte].sort((a, b) => a - b)[Math.floor(this.letzte.length * .2)]
    if (!this.coach) this.boden = this.spricht ? Math.min(Math.max(q, this.boden * .98), this.boden * 1.002) : q
    const an = Math.max(.01, Math.min(.05, this.boden * 2.8))
    if (!this.spricht) {
      let hoch = an, noetig = 150
      if (this.coach) { this.seitCoach += TAKT; if (this.seitCoach <= 900) { this.echo = Math.max(this.echo, pegel); return '' } hoch = Math.max(an * 2, this.echo * 1.5); noetig = 400 }
      if (pegel > hoch) this.laut += TAKT; else this.laut = Math.max(0, this.laut - TAKT / 2)
      this.ruhig = this.laut === 0
      if (this.laut < noetig) return ''
      this.spricht = true; this.ruhig = false; this.still = 0; this.rede = this.laut; this.dauer = 0; this.folge = 0; this.spitze = pegel
      return this.coach ? 'unterbrich' : 'beginn'
    }
    this.dauer += TAKT
    // Satzenden werden leise: Die Schwelle zum Weiterreden liegt deutlich unter der zum Anfangen
    if (pegel > an) this.spitze = this.spitze * .95 + pegel * .05
    const halt = Math.min(an, Math.max(.005, this.boden * 1.8, this.spitze * .08))
    if (pegel > halt) { this.folge += TAKT; if (this.folge >= 100) { this.still = 0; this.rede += TAKT } else this.still += TAKT } else { this.folge = 0; this.still += TAKT }
    // Nach ein, zwei Wörtern kommt oft noch etwas
    if (this.still >= this.geduld + (this.rede < 1200 ? 500 : 0) || this.dauer >= LAENGSTENS) return 'ende'
    return ''
  }
}
/** Endet der Text mitten im Satz? Dann wartet der Coach, statt zu antworten. */
export const offenerSatz = (t: string): boolean => /(?:,|…|\.\.\.|(?:^|\s)(?:und|oder|aber|weil|dass|also|dann|wenn|ob|denn|sondern|äh+m?|öh+m?|hm+|mit|für|von|bei|zum|zur|im|am|auf|ich|der|die|das|ein|eine|einen|mein|meine|meinen))[.\s]*$/i.test(t.trim())
