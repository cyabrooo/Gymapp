import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'
const zeileS = { width: '100%', border: 0, borderTop: '1px solid #333833', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 56, padding: '8px 0', display: 'flex', alignItems: 'center', gap: 10 } as const
const klein = { ...S.step, width: 44, height: 44 }

export function ShWahl({ v }: { v: V }) {
  return <>
    <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>{v.wahlT}</p>
    <input aria-label="Übung suchen" value={v.wq} onChange={v.wqSet} placeholder="Name oder Muskel, z. B. Latzug" style={{ ...S.input, flex: 'none' }} />
    {v.wahl.map((g: V) => <div key={g.n}>
      <h2 style={{ ...S.h3, marginTop: 0 }}>{g.n}</h2>
      {g.l.map((x: V) => <button key={x.n} onClick={x.tap} style={zeileS}>
        <span style={{ flex: 1 }}>{x.n}<br /><span style={{ ...S.muted, fontSize: 14 }}>{x.d}</span></span><span style={{ color: v.acc }}><Ic n="plus" /></span>
      </button>)}
    </div>)}
    {!!v.wahlLeer && <p style={{ margin: 0 }}>Dazu gibt es keine Übung. Probier einen kürzeren Namen oder den Muskel.</p>}
  </>
}

/** Plan bearbeiten, direkt im Training-Tab. */
export function PlanBearbeiten({ v }: { v: V }) {
  return <>
    <input aria-label={'Name der Einheit ' + v.unit} value={v.peTitel} onChange={v.peSetTitel} placeholder="Name, z. B. Push" style={{ ...S.input, flex: 'none' }} />
    {v.peZeilen.map((e: V, i: number) => <div key={e.n} style={{ ...S.card, padding: '10px 12px 12px' }}>
      <button onClick={e.tap} aria-label={e.n + ' öffnen'} style={{ ...zeileS, borderTop: 0, minHeight: 44, padding: 0 }}>
        <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{i + 1}. {e.n}</span><br /><span style={{ fontSize: 14, color: v.acc }}>{e.v}</span></span>
        <span style={{ ...S.num, fontSize: 18 }}>{e.s} × {e.wdh}</span>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
        <button style={klein} aria-label={'weniger Sätze: ' + e.n} onClick={e.minus}><Ic n="minus" s={18} /></button>
        <span style={{ ...S.num, fontSize: 18, flex: 1, textAlign: 'center' }}>{e.s}</span>
        <button style={klein} aria-label={'mehr Sätze: ' + e.n} onClick={e.plus}><Ic n="plus" s={18} /></button>
        <button style={{ ...klein, opacity: e.hoch ? 1 : .35 }} disabled={!e.hoch} aria-label={'nach oben: ' + e.n} onClick={e.hoch}><Ic n="hoch" s={18} /></button>
        <button style={{ ...klein, opacity: e.runter ? 1 : .35 }} disabled={!e.runter} aria-label={'nach unten: ' + e.n} onClick={e.runter}><Ic n="runter" s={18} /></button>
        <button style={klein} aria-label={'tauschen: ' + e.n} onClick={e.tausch}><Ic n="tausch" s={18} /></button>
        <button style={{ ...klein, color: '#FF9B8A' }} aria-label={'entfernen: ' + e.n} onClick={e.weg}><Ic n="x" s={18} /></button>
      </div>
    </div>)}
    {!!v.planFehlt && <p style={{ margin: 0, fontSize: 15, color: '#FFB13D' }}>{v.planFehlt}</p>}
    {!!v.kannDazu && <button onClick={v.planDazu} style={{ ...S.ghost, width: '100%' }}>{v.dazuT}</button>}
    <div style={{ display: 'flex', gap: 10 }}>
      <button onClick={v.peZurueck} disabled={!v.peZurueck} style={{ ...S.ghost, flex: 1, opacity: v.peZurueck ? 1 : .45 }}>Rückgängig</button>
      <button onClick={v.peAus} style={{ ...S.ghost, flex: 1, background: v.acc, color: '#10140A' }}>Fertig</button>
    </div>
    <div style={{ display: 'flex', gap: 10 }}>
      {!!v.peNeu && <button onClick={v.peNeu} style={{ ...S.ghost, flex: 1 }}>Neue Einheit</button>}
      {!!v.peWeg && <button onClick={v.peWeg} style={{ ...S.ghost, flex: 1, color: '#FF9B8A' }}>Einheit entfernen</button>}
    </div>
  </>
}

