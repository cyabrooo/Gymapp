import { S } from '../stil.ts'
import { Ic, Figur, PlanKarte } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsToday({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{ flex: 1 }}><h1 style={{ ...S.h1 }}>Heute</h1><div style={{ ...S.muted }}>{v.heuteLang}</div></div>
      <button style={{ ...S.round }} aria-label="Einstellungen" onClick={v.goSettings}><Ic n="gear" /></button>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', textAlign: 'center' }}>
      {v.week.map((d: V, i: number) => <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <span style={{ ...S.muted, fontSize: 14 }}>{d.t}</span>
        <span style={{ ...S.num, fontSize: 19, width: 38, height: 38, borderRadius: 19, display: 'grid', placeItems: 'center', background: d.bg, color: d.fg }}>{d.n}</span>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: d.dot }} />
      </div>)}
    </div>
    <div style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ width: 84, height: 84, flex: 'none', borderRadius: 42, overflow: 'hidden', background: '#232723' }}><Figur f={v.fig} w={84} acc={v.acc} /></span>
      <div style={{ flex: 1 }}>
        <b style={{ fontWeight: 600 }}>{v.coachName}</b>
        <div style={{ fontSize: 15, margin: '2px 0 8px' }}>{v.coachLine}</div>
        <button onClick={v.openTalk} style={{ ...S.ghost, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Ic n="mic" s={18} />Sprechen</button>
      </div>
    </div>
    <div style={{ display: 'flex', gap: 8 }}>{v.schnell.map((q: V) => <button key={q.t} onClick={q.tap} style={{ ...S.ghost, flex: 1, padding: '10px 2px 8px', fontSize: 14, background: '#181B18', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}><span style={{ color: v.acc, display: 'grid' }}><Ic n={q.i} s={20} /></span>{q.t}</button>)}</div>
    <PlanKarte k={v.planKarte} acc={v.acc} />
    {!v.ohnePlan && <div style={{ background: v.acc, color: '#10140A', borderRadius: 20, padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 500 }}>{v.unitZeile}</span>
        <span style={{ ...S.num, fontSize: 20 }}>{v.unitMin}{' min'}</span>
      </div>
      <div style={{ ...S.num, fontSize: 34, lineHeight: 1.05, margin: '8px 0 14px' }}>{v.unitTitle}</div>
      <div style={{ display: 'flex', padding: 3, borderRadius: 12, background: 'rgba(16,20,10,.14)' }}>
        {v.modes.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ flex: 1, minHeight: 44, border: 0, borderRadius: 10, font: '500 15px Barlow,sans-serif', background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      {!!v.locked && <div style={{ marginTop: 12, fontWeight: 500 }}>Gesperrt, bis du die ärztliche Freigabe im Profil bestätigst.</div>}
      {!!v.unlocked && <>
        <button onClick={v.startWorkout} style={{ ...S.primary, background: '#10140A', color: '#F3F5F0', marginTop: 10 }}>{v.startLabel}</button>
        <button onClick={v.goCardio} style={{ ...S.link, width: '100%', color: '#10140A', margin: '4px 0 -8px' }}>Heute lieber nur Cardio</button>
      </>}
    </div>}
    {!!v.speicherFehler && <div role="alert" style={{ background: '#3A1F1A', borderRadius: 14, padding: '14px 16px' }}>{v.speicherFehler}</div>}
    {!!v.wkRemind && <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600, fontSize: 18 }}>Dein Wochen-Check ist offen</b>
        <div style={{ fontSize: 15, margin: '2px 0 12px' }}>Kurzes Interview, keine zwei Minuten.</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.wkStart} style={{ ...S.ghost, flex: 1, background: v.acc, color: '#10140A' }}>{v.wkCta}</button>
          <button onClick={v.wkLater} style={{ ...S.ghost, flex: 1 }}>Heute Abend</button>
        </div>
      </div>}
    {!!v.noEd && <>
      <button onClick={v.goFood} style={{ ...S.card, border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%' }}>
          <span style={{ ...S.muted }}>Noch übrig</span>
          <span style={{ fontSize: 15 }}>{v.protLeft}{' g Protein offen'}</span>
        </span>
        <span style={{ ...S.num, fontSize: 40, lineHeight: 1 }}>{v.kcalLeft}{' kcal'}</span>
        <span style={{ display: 'block', width: '100%', height: 10, borderRadius: 5, background: '#2B302B' }}>
          <span style={{ display: 'block', height: 10, borderRadius: 5, background: '#FFB13D', width: v.kcalPct }} />
        </span>
      </button>
      <div style={{ ...S.card }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}><div style={{ ...S.muted }}>Gewichtstrend</div><div style={{ ...S.num, fontSize: 28 }}>{v.trendNow}</div></div>
          {!!v.hatSpark && <svg width={150} height={52} viewBox="0 0 150 52" role="img" aria-label="Gewichtstrend der letzten vier Wochen">
              <polyline points={v.spark} fill="none" stroke={v.acc} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>}
        </div>
        <button onClick={v.gewichtAuf} style={{ ...S.ghost, width: '100%', marginTop: 12 }}>{v.gewichtCta}</button>
      </div>
    </>}
    {!!v.schlafFrage && <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Wie lange hast du geschlafen?</b>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <button style={{ ...S.step }} aria-label="kürzer" onClick={v.schlafM}><Ic n="minus" /></button>
          <span style={{ ...S.num, fontSize: 28, flex: 1, textAlign: 'center' }}>{v.schlafV}</span>
          <button style={{ ...S.step }} aria-label="länger" onClick={v.schlafP}><Ic n="plus" /></button>
          <button onClick={v.schlafOk} style={{ ...S.ghost, minHeight: 46 }}>Eintragen</button>
        </div>
      </div>}
    {!!v.hasAuto && <div style={{ ...S.card }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ color: v.acc }}><Ic n="spark" /></span>
          <b style={{ fontWeight: 600 }}>Automatisch angepasst</b>
        </div>
        <p style={{ margin: '8px 0 10px', fontSize: 15 }}>{v.autoText}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.undoAuto} style={{ ...S.ghost, flex: 1 }}>Rückgängig</button>
          <button onClick={v.autoOk} style={{ ...S.ghost, flex: 1 }}>Passt so</button>
        </div>
      </div>}
  </>
}
