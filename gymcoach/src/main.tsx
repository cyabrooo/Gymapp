import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'
import { setzeAnleitung } from './app/vm/training.ts'
import { setzeNamen } from './kern/import.ts'
import { lade, type Alltag, type Zeile } from './kern/lebensmittel.ts'
import './app/stil.css'

const hol = async <T,>(u: string): Promise<T | null> => { try { const r = await fetch(u); return r.ok ? await r.json() as T : null } catch { return null } }
const w = document.getElementById('wurzel')!
Promise.all([hol<{ bls: Zeile[]; alltag: Alltag[] }>('./daten/lebensmittel.json'), hol<{ namen: Record<string, string>; texte: Record<string, string> }>('./daten/uebungen.json')]).then(([l, u]) => {
  if (l) lade(l.bls, l.alltag)
  if (u) { setzeNamen(u.namen); setzeAnleitung(u.texte) }
  createRoot(w).render(<App />)
})
