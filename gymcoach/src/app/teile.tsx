/* Kleine Bauteile: Symbole, Coach-Figur, Übungsclip. */
import { memo, useEffect, useRef, useState } from 'react'
import { S } from './stil.ts'
const I: Record<string, string> = {
  back: 'M15 5l-7 7 7 7',
  check: 'M5 12.500l4.500 4.500L19 7',
  minus: 'M6 12h12',
  plus: 'M12 6v12M6 12h12',
  x: 'M6 6l12 12M18 6L6 18',
  send: 'M12 19V5M6 11l6-6 6 6',
  lock: 'M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11',
  spark: 'M13 3L5 14h6l-1 7 8-11h-6z',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4',
  vor: 'M9 5l7 7-7 7',
  hoch: 'M12 19V5M6 11l6-6 6 6',
  runter: 'M12 5v14M6 13l6 6 6-6',
  tausch: 'M4 8h14l-4-4M20 16H6l4 4',
  bild: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.500h.01'
}
export const Ic = ({ n, s = 22 }: { n: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d={I[n]} /></svg>

export interface Fig { name: string; skin: string; neck: string; hair: string; beard: string; back: string; top: string }
export const FIGS: Fig[] = [
  { name: 'Jonas', skin: '#D9A07C', neck: '#C48B68', hair: '#33241C', beard: '.45', back: 'M0 0', top: 'M58 88C52 44 80 32 104 32C136 30 148 56 142 88C139 76 135 69 127 64C108 71 86 67 73 64C64 70 61 78 58 88Z' },
  { name: 'Mira', skin: '#CF9470', neck: '#B87E5C', hair: '#4A2A1E', beard: '0', back: 'M130 50C170 46 182 100 164 142C159 153 146 148 149 136C157 106 150 84 128 78Z', top: 'M58 100C50 48 78 32 100 32C124 32 150 48 142 100C139 80 128 66 110 57C94 72 70 76 58 100Z' }
]
export const Figur = memo(({ f, w, acc }: { f: Fig & { smile: number; open: number }; w: number; acc: string }) => <svg width={w} height={Math.round(w * 1.1)} viewBox="0 0 200 220" aria-hidden="true" style={{ display: 'block' }}>
  <path d={f.back} fill={f.hair} /><path d="M14 222C16 176 56 162 82 156L118 156C144 162 184 176 186 222Z" fill={acc} /><path d="M84 128L116 128L118 157Q100 180 82 157Z" fill={f.neck} />
  <path d="M78 157Q86 196 100 200Q114 196 122 157" fill="none" stroke="#10140A" strokeWidth="3" /><path d="M92 198h16v9a8 8 0 0 1-16 0z" fill="#10140A" /><circle cx="61" cy="100" r="8" fill={f.neck} /><circle cx="139" cy="100" r="8" fill={f.neck} />
  <path d="M62 82C62 42 138 42 138 82L137 106C135 134 114 148 100 148C86 148 65 134 63 106Z" fill={f.skin} /><path d="M63 102C64 134 86 148 100 148C114 148 136 134 137 102C132 116 124 119 118 117C109 111 91 111 82 117C76 119 68 116 63 102Z" fill={f.hair} opacity={f.beard} />
  <path d={f.top} fill={f.hair} /><path d="M76 86Q84 81 92 85M108 85Q116 81 124 86" fill="none" stroke={f.hair} strokeWidth="3.5" strokeLinecap="round" />
  <ellipse className="auge" cx="84" cy="97" rx="4" ry="5" fill="#1B1512" /><ellipse className="auge" cx="116" cy="97" rx="4" ry="5" fill="#1B1512" /><path d="M96 111Q100 115 104 111" fill="none" stroke={f.neck} strokeWidth="3" strokeLinecap="round" />
  <path d="M88 124Q100 135 112 124" fill="none" stroke="#5A1F1C" strokeWidth="3.5" strokeLinecap="round" opacity={f.smile} /><g opacity={f.open}><ellipse className="mund" cx="100" cy="127" rx="10" ry="8" fill="#5A1F1C" /></g>
</svg>)

/* Unveränderte 180-px-Medien aus dem openGym-Katalog, © Gym visual (NOTICE.md). */
export function Clip({ id, laeuft, langsam, name, tap }: { id: string; laeuft: boolean; langsam: boolean; name: string; tap: () => void }) {
  const r = useRef<HTMLVideoElement>(null), [weg, setWeg] = useState(false)
  useEffect(() => { const x = r.current; if (!x) return; x.playbackRate = langsam ? 0.5 : 1; if (laeuft) x.play().catch(() => {}); else x.pause() }, [laeuft, langsam, id])
  return <div style={{ borderRadius: 18, background: '#fff', position: 'relative', display: 'grid', placeItems: 'center', minHeight: 250, overflow: 'hidden', flex: 'none' }}>
    {weg ? <p style={{ color: '#333', margin: 20 }}>Für diese Übung gibt es keinen Clip.</p> : <video key={id} ref={r} src={`./medien/clip/${id}.mp4`} poster={`./medien/still/${id}.webp`} loop muted playsInline autoPlay={laeuft} onError={() => setWeg(true)} onClick={tap} aria-label={'Ausführung: ' + name} style={{ width: 250, height: 250, objectFit: 'contain' }} />}
    {!laeuft && !weg && <button onClick={tap} aria-label="Abspielen" style={{ ...S.round, position: 'absolute', width: 76, height: 76, borderRadius: 38, background: '#10140A', color: '#fff' }}><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg></button>}
    <span style={{ position: 'absolute', right: 10, bottom: 6, fontSize: 11, color: '#666' }}>© Gym visual</span>
  </div>
}

/** Stand des Trainingsplans: Coach baut, noch keiner da, Fehler oder nur eine Vorlage. */
export function PlanKarte({ k, acc }: { k: { t: string; d: string; l?: boolean; f?: boolean; k: { t: string; h?: boolean; tap: () => void }[] } | null; acc: string }) {
  if (!k) return null
  return <div style={{ ...S.card, boxShadow: 'inset 0 0 0 2px ' + (k.f ? '#FF9B8A' : acc) }} role={k.f ? 'alert' : 'status'}>
    <b style={{ fontWeight: 600, fontSize: 20 }}>{k.t}</b>
    <p style={{ margin: '6px 0 0', fontSize: 15 }}>{k.d}</p>
    {!!k.l && <div className="laeuft" style={{ height: 4, borderRadius: 2, marginTop: 14, background: '#2B302B', overflow: 'hidden' }}><div style={{ height: 4, width: '35%', borderRadius: 2, background: acc }} /></div>}
    {!!k.k.length && <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
      {k.k.map(b => <button key={b.t} onClick={b.tap} style={b.h ? { ...S.primary, background: acc } : { ...S.ghost }}>{b.t}</button>)}
    </div>}
  </div>
}
