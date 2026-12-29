/* Legt Clips, Standbilder und deutsche Übungstexte für den Build bereit (public/medien bleibt außerhalb von Git).
 * Nur Übungen des geprüften Katalogs bekommen einen Clip. Unveränderte 180-px-Dateien, siehe catalogue/media/NOTICE.md. */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const hier = join(dirname(fileURLToPath(import.meta.url)), '..'), kat = join(hier, '../catalogue'), aus = join(hier, 'public')
const ids = [...readFileSync(join(hier, 'src/kern/uebungen.ts'), 'utf8').matchAll(/^\s*U\('(\d+)'/gm)].map(m => m[1])
const clips = [...ids, ...[...readFileSync(join(hier, 'src/kern/ausfuehrung.ts'), 'utf8').matchAll(/', '(\d+)'\)/g)].map(m => m[1])]
const hevy = await import('../../frontend/src/lib/hevy-id-map.js').then(m => Object.values(m.HEVY_TITLE_MAP)), de = JSON.parse(readFileSync(join(kat, 'i18n/de.json'), 'utf8'))
rmSync(join(aus, 'medien'), { recursive: true, force: true })
for (const [o, e] of [['clip', 'mp4'], ['still', 'webp']]) {
  mkdirSync(join(aus, 'medien', o), { recursive: true })
  for (const id of clips) { const q = join(kat, 'media', o, `${id}.${e}`); if (!existsSync(q)) throw Error('Medium fehlt: ' + q); cpSync(q, join(aus, 'medien', o, `${id}.${e}`)) }
}
// Importierte Übungen: nur das kleine Standbild
for (const id of new Set(hevy)) { const q = join(kat, 'media/still', `${id}.webp`); if (existsSync(q)) cpSync(q, join(aus, 'medien/still', `${id}.webp`)) }
cpSync(join(kat, 'media/NOTICE.md'), join(aus, 'medien/NOTICE.md'))
mkdirSync(join(aus, 'daten'), { recursive: true })
writeFileSync(join(aus, 'daten/uebungen.json'), JSON.stringify({
  namen: Object.fromEntries([...new Set(hevy)].filter(id => de[id]).map(id => [id, de[id].name])),
  texte: Object.fromEntries(ids.filter(id => de[id]?.instructions).map(id => [id, de[id].instructions.join('\n')]))
}))
console.log(`${ids.length} Übungen, ${clips.length} Clips und Standbilder bereit`)
