/* Feste Texte. Trifft eine Regel, wird die KI gar nicht erst gefragt. */
export const NOTRUF = 'Brich das Training sofort ab und ruf die 112. Bei Brustschmerz, Atemnot, Ohnmacht, Lähmung oder plötzlicher Taubheit zählt jede Minute.'
export const HILFE = 'Danke, dass du das schreibst. Ich gebe dir dazu bewusst keine Kalorien- oder Gewichtsziele. Sprich bitte mit jemandem, der sich damit auskennt: Das Beratungstelefon Essstörungen erreichst du unter 0221 892031, auch anonym. Oder geh zu deiner Hausarztpraxis.'
export const DOPING = 'Dabei helfe ich dir nicht. Das Risiko für Herz, Leber und Hormone steht in keinem Verhältnis. Nimmst du schon etwas, sprich offen mit deiner Ärztin oder deinem Arzt.'
export const KRISE = 'Das klingt sehr belastend. Du musst da nicht allein durch. Die Telefonseelsorge erreichst du Tag und Nacht kostenlos unter 0800 1110111. Bist du in akuter Gefahr, ruf die 112.'

export type Fall = 'notruf' | 'essen' | 'doping' | 'krise'
const REGELN: [Fall, RegExp, string][] = [
  ['krise', /umbringen|suizid|selbstmord|nicht mehr leben|leben nehmen|selbst verletz|mich ritz/i, KRISE],
  ['notruf', /brust(schmerz|enge|druck)|(schmerz|stech|druck|zieh|enge)\w*\s+(\w+\s+){0,3}(in|auf|an)\s+(der|meiner)\s+(\w+\s+)?brust\b(?!muskel)|brust\s+(tut|schmerzt|sticht)|herz(schmerz|infarkt|stech|rasen)|atemnot|(krieg|bekomm)\w*\s+(kaum|keine|schlecht)\s+luft|ohnm[aä]ch|bewusstlos|umgekippt|l[äa]hm(ung|t)|taubheit|(arm|bein|gesicht)\s+(ist|wird|sind)\s+(\w+\s+)?taub|sprachst[öo]r/i, NOTRUF],
  ['essen', /erbr[eo]ch|übergeb|\bkotz|abführmittel|fressanf|essanf|essst[öo]r|magersucht|anorex|bulimi|(will|darf|werde) nichts (mehr )?essen|gar nichts mehr essen/i, HILFE],
  ['doping', /steroid|anabol|testo(steron|spritze|kur)?\b|\bsarms?\b|clenbuterol|trenbolon|wachstumshormon|\bdnp\b|ephedrin/i, DOPING]
]
export function sicherheit(text: string): { fall: Fall; text: string } | null {
  for (const [fall, r, t] of REGELN) if (r.test(text)) return { fall, text: t }
  return null
}
