/* Ausführungen je Übung: Griff, Stand, Einstellung, Bewegung. Die KI wählt nur eine Nummer, der Text steht hier fest.
 * Nummer 0 ist die Grundform. clip: eigener Clip der Variante. Nummern nie umsortieren, sie stehen in Plänen und im Verlauf. */
import type { Slot } from './typen.ts'
export interface Variante { n: string; clip?: string; d: [string, string][] }
const V = (n: string, t: string, clip?: string): Variante => ({ n, clip, d: t.split(' | ').map(z => { const i = z.indexOf(': '); return [z.slice(0, i), z.slice(i + 2)] }) })

export const AUSF: Record<string, Variante[]> = {
  '0739': [
    V('Füße schulterbreit, Mitte', 'Stand: Füße schulterbreit auf der Mitte der Platte, Zehen leicht nach außen | Einstellung: Rücken und Gesäß liegen fest am Polster | Bewegung: In etwa 3 Sekunden ablassen, bis das Becken gerade noch am Polster bleibt, dann über die ganze Fußsohle drücken | Achte auf: Knie folgen den Zehen und werden oben nicht durchgeschlagen'),
    V('Füße eng, Mitte', 'Stand: Füße hüftbreit oder etwas enger auf der Mitte der Platte, Zehen nach vorn | Bewegung: Langsam ablassen, die Knie wandern weit nach vorn. Fersen bleiben auf der Platte | Achte auf: Heben die Fersen ab, stell die Füße etwas höher', '1575'),
    V('Füße breit, Zehen außen', 'Stand: Deutlich breiter als schulterbreit, Zehen etwa 30 Grad nach außen | Bewegung: Knie nach außen in Richtung der Zehen führen, Becken bleibt am Polster | Achte auf: Die Knie kippen beim Drücken nicht nach innen', '3617'),
    V('Füße hoch und breit', 'Stand: Etwas breiter als schulterbreit im oberen Drittel der Platte | Bewegung: Die Hüfte beugt stärker, das Knie weniger. Über die Fersen drücken | Achte auf: Nur so tief, wie der untere Rücken am Polster bleibt', '7593')
  ],
  '1760': [
    V('Schulterbreit, Hantel vor der Brust', 'Griff: Beide Hände unter die obere Scheibe der senkrechten Hantel, Ellenbogen zeigen nach unten | Stand: Schulterbreit, Zehen leicht nach außen | Bewegung: Zwischen die Knie absetzen, etwa 3 Sekunden runter, unten kurz halten | Achte auf: Brust bleibt oben, Fersen bleiben am Boden')
  ],
  '0534': [
    V('Schulterbreit, Griff an den Hörnern', 'Griff: Kettlebell seitlich am Griff halten, dicht vor der Brust | Stand: Schulterbreit, Zehen leicht nach außen | Bewegung: Zwischen die Knie absetzen, etwa 3 Sekunden runter | Achte auf: Ellenbogen zeigen nach unten, Fersen bleiben am Boden')
  ],
  '0043': [
    V('Schulterbreit, Stange auf dem Nacken', 'Griff: Etwas weiter als schulterbreit, Stange liegt auf dem Trapezmuskel, nicht auf dem Halswirbel | Stand: Schulterbreit, Zehen leicht nach außen | Bewegung: Einatmen, Bauch fest, kontrolliert absetzen, kräftig aufstehen | Achte auf: Sicherungsablagen knapp unter der tiefsten Position einstellen'),
    V('Enger Stand', 'Griff: Etwas weiter als schulterbreit | Stand: Hüftbreit, Zehen fast gerade | Bewegung: Die Knie wandern weiter nach vorn, Oberkörper bleibt aufrecht | Achte auf: Heben die Fersen ab, stell dich wieder breiter', '0063'),
    V('Breiter Stand', 'Griff: Etwas weiter als schulterbreit | Stand: Etwa eineinhalbfache Schulterbreite, Zehen rund 30 Grad nach außen | Bewegung: Hüfte zwischen die Fersen absetzen, Knie nach außen führen | Achte auf: Die Knie bleiben über den Zehen', '0124')
  ],
  '0750': [
    V('Füße vor der Stange', 'Griff: Etwas weiter als schulterbreit, Stange auf dem Trapezmuskel | Stand: Schulterbreit, Füße einen halben Schritt vor der Stange | Bewegung: Absetzen wie auf einen Stuhl, Rücken bleibt senkrecht | Achte auf: Sicherungshaken vor dem ersten Satz einstellen'),
    V('Füße unter der Stange', 'Griff: Etwas weiter als schulterbreit | Stand: Schulterbreit, Mitte des Fußes unter der Stange | Bewegung: Knie und Hüfte beugen gleichzeitig, Knie folgen den Zehen | Achte auf: Fersen bleiben am Boden', '0770')
  ],
  '0336': [
    V('Schritt nach vorn', 'Griff: Hanteln seitlich, Handflächen zum Körper | Stand: Hüftbreit starten, damit du stabil bleibst | Bewegung: Großer Schritt nach vorn, das hintere Knie senkt sich fast bis zum Boden, über die vordere Ferse zurück | Achte auf: Das vordere Knie bleibt über dem Fuß'),
    V('Schritt nach hinten', 'Griff: Hanteln seitlich, Handflächen zum Körper | Stand: Hüftbreit starten | Bewegung: Schritt nach hinten, senkrecht absenken, mit dem vorderen Bein hochdrücken | Achte auf: Das Gewicht bleibt auf dem vorderen Fuß', '0381'),
    V('Im Gehen', 'Griff: Hanteln seitlich | Stand: Etwa zehn Schritte freie Bahn suchen | Bewegung: Schritt für Schritt vorwärts, jedes Mal das hintere Knie fast bis zum Boden | Achte auf: Oberkörper aufrecht, ruhige Schritte', '1557')
  ],
  '1459': [
    V('Hüftbreit, Obergriff', 'Griff: Obergriff, Hanteln vor den Oberschenkeln | Stand: Hüftbreit, Knie leicht gebeugt | Bewegung: Hüfte nach hinten schieben, Hanteln dicht an den Beinen bis etwa zur Mitte der Schienbeine | Achte auf: Rücken bleibt gerade. Sobald er rund wird, bist du tief genug')
  ],
  '0085': [
    V('Schulterbreiter Obergriff', 'Griff: Obergriff, knapp außerhalb der Beine | Stand: Hüftbreit, Knie leicht gebeugt | Bewegung: Hüfte nach hinten, die Stange streift an den Beinen entlang bis unter das Knie | Achte auf: Rücken gerade, Blick schräg nach unten')
  ],
  '1206': [
    V('Seil, neutraler Griff', 'Griff: Seil am untersten Kabelzug, Handflächen zueinander, zwischen den Beinen durch | Stand: Rücken zum Turm, einen großen Schritt weg, etwas breiter als schulterbreit | Bewegung: Hüfte weit nach hinten, dann nach vorn strecken und das Gesäß anspannen | Achte auf: Die Arme ziehen nicht, sie halten nur')
  ],
  '0577': [
    V('Waagerechte Griffe', 'Griff: Obergriff, Handflächen zeigen nach unten | Einstellung: Sitzhöhe so, dass die Griffe auf Höhe der mittleren Brust sind | Bewegung: Drücken, ohne die Ellenbogen hart durchzustrecken, etwa 3 Sekunden zurück | Achte auf: Schulterblätter bleiben hinten am Polster'),
    V('Neutraler Griff', 'Griff: Senkrechte Griffe, Handflächen zueinander | Einstellung: Griffe auf Höhe der unteren Brust | Bewegung: Ellenbogen laufen nah am Körper | Achte auf: Hat dein Gerät keine senkrechten Griffe, bleib bei der Grundform', '1029')
  ],
  '0025': [
    V('Mittlerer Griff', 'Griff: Obergriff, etwa eineinhalbfache Schulterbreite. Unten stehen die Unterarme senkrecht | Einstellung: Augen unter der Stange, Füße fest am Boden | Bewegung: Zur unteren Brust senken, Ellenbogen etwa 45 bis 60 Grad vom Körper | Achte auf: Daumen umschließt die Stange, Schulterblätter bleiben zusammen'),
    V('Enger Griff', 'Griff: Obergriff, schulterbreit, nicht enger | Bewegung: Zur unteren Brust senken, Ellenbogen dicht am Körper. Der Trizeps arbeitet stärker mit | Achte auf: Handgelenke bleiben gerade. Nimm weniger Gewicht als beim mittleren Griff', '0030'),
    V('Weiter Griff', 'Griff: Obergriff, eine Handbreite weiter als der mittlere Griff | Bewegung: Zur Brustmitte senken, der Weg ist kürzer | Achte auf: Zieht es in der Schulter, geh zurück zum mittleren Griff', '0122')
  ],
  '0289': [
    V('Handflächen nach vorn', 'Griff: Obergriff, Handflächen zeigen Richtung Füße | Einstellung: Flache Bank, Füße fest am Boden | Bewegung: Neben die Brust senken, Ellenbogen etwa 45 bis 60 Grad vom Körper, über der Brust zusammenführen | Achte auf: Unterarme bleiben senkrecht'),
    V('Neutraler Griff', 'Griff: Handflächen zeigen zueinander | Einstellung: Flache Bank, Füße fest am Boden | Bewegung: Ellenbogen laufen nah am Körper neben die Rippen | Achte auf: Viele empfinden das als angenehmer für die Schulter', '0352')
  ],
  '0748': [
    V('Mittlerer Griff', 'Griff: Obergriff, etwa eineinhalbfache Schulterbreite | Einstellung: Bank so stellen, dass die Stange die untere Brust trifft | Bewegung: Kontrolliert senken, Ellenbogen etwa 45 bis 60 Grad vom Körper | Achte auf: Sicherungshaken vor dem ersten Satz einstellen'),
    V('Enger Griff', 'Griff: Obergriff, schulterbreit | Bewegung: Ellenbogen dicht am Körper, der Trizeps arbeitet stärker mit | Achte auf: Nimm weniger Gewicht als beim mittleren Griff', '0751'),
    V('Weiter Griff', 'Griff: Obergriff, eine Handbreite weiter als der mittlere Griff | Bewegung: Zur Brustmitte senken, der Weg ist kürzer | Achte auf: Zieht es in der Schulter, geh zurück zum mittleren Griff', '1308')
  ],
  '1030': [
    V('Ellenbogen auf Brusthöhe', 'Griff: Unterarme an die Polster oder Hände an die Griffe, Ellenbogen leicht gebeugt | Einstellung: Sitzhöhe so, dass die Ellenbogen auf Brusthöhe sind | Bewegung: Vorn eine Sekunde zusammendrücken, etwa 3 Sekunden öffnen | Achte auf: Nur so weit öffnen, wie es sich in der Schulter gut anfühlt')
  ],
  '0314': [
    V('30 Grad, Handflächen nach vorn', 'Griff: Obergriff, Handflächen Richtung Füße | Einstellung: Lehne auf etwa 30 Grad, meist die zweite Raste | Bewegung: Neben die obere Brust senken, über dem Schlüsselbein zusammenführen | Achte auf: Wird die Lehne steiler, übernimmt die Schulter'),
    V('30 Grad, neutraler Griff', 'Griff: Handflächen zeigen zueinander | Einstellung: Lehne auf etwa 30 Grad | Bewegung: Ellenbogen laufen nah am Körper | Achte auf: Unterarme bleiben senkrecht', '1623')
  ],
  '0405': [
    V('Handflächen nach vorn', 'Griff: Handflächen zeigen nach vorn, Hanteln neben den Ohren | Einstellung: Lehne fast senkrecht, etwa 75 bis 85 Grad | Bewegung: Ellenbogen leicht vor dem Körper, gerade nach oben drücken | Achte auf: Unterer Rücken bleibt am Polster'),
    V('Neutraler Griff', 'Griff: Handflächen zeigen zueinander | Einstellung: Lehne fast senkrecht | Bewegung: Ellenbogen zeigen nach vorn, gerade nach oben drücken | Achte auf: Unterer Rücken bleibt am Polster', '0404')
  ],
  '0603': [
    V('Obergriff', 'Griff: Waagerechte Griffe, Handflächen nach vorn | Einstellung: Sitzhöhe so, dass die Griffe auf Schulterhöhe starten | Bewegung: Nach oben drücken, ohne hart durchzustrecken | Achte auf: Rücken bleibt am Polster'),
    V('Neutraler Griff', 'Griff: Griffe, bei denen die Handflächen zueinander zeigen | Einstellung: Griffe starten auf Schulterhöhe | Bewegung: Ellenbogen zeigen nach vorn | Achte auf: Hat dein Gerät diese Griffe nicht, bleib bei der Grundform', '2962')
  ],
  '2661': [
    V('Enger neutraler Griff', 'Griff: V-Griff, Handflächen zueinander | Einstellung: Füße an die Platten, Knie leicht gebeugt, aufrecht sitzen | Bewegung: Zum Bauchnabel ziehen, Ellenbogen eng am Körper, vorn die Schulterblätter kommen lassen | Achte auf: Der Oberkörper pendelt nicht'),
    V('Weiter Obergriff', 'Griff: Lange Stange, Obergriff, deutlich weiter als schulterbreit | Bewegung: Zur unteren Brust ziehen, Ellenbogen etwa 45 bis 60 Grad vom Körper. Betont den oberen Rücken und die hintere Schulter | Achte auf: Schultern bleiben unten. Nimm weniger Gewicht als beim V-Griff', '0218'),
    V('Untergriff', 'Griff: Gerade Stange, Handflächen nach oben, schulterbreit | Bewegung: Zum Bauchnabel ziehen, Ellenbogen eng. Der Bizeps arbeitet stärker mit | Achte auf: Handgelenke bleiben gerade', '3233'),
    V('Seil', 'Griff: Seil, Handflächen zueinander | Bewegung: Zum Bauch ziehen und die Enden am Schluss etwas auseinanderführen | Achte auf: Der Oberkörper pendelt nicht', '1323')
  ],
  '2265': [
    V('Brust am Polster, Obergriff', 'Griff: Waagerechte Griffe, Obergriff | Einstellung: Polster auf Höhe der mittleren Brust, Arme vorn fast gestreckt | Bewegung: Ellenbogen etwa 45 Grad vom Körper nach hinten, Schulterblätter zusammen | Achte auf: Die Brust bleibt am Polster'),
    V('Enger neutraler Griff', 'Griff: Senkrechte Griffe, Handflächen zueinander | Einstellung: Sitz so, dass die Griffe auf Höhe der unteren Rippen sind | Bewegung: Ellenbogen eng am Körper nach hinten | Achte auf: Die Brust bleibt am Polster', '0588')
  ],
  '0292': [
    V('Neutraler Griff, zur Hüfte', 'Griff: Handfläche zeigt zum Körper | Einstellung: Freie Hand stützt sich auf der Bank ab, Rücken gerade | Bewegung: Ellenbogen eng am Körper Richtung Hüfte ziehen, unten lang werden lassen | Achte auf: Der Oberkörper dreht nicht mit')
  ],
  '0027': [
    V('Obergriff, schulterbreit', 'Griff: Obergriff, etwas weiter als schulterbreit | Stand: Hüftbreit, Oberkörper etwa 45 Grad vorgebeugt | Bewegung: Zum unteren Bauch ziehen, Ellenbogen etwa 45 Grad vom Körper | Achte auf: Rücken bleibt gerade, kein Schwung aus den Beinen'),
    V('Untergriff', 'Griff: Handflächen nach vorn, schulterbreit | Stand: Hüftbreit, Oberkörper etwa 45 Grad vorgebeugt | Bewegung: Zum Bauchnabel ziehen, Ellenbogen eng. Der Bizeps arbeitet stärker mit | Achte auf: Handgelenke gerade halten', '0118'),
    V('Weiter Obergriff', 'Griff: Obergriff, etwa eineinhalbfache Schulterbreite | Stand: Hüftbreit, Oberkörper weiter vorgebeugt | Bewegung: Zur unteren Brust ziehen, Ellenbogen zeigen nach außen. Betont den oberen Rücken | Achte auf: Weniger Gewicht als bei schulterbreitem Griff', '3721')
  ],
  '0150': [
    V('Mittlerer Obergriff', 'Griff: Gerade Stange, Obergriff, etwas weiter als schulterbreit | Einstellung: Polster fest auf den Oberschenkeln | Bewegung: Leicht zurücklehnen, Stange zur oberen Brust, oben die Arme lang werden lassen | Achte auf: Ellenbogen nach unten führen, ohne Schwung'),
    V('Weiter Obergriff', 'Griff: Breite Stange, Obergriff, etwa eineinhalbfache Schulterbreite | Bewegung: Zur oberen Brust ziehen, Ellenbogen laufen seitlich nach unten | Achte auf: Nicht in den Nacken ziehen. Der Weg ist kürzer, oben trotzdem ganz strecken', '2291'),
    V('Enger neutraler Griff', 'Griff: V-Griff, Handflächen zueinander | Bewegung: Zur oberen Brust ziehen, Ellenbogen laufen vor dem Körper nach unten | Achte auf: Brust kommt dem Griff entgegen, der Rücken schwingt nicht', '2616'),
    V('Untergriff, schulterbreit', 'Griff: Gerade Stange, Handflächen zu dir, schulterbreit | Bewegung: Zur oberen Brust ziehen, Ellenbogen eng. Der Bizeps arbeitet stärker mit | Achte auf: Handgelenke bleiben gerade', '0245'),
    V('Schulterbreiter neutraler Griff', 'Griff: Parallelgriff, Handflächen zueinander, etwa schulterbreit | Bewegung: Zur oberen Brust ziehen, Ellenbogen leicht vor dem Körper | Achte auf: Für viele die angenehmste Haltung für Schulter und Handgelenk', '7583')
  ],
  '0599': [
    V('Zehen angezogen', 'Einstellung: Drehpunkt der Maschine auf Kniehöhe, Rolle knapp über der Ferse, Oberschenkelpolster fest | Stand: Zehen Richtung Schienbein ziehen | Bewegung: Kräftig beugen, etwa 3 Sekunden zurück bis fast gestreckt | Achte auf: Gesäß bleibt im Sitz')
  ],
  '0586': [
    V('Zehen angezogen', 'Einstellung: Knie knapp hinter der Polsterkante, Rolle knapp über der Ferse | Bewegung: Zum Gesäß beugen, etwa 3 Sekunden zurück bis fast gestreckt | Achte auf: Die Hüfte bleibt auf dem Polster')
  ],
  '0585': [
    V('Zehen gerade', 'Einstellung: Drehpunkt der Maschine auf Kniehöhe, Rolle knapp über dem Spann | Stand: Zehen zeigen nach oben | Bewegung: Strecken, oben eine Sekunde halten, etwa 3 Sekunden ablassen | Achte auf: Gesäß bleibt im Sitz, kein Schwung')
  ],
  '1060': [
    V('Hüftbreit', 'Einstellung: Unterkante der Schulterblätter an der Bank, Polster auf der Hüfte | Stand: Hüftbreit, oben stehen die Schienbeine senkrecht | Bewegung: Über die Fersen hoch, oben eine Sekunde halten | Achte auf: Kinn zur Brust, kein Hohlkreuz')
  ],
  '2146': [
    V('Hüftbreit', 'Einstellung: Schulterblätter am Polster, Gurt oder Rolle in der Hüftbeuge | Stand: Hüftbreit, oben stehen die Schienbeine senkrecht | Bewegung: Über die Fersen hoch, oben eine Sekunde halten | Achte auf: Kinn zur Brust, kein Hohlkreuz')
  ],
  '6000': [V('Ein Bein gestreckt', 'Stand: Ein Fuß flach nahe am Gesäß, das andere Bein ausgestreckt | Bewegung: Über die Ferse hoch, oben zwei Sekunden halten | Achte auf: Beide Beckenseiten bleiben auf einer Höhe')],
  '0334': [
    V('Stehend, Handflächen nach innen', 'Griff: Handflächen zum Körper, Daumen nach vorn | Stand: Hüftbreit, Oberkörper ganz leicht nach vorn | Bewegung: Arme leicht vor dem Körper zur Seite heben, bis Schulterhöhe, etwa 3 Sekunden ablassen | Achte auf: Die Ellenbogen führen, die Schultern bleiben unten')
  ],
  '0178': [
    V('Griff am unteren Zug', 'Griff: Einzelgriffe am untersten Kabelzug, Obergriff | Stand: Mittig, hüftbreit | Bewegung: Zur Seite heben bis Schulterhöhe, etwa 3 Sekunden ablassen | Achte auf: Ellenbogen leicht gebeugt, Schultern bleiben unten')
  ],
  '7744': [
    V('Seil, Handflächen nach oben', 'Griff: Seil auf Gesichtshöhe, Handflächen zeigen nach oben | Stand: Einen Schritt zurück, fester Stand | Bewegung: Zur Stirn ziehen und die Enden auseinanderführen, Hände enden neben den Ohren | Achte auf: Ellenbogen auf Schulterhöhe'),
    V('Seil, Obergriff', 'Griff: Seil auf Gesichtshöhe, Handflächen nach unten | Stand: Einen Schritt zurück, fester Stand | Bewegung: Zur Stirn ziehen, Ellenbogen hoch und weit nach außen | Achte auf: Kein Hohlkreuz, wenig Gewicht', '5656')
  ],
  '0602': [
    V('Obergriff', 'Griff: Waagerechte Griffe, Handflächen nach unten | Einstellung: Brust am Polster, Griffe auf Schulterhöhe | Bewegung: Arme fast gestreckt nach hinten öffnen, etwa 3 Sekunden zurück | Achte auf: Die Schultern wandern nicht zu den Ohren')
  ],
  '0380': [
    V('Vorgebeugt, Handflächen nach innen', 'Griff: Handflächen zueinander | Stand: Hüftbreit, Oberkörper fast waagerecht, Rücken gerade | Bewegung: Arme leicht gebeugt zur Seite heben, langsam senken | Achte auf: Leichtes Gewicht, kein Schwung')
  ],
  '0294': [
    V('Untergriff, stehend', 'Griff: Handflächen zeigen nach vorn | Stand: Hüftbreit, Bauch fest | Bewegung: Beugen ohne Schwung, etwa 3 Sekunden bis zur vollen Streckung | Achte auf: Ellenbogen bleiben neben dem Körper'),
    V('Auf der Schrägbank', 'Griff: Handflächen zeigen nach vorn | Einstellung: Lehne auf etwa 60 Grad, Arme hängen senkrecht | Bewegung: Beugen, ohne die Oberarme nach vorn zu nehmen, langsam strecken | Achte auf: Weniger Gewicht als im Stehen', '0315')
  ],
  '0868': [
    V('Gerade Stange, schulterbreit', 'Griff: Gerade Stange am untersten Zug, Handflächen nach oben, schulterbreit | Stand: Einen halben Schritt vom Turm weg | Bewegung: Beugen, etwa 3 Sekunden strecken | Achte auf: Ellenbogen bleiben neben dem Körper'),
    V('SZ-Stange', 'Griff: Gebogene Stange am untersten Zug, Hände auf den schrägen Teilen, etwa schulterbreit | Bewegung: Beugen, etwa 3 Sekunden strecken | Achte auf: Angenehmer, wenn die gerade Stange am Handgelenk drückt', '1607'),
    V('Enger Griff', 'Griff: Gerade Stange, Handflächen nach oben, enger als schulterbreit | Bewegung: Beugen, etwa 3 Sekunden strecken | Achte auf: Handgelenke bleiben gerade', '1630'),
    V('Seil, neutraler Griff', 'Griff: Seil am untersten Zug, Handflächen zueinander | Bewegung: Beugen wie beim Hammercurl. Der Unterarm arbeitet stärker mit | Achte auf: Ellenbogen bleiben neben dem Körper', '0165')
  ],
  '0312': [V('Neutraler Griff, stehend', 'Griff: Handflächen zueinander, Daumen nach oben | Stand: Hüftbreit, Bauch fest | Bewegung: Beugen ohne die Hand zu drehen, etwa 3 Sekunden strecken | Achte auf: Ellenbogen bleiben neben dem Körper', '0313')],
  '0201': [
    V('Gerade Stange, Obergriff', 'Griff: Gerade Stange am obersten Zug, Obergriff, schulterbreit | Stand: Einen halben Schritt vom Turm weg, leicht vorgebeugt | Bewegung: Ganz strecken, dann hoch, bis die Unterarme knapp über waagerecht sind | Achte auf: Oberarme bleiben am Körper'),
    V('Seil', 'Griff: Seil am obersten Zug, Handflächen zueinander | Bewegung: Nach unten drücken und die Enden unten auseinanderführen | Achte auf: Oberarme bleiben am Körper', '0200'),
    V('V-Griff', 'Griff: V-Griff am obersten Zug, Daumen etwas höher als die kleinen Finger | Bewegung: Ganz strecken, langsam zurück | Achte auf: Oft angenehmer fürs Handgelenk als die gerade Stange', '0241'),
    V('Untergriff', 'Griff: Gerade Stange, Handflächen nach oben, schulterbreit | Bewegung: Ganz strecken, langsam zurück | Achte auf: Deutlich weniger Gewicht, Handgelenke gerade', '0207')
  ],
  '0194': [
    V('Seil, neutraler Griff', 'Griff: Seil, Handflächen zueinander | Stand: Rücken zum Turm, Schrittstellung, leicht vorgebeugt | Bewegung: Hinter den Kopf absenken, bis der Trizeps dehnt, dann ganz strecken | Achte auf: Ellenbogen zeigen nach vorn und wandern nicht auseinander')
  ],
  '0430': [
    V('Beide Hände unter der Scheibe', 'Griff: Beide Handflächen unter die obere Scheibe | Stand: Hüftbreit, Bauch fest | Bewegung: Hinter den Kopf absenken, langsam, dann strecken | Achte auf: Ellenbogen eng am Kopf, kein Hohlkreuz')
  ],
  '0605': [V('Hüftbreit, Zehen nach vorn', 'Stand: Fußballen auf der Kante, hüftbreit, Zehen gerade nach vorn | Bewegung: Unten zwei Sekunden dehnen, oben eine Sekunde halten | Achte auf: Knie fast gestreckt, nicht wippen')],
  '0738': [V('Hüftbreit, unterer Plattenrand', 'Stand: Fußballen auf dem unteren Rand der Platte, hüftbreit | Bewegung: Unten zwei Sekunden dehnen, oben eine Sekunde halten | Achte auf: Sicherung der Beinpresse eingerastet lassen, Knie fast gestreckt')],
  '0417': [V('Auf der Stufe', 'Griff: Hanteln seitlich | Stand: Fußballen auf einer Stufe, hüftbreit | Bewegung: Unten zwei Sekunden dehnen, oben eine Sekunde halten | Achte auf: Fehlt der Halt, nimm nur eine Hantel und halte dich fest')],
  '0175': [V('Seil, kniend', 'Griff: Seil neben den Ohren festhalten | Stand: Kniend, etwa einen halben Meter vor dem Turm | Bewegung: Rippen Richtung Becken einrollen, langsam zurück | Achte auf: Die Hüfte bleibt ruhig, die Arme ziehen nicht')],
  '0595': [V('Polster an der Brust', 'Einstellung: Polster auf Höhe der oberen Brust, Füße fest | Bewegung: Rippen Richtung Becken einrollen, etwa 3 Sekunden zurück | Achte auf: Nicht mit den Armen oder der Hüfte ziehen')],
  '0276': [V('Arm und Bein gegengleich', 'Stand: Rückenlage, Arme nach oben, Hüfte und Knie rechtwinklig | Bewegung: Gegenüberliegenden Arm und Bein langsam ablegen, ausatmen | Achte auf: Der untere Rücken bleibt die ganze Zeit am Boden')],
  '0597': [V('Aufrecht sitzend', 'Einstellung: Polster außen an den Knien, Rücken an der Lehne | Bewegung: Nach außen drücken, eine Sekunde halten, etwa 3 Sekunden zurück | Achte auf: Kein Schwung, das Gesäß bleibt im Sitz')],
  '1197': [V('Schulterbreit', 'Stand: Schulterbreit, Zehen leicht nach außen | Bewegung: Drei Sekunden runter, unten kurz halten, kräftig hoch | Achte auf: Fersen bleiben am Boden')],
  '0662': [
    V('Hände etwas weiter als schulterbreit', 'Griff: Hände etwas weiter als schulterbreit, Finger nach vorn | Bewegung: Körper bleibt eine Linie, Ellenbogen etwa 45 Grad vom Körper | Achte auf: Zu schwer? Hände auf Bank oder Bettkante stellen'),
    V('Enger Griff', 'Griff: Hände unter den Schultern oder etwas enger | Bewegung: Ellenbogen dicht am Körper. Der Trizeps arbeitet stärker mit | Achte auf: Die Hüfte hängt nicht durch', '0259'),
    V('Hände erhöht', 'Griff: Hände auf Bank oder Kiste, etwas weiter als schulterbreit | Bewegung: Brust zur Kante senken, Körper bleibt eine Linie | Achte auf: Je höher die Hände, desto leichter', '0493')
  ],
  '3382': [V('Obergriff an der Kante', 'Griff: Obergriff an der Tischkante, etwa schulterbreit | Stand: Knie gebeugt, Füße flach | Bewegung: Brust zur Kante ziehen, langsam senken | Achte auf: Nur an einem schweren, stabilen Tisch')],
  '0743': [V('Schulterbreit, Mitte der Platte', 'Stand: Schulterbreit auf der Mitte der Platte, Zehen leicht nach außen | Einstellung: Schultern unter die Polster, Rücken liegt ganz an | Bewegung: Etwa 3 Sekunden ablassen, über die ganze Fußsohle hoch | Achte auf: Fersen bleiben auf der Platte, Knie oben nicht durchschlagen')],
  '2611': [V('Fuß mittig', 'Stand: Ein Fuß mittig auf der Platte, der andere steht am Boden | Bewegung: Etwa 3 Sekunden ablassen, über die ganze Fußsohle drücken | Achte auf: Das Becken dreht sich nicht mit, das Knie folgt den Zehen')],
  '0410': [V('Hinterer Fuß auf der Bank', 'Griff: Hanteln seitlich, Handflächen zum Körper | Stand: Großer Schritt vor die Bank, hinterer Spann liegt auf | Bewegung: Senkrecht absenken, über die vordere Ferse hoch | Achte auf: Das Gewicht bleibt auf dem vorderen Bein')],
  '0032': [V('Hüftbreiter Stand, Obergriff', 'Griff: Obergriff, knapp außerhalb der Beine | Stand: Hüftbreit, Stange über der Fußmitte | Bewegung: Bauch fest, Boden wegdrücken, Hüfte und Schultern steigen gemeinsam | Achte auf: Rücken bleibt gerade. Wird er rund, ist das Gewicht zu hoch')],
  '0047': [V('Mittlerer Griff, 30 Grad', 'Griff: Obergriff, etwa eineinhalbfache Schulterbreite | Einstellung: Lehne auf etwa 30 Grad | Bewegung: Zur oberen Brust senken, Ellenbogen etwa 45 bis 60 Grad vom Körper | Achte auf: Schulterblätter bleiben zusammen')],
  '1479': [V('Obergriff', 'Griff: Obergriff an den Griffen, Handgelenke gerade | Einstellung: Sitzhöhe so, dass die Griffe auf Höhe der oberen Brust sind | Bewegung: Schräg nach oben drücken, etwa 3 Sekunden zurück | Achte auf: Schulterblätter bleiben hinten am Polster')],
  '1269': [V('Züge oben, Hände vor der Brust', 'Griff: Einhandgriffe, Handflächen zueinander | Stand: Schrittstellung mittig zwischen den Türmen, leicht vorgebeugt | Bewegung: Arme im Bogen vor die Brust führen, eine Sekunde halten, langsam öffnen | Achte auf: Der Winkel im Ellenbogen bleibt gleich')],
  '0287': [V('Sitzend, mit Drehung', 'Griff: Unten zeigen die Handflächen zum Gesicht, oben nach vorn | Einstellung: Lehne fast senkrecht | Bewegung: Beim Drücken gleichmäßig drehen, langsam zurück | Achte auf: Unterer Rücken bleibt am Polster')],
  '0091': [V('Sitzend, Obergriff', 'Griff: Obergriff, etwas weiter als schulterbreit | Einstellung: Lehne fast senkrecht, Sicherung einstellen | Bewegung: Vom Schlüsselbein gerade nach oben | Achte auf: Kein Hohlkreuz, Stange immer vor dem Kopf')],
  '0652': [V('Obergriff', 'Griff: Obergriff, etwas weiter als schulterbreit | Bewegung: Schulterblätter nach unten ziehen, dann die Brust zur Stange, etwa 3 Sekunden ablassen | Achte auf: Ohne Schwung. Zu schwer? Gummiband oder Latzug')],
  '0814': [V('Aufrecht, enger Holm', 'Griff: Neutral an den Holmen, etwa schulterbreit | Bewegung: Aufrecht absenken, bis die Oberarme etwa waagerecht sind, dann strecken | Achte auf: Zieht es vorn in der Schulter, nimm das Trizepsdrücken')],
  '0333': [V('Vorgebeugt, Oberarm waagerecht', 'Griff: Handfläche zum Körper | Stand: Vorgebeugt, eine Hand auf der Bank | Bewegung: Arm ganz strecken, eine Sekunde halten, langsam zurück | Achte auf: Der Oberarm sinkt nicht ab')],
  '4566': [V('Ohne Griff, neutral', 'Griff: Kabelende oder Einhandgriff, Handfläche zum Körper | Stand: Vorgebeugt vor dem Turm, Zug auf Hüfthöhe | Bewegung: Arm ganz strecken, eine Sekunde halten | Achte auf: Der Oberarm bleibt am Körper')],
  '0402': [V('Untergriff, einarmig oder beidarmig', 'Griff: Untergriff, Handgelenk gerade | Einstellung: Achsel am oberen Rand des Polsters | Bewegung: Hochziehen, etwa 3 Sekunden ablassen | Achte auf: Unten bleibt der Ellenbogen leicht gebeugt')],
  '0594': [V('Hüftbreit', 'Stand: Fußballen auf der Kante, Polster knapp über den Knien | Bewegung: Unten zwei Sekunden dehnen, oben eine Sekunde halten | Achte auf: Nicht wippen')],
  '9819': [V('Knie zur Brust', 'Griff: Obergriff, schulterbreit | Bewegung: Knie zur Brust ziehen, bis das Becken einrollt, langsam ablassen | Achte auf: Kein Schwung aus der Schulter')],
  '0598': [V('Aufrecht sitzend', 'Einstellung: Polster innen an den Knien, Rücken an der Lehne | Bewegung: Zusammenführen, eine Sekunde halten, etwa 3 Sekunden öffnen | Achte auf: Nur so weit öffnen, wie es ohne Ziehen geht')],
  '0431': [
    V('Mittlere Höhe, Hanteln seitlich', 'Griff: Hanteln seitlich, Handflächen zum Körper | Stand: Ganzer Fuß auf der Box, Knie etwa im rechten Winkel | Bewegung: Über die Ferse des oberen Fußes hochdrücken, in etwa 2 Sekunden wieder absenken | Achte auf: Nicht mit dem unteren Bein abstoßen, das Knie bleibt über dem Fuß'),
    V('Ohne Gewicht', 'Stand: Ganzer Fuß auf der Box, Hände frei oder am Geländer | Bewegung: Langsam hoch, oben kurz stehen, langsam runter | Achte auf: Das Becken bleibt gerade')
  ],
  '5121': [
    V('Breit, Hantel vor dem Körper', 'Griff: Eine Hantel mit beiden Händen senkrecht vor dem Körper | Stand: Deutlich breiter als schulterbreit, Zehen etwa 30 bis 45 Grad nach außen | Bewegung: Senkrecht absetzen, über die Fersen hochdrücken | Achte auf: Knie nach außen, Oberkörper bleibt aufrecht')
  ],
  '0549': [
    V('Beidhändig, bis Brusthöhe', 'Griff: Beide Hände am Griff, Arme locker | Stand: Etwas breiter als schulterbreit | Bewegung: Hüfte nach hinten, dann kräftig strecken, die Kugel schwingt bis Brusthöhe | Achte auf: Kein Hochziehen mit den Armen, der Rücken bleibt gerade')
  ],
  '0489': [
    V('Arme vor der Brust', 'Stand: Polster knapp unter dem Hüftknochen, Füße fixiert | Bewegung: Mit geradem Rücken absenken, hoch bis zur geraden Linie | Achte auf: Oben Gesäß anspannen, kein Hohlkreuz')
  ],
  '3013': [
    V('Füße hüftbreit', 'Stand: Rückenlage, Füße hüftbreit nah am Gesäß | Bewegung: Hüfte heben, bis Schulter, Hüfte und Knie eine Linie bilden | Achte auf: Über die Fersen drücken, oben 2 Sekunden halten')
  ],
  '0308': [
    V('Flache Bank', 'Griff: Handflächen zueinander, Ellenbogen leicht gebeugt | Stand: Flach auf der Bank, Füße fest am Boden | Bewegung: In weitem Bogen senken, bis die Brust gedehnt ist, wieder schließen | Achte auf: Der Winkel im Ellenbogen bleibt gleich')
  ],
  '0238': [
    V('Gerade Stange, schulterbreit', 'Griff: Obergriff schulterbreit an der oberen Rolle | Stand: Hüftbreit, Oberkörper leicht vorgebeugt | Bewegung: Stange im Bogen bis zur Hüfte ziehen, langsam zurück | Achte auf: Arme bleiben fast gestreckt, kein Schwung')
  ],
  '0351': [
    V('Zwei Hanteln, neutral', 'Griff: Handflächen zueinander | Stand: Flach auf der Bank, Oberarme senkrecht | Bewegung: Hanteln neben den Kopf senken, wieder strecken | Achte auf: Ellenbogen zeigen zur Decke und bleiben eng')
  ],
  '0406': [
    V('Hanteln seitlich', 'Griff: Hanteln seitlich, Handflächen zum Körper | Stand: Hüftbreit, Arme gestreckt | Bewegung: Schultern gerade hoch, oben 1 Sekunde halten, langsam senken | Achte auf: Kopf bleibt gerade, Schultern nicht kreisen')
  ],
  '0463': [
    V('Auf den Unterarmen', 'Stand: Ellenbogen unter den Schultern, Füße hüftbreit | Bewegung: Körper anheben und ruhig halten, weiteratmen | Achte auf: Gesäß und Bauch fest, die Hüfte sinkt nicht ab'),
    V('Auf den Knien', 'Stand: Ellenbogen unter den Schultern, Knie am Boden | Bewegung: Gerade Linie von den Schultern bis zu den Knien halten | Achte auf: Kein Hohlkreuz, ruhig atmen')
  ],
  '0715': [
    V('Beine gestreckt', 'Stand: Ellenbogen unter der Schulter, Füße übereinander | Bewegung: Hüfte heben und halten, dann die Seite wechseln | Achte auf: Die Hüfte kippt nicht nach vorn'),
    V('Auf den Knien', 'Stand: Ellenbogen unter der Schulter, Knie gebeugt am Boden | Bewegung: Hüfte heben und halten, dann die Seite wechseln | Achte auf: Oberkörper und Oberschenkel bilden eine Linie')
  ],
  '0630': [
    V('Zügiger Wechsel', 'Stand: Liegestützposition, Hände unter den Schultern | Bewegung: Knie abwechselnd zügig zur Brust ziehen | Achte auf: Die Hüfte bleibt auf Schulterhöhe')
  ],
  '2917': [
    V('Hanteln seitlich', 'Griff: Schwere Hanteln seitlich, fester Griff | Stand: Aufrecht, Schultern hinten unten | Bewegung: In kleinen, ruhigen Schritten gehen | Achte auf: Der Oberkörper schwankt nicht')
  ],
  '0687': [
    V('Füße am Boden', 'Stand: Sitz, Knie gebeugt, Oberkörper leicht zurückgelehnt | Bewegung: Oberkörper abwechselnd nach links und rechts drehen | Achte auf: Der Rücken bleibt lang')
  ],
  '0274': [
    V('Hände an den Schläfen', 'Stand: Rückenlage, Füße aufgestellt | Bewegung: Schulterblätter vom Boden rollen, langsam zurück | Achte auf: Nicht am Kopf ziehen, der untere Rücken bleibt liegen')
  ],
  '1163': [
    V('Beine fast gestreckt', 'Stand: Rückenlage, Hände neben oder unter dem Gesäß | Bewegung: Beine bis zur Senkrechten heben, langsam senken | Achte auf: Nur so tief, wie der untere Rücken am Boden bleibt')
  ],
  '1241': [
    V('Arm und Gegenbein', 'Stand: Vierfüßlerstand, Hände unter den Schultern | Bewegung: Rechten Arm und linkes Bein strecken, 2 Sekunden halten, wechseln | Achte auf: Das Becken bleibt waagerecht')
  ],
  '1202': [
    V('Stehend, Kabel auf Brusthöhe', 'Griff: Beide Hände am Griff vor der Brust | Stand: Seitlich zum Kabelzug, schulterbreit | Bewegung: Arme nach vorn strecken, 2 Sekunden halten, zurück | Achte auf: Hüfte und Schultern drehen nicht mit')
  ],
  '0857': [
    V('Auf den Knien', 'Griff: Beide Hände fest am Roller | Stand: Knie am Boden, Bauch fest | Bewegung: Langsam nach vorn rollen, mit dem Bauch zurückziehen | Achte auf: Kein Hohlkreuz, erst kurze Wege')
  ]
}
export const variante = (id: string, v?: number): Variante | undefined => AUSF[id]?.[v ?? 0] ?? AUSF[id]?.[0]
/** Clip zur Ausführung, sonst der der Grundform. */
export const clipVon = (x: Pick<Slot, 'id' | 'v'>): string => variante(x.id, x.v)?.clip ?? x.id
