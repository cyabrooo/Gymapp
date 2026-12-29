import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

export function IsSettings({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button style={{ ...S.round }} aria-label="Zurück" onClick={v.goToday}><Ic n="back" /></button>
      <h1 style={{ ...S.h1, fontSize: 32 }}>Einstellungen</h1>
    </div>
    <div style={{ ...S.seg }}>
      {v.setTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.setKi && <>
      <div style={{ ...S.seg }}>
        {v.provs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>{v.provName}-Schlüssel</b>
        <div style={{ margin: '6px 0 12px', color: v.keyFg }}>{v.keyShown}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.keyTap} style={{ ...S.ghost, flex: 1 }}>{v.keyCta}</button>
          {!!v.keySet && <button onClick={v.keyTest} style={{ ...S.ghost, flex: 1 }}>Verbindung testen</button>}
        </div>
        <p style={{ ...S.muted, fontSize: 14, margin: '10px 0 0' }}>Liegt verschlüsselt im Android-Keystore, nie im Backup und nie auf GitHub. Auch diese Oberfläche kann ihn nicht auslesen.</p>
      </div>
      {!!v.isThink && <>
        <h2 style={{ ...S.h3 }}>Welche KI für dich denkt</h2>
        {v.models.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.opt, display: 'block', flex: 'none', padding: '14px 16px', boxShadow: q.ring }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <b style={{ fontWeight: 600 }}>{q.role}</b>
            <span style={{ ...S.num, fontSize: 20 }}>{q.cost}</span>
          </span>
          <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 15, ...S.muted }}>
            <span>{q.name}</span>
            <span style={{ whiteSpace: 'nowrap' }}>{q.cost ? 'pro Monat' : ''}</span>
          </span>
          <span style={{ display: 'block', fontSize: 15, marginTop: 6 }}>{q.why}</span>
        </button>)}
        <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>{v.modelNote}</p>
      </>}
      {!!v.isVoice && <>
        <h2 style={{ ...S.h3 }}>{'Stimme von '}{v.coachName}</h2>
        <div style={{ ...S.seg }}>
          {v.voices.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
        </div>
        <button onClick={v.voiceTest} style={{ ...S.ghost }}>Probehören</button>
        <div>So lange warte ich, wenn du beim Sprechen Pause machst</div>
        <div style={{ ...S.seg }}>{v.geduld.map((q: V) => <button key={q.t} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, fontSize: 15, padding: 0, background: q.bg, color: q.fg }}>{q.t}</button>)}</div>
        {!!v.hatStimmen && <div style={{ ...S.wrap }}>
            {v.stimmen.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: q.bg, color: q.fg }}>{q.t}</button>)}
          </div>}
        <button onClick={v.stimmenLaden} style={{ ...S.ghost }}>Stimmen aus deinem Konto laden</button>
      </>}
      <div style={{ ...S.card }}>
        <label htmlFor="cap" style={{ fontWeight: 600 }}>{v.capL}</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '10px 0' }}>
          <input id="cap" inputMode="decimal" value={v.capVal} onChange={v.setCap} placeholder="0" style={{ ...S.input, flex: 1, minWidth: 0 }} />
          <span style={{ fontWeight: 500 }}>$ pro Monat</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: '#333833', overflow: 'hidden' }}><div style={{ height: 8, width: v.capW, background: v.capBar }} /></div>
        <div style={{ fontSize: 15, marginTop: 8 }}>{v.capUse}</div>
        <div style={{ ...S.muted, fontSize: 14 }}>{v.capNote}</div>
      </div>
      <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
        {v.kiSw.map((q: V, i: number) => <button key={i} role="switch" aria-checked={q.on} onClick={q.tap} style={{ width: '100%', border: 0, borderTop: q.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '12px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span>
          <span style={{ width: 50, height: 30, borderRadius: 15, background: q.bg, flex: 'none', position: 'relative' }}>
            <span style={{ position: 'absolute', top: 3, left: q.x, width: 24, height: 24, borderRadius: 12, background: q.knob }} />
          </span>
        </button>)}
      </div>
      <h2 style={{ ...S.h3 }}>So arbeiten beide zusammen</h2>
      <div style={{ background: '#181B18', borderRadius: 16, padding: '4px 16px', flex: 'none' }}>
        {v.flow.map((q: V, i: number) => <div key={i} style={{ display: 'flex', gap: 14, padding: '10px 0' }}>
          <span style={{ ...S.num, fontSize: 22, color: v.acc, width: 14, flex: 'none' }}>{q.no}</span>
          <span><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 15 }}>{q.d}</span></span>
        </div>)}
      </div>
      <h2 style={{ ...S.h3 }}>Was die KI sehen darf</h2>
      <div style={{ ...S.wrap }}>
        {v.shares.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
    </>}
    {!!v.setTimer && <>
      <h2 style={{ ...S.h3 }}>Pause zwischen Sätzen</h2>
      <div style={{ ...S.seg }}>
        {v.pauseTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      {!!v.pCoach && <>
        <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px', flex: 'none' }}>
          {v.pRows.map((q: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid #2B302B', padding: '10px 0' }}>
            <span style={{ flex: 1 }}>{q.t}<br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span>
            <span style={{ ...S.num, fontSize: 24 }}>{q.v}</span>
          </div>)}
          <p style={{ ...S.muted, fontSize: 14, margin: '12px 0' }}>War ein Satz am Limit, gibt dir der Coach bei dieser Übung 30 Sekunden mehr.</p>
        </div>
        <button onClick={v.openSources} style={{ ...S.ghost, flex: 'none' }}>Studien dazu ansehen</button>
      </>}
      {!!v.pOwn && <div style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 8 }}>
          <b style={{ fontWeight: 600, flex: 1 }}>Für alle Übungen</b>
          <button style={{ ...S.step }} aria-label="kürzer" onClick={v.rMinus}><Ic n="minus" /></button>
          <span style={{ ...S.num, fontSize: 28, width: 62, textAlign: 'center' }}>{v.restDef}</span>
          <button style={{ ...S.step }} aria-label="länger" onClick={v.rPlus}><Ic n="plus" /></button>
        </div>}
      <h2 style={{ ...S.h3 }}>Ton am Ende</h2>
      <div style={{ ...S.seg }}>
        {v.tones.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
        {v.timerSw.map((q: V, i: number) => <button key={i} role="switch" aria-checked={q.on} onClick={q.tap} style={{ width: '100%', border: 0, borderTop: q.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '12px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span>
          <span style={{ width: 50, height: 30, borderRadius: 15, background: q.bg, flex: 'none', position: 'relative' }}>
            <span style={{ position: 'absolute', top: 3, left: q.x, width: 24, height: 24, borderRadius: 12, background: q.knob }} />
          </span>
        </button>)}
      </div>
      <button onClick={v.ringTest} style={{ ...S.primary, background: v.acc }}>Ton anhören</button>
      <h2 style={{ ...S.h3 }}>So sieht es bei gesperrtem Handy aus</h2>
      <div style={{ background: '#050605', border: '1px solid #2B302B', borderRadius: 22, padding: '26px 14px 18px' }}>
        <div style={{ ...S.num, fontSize: 58, lineHeight: 1, textAlign: 'center' }}>18:42</div>
        <div style={{ background: '#232723', borderRadius: 18, padding: '14px 16px', marginTop: 20 }}>
          <b style={{ fontWeight: 600 }}>Pause vorbei</b>
          <div style={{ fontSize: 15, margin: '2px 0 12px' }}>Beinpresse, Satz 2: 80 kg, 8 Wiederholungen</div>
          <div style={{ display: 'flex', gap: 20, color: v.acc, fontWeight: 500 }}><span>Los geht’s</span><span>+30 s</span></div>
        </div>
      </div>
      <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>Der Ton läuft als Alarm und kommt auch bei gesperrtem Handy. Dafür fragt die App einmal nach Erlaubnis für Mitteilungen und Alarme. „Bitte nicht stören“ kann ihn je nach Handy trotzdem stummschalten.</p>
    </>}
    {!!v.setMain && <>
      {!!v.noEd && <div style={{ ...S.card }}>
          <b style={{ fontWeight: 600 }}>Waage</b>
          <p style={{ margin: '4px 0 12px', fontSize: 15 }}>{v.scaleText}</p>
          {!!v.scaleBtn && <button onClick={v.scaleGo} style={{ ...S.ghost }}>{v.scaleCta}</button>}
        </div>}
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Daten aus anderer App</b>
        <p style={{ margin: '4px 0 12px', fontSize: 15 }}>{v.impText}</p>
        <button onClick={v.openImport} style={{ ...S.ghost }}>Importieren</button>
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Uhr oder Fitnessband</b>
        <p style={{ margin: '4px 0 12px', fontSize: 15 }}>{v.watchText}</p>
        <button onClick={v.linkWatch} style={{ ...S.ghost }}>{v.watchCta}</button>
      </div>
      <div style={{ ...S.card }}>
        <b style={{ fontWeight: 600 }}>Backup</b>
        <p style={{ margin: '4px 0 12px', fontSize: 15 }}>Eine verschlüsselte Datei, nur mit deinem Passwort lesbar. API-Schlüssel sind nie dabei.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.backupAuf} style={{ ...S.ghost, flex: 1 }}>Speichern</button>
          <button onClick={v.backupLaden} style={{ ...S.ghost, flex: 1 }}>Einspielen</button>
        </div>
      </div>
      <h2 style={{ ...S.h3 }}>Sicherheit</h2>
      <div style={{ background: '#181B18', borderRadius: 16, padding: '2px 16px' }}>
        {v.secs.map((q: V, i: number) => <button key={i} role="switch" aria-checked={q.on} onClick={q.tap} style={{ width: '100%', border: 0, borderTop: q.line, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', padding: '12px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 1 }}><span style={{ fontWeight: 500 }}>{q.t}</span><br /><span style={{ ...S.muted, fontSize: 14 }}>{q.d}</span></span>
          <span style={{ width: 50, height: 30, borderRadius: 15, background: q.bg, flex: 'none', position: 'relative' }}>
            <span style={{ position: 'absolute', top: 3, left: q.x, width: 24, height: 24, borderRadius: 12, background: q.knob }} />
          </span>
        </button>)}
      </div>
      <h2 style={{ ...S.h3 }}>Farbe</h2>
      <div style={{ display: 'flex', gap: 12 }}>
        {v.colors.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-label={q.t} aria-pressed={q.on} style={{ width: 52, height: 52, borderRadius: 26, border: `4px solid ${q.b}`, background: q.c, backgroundClip: 'padding-box' }}></button>)}
      </div>
      <button onClick={v.restart} style={{ ...S.ghost, marginTop: 8, flex: 'none' }}>Fragebogen ändern</button>
      <button onClick={v.lizenzAuf} style={{ ...S.ghost, flex: 'none' }}>Quellen und Lizenzen</button>
      <button onClick={v.loeschenAuf} style={{ ...S.ghost, flex: 'none', color: '#FF9B8A' }}>Alle Daten löschen</button>
    </>}
  </>
}
