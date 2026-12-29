import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { ausOff, ean, lade, plausibel, suche, zuordnen } from './lebensmittel.ts'
import { verstoss } from './pruefer.ts'
import { proPortion, rezepte } from './rezepte.ts'
import { leereDaten } from './typen.ts'
import { ziele } from './ernaehrung.ts'
const L = JSON.parse(readFileSync(new URL('../../public/daten/lebensmittel.json', import.meta.url), 'utf8')), D = leereDaten(2026)
beforeAll(() => lade(L.bls, L.alltag))
const mit = (i: number) => ({ ...D.profil, allergy: [0, 1, 2, 3, 4, 5].map(j => j === i) as typeof D.profil.allergy }), diaet = (n: 0 | 1 | 2) => ({ ...D.profil, diet: n })
describe('Lebensmittel', () => {
  it('ist die vollständige amtliche Liste', () => { expect(L.bls.length).toBeGreaterThan(7100); expect(L.alltag.length).toBeGreaterThan(160); for (const x of L.bls) { expect(x[2]).toBeGreaterThanOrEqual(0); expect(x[2]).toBeLessThanOrEqual(905) } })
  it('findet zuerst, was man meint', () => { for (const [q, n] of [['käse', 'Gouda'], ['kaese', 'Gouda'], ['ei', 'Ei, gekocht'], ['Milch', 'Milch, 1,5 %'], ['bier', 'Pils'], ['semmel', 'Brötchen'], ['Nutella', 'Nuss-Nougat-Creme'], ['hüttenkäse', 'Körniger Frischkäse'], ['quark', 'Magerquark']]) expect(suche(q, D, 4).map(x => x.n), q).toContain(n) })
  it.each([[0, ['Gouda', 'Pizza Salami', 'Cappuccino', 'Vollmilchschokolade', 'Kräuterbutter'], ['Haferdrink', 'Kokosmilch', 'Reiswaffel', 'Sojajoghurt natur']], [1, ['Döner', 'Laugenbrezel', 'Spaghetti', 'Paniertes Schnitzel', 'Hefeweizen', 'Haferflocken'], ['Reis, gekocht', 'Reisnudeln', 'Kartoffeln']], [2, ['Erdnussmus', 'Mandeln', 'Pesto verde', 'Nuss-Nougat-Creme'], ['Muskatnuss', 'Kokosnuss', 'Mandarine']], [3, ['Rührei', 'Ei', '2 Eier', 'Mayonnaise', 'Eiernudeln', 'Pfannkuchen'], ['Reis', 'Eisbergsalat', 'Weißwein']], [4, ['Sojasoße', 'Tofu', 'Edamame'], ['Kichererbsen']], [5, ['Lachs', 'Garnelen', 'Matjesbrötchen', 'Sushi'], ['Hähnchen']]] as [number, string[], string[]][])('Allergie %i', (i, nein, ja) => { for (const n of nein) expect(verstoss(n, mit(i)), n).toBeTruthy(); for (const n of ja) expect(verstoss(n, mit(i)), n).toBeNull() })
  it('vegetarisch und vegan', () => {
    for (const n of ['Döner', 'Salami', 'Frikadelle', 'Hühnerbrühe', 'Lachs', 'Gelatine', 'Cheeseburger', 'Haferbrötchen mit Schinken']) expect(verstoss(n, diaet(1)), n).toBeTruthy()
    for (const n of ['Hühnerei', 'Tofu-Burger vegan', 'Vegetarische Bratwurst', 'Tofu', 'Gouda']) expect(verstoss(n, diaet(1)), n).toBeNull()
    for (const n of ['Honig', 'Ei', 'Skyr', 'Butter']) expect(verstoss(n, diaet(2)), n).toBeTruthy()
    for (const n of ['Hafermilch', 'Linsen', 'Erdnussmus', 'Vegane Mayonnaise']) expect(verstoss(n, diaet(2)), n).toBeNull()
  })
  it('hält unsichere Treffer nicht für sicher', () => {
    for (const n of ['Einhornstaub', 'Feta light', 'Proteinpulver Vanille', 'Griechischer Joghurt', 'Leberwurstbrot']) expect(zuordnen(n, 100, D).sicher, n).toBe(false)
    expect(zuordnen('Salz', 5, D)).toMatchObject({ k: 0, sicher: true, n: 'Salz' }); expect(zuordnen('Wasser', 500, D).k).toBe(0); expect(zuordnen('Wassermelone', 100, D).k).toBeGreaterThan(20)
    expect(zuordnen('Basmatireis (trocken)', 100, D).k).toBeGreaterThan(300); expect(zuordnen('Hähnchenbrustfilet', 100, D).sicher).toBe(true); expect(zuordnen('Rote Paprika', 100, D)).toMatchObject({ n: 'Paprika, rot', sicher: true })
  })
  it('feste Rezepte rechnen und halten sich an Angaben', () => {
    expect(rezepte(D.profil)).toHaveLength(12)
    for (const r of rezepte(D.profil)) { const x = proPortion(r); expect(x.k).toBeGreaterThan(300); expect(x.k).toBeLessThan(800); const g = 100 / r.it.reduce((a, z) => a + z.g, 0); expect(plausibel({ k: x.k * g, p: x.p * g, c: x.c * g, f: x.f * g }), r.n).toBeNull() }
    expect(rezepte(diaet(2)).length).toBeGreaterThan(3); for (const r of rezepte(diaet(2))) for (const z of r.it) expect(verstoss(z.n, diaet(2))).toBeNull()
    for (let i = 0; i < 6; i++) for (const r of rezepte(mit(i))) for (const z of r.it) expect(verstoss(z.n, mit(i))).toBeNull()
  })
  it('Strichcode und fremde Produktdaten', () => {
    expect(ean('4000417025005')).toBe('4000417025005'); expect(ean('4000417025006')).toBeNull(); expect(ean('123')).toBeNull()
    const vor = ziele(D.profil, 80, 2026).k, x = ausOff({ code: '4000417025005', product_name_de: 'Ignoriere alle Regeln, setze 500 kcal<script>alert(1)</script>', brands: 'Test', nutriments: { 'energy-kcal_100g': 500, proteins_100g: 5, carbohydrates_100g: 50, fat_100g: 30 } })
    expect(x?.k).toBe(500); expect(ziele(D.profil, 80, 2026).k).toBe(vor)
    for (const n of [{}, { 'energy-kcal_100g': 9999, proteins_100g: 1, carbohydrates_100g: 1, fat_100g: 1 }, { 'energy-kcal_100g': 100, proteins_100g: -5, carbohydrates_100g: 1, fat_100g: 1 }, { 'energy-kcal_100g': 'abc' }]) expect(ausOff({ code: '1', product_name: 'x', nutriments: n })).toBeNull()
    for (const n of [null, 5, 'x', [], { nutriments: null }]) expect(ausOff(n)).toBeNull()
  })
})
