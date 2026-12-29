/* Mikrofon: nimmt auf und lässt kern/ohr.ts entscheiden, wann jemand anfängt und ausgeredet hat. */
import { Ohr, TAKT } from '../kern/ohr.ts'
export interface Hoerer { stopp(): void; fertig(): void; leise(an: boolean): void; warte(ms: number): void }
const b64 = async (b: Blob) => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) }
/** einmal: Diktat, endet nach dem ersten Satz. beginnt: jemand spricht, mitten: während der Coach redet. geduld: Pause in ms, ab der ein Satz fertig ist. */
export async function hoere(o: { einmal: boolean; geduld: number; satz: (b64: string, sek: number) => void; beginnt?: (mitten: boolean) => void; fehler: (t: string) => void }): Promise<Hoerer> {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  const ac = new AudioContext(), an = ac.createAnalyser(), buf = new Float32Array(1024), ohr = new Ohr(o.geduld)
  an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an); ac.resume().catch(() => {})
  let rec: MediaRecorder | null = null, aus = false, nimm = false, seit = Date.now()
  const start = () => {
    const teile: Blob[] = [], t0 = Date.now(), r = rec = new MediaRecorder(st, { audioBitsPerSecond: 32000 })
    r.ondataavailable = e => { if (e.data.size) teile.push(e.data) }
    // Die nächste Aufnahme läuft sofort weiter, damit kein Wort zwischen zwei Sätzen verloren geht
    r.onstop = () => { const sek = (Date.now() - t0) / 1000, ja = nimm; nimm = false; if (!aus) start(); if (ja && teile.length) b64(new Blob(teile, { type: r.mimeType })).then(x => o.satz(x, sek)) }
    r.start(); seit = Date.now()
  }
  start()
  const ende = () => { nimm = true; ohr.neu(); if (o.einmal) stopp(true); else if (rec?.state === 'recording') rec.stop() }
  const takt = setInterval(() => {
    if (aus) return
    an.getFloatTimeDomainData(buf)
    let q = 0; for (const x of buf) q += x * x
    const m = ohr.takt(Math.sqrt(q / buf.length))
    if (m === 'beginn' || m === 'unterbrich') o.beginnt?.(m === 'unterbrich')
    else if (m === 'ende') ende()
    else if (!ohr.spricht && ohr.ruhig && rec?.state === 'recording' && Date.now() - seit > 12000) rec.stop() // Stille nicht mitschleppen
  }, TAKT)
  function stopp(behalten = false) { if (aus) return; aus = true; clearInterval(takt); if (!behalten) nimm = false; if (rec && rec.state !== 'inactive') rec.stop(); setTimeout(() => { st.getTracks().forEach(t => t.stop()); ac.close().catch(() => {}) }, 100) }
  st.getAudioTracks()[0].onended = () => { if (!aus) { stopp(); o.fehler('Das Mikrofon wurde getrennt.') } }
  return { stopp: () => stopp(), fertig: ende, leise: x => ohr.coachRedet(x), warte: ms => { ohr.geduld = ms } }
}
