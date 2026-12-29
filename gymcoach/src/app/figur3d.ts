/* Muskelfigur: in Blender gerendert, 36 Blickwinkel; Haut- und Muskelbild werden je Gruppe zusammengesetzt.
 * Körperdaten: BodyParts3D © DBCLS (CC BY 4.0), HuBMAP HRA (CC BY 4.0), MakeHuman (CC0), über open-anatomy-3d; bearbeitet. */
const MASS = { m: { w: 344, h: 858 }, f: { w: 248, h: 806 } }
type G = 'm' | 'f'
interface Bild { W: number; H: number; h: Uint8ClampedArray; m: Uint8ClampedArray; id: Uint8Array }
interface Teil { H: string[]; M: string[]; I: string[] }
const N = 36, puffer = new Map<string, { ok: Bild | null; w: Promise<Bild> }>(), teile = new Map<string, Promise<Teil>>()
const teil = (f: G, k: number) => { const u = `muskel-${f}${k}.json`; let p = teile.get(u); if (!p) { p = fetch('./anatomie/' + u).then(r => { if (!r.ok) throw Error(u); return r.json() as Promise<Teil> }); p.catch(() => teile.delete(u)); teile.set(u, p) } return p }
const img = (t: string) => new Promise<Uint8ClampedArray>((ok, no) => { const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(m, 0, 0); ok(x.getImageData(0, 0, m.width, m.height).data) }; m.onerror = no; m.src = 'data:image/webp;base64,' + t })
function hol(f: G, i: number) {
  const k = f + i, da = puffer.get(k)
  if (da) { puffer.delete(k); puffer.set(k, da); return da }
  const e: { ok: Bild | null; w: Promise<Bild> } = { ok: null, w: Promise.resolve(null as never) }
  e.w = teil(f, Math.floor(i / 12)).then(D => Promise.all([img(D.H[i % 12]), img(D.M[i % 12]), img(D.I[i % 12])])).then(([h, m, d]) => { const id = new Uint8Array(d.length / 4); for (let j = 0; j < id.length; j++) id[j] = Math.round(d[j * 4] / 12); return e.ok = { W: MASS[f].w, H: MASS[f].h, h, m, id } })
  e.w.catch(() => puffer.delete(k)); puffer.set(k, e)
  if (puffer.size > 14) puffer.delete(puffer.keys().next().value!)
  return e
}
function mische(F: Bild, on: number[], sel: number): Uint8ClampedArray<ArrayBuffer> {
  const { W, H, h, m, id } = F, n = W * H, px = new Uint8ClampedArray(h), wt = on.map((v, i) => sel && i === sel ? 1 : v === 2 ? 1 : v ? .5 : 0), dim = on.map((_, i) => !sel || i === sel ? 1 : 0), a = new Float32Array(n), t = new Float32Array(n), r = new Float32Array(n)
  for (let j = 0; j < n; j++) { const g = id[j]; a[j] = wt[g] * dim[g] }
  const weich = (s: Float32Array, d: Float32Array, o: number, k: number) => { for (let j = o * 3; j < n - o * 3; j++) d[j] = k === 1 ? (s[j - o] + 2 * s[j] + s[j + o]) / 4 : (s[j - 2 * o] + s[j - o] + s[j] + s[j + o] + s[j + 2 * o]) / 5 }
  weich(a, t, 1, 1); weich(t, a, W, 1); for (let j = 0; j < n; j++) t[j] = a[j] > .2 ? 1 : 0; weich(t, r, 1, 2); weich(r, t, W, 2)
  for (let j = 0; j < n; j++) { const w = a[j], q = t[j]; if (w < .004 && q < .04) continue; const o = j * 4, e = w < .35 ? 1 - .42 * q : 1; for (let c = 0; c < 3; c++) px[o + c] = px[o + c] * e * (1 - w) + m[o + c] * w }
  return px
}
export class Figur3D {
  winkel = 0
  private el: HTMLCanvasElement | null = null
  private sig = ''
  private af = 0
  private lf = 0
  private ab: (() => void) | null = null
  private fr: { W: number; H: number; w: number; x: number; id: Uint8Array } | null = null
  private stand: () => { f: G; on: number[]; sel: number }
  private tipp: (n: number) => void
  private fehler: () => void
  constructor(stand: () => { f: G; on: number[]; sel: number }, tipp: (n: number) => void, fehler: () => void) { this.stand = stand; this.tipp = tipp; this.fehler = fehler }
  ref = (el: HTMLCanvasElement | null): void => {
    if (this.el === el) return
    this.ab?.(); this.el = el; this.sig = ''
    if (!el) return
    let d: { x: number; a: number; m: boolean } | null = null
    const dn = (e: PointerEvent) => { cancelAnimationFrame(this.af); d = { x: e.clientX, a: this.winkel, m: false }; el.setPointerCapture?.(e.pointerId) }
    const mv = (e: PointerEvent) => { if (!d) return; const k = el.getBoundingClientRect().width || 1; if (Math.abs(e.clientX - d.x) > 6) d.m = true; if (d.m) { this.winkel = d.a + (e.clientX - d.x) / k * 4.2; this.gleich() } }
    const up = (e: PointerEvent) => { if (!d) return; const tap = !d.m && e.type === 'pointerup'; d = null; if (tap) this.treffer(e); else this.male() }
    const kd = (e: KeyboardEvent) => { const s = e.key === 'ArrowLeft' ? -.35 : e.key === 'ArrowRight' ? .35 : 0; if (s) { e.preventDefault(); this.drehe(this.winkel + s) } }
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('keydown', kd)
    this.ab = () => { cancelAnimationFrame(this.af); cancelAnimationFrame(this.lf); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('keydown', kd); this.ab = null }
    this.male()
  }
  private gleich() { cancelAnimationFrame(this.lf); this.lf = requestAnimationFrame(() => this.male(true)) }
  neu(): void { this.sig = ''; this.male() }
  drehe(zu: number): void {
    cancelAnimationFrame(this.af)
    const a = this.winkel, w = Math.PI * 2
    let q = (zu - a) % w; if (q > Math.PI) q -= w; if (q < -Math.PI) q += w
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.winkel = a + q; return this.male() }
    let t0 = 0
    const go = (t: number) => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 420); this.winkel = a + q * (1 - Math.pow(1 - p, 3)); this.male(p < 1); if (p < 1) this.af = requestAnimationFrame(go) }
    this.af = requestAnimationFrame(go)
  }
  private treffer(e: PointerEvent) {
    const F = this.fr
    if (!F || !this.el) return
    const b = this.el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * F.W, y = (e.clientY - b.top) / b.height * F.H
    let n = 0
    for (let q = 0; q < 14 && !n; q += 2) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = Math.round(x + i * q - F.x), Y = Math.round(y + j * q); n = X >= 0 && X < F.w && Y >= 0 && Y < F.H ? F.id[Y * F.w + X] : 0; if (n) break }
    this.tipp(n)
  }
  male(grob = false): void {
    const el = this.el
    if (!el) return
    const s = this.stand(), i = ((Math.round(this.winkel / (Math.PI * 2) * N) % N) + N) % N, sig = [s.f, i, s.sel, s.on.join('')].join()
    if (sig === this.sig) return
    this.sig = sig
    const zeig = (F: Bild) => {
      if (this.sig !== sig || this.el !== el) return
      const W = Math.round(F.H * .74), x = W - F.W >> 1
      if (el.width !== W || el.height !== F.H) { el.width = W; el.height = F.H }
      const g = el.getContext('2d')!; g.clearRect(0, 0, W, F.H); g.putImageData(new ImageData(mische(F, s.on, s.sel), F.W, F.H), x, 0)
      this.fr = { W, H: F.H, w: F.W, x, id: F.id }
      if (!grob) for (const d of [1, -1, 2, -2]) hol(s.f, (i + d + N) % N).w.catch(() => {})
    }
    const e = hol(s.f, i)
    if (e.ok) zeig(e.ok); else e.w.then(zeig, () => { if (this.sig === sig) { this.sig = ''; this.fehler() } })
  }
}
