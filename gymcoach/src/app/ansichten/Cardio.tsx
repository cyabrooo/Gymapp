import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsRun({ v }: { v: V }) {
  return <>
    <div style={{ padding: '28px 16px 10px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <button style={{ ...S.round }} aria-label="Cardio abbrechen" onClick={v.goCardio}><Ic n="x" /></button>
      <b style={{ fontWeight: 600, flex: 1 }}>{v.cTitle}</b>
    </div>
    <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, textAlign: 'center' }}>
      <div style={{ fontSize: 22, fontWeight: 600, color: v.acc }}>{v.runPhase}</div>
      <div style={{ ...S.num, fontSize: 104, lineHeight: 1 }}>{v.runTime}</div>
      <div style={{ ...S.muted }}>{'von '}{v.cMin}{' min'}{v.runSt ? ', ' + v.runSt : ''}</div>
      <div style={{ width: '100%', display: 'flex', gap: 2, margin: '18px 0' }}>
        {v.runSegs.map((p: V, i: number) => <span key={i} style={{ flex: p.m, height: 12, borderRadius: 4, background: '#2B302B', overflow: 'hidden' }}>
          <span style={{ display: 'block', height: 12, width: p.w, background: v.acc }} />
        </span>)}
      </div>
      <p style={{ margin: 0, maxWidth: 300 }}>{v.runTip}</p>
    </div>
    {!!v.runAsk && <div style={{ ...S.card, margin: '0 16px 24px' }}>
        <b style={{ fontWeight: 600 }}>Wie anstrengend war es?</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8, marginTop: 12 }}>
          {v.runRates.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.ghost, minHeight: 50 }}>{q.t}</button>)}
        </div>
      </div>}
    {!!v.runOn && <div style={{ padding: '12px 16px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.runPause} style={{ ...S.primary, flex: 1, background: '#232723', color: '#F3F5F0' }}>{v.runPauseT}</button>
          <button onClick={v.runEnd} style={{ ...S.primary, flex: 1, background: v.acc }}>Beenden</button>
        </div>
      </div>}
  </>
}
