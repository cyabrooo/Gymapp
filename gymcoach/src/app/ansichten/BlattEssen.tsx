import { S } from '../stil.ts'
import { Ic } from '../teile.tsx'
import type { V } from '../ansicht.ts'

/** Kalorien, Protein, Kohlenhydrate und Fett in einer Reihe. */
export function Vier({ l }: { l: V[] }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8, flex: 'none' }}>
    {l.map((x: V, i: number) => <div key={i} style={{ background: '#0C0E0C', borderRadius: 12, padding: '10px 4px', textAlign: 'center' }}><div style={{ ...S.num, fontSize: 22, lineHeight: 1.1 }}>{x.v}</div><div style={{ ...S.muted, fontSize: 13 }}>{x.t}</div></div>)}
  </div>
}
const Chips = ({ t, l }: { t: string; l: V[] }) => <div role="group" aria-label={t}>
  <div style={{ fontWeight: 500, marginBottom: 6 }}>{t}</div>
  <div style={{ ...S.wrap }}>{l.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: q.bg, color: q.fg }}>{q.t}</button>)}</div>
</div>

export function ShEintrag({ v }: { v: V }) {
  const e = v.ein
  return <>
    <Vier l={e.vier} />
    <div>
      <label htmlFor="em" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>{e.t}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button style={{ ...S.step }} aria-label="weniger" onClick={e.minus}><Ic n="minus" /></button>
        <input id="em" inputMode="decimal" value={e.v} onChange={e.set} onFocus={v.amAlles} style={{ ...S.input, flex: 1, minWidth: 0, textAlign: 'center' }} />
        <button style={{ ...S.step }} aria-label="mehr" onClick={e.plus}><Ic n="plus" /></button>
      </div>
    </div>
    <Chips t="Mahlzeit" l={e.meals} />
    <button onClick={e.speichern} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Speichern</button>
    {!!e.rezept && <button onClick={e.rezept} style={{ ...S.ghost, minHeight: 50, flex: 'none' }}>Rezept ansehen und Zutaten ändern</button>}
    <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
      {!!e.anderes && <button onClick={e.anderes} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Austauschen</button>}
      <button onClick={e.weg} style={{ ...S.ghost, flex: 1, minHeight: 50, color: '#FF9B8A' }}>Löschen</button>
    </div>
  </>
}

export function ShSearch({ v }: { v: V }) {
  return <>
    <input aria-label="Lebensmittel suchen" value={v.query} onChange={v.setQuery} placeholder="Lebensmittel suchen" style={{ ...S.input }} />
    <div style={{ minHeight: 330 }}>
      {v.results.map((f: V, i: number) => <button key={i} onClick={f.pick} style={{ width: '100%', border: 0, borderTop: '1px solid #2B302B', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 56, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1 }}>{f.n}<br /><span style={{ ...S.muted, fontSize: 14 }}>{f.q}</span></span>
        <span style={{ ...S.num, fontSize: 18 }}>{f.k}{' kcal'}</span>
      </button>)}
      {!!v.noResults && <p style={{ ...S.muted }}>{v.sucheLeer}</p>}
      {!!v.offTeil && <>
        <h3 style={{ ...S.h3, margin: '14px 0 6px' }}>Markenprodukte</h3>
        {v.offRes.map((f: V, i: number) => <button key={i} onClick={f.pick} style={{ width: '100%', border: 0, borderTop: '1px solid #2B302B', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 56, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ flex: 1 }}>{f.n}<br /><span style={{ ...S.muted, fontSize: 14 }}>{f.q}</span></span>
          <span style={{ ...S.num, fontSize: 18 }}>{f.k}{' kcal'}</span>
        </button>)}
        {!!v.offInfo && <p style={{ ...S.muted, margin: '6px 0' }}>{v.offInfo}</p>}
      </>}
    </div>
    <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
      {!!v.offKann && <button onClick={v.offSuche} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Marken online suchen</button>}
      <button onClick={v.eigenNeu} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Selbst anlegen</button>
    </div>
  </>
}

