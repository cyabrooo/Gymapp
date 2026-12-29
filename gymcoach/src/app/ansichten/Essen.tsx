import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function FoodEd({ v }: { v: V }) {
  return <>
    <h1 style={{ ...S.h1 }}>Essen</h1>
    <div style={{ ...S.card }}><b style={{ fontWeight: 600, fontSize: 20 }}>Essen ohne Zahlen</b><p style={{ margin: '6px 0 0' }}>{v.help}</p></div>
    <div style={{ ...S.card }}>
      <b style={{ fontWeight: 600 }}>Mit jemandem reden</b>
      <p style={{ margin: '6px 0 0' }}>Beratungstelefon Essstörungen: 0221 892031, auch anonym.</p>
    </div>
  </>
}

export function IsFood({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <h1 style={{ ...S.h1, flex: 1 }}>Essen</h1>
      <button style={{ ...S.round }} aria-label="Tag zurück" onClick={v.tagM}><Ic n="back" /></button>
      <span style={{ minWidth: 86, textAlign: 'center', fontWeight: 500 }}>{v.tagT}</span>
      <button style={{ ...S.round, opacity: v.tagO }} aria-label="Tag vor" onClick={v.tagP}><Ic n="vor" /></button>
    </div>
    <div style={{ ...S.card }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><div style={{ ...S.num, fontSize: 52, lineHeight: 1 }}>{v.kcalLeft}</div><div style={{ ...S.muted }}>{v.kcalRestT}{' '}{v.kcalGoal}</div></div>
        <button onClick={v.openSources} style={{ ...S.ghost }}>Mein Ziel</button>
      </div>
      <div style={{ height: 12, borderRadius: 6, background: '#2B302B', margin: '14px 0' }}>
        <div style={{ height: 12, borderRadius: 6, background: '#FFB13D', width: v.kcalPct }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14 }}>
        {v.macros.map((m: V, i: number) => <div key={i}>
          <div style={{ ...S.muted, fontSize: 14 }}>{m.t}</div>
          <div style={{ ...S.num, fontSize: 20 }}>{m.v}<span style={{ ...S.muted, fontSize: 15 }}>{' / '}{m.g}{' g'}</span></div>
          <div style={{ height: 5, borderRadius: 3, background: '#2B302B', marginTop: 4 }}>
            <div style={{ height: 5, borderRadius: 3, background: m.c, width: m.p }} />
          </div>
        </div>)}
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8 }}>
      {v.adds.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ border: 0, borderRadius: 16, background: '#232723', color: 'inherit', font: '500 15px Barlow,sans-serif', minHeight: 78, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}><svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={v.acc} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={q.i} />
        </svg>{q.t}</button>)}
    </div>
    <div style={{ ...S.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <b style={{ fontWeight: 600 }}>Vorgekocht</b>
          <div style={{ ...S.muted, fontSize: 15 }}>Einmal kochen, die ganze Woche essen</div>
        </div>
        <button onClick={v.openPrep} style={{ ...S.ghost }}>Meal Prep</button>
      </div>
      {v.preps.map((p: V, i: number) => <div key={i} style={{ borderTop: '1px solid #2B302B', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{p.n}</span><br /><span style={{ ...S.muted, fontSize: 15 }}>{p.per}</span></div>
          <span style={{ ...S.num, fontSize: 18 }}>{p.left}</span>
        </div>
        <div style={{ display: 'flex', gap: 5 }} aria-hidden="true">
          {p.boxes.map((b: V, i: number) => <span key={i} style={{ flex: 1, height: 10, borderRadius: 4, background: b.c }} />)}
        </div>
        {!!p.idle && <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={p.eat} style={{ ...S.ghost, flex: 1 }}>{p.cta}</button>
            <button onClick={p.del} aria-label={p.delLabel} style={{ ...S.round }}><Ic n="x" /></button>
          </div>}
        {!!p.pick && <>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ flex: 1, fontWeight: 500 }}>Für welche Mahlzeit?</span>
            <button onClick={p.cancel} aria-label="Abbrechen" style={{ ...S.round }}><Ic n="x" /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
            {p.into.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.ghost }}>{q.t}</button>)}
          </div>
        </>}
      </div>)}
    </div>
    {!!v.hatEinkauf && <button onClick={v.einkaufAuf} style={{ ...S.opt }}>
        <span style={{ flex: 1, fontWeight: 500 }}>Einkaufsliste</span>
        <span style={{ ...S.muted }}>{v.einkaufT}</span>
      </button>}
    {v.meals.map((m: V, i: number) => <div key={i} style={{ background: '#181B18', borderRadius: 16, padding: '6px 8px 6px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
        <b style={{ fontWeight: 600, flex: 1 }}>{m.t}</b>
        <span style={{ ...S.num, fontSize: 18 }}>{m.k}{' kcal'}</span>
        <button onClick={m.add} aria-label={m.addLabel} style={{ width: 44, height: 44, border: 0, background: 'transparent', color: v.acc, display: 'grid', placeItems: 'center' }}>
          <Ic n="plus" />
        </button>
      </div>
      {m.items.map((f: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', borderTop: '1px solid #2B302B', minHeight: 52 }}>
        <button onClick={f.auf} aria-label={f.aufL} style={{ flex: 1, minWidth: 0, border: 0, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '8px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ flex: 1, minWidth: 0 }}>{f.n}<br /><span style={{ ...S.muted, fontSize: 14 }}>{f.g}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{f.mac}</span></span>
          <span style={{ ...S.num, fontSize: 18 }}>{f.k}</span>
        </button>
        <button onClick={f.del} aria-label={f.delLabel} style={{ width: 44, height: 44, border: 0, background: 'transparent', color: '#A3AA9E', display: 'grid', placeItems: 'center' }}>
          <Ic n="x" />
        </button>
      </div>)}
      {!!m.kopie && <button onClick={m.kopie} style={{ ...S.link, width: '100%', textAlign: 'left', padding: 0, fontSize: 15, borderTop: '1px solid #2B302B', borderRadius: 0, color: v.acc }}>{m.kopieT}</button>}
    </div>)}
  </>
}
