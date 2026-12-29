/* Strichcode lesen. Die Erkennung läuft auf dem Handy, das Bild verlässt es nicht. */
import { G, NATIV } from './bruecke.ts'
export async function scanne(): Promise<string | null> {
  if (!NATIV) return (await G.scannen()).code
  const { BarcodeScanner, BarcodeFormat } = await import('@capacitor-mlkit/barcode-scanning')
  if (!(await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable()).available) {
    await BarcodeScanner.installGoogleBarcodeScannerModule()
    throw Error('Der Scanner wird gerade einmalig von Google Play geladen. Versuch es in einer Minute noch einmal oder tippe die Zahlen ein.')
  }
  try { return (await BarcodeScanner.scan({ formats: [BarcodeFormat.Ean13, BarcodeFormat.Ean8, BarcodeFormat.UpcA, BarcodeFormat.UpcE] })).barcodes[0]?.rawValue ?? null } catch (e) { if (/cancel/i.test(String(e))) return null; throw Error('Der Scanner ließ sich nicht öffnen.') }
}
