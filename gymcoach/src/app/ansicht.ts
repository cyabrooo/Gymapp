/* Aus Daten und Zustand entsteht hier alles, was die Bildschirme zeigen. Kein Bildschirm rechnet selbst. */
import type { App } from './App.tsx'
import { basis } from './vm/basis.ts'
import { heute } from './vm/heute.ts'
import { training } from './vm/training.ts'
import { woche } from './vm/woche.ts'
import { plan } from './vm/plan.ts'
import { essen } from './vm/essen.ts'
import { coach } from './vm/coach.ts'
import { erfolge } from './vm/erfolge.ts'
import { verlauf } from './vm/verlauf.ts'
import { einstellungen } from './vm/einstellungen.ts'
import { einrichtung } from './vm/einrichtung.ts'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type V = any
export function ansicht(a: App): V {
  const b = basis(a)
  return { ...b, ...einrichtung(a, b), ...heute(a, b), ...training(a, b), ...woche(a, b), ...plan(a, b), ...essen(a, b), ...coach(a, b), ...verlauf(a, b), ...erfolge(a, b), ...einstellungen(a, b) }
}
