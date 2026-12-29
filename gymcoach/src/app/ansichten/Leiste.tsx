/* Die Coach-Leiste: auf jeder Hauptseite unten. Schreiben, sprechen, Bild schicken, alles an einer Stelle. */
import { useEffect } from 'react'
import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'
const knopf = { width: 48, height: 48, flex: 'none', border: 0, borderRadius: 24, display: 'grid', placeItems: 'center', padding: 0 } as const
const halte = (e: { preventDefault: () => void }) => e.preventDefault() // die Tastatur bleibt offen, wenn man daneben tippt

export function Leiste({ v }: { v: V }) {
  // Android lässt das Feld aktiv, wenn man die Tastatur wegwischt. Dann käme die Navigation nicht zurück
  useEffect(() => { let h = innerHeight; const f = () => { const n = innerHeight; if (n - h > 120) document.querySelector<HTMLElement>('[data-frage]')?.blur(); h = n }; addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return <div className={v.anf ? 'leiste chat' : 'leiste'} style={{ background: '#121512', borderTop: '1px solid #2B302B', padding: '8px 12px' }}>
    {!!v.anh.length && <div style={{ display: 'flex', gap: 8, padding: '6px 0 10px' }}>{v.anh.map((q: V, i: number) => <div key={i} style={{ position: 'relative' }}><img src={q.b} alt={'Bild ' + (i + 1)} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12, display: 'block' }} /><button onClick={q.weg} aria-label={'Bild ' + (i + 1) + ' entfernen'} style={{ ...S.round, position: 'absolute', top: -8, right: -8, width: 32, height: 32, background: '#333833' }}><Ic n="x" s={16} /></button></div>)}</div>}
    {!!v.quick.length && <div className="hilfe" style={{ gap: 8, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 8 }}>{v.quick.map((q: V) => <button key={q.t} onPointerDown={halte} onClick={q.tap} style={{ ...S.chip, flex: 'none', fontSize: 15, padding: '0 12px', background: '#232723', color: '#F3F5F0' }}>{q.t}</button>)}</div>}
    {!!v.dicInfo && <p role="status" style={{ ...S.muted, fontSize: 14, margin: '0 4px 8px' }}>{v.dicInfo}</p>}
    <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
      <button onClick={v.anhGo} aria-label="Bild anhängen" style={{ ...knopf, width: 40, background: 'transparent', color: '#C6CCC0' }}><Ic n="bild" s={24} /></button>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'flex-end', background: '#0C0E0C', border: '1px solid #4A514A', borderRadius: 24 }}>
        <textarea data-frage aria-label="Frage an den Coach" rows={v.zeilen} value={v.draft} onChange={v.setDraft} onKeyDown={v.taste} enterKeyHint="send" placeholder={v.dicPh} style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', border: 0, outline: 'none', background: 'transparent', color: '#F3F5F0', font: '400 16px/22px Barlow,Roboto,sans-serif', padding: '12px 0 12px 16px', resize: 'none', scrollbarWidth: 'none' }} />
        <button onPointerDown={halte} onClick={v.dicTap} aria-label={v.dicL} aria-pressed={v.dic} style={{ ...knopf, width: 44, height: 46, background: v.dic ? '#F3F5F0' : 'transparent', color: v.dic ? '#10140A' : '#C6CCC0' }}>{v.dic ? <span style={{ width: 14, height: 14, borderRadius: 3, background: '#10140A' }} /> : <Ic n="mic" s={21} />}</button>
      </div>
      {v.hatText ? <button onPointerDown={halte} onClick={v.send} aria-label="Senden" style={{ ...knopf, background: v.acc, color: '#10140A' }}><Ic n="send" /></button>
        : <button onClick={v.openTalk} aria-label="Mit dem Coach sprechen" style={{ ...knopf, background: v.acc, color: '#10140A' }}><Ic n="stimme" s={24} /></button>}
    </div>
  </div>
}
