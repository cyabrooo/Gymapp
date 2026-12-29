/* Foto wählen und verkleinern. Das Neuzeichnen entfernt Ort und Aufnahmedaten. */
export function waehle(accept: string, kamera = false): Promise<File | null> {
  return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; if (kamera) i.capture = 'environment'; i.dataset.wahl = '1'; i.style.display = 'none'; document.body.append(i); i.onchange = () => { ok(i.files?.[0] ?? null); i.remove() }; i.oncancel = () => { ok(null); i.remove() }; i.click() })
}
export function waehleMehrere(accept: string): Promise<File[]> {
  return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = true; i.dataset.wahl = '1'; i.style.display = 'none'; document.body.append(i); i.onchange = () => { ok([...i.files ?? []]); i.remove() }; i.oncancel = () => { ok([]); i.remove() }; i.click() })
}
export async function verkleinern(f: Blob, max = 1280): Promise<string> {
  const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), q = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.round(b.width * q); c.height = Math.round(b.height * q); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); b.close()
  return c.toDataURL('image/jpeg', .82)
}