export function ShEigen({ v }: { v: V }) {
  return <>
    {!!v.eg.info && <p style={{ margin: 0 }}>{v.eg.info}</p>}
    <div>
      <label htmlFor="en" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Name</label>
      <input id="en" value={v.eg.n} onChange={v.eg.setN} placeholder="z. B. Protein-Brot vom Bäcker" style={{ ...S.input }} />
    </div>
    <button onClick={v.eg.foto} style={{ ...S.ghost, minHeight: 50, flex: 'none' }}>{v.eg.fotoT}</button>
    <div style={{ fontWeight: 500 }}>Nährwerte pro 100 g</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginTop: -6 }}>
      {v.eg.f.map((q: V, i: number) => <div key={i}>
        <label htmlFor={q.id} style={{ display: 'block', fontSize: 15, ...S.muted, marginBottom: 4 }}>{q.t}</label>
        <input id={q.id} inputMode="decimal" value={q.v} onChange={q.set} placeholder="0" style={{ ...S.input }} />
      </div>)}
    </div>
    {!!v.eg.warn && <div style={{ background: '#33290F', borderRadius: 14, padding: '12px 16px', fontSize: 15 }}>{v.eg.warn}</div>}
    {!!v.eg.ok && <button onClick={v.eg.save} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Speichern und Menge wählen</button>}
  </>
}

