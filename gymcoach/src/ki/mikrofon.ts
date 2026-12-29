/* Mikrofon: erkennt Sprechbeginn und Pause selbst, damit nur echte Sätze zu ElevenLabs gehen. */
export interface Hoerer { stopp(): void; fertig(): void; leise(an: boolean): void }
const b64 = async (b: Blob) => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) }
/** einmal: Diktat, endet nach dem ersten Satz. unterbrich: jemand spricht, während der Coach redet. */
export async function hoere(o: { einmal: boolean; satz: (b64: string, sek: number) => void; unterbrich?: () => void; fehler: (t: string) => void }): Promise<Hoerer> {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  const ac = new AudioContext(), an = ac.createAnalyser(), buf = new Float32Array(1024)
  an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an)
  let rec: MediaRecorder | null = null, teile: Blob[] = [], ab = 0, laut = 0, still = 0, boden = .008, aus = false, redet = false, nimm = false, gemeldet = false
  const start = () => { teile = []; rec = new MediaRecorder(st, { audioBitsPerSecond: 32000 }); const r = rec, t0 = Date.now(); r.ondataavailable = e => { if (e.data.size) teile.push(e.data) }; r.onstop = () => { const t = teile, sek = (Date.now() - t0) / 1000; if (nimm && t.length) b64(new Blob(t, { type: r.mimeType })).then(x => o.satz(x, sek)); nimm = false; if (!aus) start() }; r.start(); ab = 0; laut = 0; still = 0; gemeldet = false }
  start()
  const takt = setInterval(() => {
    if (aus) return
    an.getFloatTimeDomainData(buf)
    let q = 0; for (const x of buf) q += x * x
    const pegel = Math.sqrt(q / buf.length), schwelle = Math.max(.012, boden * 3) * (redet ? 2.2 : 1), jetzt = Date.now()
    if (pegel > schwelle) { laut += 50; still = 0; if (laut >= (redet ? 350 : 150) && !ab) { ab = jetzt; if (redet && !gemeldet) { gemeldet = true; o.unterbrich?.() } } }
    else { still += 50; if (!ab) { laut = Math.max(0, laut - 25); boden = boden * .97 + pegel * .03 } }
    if (ab && (still >= 900 || jetzt - ab > 45000)) { nimm = true; const r = rec; if (o.einmal) api.stopp(true); else r?.stop() }
    else if (!ab && rec?.state === 'recording' && jetzt - seit > 12000) { seit = jetzt; nimm = false; rec.stop() } // Stille nicht mitschleppen
  }, 50)
  let seit = Date.now()
  const api = { stopp(behalten = false) { if (aus) return; aus = true; clearInterval(takt); if (!behalten) nimm = false; const r = rec; if (r && r.state !== 'inactive') r.stop(); setTimeout(() => { st.getTracks().forEach(t => t.stop()); ac.close().catch(() => {}) }, 100) }, fertig() { nimm = true; api.stopp(true) }, leise(x: boolean) { redet = x; if (!x) gemeldet = false } }
  st.getAudioTracks()[0].onended = () => { if (!aus) { api.stopp(); o.fehler('Das Mikrofon wurde getrennt.') } }
  return { stopp: () => api.stopp(), fertig: api.fertig, leise: api.leise }
}
