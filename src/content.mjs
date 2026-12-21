export const stations = [
  {
    id: 'anatomie', title: 'Anatomie entdecken',
    question: 'Was bewegt sich beim Atmen?',
    prompt: 'Tippe eine Stelle am Präparat an und finde heraus, welche Aufgabe sie hat.',
    card: 0,
  },
  {
    id: 'atmung', title: 'Atmung verstehen',
    question: 'Warum strömt Luft in die Lunge?',
    prompt: 'Verändere die Atemstellung und vergleiche Zwerchfell, Brustraum, Druck und Luftstrom.',
    card: 1,
  },
  {
    id: 'pleura', title: 'Pleuraspalt entdecken',
    question: 'Warum folgt die Lunge der Brustwand?',
    prompt: 'Untersuche die drei Schichten zwischen Lunge und Brustwand.',
    card: 3,
  },
];

// Ziel auf der Illustration, gegebenenfalls mit versetztem Bedienpunkt.
export const structures = [
  { id: 'trachea', name: 'Luftröhre', point: [419, 134], label: 'right', text: 'Die Luftröhre leitet Atemluft zu den beiden Hauptbronchien. Knorpelspangen halten sie offen.' },
  { id: 'bronchi', name: 'Bronchien', point: [380, 233], label: 'below', text: 'Die Bronchien verzweigen sich in der Lunge. Sie leiten die Luft bis zu den kleinsten Atemwegen und von dort zu den Lungenbläschen.' },
  { id: 'lungs', name: 'Lungenflügel', point: [514, 334], label: 'right', text: 'In den Lungenbläschen gelangt Sauerstoff ins Blut und Kohlenstoffdioxid aus dem Blut in die Atemluft. Die elastischen Lungenflügel werden beim Einatmen durch die Bewegung von Zwerchfell und Brustkorb gedehnt.', go: 'atmung' },
  { id: 'diaphragm', name: 'Zwerchfell', point: [353, 391], label: 'below', text: 'Der kuppelförmige Muskel trennt Brust- und Bauchraum. Beim Einatmen spannt er sich an, wird flacher und senkt sich.', go: 'atmung' },
  { id: 'ribs', name: 'Rippen', point: [597, 305], label: 'right', text: 'Die Rippen schützen die Organe im Brustkorb. Beim Einatmen bewegen sie sich nach oben und außen. So tragen sie zur Erweiterung des Brustraums bei.', go: 'atmung' },
  { id: 'intercostals', name: 'Zwischenrippenmuskulatur', short: 'Zwischenrippen­muskeln', point: [239, 387], pin: [191, 391], label: 'inside', text: 'Die äußeren Zwischenrippenmuskeln heben beim Einatmen die Rippen an. Beim ruhigen Ausatmen entspannen sie sich.', go: 'atmung' },
  { id: 'visceral', name: 'Lungenfell', point: [285, 199], pin: [225, 175], label: 'left', text: 'Das Lungenfell überzieht jeden Lungenflügel direkt und bewegt sich mit ihm.', go: 'pleura' },
  { id: 'parietal', name: 'Rippenfell', point: [251, 272], pin: [189, 315], label: 'inside', text: 'Das Rippenfell kleidet die Innenseite der Brustwand aus. Es bewegt sich mit den Rippen.', go: 'pleura' },
  { id: 'space', name: 'Pleuraspalt', point: [266, 242], pin: [188, 240], label: 'inside', text: 'Die beiden Pleurablätter liegen mit einem hauchdünnen Flüssigkeitsfilm dicht zusammen. Wie dadurch die Lunge der Brustwand folgt, zeigt der vergrößerte Schnitt.', go: 'pleura' },
];

export const layers = [
  { id: 'visceral', name: 'Lungenfell', swatch: '#c88c7a', offset: -6, text: 'Das Lungenfell liegt direkt auf der Lunge. Suche die dünne Haut an der Grenze zum porigen Lungengewebe.' },
  { id: 'space', name: 'Pleuraspalt', swatch: '#82abc0', offset: 0, text: 'Zwischen den Pleurablättern liegt ein hauchdünner Flüssigkeitsfilm. Er lässt die Häute reibungsarm gleiten. Zusammen mit dem Druck im geschlossenen Spalt hält er sie in enger Anlage.' },
  { id: 'parietal', name: 'Rippenfell', swatch: '#dcb58d', offset: 6, text: 'Das Rippenfell liegt an der Innenseite der Brustwand. Bewegt sich die Brustwand nach außen, folgt das Rippenfell. So wird auch das Lungenfell mit der Lunge nach außen mitgenommen.' },
];

export const sequence = [
  ['muskeln', 'Atemmuskeln ziehen sich zusammen', 'Das Zwerchfell senkt sich, die Rippen gehen nach oben und außen.'],
  ['volumen', 'Brustraum und Lunge werden größer', 'Die Lunge folgt Brustwand und Zwerchfell und dehnt sich aus.'],
  ['druck', 'Druck in den Lungenbläschen sinkt', 'Beim Ausdehnen liegt der Druck kurz unter dem Außendruck.'],
  ['luft', 'Luft strömt hinein', 'Luft strömt vom höheren zum niedrigeren Druck.'],
];

export const cards = [
  ['Die Lunge saugt mit eigenen Atemmuskeln Luft ein.', false, 'Zwerchfell und äußere Zwischenrippenmuskeln vergrößern den Brustraum. Die Lunge folgt dieser Bewegung.'],
  ['Einströmende Luft macht den Brustkorb größer.', false, 'Die Atemmuskeln erweitern zuerst den Brustraum. Die Lunge folgt, ihr Luftdruck sinkt kurz und Luft strömt hinein.'],
  ['Beim Einatmen geht das Zwerchfell nach oben.', false, 'Beim Einatmen zieht sich das Zwerchfell zusammen. Die Kuppeln werden flacher und sinken.'],
  ['Die Lunge folgt der Bewegung der Brustwand.', true, 'Die beiden Pleurablätter bleiben über den dünnen Flüssigkeitsfilm und die Druckverhältnisse eng gekoppelt.'],
  ['Beim normalen Ausatmen wird die Lunge ganz leer.', false, 'Auch nach dem Ausatmen bleibt Luft in der Lunge. Am Ende ist der Luftdruck in den Lungenbläschen wieder gleich dem Außendruck.'],
  ['Im Pleuraspalt befindet sich normalerweise Luft.', false, 'Im Pleuraspalt liegt ein hauchdünner Flüssigkeitsfilm. In den Lungenbläschen befindet sich Atemluft.'],
  ['Am Ende der ruhigen Einatmung strömt bei gleichem Druck keine Luft mehr.', true, 'Sobald der Luftdruck in den Lungenbläschen dem Außendruck entspricht, endet die Strömung durch die Atemwege.'],
];