export function ShRecipes({ v }: { v: V }) {
  return <>
    <div style={{ ...S.seg, flex: 'none' }}>
      {v.recTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.recMine && <>
      <button onClick={v.newRec} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Neues Rezept anlegen</button>
      {v.book.map((f: V, i: number) => <button key={i} onClick={f.open} style={{ ...S.opt, background: '#232723', flex: 'none', minHeight: 72 }}>
        <span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{f.n}</b><br /><span style={{ ...S.muted, fontSize: 15 }}>{f.meta}</span></span>
        <span style={{ ...S.num, fontSize: 20 }}>{f.k}{' kcal'}</span>
      </button>)}
      {!!v.noBook && <p style={{ margin: 0, ...S.muted }}>Noch keine eigenen Rezepte. Leg dein erstes an, dann trägst du es beim nächsten Mal mit zwei Tipps ein.</p>}
    </>}
    {!!v.recIdeas && <>
      <div style={{ ...S.seg, flex: 'none' }}>
        {v.dayTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      <div>
        <div style={{ fontWeight: 500, marginBottom: 6 }}>Wie viel Zeit habt ihr?</div>
        <div style={{ ...S.seg, flex: 'none' }}>
          {v.timeTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
        </div>
      </div>
      <div>
        <label htmlFor="wi" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Worauf habt ihr Lust?</label>
        <input id="wi" value={v.wish} onChange={v.setWish} placeholder="z. B. Kartoffeln" style={{ ...S.input }} />
      </div>
      <Chips t="Welche Küche?" l={v.kuechen} />
      <Chips t="Welcher Geschmack?" l={v.aromen} />
      <button onClick={v.kiRezept} style={{ ...S.primary, background: v.acc, flex: 'none' }}>{v.kiRezeptT}</button>
      {!!v.kiFehler && <p role="alert" style={{ margin: 0, color: '#FFC25F' }}>{v.kiFehler}</p>}
      {v.recs.map((f: V, i: number) => <button key={i} onClick={f.open} style={{ width: '100%', border: 0, borderTop: '1px solid #333833', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 84, padding: '10px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1 }}>
          <span style={{ fontWeight: 600 }}>{f.n}</span>
          <br />
          <span style={{ ...S.muted, fontSize: 15 }}>{f.meta}</span>
          <br />
          <span style={{ ...S.muted, fontSize: 15 }}>{f.mac}</span>
          <br />
          <span style={{ fontSize: 14, color: v.acc }}>{f.fit}</span>
        </span>
        <span style={{ ...S.num, fontSize: 20 }}>{f.k}{' kcal'}</span>
      </button>)}
      {!!v.noRecs && <p style={{ margin: 0, ...S.muted }}>Dazu gibt es noch kein Rezept. Lass dir eins schreiben.</p>}
    </>}
  </>
}

export function ShNewRec({ v }: { v: V }) {
  return <>
    <div>
      <label htmlFor="rn" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Name</label>
      <input id="rn" value={v.nr.n} onChange={v.nr.setN} placeholder="z. B. Mein Chili" style={{ ...S.input }} />
    </div>
    {!!v.nr.canShot && <>
      <button onClick={v.nr.shoot} style={{ ...S.primary, background: v.acc, flex: 'none' }}>{v.nr.shootT}</button>
      <p style={{ ...S.muted, fontSize: 15, margin: '-4px 0 0' }}>Aus dem Kochbuch, vom Zettel oder Bildschirm. Die KI liest Zutaten und Mengen, die Nährwerte rechnet die App.</p>
    </>}
    {!!v.nr.shot && <div style={{ background: '#33260F', borderRadius: 14, padding: '12px 16px', fontSize: 15, flex: 'none' }}><b style={{ fontWeight: 600, color: '#FFB547' }}>Vom Foto gelesen.</b>{' Bitte prüf Zutaten und Mengen.'}</div>}
    <div style={{ fontWeight: 500, marginBottom: -6 }}>Zutaten für das ganze Rezept</div>
    <div>
      {v.nr.it.map((i: V, nr: number) => <div key={nr} style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid #333833', minHeight: 56 }}>
        <span style={{ flex: 1 }}>{i.n}<br /><span style={{ fontSize: 14, color: i.c }}>{i.k}</span></span>
        <button onClick={i.edit} aria-label={i.editL} style={{ ...S.ghost, fontSize: 17 }}>{i.g}{' g'}</button>
        <button onClick={i.del} aria-label={i.delL} style={{ width: 44, height: 44, border: 0, background: 'transparent', color: '#A3AA9E', display: 'grid', placeItems: 'center' }}>
          <Ic n="x" />
        </button>
      </div>)}
    </div>
    <div style={{ display: 'flex', gap: 10 }}>
      <button onClick={v.nr.scan} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Barcode scannen</button>
      <button onClick={v.nr.search} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Artikel suchen</button>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ flex: 1, fontWeight: 500 }}>Ergibt Portionen</span>
      <button style={{ ...S.step }} aria-label="weniger Portionen" onClick={v.nr.minus}><Ic n="minus" /></button>
      <span style={{ ...S.num, fontSize: 28, width: 36, textAlign: 'center' }}>{v.nr.por}</span>
      <button style={{ ...S.step }} aria-label="mehr Portionen" onClick={v.nr.plus}><Ic n="plus" /></button>
    </div>
    {!!v.nr.has && <div style={{ background: '#0C0E0C', borderRadius: 14, padding: '14px 16px', flex: 'none' }}>
        <div style={{ ...S.muted, fontSize: 15 }}>Pro Portion</div>
        <div style={{ ...S.num, fontSize: 36, lineHeight: 1.1, color: v.acc }}>{v.nr.k}{' kcal'}</div>
        <div>{v.nr.mac}</div>
      </div>}
    {!!v.nr.hint && <p style={{ margin: 0, ...S.muted, fontSize: 15 }}>{v.nr.hint}</p>}
    {!!v.nr.ok && <button onClick={v.nr.save} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Rezept speichern</button>}
  </>
}

export function ShCook({ v }: { v: V }) {
  return <>
    <div style={{ ...S.muted }}>{v.ck.n}</div>
    <div style={{ display: 'flex', gap: 5, flex: 'none' }}>
      {v.ck.bars.map((b: V, i: number) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: b.bg }} />)}
    </div>
    <div style={{ color: v.acc, fontWeight: 500 }}>{v.ck.no}</div>
    <p style={{ margin: 0, fontSize: 23, lineHeight: 1.4, minHeight: 130 }}>{v.ck.t}</p>
    {!!v.ck.tip && <div style={{ background: '#232723', borderRadius: 14, padding: '14px 16px', flex: 'none' }}><b style={{ fontWeight: 600 }}>Tipp vom Koch</b><br />{v.ck.tip}</div>}
    {!!v.ck.idle && <button onClick={v.ck.start} style={{ ...S.ghost, minHeight: 52, flex: 'none' }}>{v.ck.startL}</button>}
    {v.ck.timers.map((m: V, i: number) => <div key={i} style={{ background: '#0C0E0C', borderRadius: 14, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flex: 'none' }}>
      <span style={{ flex: 1, ...S.muted }}>{m.lab}</span>
      <span style={{ ...S.num, fontSize: 32, color: v.acc }}>{m.left}</span>
      <button onClick={m.stop} aria-label={m.stopL} style={{ ...S.ghost }}>Stopp</button>
    </div>)}
    <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
      <button onClick={v.ck.prev} style={{ ...S.ghost, minHeight: 54 }}>Zurück</button>
      <button onClick={v.ck.next} style={{ ...S.primary, background: v.acc, flex: 1 }}>{v.ck.nextL}</button>
    </div>
  </>
}

