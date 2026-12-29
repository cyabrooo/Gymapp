import { S } from '../stil.ts'
import { Figur, Clip } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function ShSources({ v }: { v: V }) {
  return <>
    {v.sources.map((q: V, i: number) => <div key={i} style={{ borderTop: '1px solid #333833', paddingTop: 12 }}>
      <b style={{ fontWeight: 600 }}>{q.rule}</b>
      <p style={{ margin: '4px 0', fontSize: 15 }}>{q.why}</p>
      <a href={q.url} style={{ color: v.acc, fontSize: 15 }}>{q.cite}</a>
    </div>)}
    <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>Studien beschreiben Durchschnitte. Deine eigenen Daten entscheiden, wie es weitergeht.</p>
  </>
}

export function ShImport({ v }: { v: V }) {
  return <>
    {!!v.impPick && <>
      <div style={{ ...S.wrap }}>
        {v.impApps.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      {!!v.impName && <>
        <div style={{ background: '#232723', borderRadius: 14, padding: '14px 16px' }}>
          <b style={{ fontWeight: 600 }}>So bekommst du die Datei</b>
          <p style={{ margin: '4px 0 0' }}>{v.impHow}</p>
        </div>
        <button onClick={v.impFile} style={{ ...S.primary, background: v.acc }}>Datei auswählen</button>
      </>}
      {!!v.impFehler && <p role="alert" style={{ margin: 0, color: '#FF9B8A' }}>{v.impFehler}</p>}
      <p style={{ ...S.muted, margin: 0, fontSize: 14 }}>Die Datei wird nur auf deinem Handy gelesen. Nichts wird hochgeladen.</p>
    </>}
    {!!v.impPrev && <>
      <div>
        {v.impRows.map((x: V, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #333833', padding: '10px 0' }}>
          <span>{x.t}</span>
          <b style={{ fontWeight: 600 }}>{x.v}</b>
        </div>)}
      </div>
      {!!v.impOpen && <p style={{ margin: 0 }}>{v.impOffen}</p>}
      <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>Tage, an denen schon ein Training eingetragen ist, bleiben unverändert. Doppelte Einträge entstehen nicht.</p>
      <button onClick={v.impGo} style={{ ...S.primary, background: v.acc }}>Übernehmen</button>
      <button onClick={v.impBack} style={{ ...S.link, color: v.acc }}>Andere Datei wählen</button>
    </>}
  </>
}

export function ShFigs({ v }: { v: V }) {
  return <>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12 }}>
      {v.figs.map((f: V, i: number) => <button key={i} onClick={f.tap} aria-pressed={f.on} style={{ border: 0, borderRadius: 18, background: '#232723', color: 'inherit', font: '600 18px Barlow,sans-serif', padding: '12px 0 14px', boxShadow: f.ring }}><span style={{ display: 'block', width: 140, height: 154, margin: '0 auto 8px' }}><Figur f={f} w={140} acc={v.acc} /></span>{f.name}</button>)}
    </div>
    <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>Figur und Stimme gehören zusammen. Der Plan bleibt derselbe.</p>
  </>
}

export function ShEx({ v }: { v: V }) {
  return <>
    <Clip id={v.info.id} laeuft={v.vid} langsam={v.slow} name={v.info.n} tap={v.vidTap} />
    <div style={{ ...S.seg }}>
      {v.speeds.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    <div style={{ ...S.muted }}>{v.info.m}</div>
    <p style={{ margin: 0 }}>{v.info.tip}</p>
    {!!v.info.text && <details style={{ fontSize: 15 }}>
        <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', color: v.acc }}>Ausführliche Anleitung</summary>
        <p style={{ margin: 0, whiteSpace: 'pre-line', color: '#C6CCC0' }}>{v.info.text}</p>
      </details>}
    <div style={{ display: 'flex', gap: 28 }}>
      <div><div style={{ ...S.num, fontSize: 28 }}>{v.info.scheme}</div><div style={{ ...S.muted, fontSize: 14 }}>Sätze und Wdh.</div></div>
      <div><div style={{ ...S.num, fontSize: 28 }}>{v.info.w}</div><div style={{ ...S.muted, fontSize: 14 }}>{v.info.wT}</div></div>
      <div><div style={{ ...S.num, fontSize: 28 }}>{v.infoPause}</div><div style={{ ...S.muted, fontSize: 14 }}>Pause, min</div></div>
    </div>
    {!!v.canSwap && <button onClick={v.swapEx} style={{ ...S.primary, background: '#333833', color: '#F3F5F0' }}>{'Gegen '}{v.info.alt}{' tauschen'}</button>}
  </>
}
