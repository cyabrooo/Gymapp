import { S } from '../stil.ts'
import { Ic, Figur } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsCheck({ v }: { v: V }) {
  return <>
    <div style={{ padding: '28px 16px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
      <button style={{ ...S.round }} aria-label="Interview unterbrechen" onClick={v.ivClose}><Ic n="x" /></button>
      <b style={{ fontWeight: 600, flex: 1 }}>Wochen-Check</b>
      <span style={{ ...S.muted, fontSize: 15 }}>{v.ivPos}</span>
    </div>
    <div style={{ display: 'flex', gap: 5, padding: '14px 16px 0' }} aria-hidden="true">
      {v.ivBars.map((b: V, i: number) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: b.c }} />)}
    </div>
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: '32px 20px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span style={{ width: 96, height: 96, flex: 'none', borderRadius: 48, overflow: 'hidden', background: '#232723' }}><Figur f={v.fig} w={96} acc={v.acc} /></span>
      <h1 style={{ ...S.h1, marginBottom: 12 }} aria-live="polite">{v.ivT}</h1>
      {v.ivOpts.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.opt, flex: 'none', minHeight: 64, fontSize: 18, fontWeight: 500, background: '#232723', boxShadow: q.ring }}>{q.t}</button>)}
      {!!v.ivNote && <>
        <p style={{ ...S.muted, margin: 0 }}>{v.ivHint}</p>
        <textarea value={v.wkNote} onChange={v.setNote} aria-label="Notiz für den Coach" placeholder="Schreiben oder diktieren" rows={4} style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #4A504A', borderRadius: 14, background: '#0B0D0B', color: 'inherit', font: 'inherit', padding: '14px 16px', resize: 'none', flex: 'none' }}></textarea>
        <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
          <button onClick={v.dicTap} aria-label={v.dicL} aria-pressed={v.dic} style={{ width: 52, height: 52, flex: 'none', border: 0, borderRadius: 14, background: v.dicBg, color: v.dicFg, display: 'grid', placeItems: 'center' }}>
            {!!v.dicOff && <Ic n="mic" s={22} />}
            {!!v.dic && <span style={{ width: 16, height: 16, borderRadius: 3, background: '#10140A' }} />}
          </button>
          <button onClick={v.ivEnd} style={{ ...S.primary, flex: 1, background: v.acc }}>{v.ivCta}</button>
        </div>
        {!!v.dicInfo && <p role="status" style={{ ...S.muted, fontSize: 14, margin: 0 }}>{v.dicInfo}</p>}
      </>}
    </div>
    {!!v.ivPrev && <div style={{ padding: '0 20px 24px' }}><button onClick={v.ivBack} style={{ ...S.link, width: '100%', color: '#F3F5F0' }}>Eine Frage zurück</button></div>}
  </>
}