export function ShRecipe({ v }: { v: V }) {
  return <>
    {!!v.rec.kurz && <p style={{ margin: 0 }}>{v.rec.kurz}</p>}
    <Vier l={v.rec.vier} />
    <div style={{ ...S.seg, flex: 'none' }}>
      {v.persons.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {v.rec.teile.map((t: V, k: number) => <div key={k}>
      <h3 style={{ ...S.h3, margin: '0 0 4px' }}>{t.t}</h3>
      {t.it.map((i: V, nr: number) => <button key={nr} onClick={i.tap} aria-label={i.tapL} style={{ width: '100%', border: 0, borderTop: '1px solid #333833', background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', minHeight: 52, padding: '6px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1, minWidth: 0 }}>{i.n}<br /><span style={{ fontSize: 14, color: i.c }}>{i.k}</span></span>
        <span style={{ ...S.num, fontSize: 18, whiteSpace: 'nowrap', color: v.acc }}>{i.g}{' g'}</span>
      </button>)}
    </div>)}
    <button onClick={v.rec.neu} style={{ ...S.ghost, flex: 'none' }}>Zutat ergänzen</button>
    {!!v.rec.notiz && <div style={{ background: '#232723', borderRadius: 14, padding: '12px 16px', flex: 'none', fontSize: 15 }}><b style={{ fontWeight: 600 }}>So geht es auch</b><br />{v.rec.notiz}</div>}
    {!!v.canCook && <button onClick={v.cookStart} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Schritt für Schritt kochen</button>}
    <p style={{ ...S.muted, fontSize: 14, margin: 0 }}>{v.rec.note}</p>
    <div style={{ ...S.wrap }}>
      {v.mealChips.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 11px', background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    <button onClick={v.recAdd} style={{ ...S.ghost, minHeight: 52, flex: 'none' }}>{v.recCta}</button>
    {!!v.canKeep && <button onClick={v.recKeep} style={{ ...S.ghost, minHeight: 52, flex: 'none' }}>In „Meine Rezepte“ speichern</button>}
    <div style={{ display: 'flex', gap: 10 }}>
      <button onClick={v.recShop} style={{ ...S.ghost, flex: 1 }}>Einkaufsliste</button>
      <button onClick={v.recBack} style={{ ...S.ghost, flex: 1 }}>Andere Rezepte</button>
    </div>
    {!!v.rec.mine && <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={v.recEdit} style={{ ...S.ghost, flex: 1 }}>Bearbeiten</button>
        <button onClick={v.recDel} style={{ ...S.ghost, flex: 1, color: '#FF9B8A' }}>Löschen</button>
      </div>}
  </>
}

export function ShPrep({ v }: { v: V }) {
  return <>
    <div style={{ ...S.seg }}>
      {v.prepTabs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.prepIdeas && <>
      {v.prepRecs.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.opt, flex: 'none', background: '#232723', boxShadow: q.ring }}>
        <span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>{q.t}</b><br /><span style={{ ...S.muted, fontSize: 15 }}>{q.d}</span></span>
      </button>)}
      {!!v.noMine && <p style={{ margin: 0 }}>Noch kein eigenes Rezept. Leg eins an, dann erscheint es hier.</p>}
      {!!v.prepMine && <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={v.prepNew} style={{ ...S.ghost, flex: 1 }}>Neues Rezept anlegen</button>
          <button onClick={v.prepQuick} style={{ ...S.ghost, flex: 1 }}>Nur Nährwerte eingeben</button>
        </div>}
      {!!v.noPrepRecs && <p style={{ margin: 0 }}>Keins der festen Rezepte passt zu deinen Angaben. Unter Rezepte, Vorschläge schreibt dir die KI ein neues.</p>}
    </>}
    {!!v.prepOwn && <>
      <button onClick={v.prepBack} style={{ ...S.ghost, flex: 'none' }}>Zurück zu meinen Rezepten</button>
      <div>
        <label htmlFor="pn" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Name</label>
        <input id="pn" value={v.own.n} onChange={v.own.setN} placeholder="z. B. Chili con Carne" style={{ ...S.input }} />
      </div>
      <div style={{ fontWeight: 500 }}>Nährwerte für den ganzen Topf</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10, marginTop: -6 }}>
        {v.own.f.map((q: V, i: number) => <div key={i}>
          <label htmlFor={q.id} style={{ display: 'block', fontSize: 15, ...S.muted, marginBottom: 4 }}>{q.t}</label>
          <input id={q.id} inputMode="decimal" value={q.v} onChange={q.set} placeholder="0" style={{ ...S.input }} />
        </div>)}
      </div>
    </>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ flex: 1, fontWeight: 500 }}>Für wie viele Tage?</span>
      <button style={{ ...S.step }} aria-label="weniger Tage" onClick={v.dMinus}><Ic n="minus" /></button>
      <span style={{ ...S.num, fontSize: 28, width: 36, textAlign: 'center' }}>{v.prepDays}</span>
      <button style={{ ...S.step }} aria-label="mehr Tage" onClick={v.dPlus}><Ic n="plus" /></button>
    </div>
    <div style={{ ...S.seg }}>
      {v.perDay.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.segb, background: q.bg, color: q.fg }}>{q.t}</button>)}
    </div>
    {!!v.prepReady && <div style={{ background: '#0C0E0C', borderRadius: 14, padding: '14px 16px' }}>
        <div style={{ ...S.muted, fontSize: 15 }}>{'Pro Portion, '}{v.prepCount}{' insgesamt'}</div>
        <div style={{ ...S.num, fontSize: 36, lineHeight: 1.1, color: v.acc }}>{v.prepK}{' kcal'}</div>
        <div>{v.prepMac}</div>
        {!!v.prepShop && <div style={{ marginTop: 8, fontSize: 15 }}><span style={{ ...S.muted }}>Einkauf:</span>{' '}{v.prepShop}</div>}
      </div>}
    {!!v.prepWarn && <div style={{ background: '#33290F', borderRadius: 14, padding: '12px 16px', fontSize: 15 }}>{v.prepWarn}</div>}
    {!!v.prepFreeze && <p style={{ margin: 0, fontSize: 15, color: '#C6CCC0' }}>Rasch abkühlen und kalt stellen. Portionen ab dem vierten Tag gleich einfrieren und vor dem Essen gut durcherhitzen.</p>}
    {!!v.prepReady && <button onClick={v.savePrep} style={{ ...S.primary, background: v.acc, position: 'sticky', bottom: 0, flex: 'none', boxShadow: '0 0 0 10px #181B18, 0 24px 0 10px #181B18' }}>{v.prepCta}</button>}
  </>
}

