import { S } from '../stil.ts'
import { PlanBearbeiten } from './BlattPlan.tsx'
import { Ic, PlanKarte } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsPlan({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <h1 style={{ ...S.h1, flex: 1 }}>Training</h1>
      <button onClick={v.openSources} style={{ ...S.ghost }}>Warum so?</button>
    </div>
    <div style={{ ...S.seg }}>
      {v.kinds.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.isKraft && <>
      <PlanKarte k={v.planKarte} acc={v.acc} />
      <div style={{ ...S.seg }}>
        {v.units.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} aria-label={q.l} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span><span style={{ fontSize: 18, fontWeight: 600 }}>{v.unitName || v.unitTitle}</span>{!!v.unitName && <><br /><span style={{ ...S.muted, fontSize: 15 }}>{v.unitTitle}</span></>}</span>
        <span style={{ ...S.muted }}>{v.unitMin}{' min'}</span>
      </div>
      {!v.pe && <div style={{ ...S.seg }}>
        {v.pviews.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>}
      {!!v.pe && <PlanBearbeiten v={v} />}
      {!!v.pvMus && <>
        <div style={{ ...S.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {!!v.notTrip && <div style={{ display: 'flex', gap: 6 }}>
                {v.mscope.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 11px', background: q.bg, color: q.fg }}>{q.t}</button>)}
              </div>}
            <div style={{ display: 'flex', gap: 6 }}>
              {v.mfigs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 10px', background: q.bg, color: q.fg }}>{q.t}</button>)}
            </div>
          </div>
          <div style={{ borderRadius: 16, padding: '10px 0', background: 'radial-gradient(circle at 50% 46%,#F4F5F1 0,#E6E8E2 46%,#C9CDC6 100%)' }}>
            <canvas ref={v.figRef} width={650} height={880} tabIndex={0} role="img" aria-label={v.mAl} style={{ display: 'block', width: '100%', maxWidth: 360, aspectRatio: 0.74, margin: '0 auto', touchAction: 'pan-y', cursor: 'grab' }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>{v.mturn.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.ghost, flex: 1 }}>{q.t}</button>)}</div>
          {!!v.mErr && <p style={{ margin: 0 }}>{'Die Figur konnte nicht geladen werden. '}<button onClick={v.mRetry} style={{ ...S.link, color: v.acc }}>Nochmal laden</button></p>}
          <div style={{ minHeight: 84 }} aria-live="polite">
            <b style={{ fontWeight: 600, fontSize: 18 }}>{v.mName}</b>
            <p style={{ margin: '2px 0 0', fontSize: 15, ...S.muted }}>{v.mInfo}</p>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 14, ...S.muted }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: '#C23A2C' }} />Trainiert</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: '#D68A73' }} />Hilft mit</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: '#E0B396' }} />Nicht dabei</span>
          </div>
        </div>
        <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
          {v.mRows.map((e: V, i: number) => <button key={i} onClick={e.tap} aria-pressed={e.on} style={{ width: '100%', border: 0, borderTop: e.line, background: 'transparent', color: e.c, font: 'inherit', textAlign: 'left', minHeight: 48, padding: '6px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 500 }}>{e.t}</span>
            <span style={{ ...S.num, fontSize: 18 }}>{e.v}</span>
          </button>)}
        </div>
        <p style={{ margin: 0, fontSize: 15, ...S.muted }}>{v.mHelp}{' '}{v.mNo}</p>
        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.4, ...S.muted }}>Figur in Blender erstellt. Körperdaten: BodyParts3D © DBCLS und HuBMAP Human Reference Atlas (<a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener" style={{ color: 'inherit' }}>CC BY 4.0</a>{'), MakeHuman (CC0), über '}<a href="https://github.com/MervinR07/open-anatomy-3d" target="_blank" rel="noopener" style={{ color: 'inherit' }}>open-anatomy-3d</a>. Bearbeitet: geglättet, angezogen, Muskeln ergänzt.</p>
      </>}
      {!!v.pvEx && !v.pe && <>
        {!!v.planDa && <div style={{ ...S.muted, fontSize: 15, marginTop: -4 }}>{v.vorher}</div>}
        {!!v.exs.length && <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
          {v.exs.map((e: V, i: number) => <button key={i} onClick={e.open} style={{ width: '100%', border: 0, borderTop: e.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 66, padding: '10px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 12, background: '#232723', color: v.acc, display: 'grid', placeItems: 'center' }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
            </span>
            <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{e.n}</span><br /><span style={{ fontSize: 15, color: v.acc }}>{e.v}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{e.m}</span></span>
            <span style={{ ...S.num, fontSize: 18, textAlign: 'right' }}>{e.scheme}<br /><span style={{ ...S.muted }}>{e.w}</span></span>
          </button>)}
        </div>}
        {!!v.planFehlt && <p style={{ margin: 0, fontSize: 15, color: '#FFB13D' }}>{v.planFehlt}</p>}
        {!!v.kannPe && <button onClick={v.peAn} style={{ ...S.ghost, width: '100%' }}>Plan bearbeiten</button>}
        {!!v.kannDazu && <button onClick={v.planDazu} style={{ ...S.ghost, width: '100%' }}>{v.dazuT}</button>}
        {!!v.planGrund && <div style={{ ...S.card }}><b style={{ fontWeight: 600 }}>So hat dein Coach geplant</b><p style={{ margin: '6px 0 0', fontSize: 15 }}>{v.planGrund}</p></div>}
      </>}
      {!!v.unlocked && !v.pe && !!v.exs.length && <button onClick={v.startWorkout} style={{ ...S.primary, background: v.acc }}>{'Einheit '}{v.unit}{' starten'}</button>}
      {!v.pe && <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
        {([['Split wählen', v.splitZeile, v.splitAuf], ['Plan mitbringen', 'Aus Hevy, Screenshots oder Text', v.planHolen], ...(v.planDa ? [['Plan bewerten lassen', 'Umfang, Lücken und was du zuerst ändern solltest', v.planBewerten]] : []), ...(v.planVorher ? [['Vorigen Plan zurückholen', 'Der letzte Plan ist noch gespeichert', v.planVorher]] : [])] as [string, string, () => void][]).map(([t, d, tap], i) => <button key={t} onClick={tap} style={{ width: '100%', border: 0, borderTop: i ? '1px solid #2B302B' : '0', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 58, padding: '8px 0', display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{d}</span></span><Ic n="vor" s={18} /></button>)}
      </div>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={v.askChange} style={{ ...S.ghost, flex: 1 }}>Coach fragen</button>
        {!!v.planDa && <button onClick={v.planNeu} style={{ ...S.ghost, flex: 1 }}>Plan neu erstellen</button>}
      </div>
    </>}
    {!!v.isCardioPlan && <>
      <div style={{ ...S.wrap }}>
        {v.devices.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div style={{ ...S.seg }}>
        {v.styles.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1, fontWeight: 500 }}>Dauer</span>
        <button style={{ ...S.step }} aria-label="kürzer" onClick={v.cMinus}><Ic n="minus" /></button>
        <span style={{ ...S.num, fontSize: 28, width: 84, textAlign: 'center' }}>{v.cMin}{' min'}</span>
        <button style={{ ...S.step }} aria-label="länger" onClick={v.cPlus}><Ic n="plus" /></button>
      </div>
      <div style={{ ...S.card }}>
        <div style={{ display: 'flex', gap: 2, height: 44, alignItems: 'flex-end' }} aria-hidden="true">
          {v.phases.map((p: V, i: number) => <span key={i} style={{ flex: p.m, height: p.h, borderRadius: '4px 4px 0 0', background: p.c }} />)}
        </div>
        <div style={{ fontWeight: 600, marginTop: 12 }}>{v.cTitle}</div>
        <p style={{ margin: '4px 0 0', fontSize: 15 }}>{v.cHow}</p>
      </div>
      {!!v.unlocked && <button onClick={v.startCardio} style={{ ...S.primary, background: v.acc }}>{v.cCta}</button>}
      {!!v.locked && <p style={{ margin: 0 }}>Gesperrt, bis du die ärztliche Freigabe im Profil bestätigst.</p>}
      <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>Cardio erhöht dein Kalorienziel nicht sofort. Die App korrigiert es über deinen Gewichtstrend.</p>
    </>}
  </>
}
