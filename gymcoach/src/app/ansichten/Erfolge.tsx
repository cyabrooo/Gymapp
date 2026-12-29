import { useState } from 'react'
import { S } from '../stil.ts'
import type { V } from '../ansicht.ts'

const Pokal = ({ s = 18 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="#FFC94D" role="img" aria-label="Rekord"><path d="M7 3h10v2h4v3a5 5 0 0 1-4.6 5A5 5 0 0 1 13 15.9V18h4v3H7v-3h4v-2.1A5 5 0 0 1 7.6 13 5 5 0 0 1 3 8V5h4zM5 7v1a3 3 0 0 0 2 2.8V7zm12 3.8A3 3 0 0 0 19 8V7h-2z" /></svg>
const Bild = ({ id }: { id: string }) => { const [weg, setWeg] = useState(false); return <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 22, overflow: 'hidden', background: weg ? '#333833' : '#fff', display: 'grid', placeItems: 'center' }}>{weg ? <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#A3AA9E" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12" /></svg> : <img src={`./medien/still/${id}.webp`} alt="" width={44} height={44} style={{ objectFit: 'cover' }} onError={() => setWeg(true)} />}</span> }
const Emblem = ({ r, f, g = 104 }: { r: string; f: string; g?: number }) => <svg width={g} height={g} viewBox="0 0 104 104" role="img" aria-label={'Rang ' + r} style={{ flex: 'none' }}>
  <path d="M52 4l41 24v48L52 100 11 76V28z" fill={f} fillOpacity=".1" stroke={f} strokeWidth="3" /><path d="M52 14l32 19v38L52 90 20 71V33z" fill="#0C0E0C" stroke={f} strokeOpacity=".45" strokeWidth="1.5" />
  <text x="52" y="71" textAnchor="middle" fill={f} fontSize="54" fontWeight="600" fontFamily="Barlow Condensed">{r}</text></svg>
export const Leiste = ({ w, f, h = 8 }: { w: string; f: string; h?: number }) => <div style={{ height: h, borderRadius: h / 2, background: '#2B302B', overflow: 'hidden' }}><div style={{ height: h, borderRadius: h / 2, background: f, width: w }} /></div>

function Karte({ w, gross }: { w: V; gross?: boolean }) {
  const kopf = <>
    <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontWeight: 600, fontSize: gross ? 20 : 16, display: 'block' }}>{w.n}</b><span style={{ ...S.muted, fontSize: 14 }}>{w.d}{gross ? '' : `, ${w.kg}`}</span></span>
    {!gross && w.rek > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Pokal s={16} />{w.rek}</span>}
    <span aria-label={'Wertung ' + w.note} style={{ ...S.num, fontSize: gross ? 34 : 22, lineHeight: 1, width: gross ? 54 : 36, height: gross ? 54 : 36, flex: 'none', borderRadius: 12, display: 'grid', placeItems: 'center', color: w.nF, boxShadow: `inset 0 0 0 2px ${w.nF}` }}>{w.note}</span></>
  return <div>
    {gross ? <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>{kopf}</div> : <button onClick={w.tap} aria-expanded={w.offen} style={{ border: 0, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', width: '100%', padding: '10px 0', minHeight: 56, display: 'flex', gap: 12, alignItems: 'center' }}>{kopf}</button>}
    {w.offen && <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,auto)', gap: 12, marginTop: gross ? 14 : 4 }}>
        {[['Zeit', w.zeit], ['Gesamtgewicht', w.kg], ['Rekorde', w.rek]].map(([t, x], i) => <div key={i}><div style={{ ...S.muted, fontSize: 14 }}>{t}</div><div style={{ ...S.num, fontSize: 24, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>{i === 2 && <Pokal />}{x}</div></div>)}
      </div>
      <p style={{ margin: '12px 0 4px', fontSize: 15 }}><b style={{ fontWeight: 600, color: w.nF }}>{w.nT}.</b> {w.satz}{w.xp ? ` +${w.xp} Punkte.` : ''}</p>
      {w.l.map((e: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}><Bild id={e.id} /><span style={{ flex: 1, minWidth: 0 }}>{e.n}<span style={{ ...S.muted, fontSize: 14, display: 'block' }}>{e.t}, bester Satz {e.b}</span></span>{e.rek && <Pokal />}</div>)}
    </>}
  </div>
}

export function Uebersicht({ e, acc }: { e: V; acc: string }) {
  return <>
    <div style={{ ...S.card, background: `linear-gradient(160deg, ${e.F}26, #181B18 55%)`, boxShadow: `inset 0 0 0 1.5px ${e.F}73`, padding: 18 }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Emblem r={e.rang} f={e.F} />
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ color: e.F, fontWeight: 600 }}>{e.titel}</div><div style={{ ...S.num, fontSize: 44, lineHeight: 1 }}>Level {e.level}</div><div style={{ ...S.muted, fontSize: 14, marginTop: 4 }}>{e.naechst}</div></div>
      </div>
      <div style={{ marginTop: 14 }}><Leiste w={e.bar} f={e.F} h={12} /></div>
      <div style={{ fontSize: 14, marginTop: 6 }}>{e.xpT}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8, marginTop: 16 }}>{e.werte.map((x: V, i: number) => <div key={i}><div style={{ ...S.num, fontSize: 30, lineHeight: 1.1 }}>{x.v}</div><div style={{ ...S.muted, fontSize: 14 }}>{x.t}</div></div>)}</div>
    </div>
    {e.auftraege.length > 0 && <div style={{ ...S.card }}>
      <b style={{ fontWeight: 600 }}>Deine Aufträge diese Woche</b>
      {e.auftraege.map((x: V, i: number) => <div key={i} style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><span>{x.ok ? '✓ ' : ''}{x.t}</span><span style={{ color: x.ok ? acc : '#F3F5F0', whiteSpace: 'nowrap' }}>{x.ok ? 'Geschafft' : x.v}</span></div>
        <div style={{ margin: '6px 0 4px' }}><Leiste w={x.p} f={acc} /></div><div style={{ ...S.muted, fontSize: 14 }}>{x.x}</div>
      </div>)}
    </div>}
    <h2 style={{ ...S.h3 }}>Letztes Training</h2>
    <div style={{ ...S.card }}>{e.letztes ? <Karte w={e.letztes} gross /> : <p style={{ margin: 0 }}>Noch kein Training. Dein erstes bringt dir gleich bis zu 100 Punkte.</p>}</div>
    <h2 style={{ ...S.h3 }}>Deine Entwicklung</h2>
    <div style={{ ...S.seg }}>{e.zrs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} aria-label={q.al} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}</div>
    <div style={{ ...S.card }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${e.kzs.length},minmax(0,1fr))`, gap: 6 }}>{e.kzs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: 0, background: q.bg, color: q.fg }}>{q.t}</button>)}</div>
      {e.leer ? <p style={{ ...S.muted, margin: '18px 0 4px' }}>{e.leer}</p> : <>
        <div style={{ ...S.num, fontSize: 38, lineHeight: 1.05, marginTop: 16 }}>{e.kopf}</div><div style={{ ...S.muted, fontSize: 15 }}>{e.unter}</div>
        {!!e.linie && <><svg width="100%" viewBox="0 0 326 142" role="img" aria-label={e.kopf + ' ' + e.unter} style={{ display: 'block', marginTop: 12 }}>
          {e.linie.raster.map((q: V, i: number) => <g key={i}><line x1="0" x2="276" y1={q.y} y2={q.y} stroke="#2B302B" /><text x="326" y={q.y + 4} textAnchor="end" fill="#A3AA9E" fontSize="13" fontFamily="Barlow">{q.t}</text></g>)}
          <polygon points={e.linie.flaeche} fill={acc} fillOpacity=".12" /><polyline points={e.linie.pts} fill="none" stroke={acc} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx={e.linie.ex} cy={e.linie.ey} r="5.5" fill={acc} stroke="#181B18" strokeWidth="2" />
        </svg><div style={{ ...S.muted, display: 'flex', justifyContent: 'space-between', width: '86%', fontSize: 14 }}><span>{e.linie.von}</span><span>{e.linie.bis}</span></div></>}
        {e.balken.length > 0 && <><div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 124, marginTop: 14, borderBottom: '1px solid #4A514A' }}>{e.balken.map((b: V, i: number) => <div key={i} role="img" aria-label={b.al} style={{ flex: 1, height: b.h, borderRadius: '4px 4px 0 0', background: b.c }} />)}</div>
          <div style={{ ...S.muted, display: 'flex', justifyContent: 'space-between', fontSize: 14, marginTop: 4 }}><span>{e.bVon}</span><span>{e.bBis}</span></div><div style={{ ...S.muted, fontSize: 14, marginTop: 4 }}>{e.bMax}</div></>}
      </>}
    </div>
    {e.spr.length > 0 && <div style={{ ...S.card, paddingBottom: 8 }}>
      <b style={{ fontWeight: 600 }}>{e.sprT}</b>
      {e.spr.map((x: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}><Bild id={x.id} /><span style={{ flex: 1, minWidth: 0 }}>{x.n}<span style={{ ...S.muted, fontSize: 14, display: 'block' }}>{x.t}</span></span><b style={{ ...S.num, fontSize: 24, color: acc, whiteSpace: 'nowrap' }}>{x.p}</b></div>)}
    </div>}
    <h2 style={{ ...S.h3 }}>Meilensteine</h2>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>{e.abz.map((x: V, i: number) => <div key={i} style={{ ...S.card, padding: 14 }}>
      <div style={{ ...S.muted, fontSize: 14 }}>{x.t}</div><div style={{ ...S.num, fontSize: 28, margin: '2px 0 8px', color: x.da ? '#FFC94D' : '#7C8578' }}>{x.da || 'Offen'}</div><Leiste w={x.p} f="#FFC94D" h={6} /><div style={{ ...S.muted, fontSize: 14, marginTop: 6 }}>{x.d}</div></div>)}</div>
    {e.mehr.length > 0 && <><h2 style={{ ...S.h3 }}>Frühere Trainings</h2><div style={{ ...S.card, padding: '6px 16px' }}>
      {e.mehr.map((w: V, i: number) => <div key={w.k} style={{ borderTop: i ? '1px solid #2B302B' : 0 }}><Karte w={w} /></div>)}
      {e.nochMehr && <button onClick={e.mehrTap} style={{ ...S.link, width: '100%', color: acc }}>Mehr anzeigen</button>}</div></>}
    <h2 style={{ ...S.h3 }}>Genauer hinsehen</h2>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>{e.details.map((x: V, i: number) => <button key={i} onClick={x.tap} style={{ ...S.ghost, minHeight: 54, fontSize: 16 }}>{x.t}</button>)}</div>
    <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>{e.regel}</p>
  </>
}

/** Nach dem Training: Wertung, Punkte, vielleicht ein neues Level. */
export const Belohnung = ({ p }: { p: V }) => <div style={{ ...S.card, background: `linear-gradient(160deg, ${p.F}26, #181B18 60%)`, boxShadow: `inset 0 0 0 1.5px ${p.F}73` }}>
  {!!p.hoch && <div style={{ ...S.num, fontSize: 32, color: p.F }}>{p.hoch}</div>}
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><b style={{ fontWeight: 600, color: p.nF }}>Wertung {p.note}: {p.nT}</b><span style={{ ...S.num, fontSize: 26 }}>+{p.xp} Punkte</span></div>
  <p style={{ margin: '4px 0 12px', fontSize: 15 }}>{p.satz}</p><Leiste w={p.bar} f={p.F} h={10} /><div style={{ ...S.muted, fontSize: 14, marginTop: 6 }}>{p.rest}</div>
</div>
