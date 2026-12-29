import { S } from '../stil.ts'
import { Ic, Figur, PlanKarte } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsToday({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{ flex: 1 }}><h1 style={{ ...S.h1 }}>Heute</h1><div style={{ ...S.muted }}>{v.heuteLang}</div></div>
      <button style={{ ...S.round }} aria-label="Einstellungen" onClick={v.goSettings}><Ic n="gear" /></button>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4 }}>
      {v.week.map((d: V) => <button key={d.t} onClick={d.tap} aria-label={d.l} aria-current={d.on ? 'date' : undefined} style={{ border: 0, borderRadius: 14, background: d.on ? '#232723' : 'transparent', color: 'inherit', padding: '6px 0 8px', minHeight: 76, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <span style={{ ...S.muted, fontSize: 14 }}>{d.t}</span>
        <span style={{ ...S.num, fontSize: 20 }}>{d.n}</span>
        <span style={{ display: 'flex', gap: 2, height: 20, alignItems: 'center' }}>
          {d.da.map((x: string) => <span key={x} style={{ width: 20, height: 20, borderRadius: 10, background: v.acc, color: '#10140A', display: 'grid', placeItems: 'center' }}><Ic n="check" s={14} /></span>)}
          {d.soll.map((x: string) => <span key={x} style={{ color: d.on ? v.acc : '#A3AA9E', display: 'grid' }}><Ic n={x} s={18} /></span>)}
        </span>
      </button>)}
    </div>
    {!!v.speicherFehler && <div role="alert" style={{ background: '#3A1F1A', borderRadius: 14, padding: '14px 16px' }}>{v.speicherFehler}</div>}
    <PlanKarte k={v.planKarte} acc={v.acc} />
    {!!v.karte && <div style={v.ruhig ? { ...S.card, borderRadius: 20, padding: 18 } : { background: v.acc, color: '#10140A', borderRadius: 20, padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}><Ic n={v.karte.art === 'ruhe' ? 'check' : v.karte.art} s={20} />{v.karte.k}</div>
      <div style={{ ...S.num, fontSize: 34, lineHeight: 1.05, margin: '8px 0 4px' }}>{v.karte.t}</div>
      <div style={{ fontSize: 15 }}>{v.karte.x}</div>
      {!!v.locked && <div style={{ marginTop: 12, fontWeight: 500 }}>Gesperrt, bis du die ärztliche Freigabe im Profil bestätigst.</div>}
      {!!v.unlocked && <>
        {!!v.karte.cta && <button onClick={v.karte.go} style={{ ...S.primary, background: '#10140A', color: '#F3F5F0', marginTop: 14 }}>{v.karte.cta}</button>}
        {!!v.nachholen && <button onClick={v.nachholen.tap} style={{ ...S.ghost, width: '100%', marginTop: 10, ...(v.ruhig ? {} : { background: 'rgba(16,20,10,.14)', color: '#10140A' }) }}>{v.nachholen.t}</button>}
        <button onClick={v.andersAuf} style={{ ...S.link, width: '100%', color: v.ruhig ? v.acc : '#10140A', margin: '4px 0 -8px' }}>{v.andersT}</button>
      </>}
    </div>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 48, height: 48, flex: 'none', borderRadius: 24, overflow: 'hidden', background: '#232723' }}><Figur f={v.fig} w={48} acc={v.acc} /></span>
      <div style={{ flex: 1, fontSize: 15 }}>{v.coachLine}</div>
    </div>
    {!!v.hinweis && <div style={{ ...S.card, boxShadow: 'inset 0 0 0 2px ' + v.acc }}>
      <div style={{ display: 'flex', alignItems: 'center' }}><b style={{ fontWeight: 600, fontSize: 18, flex: 1 }}>Du musst nichts suchen</b><button onClick={v.hinweis} aria-label="Hinweis schließen" style={{ ...S.round, margin: '-6px -8px -6px 0', background: 'transparent' }}><Ic n="x" s={18} /></button></div>
      <p style={{ margin: '4px 0 12px', fontSize: 15 }}>Sag deinem Coach unten in der Leiste, was du willst. Er ändert den Plan, legt Tage fest und öffnet dir die richtige Seite. Zum Beispiel:</p>
      <div style={{ ...S.wrap }}>{v.hinweisL.map((q: V) => <button key={q.t} onClick={q.tap} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: '#232723', color: '#F3F5F0' }}>{q.t}</button>)}</div>
    </div>}
    {!!v.wkRemind && <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600, fontSize: 18 }}>Dein Wochen-Check ist offen</b>
        <div style={{ fontSize: 15, margin: '2px 0 12px' }}>Kurzes Interview, keine zwei Minuten.</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.wkStart} style={{ ...S.ghost, flex: 1, background: v.acc, color: '#10140A' }}>{v.wkCta}</button>
          <button onClick={v.wkLater} style={{ ...S.ghost, flex: 1 }}>Heute Abend</button>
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
    {!!v.noEd && <div style={{ ...S.card }}>
      <button onClick={v.goFood} style={{ border: 0, background: 'transparent', padding: 0, color: 'inherit', font: 'inherit', textAlign: 'left', width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%' }}>
          <span><span style={{ ...S.num, fontSize: 34, lineHeight: 1 }}>{v.kcalLeft}{' kcal'}</span><span style={{ ...S.muted }}> übrig</span></span>
          <span style={{ fontSize: 15 }}>{v.protLeft}{' g Protein offen'}</span>
        </span>
        <span style={{ display: 'block', width: '100%', height: 8, borderRadius: 4, background: '#2B302B' }}>
          <span style={{ display: 'block', height: 8, borderRadius: 4, background: '#FFB13D', width: v.kcalPct }} />
        </span>
      </button>
      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        <button onClick={v.essenAuf} style={{ ...S.ghost, flex: 1 }}>Essen eintragen</button>
        <button onClick={v.fotoAuf} style={{ ...S.ghost, flex: 1 }}>Teller-Foto</button>
      </div>
    </div>}
    <div style={{ display: 'grid', gridTemplateColumns: v.noEd ? 'repeat(2,minmax(0,1fr))' : '1fr', gap: 10 }}>
      {!!v.noEd && <button onClick={v.gewichtAuf} aria-label={'Gewicht: ' + v.trendNow + ', ' + v.gewichtCta} style={kachel}>
        <span style={{ ...S.muted, fontSize: 15 }}>Gewicht</span><span style={{ ...S.num, fontSize: 26 }}>{v.trendNow}</span><span style={{ fontSize: 14, color: v.acc }}>{v.gewichtCta}</span>
      </button>}
      <button onClick={v.schlafAuf} aria-label={'Schlaf: ' + v.schlafT + ', ' + v.schlafCta} style={kachel}>
        <span style={{ ...S.muted, fontSize: 15 }}>Schlaf</span><span style={{ ...S.num, fontSize: 26 }}>{v.schlafT}</span><span style={{ fontSize: 14, color: v.acc }}>{v.schlafCta}</span>
      </button>
    </div>
  </>
}
const kachel = { ...S.card, border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 2 } as const
