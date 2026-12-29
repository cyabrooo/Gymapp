"""Macht aus der amtlichen BLS-Datei die Lebensmittelliste der App.

Quelle: Bundeslebensmittelschlüssel (BLS) 4.0, Max Rubner-Institut, CC BY 4.0, https://www.blsdb.de/download
Aufruf: python3 -I scripts/naehrwerte.py BLS_4_0_Daten_2025_DE.xlsx   (braucht openpyxl)
Kalorien und Nährwerte sind unverändert übernommen und gerundet. Alltagsnamen und Portionen sind ergänzt.
"""
import json, os, sys
import openpyxl

# Alltagsname | BLS-Kennung | übliche Portionen in Gramm | weitere Suchwörter
ALLTAG = """
Skyr natur|M710100|1 Becher 150, 1 großer Becher 450|quark protein
Magerquark|M713100|1 Portion 250, 1 Becher 500|quark topfen
Quark, 20 % Fett|M713300|1 Portion 150, 1 Becher 250|topfen
Joghurt natur, 3,5 %|M141300|1 Becher 150, 1 großer Becher 500|naturjoghurt
Joghurt natur, 1,5 %|M141200|1 Becher 150, 1 großer Becher 500|naturjoghurt fettarm
Sojajoghurt natur|H844000|1 Becher 150, 1 großer Becher 500|vegan soja
Körniger Frischkäse|M711300|1 Becher 200, 1 EL 25|hüttenkäse
Milch, 1,5 %|M111200|1 Glas 200, 1 Schuss 30|fettarm kuhmilch
Milch, 3,5 %|M111300|1 Glas 200, 1 Schuss 30|vollmilch kuhmilch
Buttermilch|M150000|1 Glas 200, 1 Becher 500|
Haferdrink|C660000|1 Glas 200, 1 Schuss 30|hafermilch pflanzenmilch vegan
Sojadrink|H841100|1 Glas 200, 1 Schuss 30|sojamilch pflanzenmilch vegan
Mandeldrink|H800000|1 Glas 200, 1 Schuss 30|mandelmilch pflanzenmilch vegan
Haferflocken|C133000|1 Portion 50, 1 EL 10|hafer porridge müsli
Schokomüsli|C513300|1 Portion 50|müsli
Müsliriegel|S830000|1 Riegel 25|
Vollkornbrot|B101000|1 Scheibe 50|brot
Roggenmischbrot|B271000|1 Scheibe 45|graubrot mischbrot brot
Roggenvollkornbrot|B121000|1 Scheibe 50|schwarzbrot brot
Eiweißbrot|B881100|1 Scheibe 50|proteinbrot brot
Toastbrot|B314000|1 Scheibe 25|toast weißbrot
Vollkorntoast|B111200|1 Scheibe 30|toast
Brötchen|B511000|1 Brötchen 50|semmel schrippe weck weizenbrötchen
Vollkornbrötchen|B401000|1 Brötchen 60|semmel
Laugenbrezel|B723000|1 Brezel 85|brezel breze laugenstange laugenbrötchen
Croissant|D771600|1 Stück 60|hörnchen
Knäckebrot|B6A2100|1 Scheibe 10|
Reiswaffel|C532700|1 Stück 8|
Weizentortilla|B783012|1 Stück 60|wrap
Fladenbrot|B782100|1 Viertel 100|
Reis, gekocht|C352032|1 Portion 180|weißer reis basmati jasmin
Reis, roh|C352000|1 Portion 60|weißer reis trocken ungekocht basmati jasmin basmatireis langkornreis
Naturreis, gekocht|C351032|1 Portion 180|vollkornreis brauner reis
Nudeln, roh|E401000|1 Portion 80|pasta spaghetti penne trocken ungekocht
Nudeln, gekocht|E401032|1 Portion 200|pasta spaghetti penne
Vollkornnudeln, gekocht|E500032|1 Portion 200|pasta spaghetti
Eiernudeln, gekocht|E432032|1 Portion 200|pasta bandnudeln
Kartoffeln, gekocht|K110132|1 mittlere 90, 1 Portion 250|salzkartoffeln
Kartoffeln, roh|K110100|1 mittlere 90, 1 Portion 250|
Süßkartoffel, roh|K420100|1 mittlere 250|batate
Pommes frites|X654042|1 kleine Portion 100, 1 große Portion 180|fritten
Couscous, gekocht|C119232|1 Portion 180|
Bulgur, gekocht|C119132|1 Portion 180|
Quinoa, gekocht|C118032|1 Portion 180|
Ei, gekocht|E111132|1 Ei 55, 2 Eier 110|hühnerei eier frühstücksei
Eier, roh|E111100|1 Ei 55, 2 Eier 110|hühnerei
Eiklar|E113100|1 Eiklar 33|eiweiß
Rührei|Y720143|1 Portion 120|eier
Spiegelei|Y710142|1 Ei 50|eier
Hähnchenbrust, gegart|V416182|1 Portion 150|hühnchen huhn hähnchen gebraten poulet
Hähnchenbrust, roh|V416100|1 Portion 180|hühnchen huhn hähnchen poulet
Putenbrust, roh|V486100|1 Portion 180|truthahn
Putenbrust-Aufschnitt|W561000|1 Scheibe 15|wurst truthahn
Rinderhack, roh|U010100|1 Portion 125|hackfleisch gehacktes
Hähnchen-Döner|Y921162|1 Döner 350|kebab
Döner, Kalb oder Rind|Y921062|1 Döner 350|kebab
Rindersteak, gebraten|Y134022|1 Steak 180|rumpsteak
Rinderfilet, roh|U211100|1 Portion 180|
Tatar|U070100|1 Portion 100|schabefleisch rind
Schweinefilet, roh|U611100|1 Portion 180|
Schnitzel, paniert|Y332132|1 Schnitzel 180|wiener art schwein
Frikadelle|Y036122|1 Stück 100|bulette fleischpflanzerl hackbällchen
Bratwurst|W222600|1 Wurst 120|rostbratwurst
Currywurst|Y943032|1 Portion 200|
Leberkäse, gebraten|Y026022|1 Scheibe 120|fleischkäse
Kochschinken|W424000|1 Scheibe 25|schinken
Salami|W140000|1 Scheibe 8|wurst
Lyoner|W231100|1 Scheibe 20|fleischwurst wurst
Lachs, roh|T410100|1 Filet 125|fisch
Lachs, gebraten|T410082|1 Filet 125|fisch
Seelachs, roh|T207100|1 Filet 150|köhler fisch
Forelle, gegart|T420152|1 Stück 180|fisch
Thunfisch, im eigenen Saft|T121902|1 Dose 150|dose fisch
Garnelen, gegart|T753132|1 Portion 100|shrimps krabben
Tofu natur|H861000|1 Portion 125, 1 Block 200|soja vegan
Seitan|C558000|1 Portion 125|vegan
Falafel|Y9A1050|1 Stück 25|
Linsen, trocken|H730000|1 Portion 60|rote linsen roh ungekocht
Linsen, gekocht|H730132|1 Portion 200|
Kichererbsen, Dose|H720902|1 Dose 265, 1 Portion 130|
Kidneybohnen, Dose|H742902|1 Dose 255, 1 Portion 130|bohnen
Hummus|H960000|1 EL 30|kichererbsenmus
Gouda|M402600|1 Scheibe 30|käse schnittkäse
Gouda, 30 % i. Tr.|M402400|1 Scheibe 30|käse leicht
Emmentaler|M304600|1 Scheibe 30|käse
Bergkäse|M302600|1 Scheibe 30|käse
Feta|M012200|1 Portion 50, 1 Packung 200|schafskäse käse
Mozzarella|M032100|1 Kugel 125|käse
Mozzarella, leicht|M0A1000|1 Kugel 125|käse light
Parmesan|M306400|1 EL 10|käse
Harzer Käse|M730100|1 Portion 100|sauermilchkäse handkäse mainzer
Butter|Q630000|1 TL 5, 1 EL 10|
Margarine|Q400000|1 TL 5, 1 EL 10|
Olivenöl|Q120000|1 TL 5, 1 EL 10|öl
Rapsöl|Q180000|1 TL 5, 1 EL 10|öl
Schlagsahne|M173800|1 EL 15, 1 Becher 200|sahne rahm
Schmand|M172700|1 EL 20, 1 Becher 200|sauerrahm
Rahmsoße|X330563|1 EL 15, 1 Portion 60|soße sauce bratensoße sahnesauce
Mayonnaise|X341040|1 TL 8, 1 EL 20|mayo
Ketchup|R141100|1 EL 17|tomatenketchup
Senf|R133000|1 TL 8|
Sojasoße|R143000|1 EL 15|sojasauce
Pesto verde|X372012|1 EL 20|basilikum
Tomaten, passiert|R161200|1 Packung 500, 1 Portion 200|tomatensoße
Paprika, rot|G543100|1 Stück 160|gemüse
Tomate|G561100|1 Stück 80|gemüse kirschtomaten cocktailtomaten tomaten
Gurke|G520100|1 halbe 200|salatgurke gemüse
Karotte|G620100|1 Stück 80|möhre gemüse rübli
Brokkoli|G312100|1 Portion 200|broccoli gemüse
Blumenkohl, gekocht|G311132|1 Portion 200|gemüse
Zucchini|G582100|1 Stück 200|gemüse
Blattspinat|G211100|1 Handvoll 30, 1 Portion 150|spinat gemüse
Frühlingszwiebel|G482100|1 Stück 20|lauchzwiebeln
Zwiebel|G480100|1 Stück 80|gemüse
Champignons|K701100|1 Portion 100|pilze
Grüne Bohnen, gekocht|X5A8000|1 Portion 150|gemüse
Erbsen, grün|G760100|1 Portion 150|gemüse
Sauerkraut|G345100|1 Portion 150|
Rote Bete, gekocht|G613132|1 Stück 80|rote rübe
Eisbergsalat|G103100|1 Portion 80|salat
Kopfsalat|G105100|1 Portion 50|salat
Rucola|G130100|1 Handvoll 30|salat
Avocado|F502100|1 halbe 70, 1 Stück 140|
Banane|F503100|1 Stück 120|obst
Apfel|F110100|1 Stück 150|obst
Birne|F130100|1 Stück 160|obst
Orange|F603100|1 Stück 170|obst apfelsine
Mandarine|F606100|1 Stück 60|obst clementine
Kiwi|F514100|1 Stück 75|obst
Erdbeeren|F301100|1 Portion 150, 1 Schale 500|obst beeren
Heidelbeeren|F304100|1 Portion 100|obst beeren blaubeeren
Himbeeren|F302100|1 Portion 100|obst beeren
Weintrauben|F310100|1 Portion 125|obst trauben
Mango|F516100|1 halbe 150|obst
Ananas|F501100|1 Portion 125|obst
Wassermelone|F535100|1 Stück 300|obst
Datteln, getrocknet|F504400|1 Stück 8|trockenobst
Mandeln|H210100|1 Handvoll 25|nüsse
Walnüsse|H120100|1 Handvoll 25|nüsse
Haselnüsse|H130100|1 Handvoll 25|nüsse
Cashewkerne|H170100|1 Handvoll 25|nüsse
Pistazien|H250100|1 Handvoll 25|nüsse
Sonnenblumenkerne|H430100|1 EL 10|
Leinsamen, geschrotet|H410400|1 EL 10|
Chiasamen|H480100|1 EL 12|
Erdnussmus|H110800|1 TL 10, 1 EL 20|erdnussbutter peanut
Mandelmus|H212800|1 TL 10, 1 EL 20|
Honig|S120000|1 TL 10, 1 EL 20|
Marmelade|S132000|1 TL 10, 1 EL 20|konfitüre
Nuss-Nougat-Creme|S145000|1 TL 10, 1 EL 20|nutella schokocreme
Zucker|S111000|1 TL 5|
Kakaopulver, entölt|S713000|1 TL 5|backkakao
Weizenmehl, Type 405|C214100|1 EL 10|mehl
Vollmilchschokolade|S539900|1 Rippe 17, 1 Tafel 100|schokolade
Zartbitterschokolade|S560000|1 Rippe 17, 1 Tafel 100|schokolade dunkel
Fruchtgummi|S361000|1 Handvoll 30|gummibärchen haribo
Kartoffelchips|K280100|1 Handvoll 25, 1 Packung 150|chips
Vanilleeis|S241000|1 Kugel 50|eis
Käsekuchen|D480200|1 Stück 150|kuchen
Milchreis|X810033|1 Portion 200|
Cheeseburger|Y911160|1 Stück 120|burger
Hamburger|Y911060|1 Stück 105|burger
Kaffee, schwarz|N410100|1 Tasse 150|
Cappuccino|N414000|1 Tasse 180|kaffee
Latte macchiato|N418000|1 Glas 250|kaffee
Cola|N330000|1 Glas 200, 1 Flasche 500|limo softdrink
Orangensaft|F603600|1 Glas 200|saft
Apfelsaft|F110600|1 Glas 200|saft
Pils|P163000|1 kleines 330, 1 großes 500|bier
Hefeweizen|P151100|1 Glas 500|bier weizenbier weißbier
Rotwein, trocken|P2A3000|1 Glas 200|wein
"""

