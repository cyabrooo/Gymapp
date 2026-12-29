import { S } from '../stil.ts'
import { Ic, Figur } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsTalk({ v }: { v: V }) {
  return <>
    <div style={{ padding: '28px 16px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
      <button style={{ ...S.round }} aria-label="Gespräch beenden" onClick={v.talkEnd}><Ic n="x" /></button>
      <b style={{ fontWeight: 600, flex: 1 }}>{v.coachName}</b>
      <button onClick={v.toggleSound} aria-pressed={v.sound} style={{ ...S.ghost }}>{v.soundT}</button>
    </div>
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '6px 20px 0', gap: 10 }}>
      <div style={{ position: 'relative', width: v.talkLive ? 190 : 270, height: v.talkLive ? 190 : 270, flex: 'none' }}>
        {!!v.waving && <span className="welle" style={{ position: 'absolute', inset: 0, borderRadius: 135, border: `5px solid ${v.acc}` }} />}
        <span style={{ position: 'absolute', inset: 15, borderRadius: 120, overflow: 'hidden', background: '#232723' }}><Figur f={v.fig} w={v.talkLive ? 160 : 240} acc={v.acc} /></span>
      </div>
      <div role="status" style={{ fontWeight: 600, color: v.acc }}>{v.talkState}</div>
      <div style={{ alignSelf: 'stretch', flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', textAlign: 'center' }}>
        {!!v.talkQ && <div style={{ ...S.muted, marginBottom: 8 }}>„{v.talkQ}“</div>}
        <div style={{ fontSize: 19, lineHeight: 1.4 }}>{v.talkA}</div>
        {!!v.talkAct && <button onClick={v.talkDo} style={{ ...S.ghost, marginTop: 12, background: v.acc, color: '#10140A' }}>{v.talkAct}</button>}
      </div>
    </div>
    <div style={{ padding: '12px 16px 24px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      <div style={{ ...S.wrap, justifyContent: 'center' }}>
        {v.phrases.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: '#232723', color: '#F3F5F0' }}>{q.t}</button>)}
      </div>
      {!!v.talkLive && <div style={{ alignSelf: 'stretch' }}><div style={{ ...S.muted, fontSize: 14, marginBottom: 6, textAlign: 'center' }}>So lange warte ich, wenn du Pause machst</div><div style={{ ...S.seg }}>{v.geduld.map((q: V) => <button key={q.t} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, fontSize: 15, padding: 0, background: q.bg, color: q.fg }}>{q.t}</button>)}</div></div>}
      {!!v.talkFertig && <button onClick={v.talkFertig} style={{ ...S.primary, background: v.acc }}>Fertig, jetzt antworten</button>}
      {!!v.talkStopp && <button onClick={v.talkStopp} style={{ ...S.primary, background: '#333833', color: '#F3F5F0' }}>Stopp, ich bin dran</button>}
      <div style={{ ...S.muted, fontSize: 15, minHeight: 20 }}>{v.liveInfo}</div>
      <div style={{ display: 'flex', gap: 10, alignSelf: 'stretch' }}>
        <button onClick={v.micTap} style={{ ...S.primary, flex: 1.4, background: v.micBg }}>{v.micLabel}</button>
        <button onClick={v.talkPic} style={{ ...S.primary, flex: 1, background: '#333833', color: '#F3F5F0' }}>Foto zeigen</button>
      </div>
      <div style={{ ...S.muted, fontSize: 14, textAlign: 'center' }}>{v.talkHinweis}</div>
    </div>
  </>
}
