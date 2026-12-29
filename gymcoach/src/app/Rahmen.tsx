/* Rahmen: Bildschirm, Menü, Blätter, kurze Meldungen. */
import { S } from './stil.ts'
import { Ic } from './teile.tsx'
import type { V } from './ansicht.ts'
import { IsOnb } from './ansichten/Einrichtung.tsx'
import { IsToday } from './ansichten/Heute.tsx'
import { IsPlan } from './ansichten/Training.tsx'
import { FoodEd, IsFood } from './ansichten/Essen.tsx'
import { IsCoach } from './ansichten/Coach.tsx'
import { IsStats } from './ansichten/Verlauf.tsx'
import { IsSettings } from './ansichten/Einstellungen.tsx'
import { IsWork, IsDone } from './ansichten/Einheit.tsx'
import { IsRun } from './ansichten/Cardio.tsx'
import { IsCheck } from './ansichten/Check.tsx'
import { IsTalk } from './ansichten/Gespraech.tsx'
import { ShSources, ShImport, ShFigs, ShEx } from './ansichten/BlattTraining.tsx'
import { ShPlanimp, ShSplit, ShWahl } from './ansichten/BlattPlan.tsx'
import { ShEintrag, ShSearch, ShEigen, ShRecipes, ShNewRec, ShCook, ShRecipe, ShPrep, ShScan, ShAmount, ShPhoto, ShEinkauf } from './ansichten/BlattEssen.tsx'
import { Leiste } from './ansichten/Leiste.tsx'
import { ShAendern, ShAnders, ShMehr, ShSchlaf, ShWoche } from './ansichten/BlattWoche.tsx'
import { ShGewicht, ShWaage, ShAkte, ShBackup, ShFrage, ShLizenz } from './ansichten/BlattSonst.tsx'

export function Rahmen({ v }: { v: V }) {
  return <div className="app" style={{ ['--acc' as string]: v.acc }}>
    {!!v.isOnb && <IsOnb v={v} />}
    {!!v.isApp && <>
        <div data-rolle style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: 'calc(var(--oben) + 16px) 16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!!v.isToday && <IsToday v={v} />}
          {!!v.isPlan && <IsPlan v={v} />}
          {!!v.foodEd && <FoodEd v={v} />}
          {!!v.isFood && <IsFood v={v} />}
          {!!v.isCoach && <IsCoach v={v} />}
          {!!v.isStats && <IsStats v={v} />}
          {!!v.isSettings && <IsSettings v={v} />}
        </div>
        {!!v.leiste && <Leiste v={v} />}
        <nav aria-label="Hauptmenü" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', background: '#121512', borderTop: v.leiste ? 0 : '1px solid #2B302B', padding: '2px 4px calc(var(--unten) + 8px)' }}>
          {v.tabs.map((t: V, i: number) => <button key={i} onClick={t.tap} aria-current={t.cur} style={{ border: 0, background: 'transparent', minHeight: 54, color: t.c, font: '500 13px Barlow,sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}><svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={t.i} />
            </svg>{t.t}</button>)}
        </nav>
      </>}
    {!!v.isWork && <IsWork v={v} />}
    {!!v.isRun && <IsRun v={v} />}
    {!!v.isCheck && <IsCheck v={v} />}
    {!!v.isTalk && <IsTalk v={v} />}
    {!!v.isDone && <IsDone v={v} />}
    {!!v.sheet && <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: 'rgba(0,0,0,.62)' }}>
          <button aria-label="Schließen" onClick={v.closeSheet} style={{ flex: 1, border: 0, background: 'transparent' }}></button>
          <div role="dialog" aria-label={v.sheetTitle} style={{ background: '#181B18', borderRadius: '24px 24px 0 0', padding: '16px 20px calc(var(--unten) + 20px)', maxHeight: '88%', boxSizing: 'border-box', overflowY: 'auto', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, flex: 1 }}>{v.sheetTitle}</h2>
              <button style={{ ...S.round }} aria-label="Schließen" onClick={v.closeSheet}><Ic n="x" /></button>
            </div>
            {!!v.shSources && <ShSources v={v} />}
            {!!v.shImport && <ShImport v={v} />}
            {!!v.shFigs && <ShFigs v={v} />}
            {!!v.shEx && <ShEx v={v} />}
            {!!v.shAendern && <ShAendern v={v} />}
            {!!v.shWoche && <ShWoche v={v} />}
            {!!v.shAnders && <ShAnders v={v} />}
            {!!v.shMehr && <ShMehr v={v} />}
            {!!v.shSchlaf && <ShSchlaf v={v} />}
            {!!v.shWahl && <ShWahl v={v} />}
            {!!v.shSplit && <ShSplit v={v} />}
            {!!v.shPlanimp && <ShPlanimp v={v} />}
            {!!v.shSearch && <ShSearch v={v} />}
            {!!v.shEigen && <ShEigen v={v} />}
            {!!v.shRecipes && <ShRecipes v={v} />}
            {!!v.shNewRec && <ShNewRec v={v} />}
            {!!v.shCook && <ShCook v={v} />}
            {!!v.shRecipe && <ShRecipe v={v} />}
            {!!v.shPrep && <ShPrep v={v} />}
            {!!v.shScan && <ShScan v={v} />}
            {!!v.shEintrag && <ShEintrag v={v} />}
            {!!v.shAmount && <ShAmount v={v} />}
            {!!v.shPhoto && <ShPhoto v={v} />}
            {!!v.shGewicht && <ShGewicht v={v} />}
            {!!v.shWaage && <ShWaage v={v} />}
            {!!v.shAkte && <ShAkte v={v} />}
            {!!v.shEinkauf && <ShEinkauf v={v} />}
            {!!v.shBackup && <ShBackup v={v} />}
            {!!v.shFrage && <ShFrage v={v} />}
            {!!v.shLizenz && <ShLizenz v={v} />}
          </div>
        </div>}
    {!!v.toast && <div role="status" style={{ position: 'absolute', left: 16, right: 16, ...(v.toastOben ? { top: 'calc(var(--oben, 0px) + 12px)' } : { bottom: 'calc(var(--unten) + 140px)' }), pointerEvents: 'none', zIndex: 5, background: '#F3F5F0', color: '#10140A', borderRadius: 14, padding: '14px 16px', fontWeight: 500 }}>{v.toast}</div>}
  </div>
}
