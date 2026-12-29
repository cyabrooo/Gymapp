import { S } from '../stil.ts'
import { Uebersicht } from './Erfolge.tsx'
import { Ic, Figur } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsStats({ v }: { v: V }) {
  return <>
    {v.vMain ? <h1 style={{ ...S.h1 }}>Erfolge</h1> : <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><button style={{ ...S.round }} aria-label="Zurück zur Übersicht" onClick={v.zurUeb}><Ic n="back" /></button><h1 style={{ ...S.h1 }}>{v.subT}</h1></div>}
    {!!v.vMain && !!v.erf && <Uebersicht e={v.erf} acc={v.acc} />}
    {!!v.vErh && <>
      <div style={{ ...S.card }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <b style={{ fontWeight: 600 }}>{v.dayName}</b>
          <span style={{ ...S.muted, fontSize: 14 }}>{v.dataFrom}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', marginTop: 12 }}>
          {v.rings.map((q: V, i: number) => <div key={i} style={{ textAlign: 'center' }}>
            <svg width={96} height={96} viewBox="0 0 96 96" role="img" aria-label={q.al}>
              <circle cx="48" cy="48" r="40" fill="none" stroke="#2B302B" strokeWidth="8" />
              <circle cx="48" cy="48" r="40" fill="none" stroke={v.acc} strokeWidth="8" strokeLinecap={q.cap} strokeDasharray={q.dash} transform="rotate(-90 48 48)" />
              <text x="48" y="57" textAnchor="middle" fill="#F3F5F0" fontSize="27" fontWeight="600" fontFamily="Barlow Condensed">{q.v}</text>
            </svg>
            <div style={{ fontWeight: 500 }}>{q.t}</div>
            <div style={{ ...S.muted, fontSize: 14 }}>{q.d}</div>
          </div>)}
        </div>
      </div>
      <div style={{ background: '#232723', borderRadius: 16, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 52, height: 52, flex: 'none', borderRadius: 26, overflow: 'hidden', background: '#333833' }}><Figur f={v.fig} w={52} acc={v.acc} /></span>
        <span style={{ flex: 1 }}>{v.dayAdvice}</span>
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Belastung, letzte 7 Tage</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4, marginTop: 10 }}>
          {v.loadDays.map((x: V, i: number) => <button key={i} onClick={x.tap} aria-pressed={x.on} aria-label={x.al} style={{ border: 0, background: 'transparent', color: 'inherit', font: '500 14px Barlow,sans-serif', padding: 0, height: 150, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 5 }}>
            <span>{x.v}</span>
            <span style={{ width: 22, height: x.h, borderRadius: '4px 4px 0 0', background: x.c }} />
            <span style={{ color: x.fg }}>{x.t}</span>
          </button>)}
        </div>
        <div style={{ ...S.muted, fontSize: 14, marginTop: 8 }}>Skala 0 bis 100. Tippe auf einen Tag.</div>
      </div>
      <div style={{ ...S.card, paddingBottom: 6 }}>
        <b style={{ fontWeight: 600, display: 'block', marginBottom: 10 }}>Woraus sich deine Erholung ergibt</b>
        {v.recRows.map((x: V, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #2B302B', padding: '10px 0' }}>
          <span>{x.t}</span>
          <span style={{ textAlign: 'right' }}><b style={{ fontWeight: 600 }}>{x.v}</b> <span style={{ ...S.muted, fontSize: 15 }}>{x.d}</span></span>
        </div>)}
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Schlaf eintragen</b>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <button style={{ ...S.step }} aria-label="kürzer" onClick={v.schlafM}><Ic n="minus" /></button>
          <span style={{ ...S.num, fontSize: 28, flex: 1, textAlign: 'center' }}>{v.schlafV}</span>
          <button style={{ ...S.step }} aria-label="länger" onClick={v.schlafP}><Ic n="plus" /></button>
          <button onClick={v.schlafOk} style={{ ...S.ghost, minHeight: 46 }}>{v.schlafCta}</button>
        </div>
      </div>
      {!!v.noWatch && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>Genauer mit einer Uhr</b>
          <p style={{ margin: '4px 0 12px', fontSize: 15 }}>Ohne Uhr ist die Erholung eine Schätzung aus Training und deinem eingetragenen Schlaf. Mit Uhr kommen Puls und Herzratenvariabilität dazu.</p>
          <button onClick={v.linkWatch} style={{ ...S.ghost }}>Uhr verbinden</button>
        </div>}
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Wie frisch sind deine Muskeln?</b>
        {v.fresh.map((x: V, i: number) => <div key={i} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>{x.t}</span><b style={{ fontWeight: 600 }}>{x.v}</b></div>
          <div style={{ height: 8, borderRadius: 4, background: '#2B302B', marginTop: 5 }}>
            <div style={{ height: 8, borderRadius: 4, background: v.acc, width: x.p }} />
          </div>
        </div>)}
      </div>
    </>}
    {!!v.vTime && <div style={{ ...S.seg }}>
        {v.ranges.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>}
    {!!v.vKraft && <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
        {v.kTiles.map((x: V, i: number) => <div key={i} style={{ background: '#181B18', borderRadius: 14, padding: 12 }}>
          <div style={{ ...S.num, fontSize: 26, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{x.v}</div>
          <div style={{ ...S.muted, fontSize: 14 }}>{x.t}</div>
        </div>)}
      </div>
      {!!v.keineKraft && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>Noch keine Kraftwerte</b>
          <p style={{ margin: '4px 0 0' }}>Nach deinem ersten Training, oder nach dem Import aus deiner alten App, siehst du hier deine Kurven.</p>
        </div>}
      {!!v.hatKraft && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>Geschätzte Maximalkraft</b>
          <div style={{ ...S.wrap, margin: '10px 0 14px' }}>
            {v.liftChips.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <span style={{ ...S.num, fontSize: 40, lineHeight: 1 }}>{v.rmNow}</span>
            <span style={{ textAlign: 'right', fontSize: 15 }}>{v.rmDelta}<br /><span style={{ ...S.muted }}>im Zeitraum</span></span>
          </div>
          <svg width="100%" viewBox="0 0 326 140" role="img" aria-label={v.rmAl} style={{ display: 'block', marginTop: 12 }}>
            {v.rmGrid.map((g: V, i: number) => <g key={i}>
              <line x1="0" x2="290" y1={g.y} y2={g.y} stroke="#2B302B" />
              <text x="326" y={g.ty} textAnchor="end" fill="#A3AA9E" fontSize="13" fontFamily="Barlow">{g.t}</text>
            </g>)}
            <polyline points={v.rmLine} fill="none" stroke={v.acc} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={v.rmX} cy={v.rmY} r="5" fill={v.acc} stroke="#181B18" strokeWidth="2" />
          </svg>
          <div style={{ ...S.muted, fontSize: 14, marginTop: 6 }}>Berechnet aus Gewicht und Wiederholungen. Du musst nie ans Maximum gehen.</div>
        </div>}
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Geplante Sätze pro Woche</b>
        {v.muscleSets.map((x: V, i: number) => <div key={i} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>{x.t}</span><b style={{ fontWeight: 600 }}>{x.v}</b></div>
          <div style={{ height: 8, borderRadius: 4, background: '#2B302B', marginTop: 5 }}>
            <div style={{ height: 8, borderRadius: 4, background: v.acc, width: x.p }} />
          </div>
        </div>)}
      </div>
    </>}
    {!!v.vCardio && <>
      <div style={{ ...S.card }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div><div style={{ ...S.muted }}>Letzte Woche</div><div style={{ ...S.num, fontSize: 40, lineHeight: 1 }}>{v.cLast}{' min'}</div></div>
          <div style={{ textAlign: 'right' }}><div style={{ ...S.muted }}>Diese Woche</div><div style={{ ...S.num, fontSize: 26 }}>{v.cWeek}{' min'}</div></div>
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 4, height: 130, marginTop: 18, borderBottom: '1px solid #4A514A' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: v.whoY, borderTop: '1px dashed #A3AA9E' }} />
          {v.cBars.map((x: V, i: number) => <div key={i} role="img" aria-label={x.al} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 13 }}>
            <span>{x.v}</span>
            <span style={{ width: '100%', maxWidth: 24, height: x.h, borderRadius: '4px 4px 0 0', background: v.acc }} />
          </div>)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, ...S.muted, marginTop: 4 }}><span>{v.cFrom}</span><span>diese Woche</span></div>
        <p style={{ margin: '12px 0 0', fontSize: 15 }}>Gestrichelt: 150 min moderate Bewegung pro Woche, die Untergrenze der WHO-Empfehlung. Flotte Alltagswege zählen mit.</p>
      </div>
      <div style={{ ...S.card, paddingBottom: 6 }}>
        <b style={{ fontWeight: 600, display: 'block', marginBottom: 10 }}>Letzte Einheiten</b>
        {!!v.keinCardio && <p style={{ margin: '0 0 10px', ...S.muted }}>Noch keine Einheit gespeichert.</p>}
        {v.cLog.map((x: V, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #2B302B', padding: '10px 0' }}>
          <span>{x.t}</span>
          <span style={{ textAlign: 'right' }}><b style={{ fontWeight: 600 }}>{x.v}</b> <span style={{ ...S.muted, fontSize: 15 }}>{x.d}</span></span>
        </div>)}
      </div>
      <button onClick={v.freiesCardio} style={{ ...S.primary, background: v.acc }}>Cardio starten</button>
    </>}
    {!!v.vBody && <>
      <div style={{ ...S.card }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div><div style={{ ...S.muted }}>Trendgewicht</div><div style={{ ...S.num, fontSize: 40, lineHeight: 1 }}>{v.trendNow}</div></div>
          <div style={{ textAlign: 'right', fontSize: 15 }}>{v.trendDelta}<br /><span style={{ ...S.muted }}>im Zeitraum</span></div>
        </div>
        {!!v.hatGew && <>
          <svg width="100%" viewBox="0 0 326 170" role="img" aria-label={v.gewAl} style={{ display: 'block', marginTop: 14 }}>
            {v.grid.map((g: V, i: number) => <g key={i}>
              <line x1="0" x2="290" y1={g.y} y2={g.y} stroke="#2B302B" />
              <text x="326" y={g.ty} textAnchor="end" fill="#A3AA9E" fontSize="13" fontFamily="Barlow">{g.t}</text>
            </g>)}
            {v.dots.map((d: V, i: number) => <circle key={i} cx={d.x} cy={d.y} r="2.5" fill="#7C8578" />)}
            <polyline points={v.trend} fill="none" stroke={v.acc} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ display: 'flex', gap: 18, fontSize: 14, marginTop: 8, ...S.muted }}><span>Punkte: Messung</span><span>Linie: Trend</span></div>
        </>}
        <button onClick={v.gewichtAuf} style={{ ...S.ghost, width: '100%', marginTop: 12 }}>{v.gewichtCta}</button>
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Was der Trend bedeutet</b>
        <p style={{ margin: '6px 0 12px', fontSize: 15 }}>{v.checkText}</p>
        <button onClick={v.openSources} style={{ ...S.ghost }}>Regel dahinter</button>
      </div>
    </>}
  </>
}