export function ShSplit({ v }: { v: V }) {
  return <>
    <h2 style={{ ...S.h3, marginTop: 0 }}>Trainingstage pro Woche</h2>
    <div style={{ ...S.seg, flex: 'none' }}>{v.spTage.map((q: V) => <button key={q.t} onClick={q.tap} aria-pressed={q.on} aria-label={q.t + ' Tage'} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}</div>
    <div style={{ background: '#232723', borderRadius: 14, padding: '14px 16px' }}>
      <div style={{ color: v.acc, fontSize: 15 }}>Das rät dir dein Coach</div>
      <b style={{ fontWeight: 600, fontSize: 18 }}>{v.spRat}</b>
      <p style={{ margin: '4px 0 0', fontSize: 15 }}>{v.spGrund}</p>
      <button onClick={v.openSources} style={{ ...S.link, padding: 0, color: v.acc, fontSize: 15 }}>Studien dazu</button>
    </div>
    {v.splits.map((q: V) => <button key={q.t} onClick={q.tap} aria-pressed={q.on} style={{ border: 0, borderRadius: 14, background: '#232723', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '12px 16px', boxShadow: q.ring }}>
      <span style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}><b style={{ fontWeight: 600, flex: 1 }}>{q.t}</b>{!!q.rat && <span style={{ fontSize: 14, color: v.acc }}>Empfohlen</span>}</span>
      <span style={{ ...S.muted, display: 'block', fontSize: 15 }}>{q.d}</span>
      <span style={{ display: 'block', fontSize: 15, color: q.c }}>{q.u}</span>
    </button>)}
    {!!v.spKi && <button onClick={v.spLos('ki')} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Vom Coach planen lassen</button>}
    <div style={{ display: 'flex', gap: 10 }}>
      <button onClick={v.spLos('vorlage')} style={{ ...S.ghost, flex: 1 }}>Vorlage nehmen</button>
      <button onClick={v.spLos('leer')} style={{ ...S.ghost, flex: 1 }}>Selbst füllen</button>
    </div>
    {!!v.spKi && <button onClick={v.spFrage} style={{ ...S.link, color: v.acc }}>Coach dazu fragen</button>}
    {!!v.spHat && <p style={{ ...S.muted, margin: 0, fontSize: 14 }}>Dein jetziger Plan bleibt gespeichert. Du holst ihn unter Training mit einem Tipp zurück.</p>}
  </>
}

