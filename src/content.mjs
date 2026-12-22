export const stations = [
  {
    id: 'anatomie', title: 'Anatomie entdecken',
    question: 'Was bewegt sich beim Atmen?',
    prompt: 'Luftröhre, Bronchien, Lunge, Zwerchfell und Rippen am Präparat – jede Stelle lässt sich antippen.',
  },
  {
    id: 'atmung', title: 'Atmung verstehen',
    question: 'Warum strömt Luft in die Lunge?',
    prompt: 'Die Atemmuskeln vergrößern den Brustraum. Druck und Luftstrom folgen dieser Bewegung.',
  },
  {
    id: 'pleura', title: 'Pleuraspalt entdecken',
    question: 'Warum folgt die Lunge der Brustwand?',
    prompt: 'Zwei dünne Häute und ein Flüssigkeitsfilm verbinden Lunge und Brustwand.',
  },
];

// Ziel auf der Illustration
export const structures = [
  { id: 'trachea', name: 'Luftröhre', point: [419, 134], label: 'right', text: 'Die Luftröhre leitet Atemluft zu den beiden Hauptbronchien. Knorpelspangen halten sie offen.' },
  { id: 'bronchi', name: 'Bronchien', point: [380, 233], label: 'below', text: 'Die Bronchien verzweigen sich in der Lunge. Sie leiten die Luft bis zu den kleinsten Atemwegen und von dort zu den Lungenbläschen.' },
  { id: 'lungs', name: 'Lungenflügel', point: [514, 334], label: 'inside', text: 'In den Lungenbläschen gelangt Sauerstoff ins Blut und Kohlenstoffdioxid aus dem Blut in die Atemluft. Die Lunge hat keine eigenen Muskeln: Die elastischen Lungenflügel werden beim Einatmen durch die Bewegung von Zwerchfell und Brustkorb gedehnt.', go: 'atmung' },
  { id: 'diaphragm', name: 'Zwerchfell', point: [353, 374], label: 'diaphragm', text: 'Der kuppelförmige Muskel trennt Brust- und Bauchraum. Beim Einatmen spannt er sich an, wird flacher und senkt sich.', go: 'atmung' },
  { id: 'ribs', name: 'Rippen', point: [597, 305], label: 'right', text: 'Die Rippen schützen die Organe im Brustkorb. Beim Einatmen bewegen sie sich nach oben und außen. So tragen sie zur Erweiterung des Brustraums bei.', go: 'atmung' },
  { id: 'intercostals', name: 'Zwischenrippenmuskulatur', short: 'Rippenmuskeln', point: [594, 446], label: 'inside', text: 'Die äußeren Zwischenrippenmuskeln heben beim Einatmen die Rippen an. Beim ruhigen Ausatmen entspannen sie sich.', go: 'atmung' },
];

export const layers = [
  { id: 'visceral', name: 'Lungenfell', swatch: '#c88c7a', offset: -6, text: 'Das Lungenfell liegt direkt auf der Lunge. Die dünne Haut bildet die Grenze zum porigen Lungengewebe.' },
  { id: 'space', name: 'Pleuraspalt', swatch: '#82abc0', offset: 0, text: 'Zwischen den Pleurablättern liegt keine Luft, sondern ein hauchdünner Flüssigkeitsfilm. Er lässt die Häute reibungsarm gleiten. Zusammen mit dem Druck im geschlossenen Spalt hält er sie in enger Anlage.' },
  { id: 'parietal', name: 'Rippenfell', swatch: '#dcb58d', offset: 6, text: 'Das Rippenfell liegt an der Innenseite der Brustwand. Bewegt sich die Brustwand nach außen, folgt das Rippenfell. So wird auch das Lungenfell mit der Lunge nach außen mitgenommen.' },
];

// Ablaufkette, die beim Atmen mitläuft. Schritt i wird hervorgehoben,
// sobald die Bewegung ihn erreicht hat.
export const chains = {
  ein: [
    ['Atemmuskeln ziehen sich zusammen', 'Das Zwerchfell senkt sich, die Rippen gehen nach oben und außen.'],
    ['Brustraum und Lunge werden größer', 'Die Lunge folgt Brustwand und Zwerchfell und dehnt sich aus.'],
    ['Druck in den Lungenbläschen sinkt', 'Er liegt kurz unter dem Außendruck.'],
    ['Luft strömt hinein', 'Luft strömt vom höheren zum niedrigeren Druck, bis beide gleich sind.'],
  ],
  aus: [
    ['Atemmuskeln entspannen sich', 'Das Zwerchfell wölbt sich wieder nach oben, die Rippen senken sich.'],
    ['Brustraum und Lunge werden kleiner', 'Die elastische Lunge zieht sich zusammen.'],
    ['Druck in den Lungenbläschen steigt', 'Er liegt kurz über dem Außendruck.'],
    ['Luft strömt hinaus', 'Bis der Druck wieder gleich ist. Luft bleibt in der Lunge.'],
  ],
};
