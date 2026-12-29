import { S } from '../stil.ts'
import { Ic, Figur, PlanKarte } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsCoach({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <span style={{ width: 48, height: 48, flex: 'none', borderRadius: 24, overflow: 'hidden', background: '#232723', marginRight: 12 }}><Figur f={v.fig} w={48} acc={v.acc} /></span>
      <h1 style={{ ...S.h1, flex: 1 }}>{v.coachName}</h1>
      <button onClick={v.mehrAuf} aria-label="Mehr" style={{ ...S.round }}><Ic n="mehr" /></button>
    </div>
    <div style={{ ...S.seg }}>
      {v.ctTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.ctWeek && <>
      {!!v.wkOpen && <div style={{ background: v.acc, color: '#10140A', borderRadius: 20, padding: 18 }}>
          <div style={{ fontWeight: 500 }}>{v.wkBis}</div>
          <div style={{ ...S.num, fontSize: 34, lineHeight: 1.05, margin: '8px 0' }}>Dein Wochen-Check ist offen</div>
          <div style={{ marginBottom: 14 }}>{v.wkInfo}</div>
          <button onClick={v.wkStart} style={{ ...S.primary, background: '#10140A', color: '#F3F5F0' }}>{v.wkCta}</button>
        </div>}
      {!!v.wkLock && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>Noch gesperrt</b>
          <p style={{ margin: '6px 0 0' }}>Der Wochen-Check startet, sobald du die ärztliche Freigabe bestätigt hast.</p>
        </div>}
      {!!v.wkResult && <div style={{ background: '#232723', borderRadius: 20, padding: 18 }}>
          <div style={{ color: v.acc, fontWeight: 500 }}>Dein Wochenfazit</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '10px 0 16px' }}>
            {v.wkOut.map((q: V, i: number) => <div key={i}><b style={{ fontWeight: 600 }}>{q.t}</b><div>{q.d}</div></div>)}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={v.wkYes} style={{ ...S.primary, flex: 1, background: v.acc }}>So machen wir’s</button>
            <button onClick={v.wkNo} style={{ ...S.primary, flex: 1, background: '#333833', color: '#F3F5F0' }}>Ändern</button>
          </div>
        </div>}
      {!!v.wkFin && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600, fontSize: 20 }}>Alles erledigt</b>
          {!!v.wkFocus && <>
            <div style={{ ...S.muted, fontSize: 15, marginTop: 10 }}>Dein Fokus diese Woche</div>
            <div style={{ fontSize: 18, fontWeight: 500 }}>{v.wkFocus}</div>
          </>}
          <div style={{ fontSize: 15, marginTop: 10 }}>{v.wkNext}</div>
        </div>}
      {!!v.ausZeig && <div style={{ ...S.card }}>
          <div style={{ ...S.muted, fontSize: 15 }}>Leistung und Ziel{v.ausWann ? ', ' + v.ausWann : ''}</div>
          <div style={{ fontSize: 20, fontWeight: 600 }} role="status">{v.ausLage}</div>
          <p style={{ margin: '6px 0 0', fontSize: 15 }}>{v.ausT}</p>
          {v.ausCh.length > 0 && <div style={{ marginTop: 10, fontSize: 15 }}><b style={{ fontWeight: 600, color: v.acc }}>Umgestellt</b>{v.ausCh.map((t: string) => <div key={t}>{t}</div>)}</div>}
          {!!v.ausTag && <div style={{ ...S.muted, fontSize: 14, marginTop: 8 }}>{v.ausTag}</div>}
          {!!v.ausSrc && <button onClick={v.openSources} style={{ ...S.link, padding: 0, color: v.acc }}>{'Quelle: '}{v.ausSrc}</button>}
          {!!v.ausF && <p role="alert" style={{ margin: '8px 0 0', color: '#FF9B8A' }}>{v.ausF}</p>}
          {!!v.ausFrei && <p style={{ ...S.muted, margin: '8px 0 0', fontSize: 14 }}>Essen und Gewicht sieht der Coach noch nicht. Ohne sie kann er dein Ziel nur teilweise prüfen. <button onClick={v.ausFreiTap} style={{ ...S.link, padding: 0, color: v.acc }}>Für den Coach freigeben</button></p>}
          <button onClick={v.ausGo} disabled={v.ausL} style={{ ...S.ghost, width: '100%', marginTop: 12 }}>Jetzt auswerten</button>
        </div>}
      {!!v.noEd && <div style={{ ...S.card }}>
          <div style={{ ...S.muted, fontSize: 15 }}>{v.stage}</div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{v.stageMain}</div>
          <div style={{ fontSize: 15, marginTop: 4 }}>{v.stageSub}</div>
        </div>}
      <h2 style={{ ...S.h3 }}>Erinnerung</h2>
      <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px', flex: 'none' }}>
        {v.remSw.map((q: V, i: number) => <button key={i} role="switch" aria-checked={q.on} onClick={q.tap} style={{ width: '100%', border: 0, borderTop: q.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '12px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span>
          <span style={{ width: 50, height: 30, borderRadius: 15, background: q.bg, flex: 'none', position: 'relative' }}>
            <span style={{ position: 'absolute', top: 3, left: q.x, width: 24, height: 24, borderRadius: 12, background: q.knob }} />
          </span>
        </button>)}
      </div>
      {!!v.remOn && <div style={{ ...S.wrap }}>
          {v.remDays.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: q.bg, color: q.fg }}>{q.t}</button>)}
        </div>}
      {!!v.remTime && <div style={{ ...S.seg }}>
          {v.remTimes.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
        </div>}
      {!!v.remOn && <>
        <div style={{ ...S.muted, fontSize: 15 }}>So sieht die Mitteilung aus</div>
        <div style={{ background: '#2B302B', borderRadius: 18, padding: '14px 16px', flex: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, ...S.muted }}><span>Gym Coach</span><span>{v.remPrev}</span></div>
          <b style={{ fontWeight: 600 }}>Zeit für deinen Wochen-Check</b>
          <div style={{ fontSize: 15 }}>Keine zwei Minuten, dann steht deine nächste Woche.</div>
        </div>
      </>}
    </>}
    {!!v.ctAsk && <>
      {!!v.planBaut && <PlanKarte k={v.planKarte} acc={v.acc} />}
      {!!v.proposal && <div style={{ background: '#232723', borderRadius: 20, padding: 18 }}>
          <div style={{ color: v.acc, fontWeight: 500 }}>Vorschlag, braucht dein OK</div>
          <div style={{ fontSize: 20, fontWeight: 600, margin: '6px 0' }}>{v.vorT}</div>
          <p style={{ margin: '0 0 14px' }}>{v.vorD}</p>
          <Vorschau l={v.vorPlan} acc={v.acc} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={v.accept} style={{ ...S.primary, flex: 1, background: v.acc }}>Übernehmen</button>
            <button onClick={v.decline} style={{ ...S.primary, flex: 1, background: '#333833', color: '#F3F5F0' }}>Behalten</button>
          </div>
        </div>}
      {v.msgs.map((m: V, i: number) => <div key={i} style={{ alignSelf: m.side, maxWidth: m.plan?.length ? '100%' : 310, width: m.plan?.length ? '100%' : undefined, boxSizing: 'border-box', borderRadius: 18, padding: '12px 16px', background: m.bg, color: m.fg }}>
        {!!m.bilder && <div style={{ ...S.muted, fontSize: 14, marginBottom: 4 }}>{m.bilder}</div>}
        <div style={{ whiteSpace: 'pre-line', ...(m.t.length > 700 ? { maxHeight: 220, overflowY: 'auto' } : {}) }}>{m.t}</div>
        {!!m.plan?.length && <div style={{ marginTop: 8 }}><Vorschau l={m.plan} acc={v.acc} /></div>}
        {!!m.erl && <div style={{ marginTop: 10, borderTop: '1px solid #333833', paddingTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ color: v.acc, display: 'grid' }}><Ic n="check" s={18} /></span><span style={{ flex: 1, fontSize: 15 }}>{m.erl}</span>{!!m.zur && <button onClick={m.zur} style={{ ...S.link, padding: 0, color: v.acc, fontSize: 15 }}>Rückgängig</button>}</div>}
        {!!m.akt && <button onClick={m.aktGo} style={{ ...(m.plan?.length ? S.primary : S.ghost), marginTop: 10, width: '100%', background: v.acc, color: '#10140A' }}>{m.akt}</button>}
        {!!m.anpassen && <button onClick={m.anpassen} style={{ ...S.link, width: '100%', color: v.acc, marginBottom: -8 }}>Erst anpassen</button>}
        {!!m.tag && <div style={{ ...S.muted, fontSize: 14, marginTop: 6 }}>{m.tag}</div>}
        {!!m.src && <button onClick={v.openSources} style={{ ...S.link, display: 'block', padding: 0, color: v.acc, textAlign: 'left' }}>{'Quelle: '}{m.src}</button>}
      </div>)}
      {!!v.denkt && <div role="status" style={{ alignSelf: 'flex-start', borderRadius: 18, padding: '12px 16px', background: '#181B18', color: '#A3AA9E' }}>Ich prüfe deine Daten …</div>}
      <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>Der Coach ist eine KI und ersetzt keine ärztliche oder physiotherapeutische Beratung.</p>
      <div data-ende />
    </>}
  </>
}
/** Ein ganzer Plan, je Tag aufklappbar. */
const Vorschau = ({ l, acc }: { l: V[]; acc: string }) => <>{l.map(e => <details key={e.t} open={e.auf} style={{ borderTop: '1px solid #333833', padding: '2px 0 6px' }}>
  <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', fontWeight: 600, gap: 8 }}><span style={{ flex: 1 }}>{e.t}</span><Ic n="klapp" s={18} /></summary>
  {e.l.map((x: V) => <div key={x.n} style={{ display: 'flex', gap: 12, padding: '4px 0' }}><span style={{ flex: 1 }}>{x.n}{!!x.v && <><br /><span style={{ color: acc, fontSize: 14 }}>{x.v}</span></>}</span><span style={{ ...S.num, fontSize: 18 }}>{x.s}</span></div>)}
</details>)}</>