def zahl(v):
    if isinstance(v, (int, float)): return float(v)
    t = str(v or '').strip()
    if t.startswith(('TR', '<')): return 0.0  # Spuren oder unter der Nachweisgrenze
    return None

blatt = openpyxl.load_workbook(sys.argv[1], read_only=True).worksheets[0].iter_rows(values_only=True)
kopf = next(blatt)
sp = [next(i for i, k in enumerate(kopf) if str(k).startswith(a)) for a in ('ENERCC Energie', 'PROT625 Protein', 'CHO Kohlenhydrate', 'FAT Fett')]
bls, weg = [], 0
for z in blatt:
    w = [zahl(z[i]) for i in sp]
    if not z[0] or None in w: weg += 1; continue
    bls.append([z[0], ' '.join(str(z[1]).split()), round(w[0])] + [round(x, 1) if x % 1 else int(x) for x in w[1:]])
ids, alltag = {x[0] for x in bls}, []
for t in filter(None, ALLTAG.strip().split('\n')):
    n, i, p, s = t.split('|')
    assert i in ids, (n, i)
    alltag.append([n, i, [[' '.join(q.split()[:-1]), int(q.split()[-1])] for q in p.split(', ') if q], s])
assert len({a[0] for a in alltag}) == len(alltag)
ziel = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/daten/lebensmittel.json')
with open(ziel, 'w', encoding='utf-8') as f:
    json.dump({'quelle': 'Bundeslebensmittelschlüssel (BLS) 4.0, Max Rubner-Institut, CC BY 4.0, gerundet; Alltagsnamen und Portionen ergänzt', 'bls': bls, 'alltag': alltag}, f, ensure_ascii=False, separators=(',', ':'))
print(len(bls), 'Lebensmittel,', len(alltag), 'im Alltag,', weg, 'ohne vollständige Werte ausgelassen,', os.path.getsize(ziel), 'Bytes')
