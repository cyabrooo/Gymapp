/* Der geprüfte Übungskatalog: Nur daraus planen Regelwerk und KI. Die Kennungen sind die des
 * openGym-Katalogs, darüber laufen Clips, Import und Verlauf zusammen. */
import type { PausenArt } from './typen.ts'

export const GRUPPEN = ['', 'Brust', 'Schultern', 'Hintere Schulter', 'Bizeps', 'Trizeps', 'Unterarme', 'Bauch', 'Seitlicher Bauch', 'Oberer Rücken', 'Latissimus', 'Unterer Rücken', 'Gesäß', 'Oberschenkel vorn', 'Beinrückseite', 'Innenschenkel', 'Waden', 'Schienbein', 'Hals']
export const GERAETE = ['Beinpresse', 'Kabelzug', 'Kurzhanteln', 'Brustpresse', 'Latzug', 'Langhantel und Rack', 'Beinbeuger und Strecker', 'Multipresse', 'Kettlebells', 'Rudermaschine', 'Schulterpresse', 'Butterfly', 'Wadenmaschine', 'Hip-Thrust-Maschine', 'Bauchmaschine', 'Ab- und Adduktorenmaschine', 'Hackenschmidt-Maschine', 'Klimmzugstange und Dip-Station']

export type Muster = 'knie' | 'huefte' | 'druck' | 'schraeg' | 'ueberkopf' | 'zugh' | 'zugv' | 'beuger' | 'strecker' | 'gesaess' | 'seit' | 'hinten' | 'bizeps' | 'trizeps' | 'waden' | 'bauch' | 'abd'
export type Stelle = 0 | 1 | 2 // Knie, Schulter, Rücken

export interface Uebung {
  id: string; n: string; m: string; mu: Muster; p: string[]; h: string[]
  g: number[] // eines davon genügt, leer = ohne Gerät
  art: PausenArt; inc: number; min: number
  weh: Stelle[]; tip: string; reise?: boolean; proSeite?: boolean
  sek?: boolean // gehalten statt gezählt: lo, hi und r sind Sekunden
  eigen?: boolean // von der Person mitgebracht, ohne Clip
}
const U = (id: string, n: string, m: string, mu: Muster, p: string, h: string, g: number[], art: PausenArt, inc: number, min: number, weh: Stelle[], tip: string, x: Partial<Uebung> = {}): Uebung =>
  ({ id, n, m, mu, p: p.split(','), h: h ? h.split(',') : [], g, art, inc, min, weh, tip, ...x })

