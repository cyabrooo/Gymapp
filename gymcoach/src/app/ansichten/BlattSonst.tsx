import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function ShGewicht({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <button style={{ ...S.step }} aria-label="weniger" onClick={v.gwM}><Ic n="minus" /></button>
      <input aria-label="Gewicht in kg" inputMode="decimal" value={v.gwV} onChange={v.gwSet} onFocus={v.amAlles} style={{ ...S.num, fontSize: 52, width: 130, textAlign: 'center', background: 'transparent', border: 0, color: 'inherit', padding: 0 }} />
      <button style={{ ...S.step }} aria-label="mehr" onClick={v.gwP}><Ic n="plus" /></button>
    </div>
    <p style={{ margin: 0, textAlign: 'center', ...S.muted }}>{v.gwT}</p>
    <button onClick={v.gwOk} style={{ ...S.primary, background: v.acc }}>Speichern</button>
    <button onClick={v.gwWaage} style={{ ...S.ghost, minHeight: 50 }}>Mit der Waage messen</button>
  </>
}

export function ShWaage({ v }: { v: V }) {
  return <>
    <p role="status" style={{ margin: 0, fontSize: 18 }}>{v.waT}</p>
    {!!v.waKg && <div style={{ ...S.num, fontSize: 64, lineHeight: 1, textAlign: 'center', color: v.acc }}>{v.waKg}</div>}
    {!!v.waFrage && <>
      <button onClick={v.waJa} style={{ ...S.primary, background: v.acc }}>Ja, das bin ich</button>
      <button onClick={v.waNein} style={{ ...S.ghost, minHeight: 50 }}>Nein, verwerfen</button>
    </>}
    {!!v.waNeu && <button onClick={v.waStart} style={{ ...S.primary, background: v.acc }}>Messung starten</button>}
  </>
}

export function ShAkte({ v }: { v: V }) {
  return <>
    <p style={{ margin: 0 }}>Das merkt sich der Coach zwischen den Gesprächen. Was du löschst, sieht die KI nicht mehr.</p>
    {v.akte.map((x: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', borderTop: '1px solid #333833', minHeight: 56 }}>
      <span style={{ flex: 1 }}>{x.t}<br /><span style={{ ...S.muted, fontSize: 14 }}>{x.d}</span></span>
      <button onClick={x.del} aria-label={x.delL} style={{ width: 44, height: 44, border: 0, background: 'transparent', color: '#A3AA9E', display: 'grid', placeItems: 'center' }}>
        <Ic n="x" />
      </button>
    </div>)}
    {!!v.akteLeer && <p style={{ ...S.muted, margin: 0 }}>Noch nichts gemerkt.</p>}
  </>
}

export function ShBackup({ v }: { v: V }) {
  return <>
    <p style={{ margin: 0 }}>{v.bkT}</p>
    <div>
      <label htmlFor="bp" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Passwort</label>
      <input id="bp" type="password" autoComplete="off" value={v.bkP} onChange={v.bkSet} style={{ ...S.input }} />
    </div>
    {!!v.bkNeu && <div>
        <label htmlFor="bp2" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Passwort wiederholen</label>
        <input id="bp2" type="password" autoComplete="off" value={v.bkP2} onChange={v.bkSet2} style={{ ...S.input }} />
      </div>}
    {!!v.bkF && <p role="alert" style={{ margin: 0, color: '#FF9B8A' }}>{v.bkF}</p>}
    <button onClick={v.bkGo} style={{ ...S.primary, background: v.acc }}>{v.bkCta}</button>
  </>
}

export function ShFrage({ v }: { v: V }) {
  return <>
    <p style={{ margin: 0 }}>{v.frT}</p>
    <button onClick={v.frJa} style={{ ...S.primary, background: v.frC }}>{v.frCta}</button>
    <button onClick={v.closeSheet} style={{ ...S.ghost, minHeight: 50 }}>Abbrechen</button>
  </>
}

export function ShLizenz({ v }: { v: V }) {
  return <>
    {v.lizenzen.map((x: V, i: number) => <div key={i} style={{ borderTop: '1px solid #333833', paddingTop: 12 }}>
      <b style={{ fontWeight: 600 }}>{x.t}</b>
      <p style={{ margin: '4px 0 0', fontSize: 15, color: '#C6CCC0', overflowWrap: 'anywhere' }}>{x.d}</p>
    </div>)}
  </>
}
