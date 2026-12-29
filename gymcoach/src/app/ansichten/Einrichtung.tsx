import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsOnb({ v }: { v: V }) {
  return <>
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '28px 20px 12px', display: 'flex', alignItems: 'center', gap: 14 }}>
        {!!v.onbBack && <button style={{ ...S.round }} aria-label="Zurück" onClick={v.prevStep}><Ic n="back" /></button>}
        <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#2B302B' }}><div style={{ height: 4, borderRadius: 2, width: v.onbPct, background: v.acc }} /></div>
        <div style={{ ...S.muted, fontSize: 14 }}>{v.onbCount}</div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: '12px 20px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {!!v.s0 && <>
          <div style={{ height: 190, display: 'flex', alignItems: 'flex-end', gap: 10, paddingTop: 20 }} aria-hidden="true">
            {v.plates.map((p: V, i: number) => <div key={i} style={{ flex: 1, height: p.h, borderRadius: 8, background: p.c }} />)}
          </div>
          <h1 style={{ ...S.h1 }}>Dein Training. Dein Essen. Dein Handy.</h1>
          <p style={{ ...S.p }}>In sieben kurzen Schritten lernt dich dein Coach kennen und baut daraus deinen Plan. Jeder von euch richtet seine App selbst ein.</p>
          <div style={{ ...S.card, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ color: v.acc }}><Ic n="lock" /></span>
            <div>
              <b style={{ fontWeight: 600 }}>Bleibt auf diesem Gerät</b>
              <div style={{ ...S.muted, fontSize: 15 }}>Kein Konto, kein Server. An die KI geht nur, was du später freigibst.</div>
            </div>
          </div>
        </>}
        {!!v.s1 && <>
          <h1 style={{ ...S.h1 }}>Vorab-Check</h1>
          <p style={{ ...S.p }}>Trifft etwas auf dich zu? Tippe es an. Wenn nicht, geh einfach weiter.</p>
          {v.health.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.opt, boxShadow: q.ring }}>
            <span style={{ flex: 1 }}>{q.t}</span>
            <span style={{ width: 24, height: 24, borderRadius: 6, flex: 'none', background: q.bg, color: '#10140A', display: 'grid', placeItems: 'center' }}>
              {!!q.on && <Ic n="check" />}
            </span>
          </button>)}
          {!!v.healthFlag && <div style={{ background: '#3A1F1A', borderRadius: 14, padding: '14px 16px', fontSize: 15 }}>
              <b style={{ fontWeight: 600, color: '#FF9B8A' }}>Bitte erst ärztlich abklären</b>
              <div>Du kannst die App einrichten und Essen eintragen. Trainingsplan und Kaloriendefizit bleiben gesperrt, bis du die Freigabe bestätigst.</div>
              <button onClick={v.toggleCleared} aria-pressed={v.cleared} style={{ ...S.ghost, marginTop: 12, width: '100%' }}>{v.clearedLabel}</button>
            </div>}
        </>}
        {!!v.s2 && <>
          <h1 style={{ ...S.h1 }}>Was ist dein Ziel?</h1>
          <p style={{ ...S.p }}>Du kannst es jederzeit ändern. Kalorien und Plan ziehen dann nach.</p>
          {v.goals.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.opt, boxShadow: q.ring }}>
            <span style={{ flex: 1 }}>
              <b style={{ fontWeight: 600, fontSize: 18 }}>{q.t}</b>
              <br />
              <span style={{ ...S.muted, fontSize: 15 }}>{q.d}</span>
            </span>
          </button>)}
          <h2 style={{ ...S.h3 }}>Bis wann?</h2>
          <div style={{ ...S.seg }}>
            {v.wksOpts.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <label htmlFor="why" style={{ ...S.h3 }}>Warum willst du das?</label>
          <input id="why" value={v.why} onChange={v.setWhy} placeholder="z. B. wieder mehr Energie" style={{ ...S.input, flex: 'none' }} />
        </>}
        {!!v.s3 && <>
          <h1 style={{ ...S.h1 }}>Deine Werte</h1>
          <p style={{ ...S.p }}>Stell deine Werte ein, das Kalorienziel rechnet live mit.</p>
          <div style={{ ...S.seg }}>
            {v.sexes.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          {v.body.map((q: V, i: number) => <div key={i} style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px 10px 16px' }}>
            <span style={{ flex: 1 }}>{q.t}</span>
            <button style={{ ...S.step }} aria-label="weniger" onClick={q.minus}><Ic n="minus" /></button>
            <input aria-label={q.t} inputMode="decimal" value={q.v} onChange={q.set} onBlur={q.fertig} style={{ ...S.num, fontSize: 26, width: 58, textAlign: 'center', background: 'transparent', border: 0, borderBottom: '1px solid #4A514A', borderRadius: 0, color: 'inherit', padding: '4px 0' }} />
            <span style={{ ...S.muted, width: 22, fontSize: 15 }}>{q.un}</span>
            <button style={{ ...S.step }} aria-label="mehr" onClick={q.plus}><Ic n="plus" /></button>
          </div>)}
          {!!v.noEd && <div style={{ padding: '4px 2px' }}>
              <div style={{ ...S.muted, fontSize: 15 }}>Geschätztes Tagesziel</div>
              <div style={{ ...S.num, fontSize: 44, lineHeight: 1.1, color: v.acc }}>{v.kcalGoal}{' kcal'}</div>
              <div style={{ fontSize: 15 }}>{v.goalNote}</div>
            </div>}
        </>}
        {!!v.s4 && <>
          <h1 style={{ ...S.h1 }}>Training im Alltag</h1>
          <h2 style={{ ...S.h3 }}>Erfahrung</h2>
          <div style={{ ...S.wrap }}>
            {v.exps.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <h2 style={{ ...S.h3 }}>Tage pro Woche</h2>
          <div style={{ ...S.seg }}>
            {v.dayOpts.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <h2 style={{ ...S.h3 }}>Split</h2>
          <div style={{ ...S.wrap }}>
            {v.splitOpts.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <p style={{ ...S.muted, margin: 0, fontSize: 15 }}>{v.splitInfo}</p>
          <h2 style={{ ...S.h3 }}>Dauer pro Einheit</h2>
          <div style={{ ...S.seg }}>
            {v.durs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <h2 style={{ ...S.h3 }}>Schwerpunkt</h2>
          <div style={{ ...S.wrap }}>
            {v.fokusOpts.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <h2 style={{ ...S.h3 }}>Dein Alltag</h2>
          <div style={{ ...S.wrap }}>
            {v.life.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <p style={{ ...S.p }}>Realistisch schlägt ehrgeizig. Verpasste Tage rutschen einfach weiter.</p>
        </>}
        {!!v.s5 && <>
          <h1 style={{ ...S.h1 }}>Was gibt es im Studio?</h1>
          <p style={{ ...S.p }}>Der Coach plant nur mit Geräten, die du auswählst.</p>
          <div style={{ ...S.wrap }}>
            {v.gear.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <label htmlFor="limits" style={{ ...S.h3 }}>Übungen, die du nicht magst oder nicht kannst</label>
          <textarea id="limits" rows={3} value={v.dislikes} onChange={v.setDislikes} placeholder="z. B. keine Ausfallschritte" style={{ ...S.input, height: 'auto', padding: '12px 16px', resize: 'none' }}></textarea>
        </>}
        {!!v.s6 && <>
          <h1 style={{ ...S.h1 }}>Wie isst du?</h1>
          <div style={{ ...S.seg }}>
            {v.diets.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <h2 style={{ ...S.h3 }}>Verträgst du etwas nicht?</h2>
          <div style={{ ...S.wrap }}>
            {v.allergies.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>
          <p style={{ ...S.p }}>Allergien prüfst du bitte immer auch auf der Packung. Datenbanken können Lücken haben.</p>
        </>}
        {!!v.s7 && <>
          <h1 style={{ ...S.h1 }}>{v.readyTitle}</h1>
          <div style={{ ...S.card }}>
            <div style={{ ...S.muted, fontSize: 15 }}>Training</div>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{v.planLine}</div>
            <div style={{ fontSize: 15, marginTop: 4 }}>{v.planSub}</div>
            {!!v.planKey && <button onClick={v.planKeyTap} style={{ ...S.ghost, width: '100%', marginTop: 12 }}>Schlüssel eintragen</button>}
          </div>
          {!!v.noEd && <div style={{ ...S.card }}>
              <div style={{ ...S.muted, fontSize: 15 }}>Essen pro Tag</div>
              <div style={{ display: 'flex', gap: 24, marginTop: 2 }}>
                <div style={{ ...S.num, fontSize: 34 }}>{v.kcalGoal}<span style={{ fontSize: 17 }}>{' kcal'}</span></div>
                <div style={{ ...S.num, fontSize: 34 }}>{v.protGoal}<span style={{ fontSize: 17 }}>{' g Protein'}</span></div>
              </div>
              <div style={{ fontSize: 15, marginTop: 4 }}>{v.goalNote}</div>
            </div>}
          {!!v.ed && <div style={{ ...S.card }}><b style={{ fontWeight: 600, fontSize: 20 }}>Essen ohne Zahlen</b><p style={{ margin: '6px 0 0' }}>{v.help}</p></div>}
          <div style={{ ...S.card }}>
            <div style={{ ...S.muted, fontSize: 15 }}>{v.stage}</div>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{v.stageMain}</div>
            <div style={{ fontSize: 15, marginTop: 4 }}>{v.stageSub}</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={v.openSources} style={{ ...S.ghost, flex: 1 }}>Worauf stützt sich das?</button>
            <button onClick={v.openImport} style={{ ...S.ghost, flex: 1 }}>Alte Daten importieren</button>
          </div>
          <p style={{ ...S.p }}>Das sind Startwerte. Nach etwa zwei Wochen passt die App sie an deinen echten Verlauf an.</p>
        </>}
      </div>
      <div style={{ padding: '12px 20px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <button onClick={v.nextStep} style={{ ...S.primary, background: v.acc }}>{v.onbCta}</button>
      </div>
    </div>
  </>
}