export const UEBUNGEN: Uebung[] = [
  U('0739', 'Beinpresse', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [0], 0, 5, 20, [0], 'Füße schulterbreit. So tief, wie der untere Rücken am Polster bleibt.'),
  U('1760', 'Goblet Squat', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [2], 0, 2, 4, [0, 2], 'Hantel vor der Brust, Knie folgen den Zehen.'),
  U('0534', 'Goblet Squat mit Kettlebell', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [8], 0, 4, 4, [0, 2], 'Kugel nah an der Brust halten, Oberkörper aufrecht.'),
  U('0043', 'Kniebeuge', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel,Unterer Rücken', [5], 0, 2.5, 20, [0, 2], 'Vor dem Absenken tief einatmen und den Bauch fest machen.'),
  U('0750', 'Kniebeuge an der Multipresse', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [7], 0, 2.5, 10, [0, 2], 'Füße etwas vor der Stange, Fersen bleiben am Boden.'),
  U('0336', 'Ausfallschritte', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [2], 0, 1, 2, [0], 'Großer Schritt, das hintere Knie geht Richtung Boden. Wiederholungen pro Seite.', { proSeite: true }),
  U('1459', 'Rumänisches Kreuzheben', 'Beinrückseite, Gesäß', 'huefte', 'Beinrückseite,Gesäß', 'Unterer Rücken,Unterarme', [2], 0, 2, 4, [2], 'Hüfte nach hinten schieben, Rücken gerade halten.'),
  U('0085', 'Rumänisches Kreuzheben mit Langhantel', 'Beinrückseite, Gesäß', 'huefte', 'Beinrückseite,Gesäß', 'Unterer Rücken,Unterarme', [5], 0, 2.5, 20, [2], 'Stange bleibt nah an den Beinen, Hüfte weit nach hinten.'),
  U('1206', 'Pull-Through am Kabel', 'Gesäß, Beinrückseite', 'huefte', 'Gesäß,Beinrückseite', 'Unterer Rücken', [1], 0, 2.5, 5, [2], 'Hüfte nach hinten, dann kräftig nach vorn strecken.'),
  U('0577', 'Brustpresse', 'Brust, Trizeps', 'druck', 'Brust', 'Schultern,Trizeps', [3], 1, 2.5, 5, [1], 'Schulterblätter nach hinten, Griffe auf Brusthöhe.'),
  U('0025', 'Bankdrücken', 'Brust, Trizeps', 'druck', 'Brust', 'Schultern,Trizeps', [5], 1, 2.5, 20, [1], 'Schulterblätter zusammen, Stange zur unteren Brust.'),
  U('0289', 'Kurzhantel-Bankdrücken', 'Brust, Trizeps', 'druck', 'Brust', 'Schultern,Trizeps', [2], 1, 1, 2, [1], 'Hanteln kontrolliert neben die Brust senken. Gewicht pro Hantel.'),
  U('0748', 'Bankdrücken an der Multipresse', 'Brust, Trizeps', 'druck', 'Brust', 'Schultern,Trizeps', [7], 1, 2.5, 10, [1], 'Schulterblätter zusammen, Stange zur unteren Brust.'),
  U('1030', 'Butterfly', 'Brust', 'druck', 'Brust', 'Schultern', [11], 2, 2.5, 5, [1], 'Arme leicht gebeugt, vorn kurz zusammendrücken.'),
  U('0314', 'Schrägbankdrücken', 'Brust, Schultern', 'schraeg', 'Brust,Schultern', 'Trizeps', [2], 1, 1, 2, [1], 'Bank etwa 30 Grad, Hanteln kontrolliert senken. Gewicht pro Hantel.'),
  U('0405', 'Kurzhantel-Schulterdrücken', 'Schultern, Trizeps', 'ueberkopf', 'Schultern', 'Trizeps', [2], 1, 1, 2, [1], 'Bauch fest, nicht ins Hohlkreuz fallen. Gewicht pro Hantel.'),
  U('0603', 'Schulterpresse', 'Schultern, Trizeps', 'ueberkopf', 'Schultern', 'Trizeps', [10], 1, 2.5, 5, [1], 'Rücken am Polster, Griffe auf Schulterhöhe starten.'),
  U('2661', 'Rudern am Kabel', 'Rücken, Bizeps', 'zugh', 'Latissimus,Oberer Rücken', 'Hintere Schulter,Bizeps,Unterarme', [1], 1, 2.5, 5, [2], 'Brust raus, Ellenbogen eng am Körper nach hinten ziehen.'),
  U('2265', 'Rudern an der Maschine', 'Rücken, Bizeps', 'zugh', 'Latissimus,Oberer Rücken', 'Hintere Schulter,Bizeps,Unterarme', [9], 1, 2.5, 5, [], 'Brust ans Polster, Schulterblätter zusammenziehen.'),
  U('0292', 'Einarmiges Rudern', 'Rücken, Bizeps', 'zugh', 'Latissimus,Oberer Rücken', 'Hintere Schulter,Bizeps,Unterarme', [2], 1, 1, 2, [2], 'Auf der Bank abstützen, Hantel zur Hüfte ziehen. Wiederholungen pro Seite.', { proSeite: true }),
  U('0027', 'Langhantelrudern', 'Rücken, Bizeps', 'zugh', 'Latissimus,Oberer Rücken', 'Hintere Schulter,Bizeps,Unterer Rücken', [5], 1, 2.5, 20, [2], 'Oberkörper vorgebeugt, Rücken gerade, Stange zum Bauch.'),
  U('0150', 'Latzug', 'Rücken, Bizeps', 'zugv', 'Latissimus', 'Oberer Rücken,Bizeps,Unterarme', [4], 1, 2.5, 5, [1], 'Stange zur oberen Brust, ohne Schwung.'),
  U('0599', 'Beinbeuger', 'Beinrückseite', 'beuger', 'Beinrückseite', 'Waden', [6], 2, 2.5, 5, [0], 'Langsam zurücklassen, etwa drei Sekunden.'),
  U('0586', 'Beinbeuger liegend', 'Beinrückseite', 'beuger', 'Beinrückseite', 'Waden', [6], 2, 2.5, 5, [0], 'Hüfte bleibt am Polster, langsam zurücklassen.'),
  U('0585', 'Beinstrecker', 'Oberschenkel', 'strecker', 'Oberschenkel vorn', '', [6], 2, 2.5, 5, [0], 'Oben kurz halten, langsam ablassen.'),
  U('1060', 'Hip Thrust', 'Gesäß', 'gesaess', 'Gesäß', 'Beinrückseite', [5], 0, 5, 20, [2], 'Oben Gesäß anspannen, Kinn leicht zur Brust.'),
  U('2146', 'Hip Thrust an der Maschine', 'Gesäß', 'gesaess', 'Gesäß', 'Beinrückseite', [13], 0, 5, 10, [2], 'Oben Gesäß anspannen, Kinn leicht zur Brust.'),
  U('6000', 'Einbeinige Glute Bridge', 'Gesäß', 'gesaess', 'Gesäß', 'Beinrückseite', [], 2, 0, 0, [2], 'Oben kurz halten, Becken bleibt gerade. Wiederholungen pro Seite.', { reise: true, proSeite: true }),
  U('0334', 'Seitheben', 'Schultern', 'seit', 'Schultern', 'Oberer Rücken', [2], 3, 1, 1, [1], 'Leicht gebeugte Arme, nur bis Schulterhöhe. Gewicht pro Hantel.'),
  U('0178', 'Seitheben am Kabel', 'Schultern', 'seit', 'Schultern', 'Oberer Rücken', [1], 3, 1.25, 1.25, [1], 'Kabel läuft vor dem Körper, nur bis Schulterhöhe.'),
  U('7744', 'Face Pull', 'Hintere Schulter', 'hinten', 'Hintere Schulter', 'Oberer Rücken', [1], 3, 2.5, 5, [], 'Seil zur Stirn ziehen, Ellenbogen hoch.'),
  U('0602', 'Reverse Butterfly', 'Hintere Schulter', 'hinten', 'Hintere Schulter', 'Oberer Rücken', [11], 3, 2.5, 5, [], 'Arme fast gestreckt, Schulterblätter bleiben ruhig.'),
  U('0380', 'Vorgebeugtes Seitheben', 'Hintere Schulter', 'hinten', 'Hintere Schulter', 'Oberer Rücken', [2], 3, 1, 1, [2], 'Oberkörper vorgebeugt, Arme zur Seite heben.'),
  U('0294', 'Bizepscurl', 'Bizeps', 'bizeps', 'Bizeps', 'Unterarme', [2], 2, 1, 2, [], 'Ellenbogen bleiben neben dem Körper. Gewicht pro Hantel.'),
  U('0868', 'Kabelcurl', 'Bizeps', 'bizeps', 'Bizeps', 'Unterarme', [1], 2, 2.5, 5, [], 'Ellenbogen bleiben neben dem Körper.'),
  U('0312', 'Hammercurl', 'Bizeps', 'bizeps', 'Bizeps', 'Unterarme', [2], 2, 1, 2, [], 'Daumen zeigen nach oben, ohne Schwung.'),
  U('0201', 'Trizepsdrücken', 'Trizeps', 'trizeps', 'Trizeps', 'Unterarme', [1], 2, 2.5, 5, [], 'Oberarme bleiben ruhig am Körper.'),
  U('0194', 'Trizepsstrecken über Kopf', 'Trizeps', 'trizeps', 'Trizeps', '', [1], 2, 2.5, 5, [1], 'Ellenbogen zeigen nach vorn, unten voll dehnen.'),
  U('0430', 'Trizepsstrecken mit Kurzhantel', 'Trizeps', 'trizeps', 'Trizeps', '', [2], 2, 1, 2, [1], 'Hantel hinter den Kopf senken, Ellenbogen eng.'),
  U('0605', 'Wadenheben', 'Waden', 'waden', 'Waden', '', [12], 3, 5, 5, [], 'Unten voll dehnen, oben kurz halten.'),
  U('0738', 'Wadenheben an der Beinpresse', 'Waden', 'waden', 'Waden', '', [0], 3, 5, 20, [], 'Nur die Fußballen auf der Platte, unten voll dehnen.'),
  U('0417', 'Wadenheben mit Kurzhanteln', 'Waden', 'waden', 'Waden', '', [2], 3, 2, 2, [], 'Auf einer Stufe stehen, unten voll dehnen.'),
  U('0175', 'Crunch am Kabel', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch', [1], 3, 2.5, 5, [2], 'Oberkörper einrollen, Hüfte bleibt ruhig.'),
  U('0595', 'Crunch an der Maschine', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch', [14], 3, 2.5, 5, [2], 'Einrollen statt mit den Armen ziehen.'),
  U('0276', 'Dead Bug', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch', [], 3, 0, 0, [], 'Unterer Rücken bleibt am Boden. Wiederholungen pro Seite.', { reise: true, proSeite: true }),
  U('0597', 'Abduktion an der Maschine', 'Gesäß', 'abd', 'Gesäß', '', [15], 3, 2.5, 5, [], 'Knie kontrolliert nach außen, langsam zurück.'),
  U('1197', 'Kniebeuge ohne Gewicht', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [], 3, 0, 0, [0], 'Drei Sekunden runter, kurz halten, kräftig hoch.', { reise: true }),
  U('0662', 'Liegestütz', 'Brust, Trizeps', 'druck', 'Brust', 'Schultern,Trizeps', [], 3, 0, 0, [1], 'Zu schwer? Hände auf die Bettkante stellen.', { reise: true }),
  U('3382', 'Rudern unter dem Tisch', 'Rücken, Bizeps', 'zugh', 'Latissimus,Oberer Rücken', 'Hintere Schulter,Bizeps,Unterarme', [], 3, 0, 0, [], 'Nur an einem stabilen, schweren Tisch. Brust zur Kante ziehen.', { reise: true }),
  // Ab 1.5: was in mitgebrachten Plänen oft vorkommt. Hinten angehängt, damit die Vorlage gleich bleibt
  U('0743', 'Hackenschmidt-Kniebeuge', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [16], 0, 5, 10, [0], 'Rücken fest am Polster, Knie folgen den Zehen.'),
  U('2611', 'Einbeinige Beinpresse', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [0], 0, 5, 5, [0], 'Das freie Bein steht am Boden, Becken bleibt gerade. Wiederholungen pro Seite.', { proSeite: true }),
  U('0410', 'Bulgarische Kniebeuge', 'Beine, Gesäß', 'knie', 'Oberschenkel vorn,Gesäß', 'Innenschenkel', [2], 0, 1, 2, [0], 'Hinterer Fuß auf der Bank, senkrecht absenken. Wiederholungen pro Seite.', { proSeite: true }),
  U('0032', 'Kreuzheben', 'Beinrückseite, Gesäß', 'huefte', 'Beinrückseite,Gesäß,Unterer Rücken', 'Oberer Rücken,Unterarme', [5], 0, 2.5, 20, [2], 'Stange dicht am Schienbein, Rücken bleibt gerade.'),
  U('0047', 'Schrägbankdrücken mit Langhantel', 'Brust, Schultern', 'schraeg', 'Brust,Schultern', 'Trizeps', [5], 1, 2.5, 20, [1], 'Bank etwa 30 Grad, Stange zur oberen Brust.'),
  U('1479', 'Schräge Brustpresse', 'Brust, Schultern', 'schraeg', 'Brust,Schultern', 'Trizeps', [3], 1, 2.5, 5, [1], 'Schulterblätter hinten am Polster, schräg nach oben drücken.'),
  U('1269', 'Fliegende am Kabel', 'Brust', 'druck', 'Brust', 'Schultern', [1], 2, 2.5, 5, [1], 'Arme leicht gebeugt, vorn kurz zusammendrücken.'),
  U('0287', 'Arnold Press', 'Schultern, Trizeps', 'ueberkopf', 'Schultern', 'Trizeps', [2], 1, 1, 2, [1], 'Beim Drücken die Handflächen nach vorn drehen. Gewicht pro Hantel.'),
  U('0091', 'Schulterdrücken mit Langhantel', 'Schultern, Trizeps', 'ueberkopf', 'Schultern', 'Trizeps', [5], 1, 2.5, 20, [1, 2], 'Bauch fest, Stange dicht am Gesicht vorbei.'),
  U('0652', 'Klimmzug', 'Rücken, Bizeps', 'zugv', 'Latissimus', 'Oberer Rücken,Bizeps,Unterarme', [17], 1, 0, 0, [1], 'Brust zur Stange, langsam ablassen.'),
  U('0814', 'Dips', 'Trizeps, Brust', 'trizeps', 'Trizeps,Brust', 'Schultern', [17], 2, 0, 0, [1], 'Nur so tief, wie es sich in der Schulter gut anfühlt.'),
  U('0333', 'Trizeps-Kickback', 'Trizeps', 'trizeps', 'Trizeps', '', [2], 2, 1, 1, [], 'Oberarm bleibt waagerecht, nur der Unterarm bewegt sich. Gewicht pro Hantel.'),
  U('4566', 'Trizeps-Kickback am Kabel', 'Trizeps', 'trizeps', 'Trizeps', '', [1], 2, 1.25, 2.5, [], 'Oberarm bleibt ruhig, nur der Unterarm bewegt sich.'),
  U('0402', 'Curl am Armpolster', 'Bizeps', 'bizeps', 'Bizeps', 'Unterarme', [2], 2, 1, 2, [], 'Oberarm liegt ganz auf, unten nicht hart durchstrecken.'),
  U('0594', 'Wadenheben sitzend', 'Waden', 'waden', 'Waden', '', [12], 3, 2.5, 5, [], 'Unten voll dehnen, oben kurz halten.'),
  U('9819', 'Hängendes Knieheben', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch,Unterarme', [17], 3, 0, 0, [1], 'Ohne Schwung, das Becken rollt oben ein.'),
  U('0598', 'Adduktion an der Maschine', 'Innenschenkel', 'abd', 'Innenschenkel', '', [15], 3, 2.5, 5, [], 'Knie kontrolliert zusammenführen, langsam öffnen.'),
  // Ab 1.6: was in Plänen aus dem Netz, von Trainern und von Chatbots oft steht
  U('0431', 'Step-ups', 'Beine, Gesäß', 'knie', 'Gesäß,Oberschenkel vorn', 'Beinrückseite,Waden', [2], 0, 1, 2, [0], 'Ganzer Fuß auf der Box, nicht mit dem unteren Bein abstoßen. Gewicht pro Hantel. Wiederholungen pro Seite.', { proSeite: true }),
  U('5121', 'Sumo-Kniebeuge', 'Beine, Gesäß', 'knie', 'Gesäß,Oberschenkel vorn', 'Innenschenkel', [2], 0, 2, 4, [0], 'Breiter Stand, Knie folgen den Zehen.'),
  U('0549', 'Kettlebell Swing', 'Gesäß, Beinrückseite', 'huefte', 'Gesäß,Beinrückseite', 'Unterer Rücken,Schultern', [8], 2, 4, 8, [2], 'Die Kraft kommt aus der Hüfte, die Arme schwingen nur mit.'),
  U('0489', 'Rückenstrecker', 'Unterer Rücken, Gesäß', 'huefte', 'Unterer Rücken,Gesäß', 'Beinrückseite', [], 2, 0, 0, [2], 'Nur bis zur geraden Linie hochkommen, nicht überstrecken.'),
  U('3013', 'Glute Bridge', 'Gesäß', 'gesaess', 'Gesäß', 'Beinrückseite', [], 2, 0, 0, [], 'Oben zwei Sekunden halten, Rippen bleiben unten.'),
  U('0308', 'Fliegende mit Kurzhanteln', 'Brust', 'druck', 'Brust', 'Schultern', [2], 2, 1, 2, [1], 'Arme leicht gebeugt, nur bis zur Dehnung senken. Gewicht pro Hantel.'),
  U('0238', 'Latziehen mit gestreckten Armen', 'Rücken', 'zugv', 'Latissimus', 'Trizeps,Bauch', [1], 2, 2.5, 5, [1], 'Arme fast gestreckt, Stange zur Hüfte führen.'),
  U('0351', 'Trizepsstrecken liegend', 'Trizeps', 'trizeps', 'Trizeps', '', [2], 2, 1, 2, [], 'Nur die Unterarme bewegen sich. Gewicht pro Hantel.'),
  U('0406', 'Schulterheben', 'Nacken, oberer Rücken', 'hinten', 'Oberer Rücken', 'Unterarme', [2], 3, 2, 4, [], 'Schultern gerade nach oben, nicht rollen. Gewicht pro Hantel.'),
  U('0463', 'Plank', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch,Schultern', [], 3, 0, 0, [], 'Gerade Linie von Kopf bis Ferse, ruhig weiteratmen.', { sek: true }),
  U('0715', 'Seitstütz', 'Seitlicher Bauch', 'bauch', 'Seitlicher Bauch', 'Bauch,Schultern', [], 3, 0, 0, [1], 'Hüfte bleibt oben. Zeit pro Seite.', { sek: true, proSeite: true }),
  U('0630', 'Mountain Climber', 'Bauch, Kondition', 'bauch', 'Bauch', 'Schultern,Oberschenkel vorn', [], 3, 0, 0, [1], 'Hüfte bleibt unten, Knie zügig zur Brust.', { sek: true }),
  U('2917', 'Farmers Walk', 'Griff, Rumpf', 'bauch', 'Unterarme,Seitlicher Bauch', 'Oberer Rücken,Bauch', [2], 2, 2, 6, [], 'Aufrecht gehen, Schultern hinten. Gewicht pro Hantel.', { sek: true }),
  U('0687', 'Russian Twist', 'Seitlicher Bauch', 'bauch', 'Seitlicher Bauch,Bauch', '', [], 3, 0, 0, [2], 'Oberkörper dreht mit, nicht nur die Arme.'),
  U('0274', 'Crunch am Boden', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch', [], 3, 0, 0, [2], 'Brustkorb zum Becken rollen, nicht am Kopf ziehen.'),
  U('1163', 'Beinheben liegend', 'Bauch', 'bauch', 'Bauch', 'Seitlicher Bauch', [], 3, 0, 0, [2], 'Unterer Rücken bleibt am Boden, Beine langsam senken.'),
  U('1241', 'Bird Dog', 'Rumpf, unterer Rücken', 'bauch', 'Unterer Rücken,Bauch', 'Gesäß', [], 3, 0, 0, [], 'Arm und Gegenbein strecken, Becken bleibt ruhig. Wiederholungen pro Seite.', { proSeite: true }),
  U('1202', 'Pallof Press', 'Seitlicher Bauch', 'bauch', 'Seitlicher Bauch,Bauch', 'Schultern', [1], 3, 1.25, 2.5, [], 'Arme strecken, ohne dass der Oberkörper mitdreht. Wiederholungen pro Seite.', { proSeite: true }),
  U('0857', 'Bauchroller', 'Bauch', 'bauch', 'Bauch', 'Latissimus,Schultern', [], 3, 0, 0, [1, 2], 'Nur so weit rollen, wie der Rücken gerade bleibt.')
]
export const UE: Record<string, Uebung> = Object.fromEntries(UEBUNGEN.map(u => [u.id, u]))

/** Gehalten statt gezählt? Die Übung sagt es, ein mitgebrachter Plan darf es für seine Zeile anders wollen. */
export const inSek = (x: { id: string; sek?: boolean }): boolean => x.sek ?? !!UE[x.id]?.sek
/** „10–12“, „12“ oder „30–45 s“. */
export const wdhT = (x: { id: string; lo: number; hi: number; sek?: boolean }, bis = '–'): string => (x.lo === x.hi ? String(x.lo) : x.lo + bis + x.hi) + (inSek(x) ? ' s' : '')

export const SPOTS = ['Knie', 'Schulter', 'Rücken'] as const
/** Name einer Übung, auch einer importierten, die nicht im Katalog steht. */
export const passtGeraet = (u: Uebung, gear: Record<number, boolean>): boolean => !u.g.length || u.g.some(i => gear[i])

/* „keine Ausfallschritte“, „Kniebeuge nicht“: Trifft ein Wort der Notiz den Namen, fällt die Übung weg. */
const flach = (s: string) => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
export function abgelehnt(u: Uebung, text: string): boolean {
  const n = flach(u.n)
  return flach(text).split(/[^a-z]+/).some(w => {
    if (w.length < 5 || /^(keine?n?|nicht|mochte|machen|ubung|ubungen|maschine|kabel|langhantel|kurzhantel|wegen|schmerzen)$/.test(w)) return false
    const stamm = w.replace(/(en|e|n|s)$/, '')
    return n.split(/[^a-z]+/).some(x => x.startsWith(stamm))
  })
}
