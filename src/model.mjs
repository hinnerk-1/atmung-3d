// Qualitatives Modell eines Atemzugs mit offenen Atemwegen.
// Der Druckunterschied folgt dem Vorzeichen der Volumenänderung.
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const smooth = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

export function breathState(position, direction = 0, rate = Math.sin(Math.PI * position)) {
  const atRest = position <= 0 || position >= 1;
  const flow = atRest ? 0 : direction * clamp(rate);
  return { position: clamp(position), pressure: flow ? -flow : 0, flow };
}

export function travel(from, to, elapsed, duration) {
  const phase = clamp(elapsed / duration);
  const position = from + (to - from) * (1 - Math.cos(Math.PI * phase)) / 2;
  return breathState(position, Math.sign(to - from), Math.sin(Math.PI * phase));
}

// Zwei Kuppeln: anatomisch rechts (im Bild links, über der Leber) höher,
// dazwischen die flachere Mitte unter dem Herzen.
const ribLine = [
  [257, 453], [283, 405], [308, 380], [340, 367], [369, 370],
  [395, 380], [420, 388], [446, 387], [472, 380], [504, 377],
  [536, 390], [566, 424], [584, 465],
];
export const diaphragmEdge = ribLine;

const dropProfile = [
  [253, 0], [283, 17], [308, 27], [340, 37], [369, 36], [395, 31],
  [420, 28], [446, 28], [472, 31], [504, 32], [536, 24], [566, 12], [585, 0],
];

function sampleProfile(profile, x) {
  for (let i = 1; i < profile.length; i++) {
    const [right, lowerY] = profile[i];
    if (x > right) continue;
    const [left, upperY] = profile[i - 1];
    return upperY + (lowerY - upperY) * clamp((x - left) / (right - left));
  }
  return profile.at(-1)[1];
}

// Koordinaten beziehen sich auf das volle Präparat in 840 × 560 Einheiten.
// X: untere Rippen und Lungenränder seitlich öffnen. Y: Rippen leicht anheben,
// beide Kuppeln absenken und abflachen, Verschiebung bis zur Leber auslaufen lassen.
export function displacement(x, y, diaphragmY = sampleProfile(ribLine, x)) {
  const lateral = Math.abs(x - 420);
  const outerEnvelope = smooth(18, 168, lateral) * (1 - smooth(194, 278, lateral));
  const lowerEnvelope = smooth(165, 340, y) * (1 - smooth(421, 548, y));
  const dx = Math.sign(x - 420) * 24 * outerEnvelope * lowerEnvelope;

  const ribLift = 10 * smooth(145, 178, lateral) * (1 - smooth(198, 246, lateral)) *
    smooth(240, 396, y) * (1 - smooth(440, 523, y));
  const drop = sampleProfile(dropProfile, x);
  const upperSlope = smooth(diaphragmY - 112, diaphragmY, y);
  const lowerSlope = 1 - smooth(diaphragmY, 547, y);
  const spine = 1 - smooth(9, 29, Math.abs(x - 420));
  const fixedSpine = 1 - spine * (1 - smooth(344, 377, y) * (1 - smooth(392, 529, y)));
  const dy = drop * upperSlope * lowerSlope * fixedSpine - ribLift;
  return [dx, dy];
}

export function deform(x, y, position) {
  const [dx, dy] = displacement(x, y);
  return [x + position * dx, y + position * dy];
}
