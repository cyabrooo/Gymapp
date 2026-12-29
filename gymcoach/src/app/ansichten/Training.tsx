import { S } from '../stil.ts'
import { PlanBearbeiten } from './BlattPlan.tsx'
import { Ic, PlanKarte, Still } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsPlan({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <h1 style={{ ...S.h1, flex: 1 }}>{v.pe ? 'Bearbeiten' : 'Training'}</h1>
      {v.pe ? <button onClick={v.peAus} style={{ ...S.ghost, background: v.acc, color: '#10140A' }}>Fertig</button> : !!v.unlocked && <button onClick={v.aendern} style={{ ...S.ghost, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Ic n="stift" s={18} />Ändern</button>}
    </div>
    {!v.pe && !v.leer && !!v.tagleiste.length && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4, flex: 'none' }}>
      {v.tagleiste.map((q: V) => <button key={q.t} onClick={q.tap} aria-pressed={q.on} aria-label={q.l} style={{ border: 0, borderRadius: 14, minHeight: 64, padding: '6px 0', background: q.on ? v.acc : '#181B18', color: q.on ? '#10140A' : '#F3F5F0', boxShadow: q.heute && !q.on ? 'inset 0 0 0 2px #4A514A' : 'none', font: '500 15px Barlow,sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        {q.t}<span style={{ display: 'flex', gap: 1, height: 20, alignItems: 'center', opacity: q.on || q.e || q.c ? 1 : .5 }}>{!!q.e && <Ic n="kraft" s={q.c ? 17 : 20} />}{!!q.c && <Ic n="lauf" s={q.c && q.e ? 17 : 20} />}{!q.e && !q.c && <span style={{ width: 5, height: 5, borderRadius: 3, background: 'currentColor' }} />}</span>
      </button>)}
    </div>}
    {!v.pe && !!v.einheitl.length && <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -16px', padding: '0 16px', flex: 'none' }}>
      {v.einheitl.map((q: V) => <button key={q.l} onClick={q.tap} aria-pressed={q.on} aria-label={q.l} style={{ ...S.chip, flex: 'none', background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>}
    {!!v.isKraft && <>
      <PlanKarte k={v.planKarte} acc={v.acc} />
      {!!v.pe && <PlanBearbeiten v={v} />}
      {!v.pe && !!v.exs.length && !!v.pvEx && <>
        <div>
          <div style={{ ...S.num, fontSize: 28, lineHeight: 1.1 }}>{v.unitKopf}</div>
          <div style={{ ...S.muted, fontSize: 15 }}>{v.unitUnter}</div>
          {!!v.vonReise && <button onClick={v.vonReise} style={{ ...S.link, padding: 0, color: v.acc, fontSize: 15 }}>Zurück zum normalen Plan</button>}
        </div>
        {!!v.unlocked && <button onClick={v.startEinheit} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Training starten</button>}
        <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 14px' }}>
          {v.exs.map((e: V, i: number) => <button key={i} onClick={e.open} style={{ width: '100%', border: 0, borderTop: e.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 72, padding: '8px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Still id={e.bild} />
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ fontWeight: 500 }}>{e.n}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{e.v}</span></span>
            <span style={{ ...S.num, fontSize: 18, textAlign: 'right', flex: 'none' }}>{e.scheme}{!!e.w && <><br /><span style={{ ...S.muted }}>{e.w}</span></>}</span>
          </button>)}
        </div>
        {!!v.planFehlt && <p style={{ margin: 0, fontSize: 15, color: '#FFB13D' }}>{v.planFehlt}</p>}
        {!!v.planFehlt && !!v.kannDazu && <button onClick={v.planDazu} style={{ ...S.ghost }}>{v.dazuT}</button>}
        {!!v.planGrund && <details><summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: v.acc, fontWeight: 500 }}>So hat dein Coach geplant</summary><p style={{ margin: 0, fontSize: 15 }}>{v.planGrund}</p></details>}
        <button onClick={v.muskelAuf} style={{ ...S.ghost, background: '#181B18', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>Welche Muskeln das trainiert<Ic n="vor" s={16} /></button>
      </>}
      {!!v.pvMus && !v.pe && <>
        <button onClick={v.muskelZu} style={{ ...S.link, padding: 0, color: v.acc, display: 'flex', alignItems: 'center', gap: 6 }}><Ic n="back" s={18} />Zurück zu den Übungen</button>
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
    </>}
    {!!v.tagC && !!v.pvEx && <>
      <div style={{ ...S.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ color: v.acc, display: 'grid' }}><Ic n="lauf" s={26} /></span><div style={{ flex: 1 }}><div style={{ ...S.num, fontSize: 28, lineHeight: 1.1 }}>{v.tagC.t}</div><div style={{ ...S.muted, fontSize: 15 }}>{v.tagC.x}</div></div></div>
        <div style={{ display: 'flex', gap: 2, height: 44, alignItems: 'flex-end' }} aria-hidden="true">{v.tagC.p.map((p: V, i: number) => <span key={i} style={{ flex: p.m, height: p.h, borderRadius: '4px 4px 0 0', background: p.c }} />)}</div>
        {v.tagC.l.map((p: V) => <div key={p.t} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{p.t}</span><span style={{ ...S.num, fontSize: 18 }}>{p.m}</span></div>)}
        {!!v.tagC.h && <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>{v.tagC.h}</p>}
        {!!v.unlocked && <button onClick={v.tagC.go} style={v.isKraft ? { ...S.ghost } : { ...S.primary, background: v.acc }}>{v.tagC.cta}</button>}
      </div>
    </>}
    {!!v.freiTag && <div style={{ ...S.card }}>
      <div style={{ ...S.num, fontSize: 28 }}>{v.freiTag.t}</div>
      <p style={{ margin: '4px 0 14px', fontSize: 15 }}>{v.freiTag.x}</p>
      <div style={{ display: 'flex', gap: 10 }}><button onClick={v.wocheAuf} style={{ ...S.ghost, flex: 1 }}>Etwas hierher legen</button><button onClick={v.freiCardio} style={{ ...S.ghost, flex: 1 }}>Freies Cardio</button></div>
    </div>}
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
