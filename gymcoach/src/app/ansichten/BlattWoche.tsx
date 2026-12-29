/* Blätter rund um Plan und Woche: ändern, Wochentage, heute anders, Coach-Menü, Schlaf. */
import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'
export const zeileS = { width: '100%', border: 0, borderTop: '1px solid #333833', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 60, padding: '8px 0', display: 'flex', alignItems: 'center', gap: 14 } as const
export const wahlS = { minHeight: 44, border: '1px solid #4A514A', borderRadius: 12, background: '#0C0E0C', color: '#F3F5F0', font: '400 16px Barlow,Roboto,sans-serif', padding: '0 10px', minWidth: 0 } as const
const Liste = ({ l, acc }: { l: V[]; acc: string }) => <div>{l.map((q, i) => <button key={q.t} onClick={q.tap} style={{ ...zeileS, borderTop: i ? zeileS.borderTop : 0 }}>
  {!!q.i && <span style={{ color: acc, display: 'grid' }}><Ic n={q.i} s={24} /></span>}<span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span><Ic n="vor" s={18} />
</button>)}</div>

export const ShAendern = ({ v }: { v: V }) => <>
  <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>Oder sag es deinem Coach, zum Beispiel: „Tausch die Plank gegen Crunches“.</p>
  <Liste l={v.aendernL} acc={v.acc} />
</>
export const ShAnders = ({ v }: { v: V }) => <Liste l={v.andersL} acc={v.acc} />
export const ShMehr = ({ v }: { v: V }) => <Liste acc={v.acc} l={[{ t: 'Was ich mir merke', d: 'Ansehen und löschen', i: 'check', tap: v.akteAuf }, { t: 'Figur wählen', d: v.coachName + ' ist gerade dein Coach', i: 'spark', tap: v.openFigs }, { t: 'Worauf sich das stützt', d: 'Die Studien hinter den Empfehlungen', i: 'split', tap: v.openSources }, { t: 'Chat leeren', d: 'Alle Nachrichten entfernen', i: 'x', tap: v.chatWeg }]} />
export const ShSchlaf = ({ v }: { v: V }) => <>
  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
    <button style={{ ...S.step }} aria-label="kürzer" onClick={v.schlafM}><Ic n="minus" /></button>
    <span style={{ ...S.num, fontSize: 34, flex: 1, textAlign: 'center' }}>{v.schlafV}</span>
    <button style={{ ...S.step }} aria-label="länger" onClick={v.schlafP}><Ic n="plus" /></button>
  </div>
  <button onClick={v.schlafOk} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Eintragen</button>
</>
export const Schieber = ({ v: x }: { v: { bg: string; x: string; knob: string } }) => <span style={{ display: 'block', width: 50, height: 30, borderRadius: 15, background: x.bg, position: 'relative', flex: 'none' }}><span style={{ position: 'absolute', top: 3, left: x.x, width: 24, height: 24, borderRadius: 12, background: x.knob }} /></span>

export function ShWoche({ v }: { v: V }) {
  return <>
    <button role="switch" aria-checked={v.wochAn} onClick={v.wochTap} style={{ ...zeileS, borderTop: 0 }}>
      <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>Feste Wochentage</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{v.wochAn ? 'Heute zeigt dir jeden Tag, was dran ist.' : 'Aus: Die Einheiten wechseln sich ab, egal an welchem Tag.'}</span></span>
      <Schieber v={{ bg: v.wochBg, x: v.wochX, knob: v.wochKnob }} />
    </button>
    {v.wochL.map((q: V) => <div key={q.t} style={{ borderTop: '1px solid #333833', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <b style={{ fontWeight: 600, width: 92, flex: 'none' }}>{q.t}</b>
        <select aria-label={'Krafttraining am ' + q.t} value={q.e} onChange={q.setE} style={{ ...wahlS, flex: 1, color: q.e ? '#F3F5F0' : '#A3AA9E' }}>{v.wochOpt.map((o: V) => <option key={o.v} value={o.v}>{o.t}</option>)}</select>
      </div>
      {q.dazu ? <button onClick={q.dazu} aria-label={'Cardio am ' + q.t + ' dazu'} style={{ ...S.link, alignSelf: 'flex-start', marginLeft: 100, padding: 0, fontSize: 15, color: v.acc }}>+ Cardio</button> : <div style={{ background: '#232723', borderRadius: 14, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <select aria-label={'Gerät am ' + q.t} value={q.c.dev} onChange={q.c.setDev} style={{ ...wahlS, flex: 1 }}>{v.devs.map((t: string, i: number) => <option key={t} value={i}>{t}</option>)}</select>
          <button onClick={q.c.weg} aria-label={'Cardio am ' + q.t + ' entfernen'} style={{ ...S.step, width: 44, height: 44, color: '#FF9B8A' }}><Ic n="x" s={18} /></button>
        </div>
        <Regler t="Dauer mit Aufwärmen" l={'Cardio am ' + q.t} x={q.c.min} m={q.c.minus} p={q.c.plus} />
        {!!q.c.st && <Regler t="Steigung" l={'Steigung am ' + q.t} x={q.c.st} m={q.c.stM} p={q.c.stP} />}
      </div>}
    </div>)}
    {!!v.wochZur && <button onClick={v.wochZur} style={{ ...S.ghost }}>Letzte Änderung rückgängig</button>}
  </>
}
const Regler = ({ t, l, x, m, p }: { t: string; l: string; x: string; m: () => void; p: () => void }) => <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
  <span style={{ flex: 1, fontSize: 15 }}>{t}</span>
  <button style={{ ...S.step, width: 44, height: 44 }} aria-label={l + ': weniger'} onClick={m}><Ic n="minus" s={18} /></button>
  <span style={{ ...S.num, fontSize: 18, width: 84, textAlign: 'center' }}>{x}</span>
  <button style={{ ...S.step, width: 44, height: 44 }} aria-label={l + ': mehr'} onClick={p}><Ic n="plus" s={18} /></button>
</div>
