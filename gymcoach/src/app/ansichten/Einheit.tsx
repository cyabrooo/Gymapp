import { S } from '../stil.ts'
import { Belohnung } from './Erfolge.tsx'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsWork({ v }: { v: V }) {
  return <>
    <div style={{ padding: '28px 16px 10px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <button style={{ ...S.round }} aria-label="Training verlassen" onClick={v.leaveWork}><Ic n="x" /></button>
      <div style={{ flex: 1 }}>
        <b style={{ fontWeight: 600 }}>{'Einheit '}{v.workUnit}{v.workName ? ', ' + v.workName : ''}</b>
        <div style={{ ...S.muted, fontSize: 15 }}>{v.doneSets}{' von '}{v.allSets}{' Sätzen'}</div>
      </div>
      <button style={{ ...S.round }} aria-label="Mit dem Coach sprechen" onClick={v.openTalk}><Ic n="mic" s={22} /></button>
      <button onClick={v.finish} style={{ ...S.ghost }}>Beenden</button>
    </div>
    <div style={{ display: 'flex', gap: 5, padding: '0 16px' }}>
      {v.segs.map((s: V, i: number) => <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: s.c }} />)}
    </div>
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {!!v.warmOpen && <div style={{ background: '#232723', borderRadius: 16, padding: '14px 16px' }}>
          <b style={{ fontWeight: 600 }}>{'Zuerst aufwärmen: 5 min '}{v.warmDev}</b>
          <p style={{ margin: '4px 0 12px', fontSize: 15 }}>Locker, danach ein leichter Satz an der ersten Übung.</p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={v.warmDone} style={{ ...S.ghost, flex: 1 }}>Erledigt</button>
            <button onClick={v.warmSwap} style={{ ...S.ghost, flex: 1 }}>Anderes Gerät</button>
          </div>
        </div>}
      <div>
        <h1 style={{ ...S.num, fontSize: 36, lineHeight: 1.05, margin: 0 }}>{v.cur.n}</h1>
        {!!v.cur.v && <div style={{ color: v.acc, fontSize: 18, fontWeight: 500, marginTop: 4 }}>{v.cur.v}</div>}
        <div style={{ ...S.muted, marginTop: 4 }}>{v.cur.m}{'. Ziel: '}{v.cur.scheme}<br />{'Pause '}{v.pauseNow}{' min. '}{v.pauseWhy}</div>
        <button onClick={v.showCur} style={{ ...S.ghost, marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 8 }}><svg width={18} height={18} viewBox="0 0 24 24" fill={v.acc} aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>Ausführung ansehen</button>
        {!!v.tauschWork && <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>{!!v.besetzt && <button onClick={v.besetzt} style={{ ...S.ghost, flex: 1 }}>Besetzt, später</button>}<button onClick={v.tauschWork} style={{ ...S.ghost, flex: 1 }}>Andere Übung</button></div>}
      </div>
      <div style={{ background: '#181B18', borderRadius: 14, padding: '12px 16px', fontSize: 15 }}>{(v.cur.tip ?? []).map(([t, x]: [string, string]) => <div key={t}><span style={{ ...S.muted }}>{t}: </span>{x}</div>)}{!!v.cur.warum && <div style={{ ...S.muted, marginTop: 6 }}>{v.cur.warum}</div>}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {v.sets.map((s: V, i: number) => <div key={i} style={{ background: s.bg, borderRadius: 16, padding: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          {!v.mitKg && <span style={{ ...S.num, fontSize: 18, flex: 1, paddingLeft: 10, whiteSpace: 'nowrap', ...S.muted }}>{'Satz '}{s.no}</span>}
          {!!v.mitKg && <div style={{ flex: 1.15, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button style={{ ...S.step2 }} aria-label="Gewicht verringern" onClick={s.wm}><Ic n="minus" /></button>
            <span style={{ textAlign: 'center' }}>
              <input aria-label={`Gewicht in kg, Satz ${s.no}`} inputMode="decimal" value={s.w} onChange={s.setW} onBlur={s.raus} onFocus={s.alles} style={{ ...S.num, fontSize: 25, lineHeight: 1, width: 52, textAlign: 'center', background: 'transparent', border: 0, color: 'inherit', padding: 0 }} />
              <br />
              <span style={{ ...S.muted, fontSize: 13 }}>kg</span>
            </span>
            <button style={{ ...S.step2 }} aria-label="Gewicht erhöhen" onClick={s.wp}><Ic n="plus" /></button>
          </div>}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button style={{ ...S.step2 }} aria-label={(v.sek ? 'Sekunden' : 'Wiederholungen') + ' verringern'} onClick={s.rm}><Ic n="minus" /></button>
            <span style={{ textAlign: 'center' }}>
              <input aria-label={`${v.sek ? 'Sekunden' : 'Wiederholungen'}, Satz ${s.no}`} inputMode="numeric" value={s.r} onChange={s.setR} onBlur={s.raus} onFocus={s.alles} style={{ ...S.num, fontSize: 25, lineHeight: 1, width: 34, textAlign: 'center', background: 'transparent', border: 0, color: 'inherit', padding: 0 }} />
              <br />
              <span style={{ ...S.muted, fontSize: 13 }}>{v.sek ? 'Sek.' : 'Wdh.'}</span>
            </span>
            <button style={{ ...S.step2 }} aria-label={(v.sek ? 'Sekunden' : 'Wiederholungen') + ' erhöhen'} onClick={s.rp}><Ic n="plus" /></button>
          </div>
          <button onClick={s.tick} aria-pressed={s.done} aria-label="Satz erledigt" style={{ width: 52, height: 52, flex: 'none', borderRadius: 14, border: `2px solid ${s.tb}`, background: s.tbg, color: '#10140A', display: 'grid', placeItems: 'center' }}>
            {!!s.done && <Ic n="check" />}
          </button>
        </div>)}
      </div>
      {!!v.halten && !v.askRir && <button onClick={v.halten.tap} aria-live="off" style={{ ...S.primary, flex: 'none', background: v.halten.an ? v.acc : '#333833', color: v.halten.an ? '#10140A' : '#F3F5F0', ...(v.halten.an ? { ...S.num, fontSize: 30, minHeight: 72 } : {}) }}>{v.halten.t}</button>}
      {!!v.askRir && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>{v.rirT}</b>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8, marginTop: 12 }}>
            {v.rirs.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.num, fontSize: 22, minHeight: 50, border: 0, borderRadius: 12, background: '#333833', color: '#F3F5F0' }}>{q.t}</button>)}
          </div>
        </div>}
      {!!v.workNote && <div style={{ display: 'flex', gap: 10, color: v.acc }}><Ic n="spark" /><span style={{ flex: 1 }}>{v.workNote}</span></div>}
    </div>
    {!!v.resting && <div style={{ background: '#232723', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}><span style={{ ...S.num, fontSize: 34 }}>{v.restText}</span><span style={{ ...S.muted }}>{' Pause'}</span></div>
        <button onClick={v.restPlus} style={{ ...S.ghost }}>+30 s</button>
        <button onClick={v.restSkip} style={{ ...S.ghost }}>Weiter</button>
      </div>}
    <div style={{ display: 'flex', gap: 10, padding: '12px 16px 24px' }}>
      <button onClick={v.prevEx} style={{ ...S.primary, flex: 1, background: '#232723', color: '#F3F5F0' }}>Zurück</button>
      <button onClick={v.nextEx} style={{ ...S.primary, flex: 2, background: v.acc }}>{v.nextLabel}</button>
    </div>
  </>
}

export function IsDone({ v }: { v: V }) {
  return <>
    <div style={{ flex: 1, padding: '80px 20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: v.acc, color: '#10140A', display: 'grid', placeItems: 'center' }}><Ic n="check" /></div>
      <h1 style={{ ...S.h1 }}>{'Einheit '}{v.fertigUnit}{' geschafft'}</h1>
      <div style={{ display: 'flex', gap: 28 }}>
        <div><div style={{ ...S.num, fontSize: 40 }}>{v.doneSets}</div><div style={{ ...S.muted }}>Sätze</div></div>
        <div><div style={{ ...S.num, fontSize: 40 }}>{v.volume}</div><div style={{ ...S.muted }}>kg bewegt</div></div>
      </div>
      {!!v.plus1 && <Belohnung p={v.plus1} />}
      <div style={{ ...S.card }}><b style={{ fontWeight: 600 }}>Für das nächste Mal</b><p style={{ margin: '6px 0 0' }}>{v.nextTime}</p></div>
      <div style={{ flex: 1 }} />
      <button onClick={v.closeDone} style={{ ...S.primary, background: v.acc }}>Fertig</button>
    </div>
  </>
}