export function ShPlanimp({ v }: { v: V }) {
  return <>
    {!!v.piL && <div role="status" style={{ ...S.card, background: '#232723' }}>
      <b style={{ fontWeight: 600 }}>Ich lese deinen Plan</b>
      <p style={{ margin: '4px 0 0', fontSize: 15 }}>Danach ordnet die App jede Übung zu. Du prüfst alles, bevor etwas gilt.</p>
      <div className="laeuft" style={{ height: 4, borderRadius: 2, marginTop: 14, background: '#333833', overflow: 'hidden' }}><div style={{ height: 4, width: '35%', borderRadius: 2, background: v.acc }} /></div>
    </div>}
    {!!v.piF && <p role="alert" style={{ margin: 0, color: '#FF9B8A' }}>{v.piF}</p>}
    {!!v.piWahl && <>
      <button onClick={v.piHevy} style={{ ...S.opt, background: '#232723' }}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{v.piHevyT}</b><br /><span style={{ ...S.muted, fontSize: 15 }}>{v.piHevyD}</span></span><Ic n="vor" /></button>
      <button onClick={v.piBild} style={{ ...S.opt, background: '#232723' }}><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>Screenshots oder Fotos</b><br /><span style={{ ...S.muted, fontSize: 15 }}>Bis zu 6 Bilder, am besten eins je Einheit. Aus jeder App oder vom Zettel.</span></span><Ic n="vor" /></button>
      <label style={{ display: 'block' }}><b style={{ fontWeight: 600 }}>Oder als Text</b>
        <textarea value={v.piT} onChange={v.piSetT} rows={6} placeholder={'Push\nBankdrücken 3x8-12\nSchulterpresse 3x10\n\nPull\nLatzug 3x8-12'} style={{ ...S.input, height: 'auto', padding: '12px 16px', marginTop: 6, resize: 'vertical' }} /></label>
      <button onClick={v.piLies} disabled={!v.piT.trim()} style={{ ...S.primary, background: v.acc, opacity: v.piT.trim() ? 1 : .45, flex: 'none' }}>Text lesen</button>
      <p style={{ ...S.muted, margin: 0, fontSize: 14 }}>Hevy exportiert Trainings, aber keine Routinen. Ein geteilter Hevy-Link geht hier nicht, ein Screenshot der Routine schon.</p>
    </>}
    {!!v.piDa && <>
      <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>{v.piQuelle}. {v.piHinweis}</p>
      {v.piE.map((e: V, i: number) => <div key={i} style={{ background: '#232723', borderRadius: 16, padding: '10px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input aria-label={`Name von Einheit ${i + 1}`} value={e.t} onChange={e.set} style={{ flex: 1, minWidth: 0, minHeight: 44, border: 0, background: 'transparent', color: 'inherit', font: '600 18px Barlow,sans-serif', padding: 0 }} />
          <button role="switch" aria-checked={e.an} aria-label={`${e.t} übernehmen`} onClick={e.tap} style={{ border: 0, padding: '7px 0', background: 'transparent' }}><span style={{ display: 'block', width: 50, height: 30, borderRadius: 15, background: e.bg, position: 'relative' }}><span style={{ position: 'absolute', top: 3, left: e.x, width: 24, height: 24, borderRadius: 12, background: e.knob }} /></span></button>
        </div>
        {e.l.map((x: V, j: number) => <div key={j} style={{ borderTop: '1px solid #333833', padding: '8px 0' }}>
          <button onClick={x.tap} style={{ ...zeileS, borderTop: 0, minHeight: 44, padding: 0 }}>
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ fontWeight: 500 }}>{x.n}</span><br /><span style={{ fontSize: 14, color: x.c }}>{x.pruef ? 'Prüfen: ' : ''}{x.v}</span>{!!x.roh && <><br /><span style={{ ...S.muted, fontSize: 13, overflowWrap: 'anywhere' }}>{x.roh}</span></>}</span><Ic n="tausch" s={18} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <button style={klein} aria-label={'weniger Sätze: ' + x.n} onClick={x.minus}><Ic n="minus" s={18} /></button>
            <span style={{ ...S.num, fontSize: 18, flex: 1, textAlign: 'center' }}>{x.s} × {x.wdh}</span>
            <button style={klein} aria-label={'mehr Sätze: ' + x.n} onClick={x.plus}><Ic n="plus" s={18} /></button>
            <button style={{ ...klein, color: '#FF9B8A' }} aria-label={'weglassen: ' + x.n} onClick={x.weg}><Ic n="x" s={18} /></button>
          </div>
        </div>)}
      </div>)}
      <button onClick={v.piGo} style={{ ...S.primary, background: v.acc, flex: 'none' }}>{v.piGoT}</button>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={v.piUrteil} style={{ ...S.ghost, flex: 1 }}>Erst bewerten</button>
        <button onClick={v.piWeg} style={{ ...S.ghost, flex: 1 }}>Andere Quelle</button>
      </div>
    </>}
  </>
}