export function ShScan({ v }: { v: V }) {
  return <>
    <p style={{ margin: 0 }}>{v.scanT}</p>
    <button onClick={v.scanGo} style={{ ...S.primary, background: v.acc }}>Kamera öffnen</button>
    <div>
      <label htmlFor="ean" style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Oder die Zahlen unter dem Strichcode</label>
      <input id="ean" inputMode="numeric" value={v.eanV} onChange={v.eanSet} placeholder="z. B. 13 Ziffern" style={{ ...S.input }} />
    </div>
    <button onClick={v.eanGo} style={{ ...S.ghost, minHeight: 50 }}>Nachschlagen</button>
  </>
}

export function ShAmount({ v }: { v: V }) {
  return <>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <button style={{ ...S.step }} aria-label="weniger" onClick={v.amMinus}><Ic n="minus" /></button>
      <span style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', width: 150 }}>
        <input aria-label="Menge in Gramm" inputMode="decimal" value={v.amount} onChange={v.amSet} onFocus={v.amAlles} style={{ ...S.num, fontSize: 52, width: 110, textAlign: 'right', background: 'transparent', border: 0, color: 'inherit', padding: 0 }} />
        <span style={{ ...S.num, fontSize: 30, paddingLeft: 6 }}>g</span>
      </span>
      <button style={{ ...S.step }} aria-label="mehr" onClick={v.amPlus}><Ic n="plus" /></button>
    </div>
    {!!v.hatPort && <div style={{ ...S.wrap, justifyContent: 'center' }}>
        {v.ports.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>}
    <Vier l={v.amVier} />
    {!!v.amQ && <div style={{ ...S.muted, fontSize: 14, textAlign: 'center' }}>{v.amQ}</div>}
    {!!v.amMeal && <>
      <h3 style={{ ...S.h3, marginBottom: 10 }}>Mahlzeit</h3>
      <div style={{ ...S.wrap }}>
        {v.mealChips.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
    </>}
    <button onClick={v.addFood} style={{ ...S.primary, background: v.acc }}>{v.amCta}</button>
    {!!v.amWechsel && <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
      <button onClick={v.amWechsel} style={{ ...S.ghost, flex: 1, minHeight: 50 }}>Austauschen</button>
      {!!v.amWeg && <button onClick={v.amWeg} style={{ ...S.ghost, flex: 1, minHeight: 50, color: '#FF9B8A' }}>Entfernen</button>}
    </div>}
  </>
}

export function ShPhoto({ v }: { v: V }) {
  return <>
    {!!v.bild && <img src={v.bild} alt="Dein Foto" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 18, flex: 'none' }} />}
    {!!v.keinBild && <>
      <button onClick={v.fotoGo} style={{ ...S.primary, background: v.acc, flex: 'none' }}>Foto aufnehmen</button>
      <button onClick={v.fotoAlbum} style={{ ...S.ghost, minHeight: 50, flex: 'none' }}>Aus der Galerie wählen</button>
      <p style={{ ...S.muted, fontSize: 15, margin: 0 }}>Das Foto geht ohne Ort und Aufnahmedaten an OpenRouter und wird danach nicht gespeichert. Die Nährwerte rechnet die App selbst.</p>
    </>}
    {!!v.fotoLiest && <p role="status" style={{ margin: 0 }}>{v.fotoLiest}</p>}
    {!!v.hatFoto && <>
      <div style={{ background: '#33290F', borderRadius: 14, padding: '12px 16px', fontSize: 15 }}><b style={{ fontWeight: 600, color: '#FFC25F' }}>Nur eine Schätzung.</b>{' Bitte Mengen prüfen. '}{v.fotoHinweis}</div>
      {v.photo.map((f: V, i: number) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ flex: 1 }}>{f.n}<br /><span style={{ fontSize: 14, color: f.c }}>{f.k}</span></span>
        <button style={{ ...S.step2 }} aria-label="weniger" onClick={f.minus}><Ic n="minus" /></button>
        <span style={{ ...S.num, fontSize: 20, width: 58, textAlign: 'center' }}>{f.g}{' g'}</span>
        <button style={{ ...S.step2 }} aria-label="mehr" onClick={f.plus}><Ic n="plus" /></button>
      </div>)}
      <b style={{ fontWeight: 600 }}>Öl, Butter oder Soße dabei?</b>
      <div style={{ ...S.wrap, flex: 'none' }}>
        {v.fette.map((q: V, i: number) => <button key={i} onClick={q.tap} style={{ ...S.chip, fontSize: 15, padding: '0 12px', background: '#232723', color: '#F3F5F0' }}>{q.t}</button>)}
      </div>
      <div style={{ ...S.wrap, flex: 'none' }}>
        {v.mealChips.map((q: V, i: number) => <button key={i} onClick={q.tap} aria-pressed={q.on} style={{ ...S.chip, fontSize: 15, padding: '0 11px', background: q.bg, color: q.fg }}>{q.t}</button>)}
      </div>
      {!!v.fotoSumme && <b role="status" style={{ fontWeight: 600 }}>{v.fotoSumme}</b>}
      <button onClick={v.addPhoto} style={{ ...S.primary, background: v.acc, flex: 'none' }}>{v.photoCta}</button>
    </>}
  </>
}

export function ShEinkauf({ v }: { v: V }) {
  return <>
    {v.einkauf.map((x: V, i: number) => <button key={i} onClick={x.tap} aria-pressed={x.on} style={{ width: '100%', border: 0, borderTop: '1px solid #333833', background: 'transparent', color: x.c, font: 'inherit', textAlign: 'left', minHeight: 52, display: 'flex', alignItems: 'center', gap: 12, flex: 'none' }}>
      <span style={{ width: 24, height: 24, borderRadius: 6, flex: 'none', background: x.bg, color: '#10140A', display: 'grid', placeItems: 'center' }}>
        {!!x.on && <Ic n="check" />}
      </span>
      <span style={{ flex: 1, textDecoration: x.st }}>{x.n}</span>
      <span style={{ ...S.num, fontSize: 18 }}>{x.g}</span>
    </button>)}
    <button onClick={v.einkaufWeg} style={{ ...S.ghost, minHeight: 50, flex: 'none' }}>Abgehaktes entfernen</button>
  </>
}
