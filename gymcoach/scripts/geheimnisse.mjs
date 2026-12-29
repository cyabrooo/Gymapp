/* Sucht Schlüssel und Privates in Dateien, APKs und der Git-Geschichte.
 * node scripts/geheimnisse.mjs [Dateien oder APKs …] [--git]. Ohne Angabe: alles, was Git in gymcoach/ kennt oder kennen würde.
 * PRIVAT=Datei mit eigenen Wörtern (Mail, Geräteadresse), je Zeile eins. Die Datei gehört nicht ins Repository. */
import { execFileSync, spawn } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
const M = [['OpenRouter-Schlüssel', /sk-or-v1-[A-Za-z0-9]{16,}/], ['ElevenLabs-Schlüssel', /\bsk_[a-f0-9]{40,}/], ['KI-Schlüssel', /\bsk-(?:ant-|proj-)[A-Za-z0-9_-]{20,}/], ['GitHub-Token', /\b(?:gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,})/], ['Google-Schlüssel', /\bAIza[0-9A-Za-z_-]{35}/], ['AWS-Schlüssel', /\bAKIA[0-9A-Z]{16}\b/], ['Privater Schlüssel', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/], ['Signatur-Passwort', /^\s*(?:storePassword|keyPassword)\s*=\s*\S+/m]]
const eigene = process.env.PRIVAT ? readFileSync(process.env.PRIVAT, 'utf8').split('\n').map(x => x.trim()).filter(Boolean) : []
// Erfundener Wert aus einem Test von openGym
const pruefe = (n, b) => { const t = b.toString('latin1').replace(/sk-proj-supersecret\d+/g, ''), k = t.toLowerCase(); return [...M.filter(([, r]) => r.test(t)).map(([m]) => `${n}: ${m}`), ...eigene.filter(x => k.includes(Buffer.from(x.toLowerCase()).toString('latin1'))).map((_, i) => `${n}: eigenes Wort ${i + 1}`)] }
// Erst beweisen, dass der Alarm geht. Die Testschlüssel entstehen erst hier, damit sie nirgends stehen.
for (const t of ['sk-or-v1-' + 'a1'.repeat(32), 'sk_' + 'b2'.repeat(24), 'ghp_' + 'c'.repeat(36), 'storePassword=' + 'x'.repeat(12)]) if (!pruefe('Probe', Buffer.from('\0xx\n' + t + '\0')).length) { console.error('Der Scan erkennt seine eigene Probe nicht: ' + t.slice(0, 9)); process.exit(2) }
const arg = process.argv.slice(2), git = arg.includes('--git'), dat = arg.filter(x => x !== '--git'), funde = []; let n = 0
const liste = dat.length ? dat : git ? [] : execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter(x => x && existsSync(x))
for (const f of liste) {
  if (/\.(jks|keystore|p12)$|keystore\.properties$/.test(f)) funde.push(f + ': Signaturdatei')
  if (/\.(apk|zip|aab)$/.test(f)) for (const e of execFileSync('unzip', ['-Z1', f], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(x => x && !x.endsWith('/'))) { funde.push(...pruefe(f + '!' + e, execFileSync('unzip', ['-p', f, e.replace(/[[\]*?\\]/g, '\\$&')], { maxBuffer: 3e8 }))); n++ }
  else { funde.push(...pruefe(f, readFileSync(f))); n++ }
}
if (git) {
  const p = spawn('git', ['log', '-p', '--all', '--no-color', '--text', '--format=commit %h', '--', ':(top)', ':(top,exclude)*.jpg', ':(top,exclude)*.gif', ':(top,exclude)*.png', ':(top,exclude)*.webp', ':(top,exclude)*.mp4']); let rest = '', c = ''
  for await (const d of p.stdout) { const t = rest + d.toString('latin1'), e = t.lastIndexOf('\n'); rest = t.slice(e + 1); const m = [...t.matchAll(/^commit (\w+)$/gm)]; funde.push(...pruefe('Git ab ' + (c || 'neuestem Stand'), Buffer.from(t.slice(0, e), 'latin1'))); if (m.length) c = m.at(-1)[1] ; n++ }
}
if (funde.length) { console.error([...new Set(funde)].slice(0, 40).join('\n')); process.exit(1) }
console.log(`Sauber: ${n} ${git ? 'Abschnitte' : 'Dateien'} geprüft`)
