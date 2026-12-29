import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { lade, mitWerten } from './lebensmittel.ts'
import { KUECHEN, aufsZiel, ueberrasche, zuAehnlich } from './kuechen.ts'
import { tauschVorschlag, blockFaellig, langzeit } from './langfrist.ts'
import { leereDaten, type Naehr } from './typen.ts'
const da = { eigen: [], zuletzt: [] }, P = (k: number, p: number, c: number, f: number): Naehr => ({ k, p, c, f })
beforeAll(() => { const l = JSON.parse(readFileSync(new URL('../../public/daten/lebensmittel.json', import.meta.url), 'utf8')); lade(l.bls, l.alltag) })
describe('Zutaten der KI', () => {
  it('findet das Richtige, statt gebraten, kandiert oder nichts', () => {
    for (const [n, per, von, bis] of [['Jasminreis, roh', P(350, 7, 78, .6), 330, 365], ['Frühlingszwiebeln, roh', P(28, 1.8, 4, .3), 20, 45], ['Ingwer, frisch', P(60, 1.5, 11, .8), 40, 80], ['Hähnchenbrustfilet, roh', P(105, 23, 0, 1.2), 95, 120], ['Kabeljaufilet, roh', P(78, 18, 0, .6), 65, 95], ['Zwiebeln, roh', P(35, 1.2, 7, .2), 25, 45], ['Maisstärke', P(350, .3, 86, .1), 330, 370], ['Rinderhackfleisch 5 % Fett, roh', P(125, 21, 0, 5), 105, 150]] as [string, Naehr, number, number][]) {
      const z = mitWerten({ n, g: 100, per }, da); expect(z.k, n).toBeGreaterThanOrEqual(von); expect(z.k, n).toBeLessThanOrEqual(bis); expect(z.sicher, n).toBe(true)
    }
  })
  it('zählt Unbekanntes als Schätzung und Wasser mit null', () => {
    expect(mitWerten({ n: 'Gochujang', g: 20, per: P(220, 5, 45, 1) }, da)).toMatchObject({ k: 44, ki: true }); expect(mitWerten({ n: 'Wasser', g: 200, per: P(0, 0, 0, 0) }, da).k).toBe(0)
    expect(mitWerten({ n: 'Paprikapulver, geräuchert', g: 3, per: P(290, 14, 35, 13) }, da).k).toBeGreaterThan(4)
  })
})
describe('Abwechslung', () => {
  const r = (n: string, ...it: [string, number, number][]) => ({ n, it: it.map(([x, g, k]) => ({ n: x, g, k })) }), alt = [r('Asiatisches Hähnchen-Congee mit Ei', ['Jasminreis, roh', 60, 210], ['Hähnchenbrust, roh', 120, 130], ['Ei', 55, 75])]
  it('erkennt fast gleiche Gerichte', () => {
    expect(zuAehnlich(r('Hähnchen-Congee mit Ei', ['Jasminreis, roh', 50, 180], ['Hähnchenbrust, roh', 150, 160], ['Ei', 55, 75]), alt)).toBe(alt[0].n)
    expect(zuAehnlich(r('Rauchiger Bigos mit Schweinefilet', ['Schweinefilet, roh', 180, 212], ['Kartoffeln, roh', 220, 183], ['Sauerkraut', 200, 46]), alt)).toBeNull()
  })
  it('Überraschung nimmt, was am längsten nicht dran war', () => { const k = KUECHEN.map(x => x[0]); expect(ueberrasche(k.slice(1), 5)).toBe(k[0]); expect(ueberrasche([...k].reverse(), 3)).toBe(k[0]) })
  it('bringt Mengen aufs Ziel, lässt Eier ganz und Protein oben', () => {
    const w = (x: { g: number; per: Naehr }) => ({ k: x.per.k * x.g / 100, p: x.per.p * x.g / 100, c: 0, f: 0 }), it = [{ n: 'Eier, roh', g: 110, per: P(140, 12, 1, 10) }, { n: 'Kartoffeln, roh', g: 400, per: P(75, 2, 16, 0) }, { n: 'Skyr', g: 300, per: P(64, 11, 4, 0) }]
    const x = aufsZiel(it, 1, 550, 40, w); expect(x[0].g).toBe(110); expect(Math.abs(x.reduce((a, y) => a + w(y).k, 0) / 550 - 1)).toBeLessThan(.06)
    expect(aufsZiel(it, 1, 400, 50, w).reduce((a, y) => a + w(y).p, 0)).toBeGreaterThan(48)
  })
})
describe('Langfristig', () => {
  it('ohne Verlauf passiert nichts', () => { const d = leereDaten(2026); expect(tauschVorschlag(d, '2026-12-29')).toBeNull(); expect(blockFaellig(d, '2026-12-29')).toBe(false); expect(() => langzeit(d, '2026-12-29', true)).not.toThrow() })
})
