import { chains, layers, stations, structures } from './src/content.mjs';
import { breathState, travel } from './src/model.mjs';
import { createRasterRenderer, updateOverlay } from './src/specimen.mjs';

const $ = id => document.getElementById(id);
const svg = name => document.createElementNS('http://www.w3.org/2000/svg', name);
let stationIndex = 0;
let structure = structures[3];
let labels = false;
let layer = layers[1];

function button(text) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  return element;
}

function setMenu(open, restoreFocus = false) {
  $('lesson-nav').hidden = !open;
  $('learn').setAttribute('aria-expanded', open);
  if (open) $('lesson-nav').querySelector('[aria-current]').focus();
  if (restoreFocus) $('learn').focus();
}

function showStation(id, focus = true) {
  const index = stations.findIndex(item => item.id === id);
  if (index < 0) return;
  if (index !== stationIndex) {
    stopMotion();
    renderBreath(breathState(state.position));
  }
  stationIndex = index;
  const station = stations[index];
  for (const item of stations) $(item.id).hidden = item !== station;
  for (const item of document.querySelectorAll('[data-lesson]')) {
    if (item.dataset.lesson === id) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  }
  $('question').textContent = station.question;
  $('subtitle').textContent = station.prompt;
  const previous = stations[index - 1];
  const next = stations[index + 1];
  $('previous').hidden = !previous;
  $('previous').textContent = previous ? `‹ Zurück: ${previous.title}` : '';
  $('next').hidden = !next;
  $('next').textContent = next ? `Weiter: ${next.title} ›` : '';
  $('top-previous').disabled = !previous;
  $('top-previous').setAttribute('aria-label', previous ? `Zurück: ${previous.title}` : 'Zurück');
  $('top-next').disabled = !next;
  $('top-next').setAttribute('aria-label', next ? `Weiter: ${next.title}` : 'Weiter');
  setMenu(false);
  if (id === 'atmung') {
    initializeSpecimen();
    drawSpecimen();
  }
  if (focus) {
    $('question').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function selectStructure(item) {
  structure = item;
  $('structure-select').value = item.id;
  $('structure-title').textContent = item.name;
  $('structure-info').textContent = item.text;
  $('explore').hidden = !item.go;
  $('explore').dataset.go = item.go ?? '';
  drawPins();
}

function drawPins() {
  $('labels').setAttribute('aria-pressed', labels);
  const buttons = $('pins').children;
  structures.forEach((item, index) => {
    const pin = buttons[index];
    const visible = labels || item === structure;
    pin.setAttribute('aria-pressed', item === structure);
    pin.querySelector('span').hidden = !visible;
  });
}

function initializeAnatomy() {
  for (const item of structures) {
    $('structure-select').add(new Option(item.name, item.id));
    const pin = button('');
    pin.className = 'pin';
    pin.setAttribute('aria-label', item.name);
    const [x, y] = item.point;
    pin.style.left = `${100 * (x - 150) / 540}%`;
    pin.style.top = `${100 * (y - 12) / 536}%`;
    const name = document.createElement('span');
    name.className = 'pin-label';
    name.dataset.place = item.label;
    name.textContent = item.short ?? item.name;
    pin.append(name);
    pin.addEventListener('click', () => selectStructure(item));
    $('pins').append(pin);
  }
  $('structure-select').addEventListener('change', event => {
    selectStructure(structures.find(item => item.id === event.target.value));
  });
  $('labels').addEventListener('click', () => { labels = !labels; drawPins(); });
  $('anatomy-plate').addEventListener('click', event => {
    if (event.target.closest('button')) return;
    const rect = $('anatomy-plate').getBoundingClientRect();
    const x = 150 + 540 * (event.clientX - rect.left) / rect.width;
    const y = 12 + 536 * (event.clientY - rect.top) / rect.height;
    const distance = item => Math.hypot(x - item.point[0], y - item.point[1]);
    const nearest = structures.reduce((best, item) => distance(item) < distance(best) ? item : best);
    if (distance(nearest) < 52) selectStructure(nearest);
  });
  selectStructure(structure);
}

const range = $('breath-range');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const overlays = {
  current: $('diaphragm-current'), guide: $('diaphragm-guide'), muscles: $('muscle-arrows'),
  air: $('air-arrows'), fallback: $('fallback-shape'),
};
let state = breathState(0);
let motion;
let frame;
let dwell;
let raster = null;
let loading = false;
let lastDrawn = -1;
let restingTimer;

function drawSpecimen() {
  if ($('atmung').hidden) return;
  if (raster && state.position !== lastDrawn) {
    raster(state.position);
    lastDrawn = state.position;
  }
  updateOverlay(overlays, state, !raster);
}

async function initializeSpecimen() {
  if (raster || loading) return;
  loading = true;
  try {
    await $('breath-source').decode();
    raster = createRasterRenderer($('breath-canvas'), $('breath-source'));
  } catch {
    raster = null;
  } finally {
    loading = false;
  }
  $('breath-source').hidden = Boolean(raster);
  $('breath-canvas').hidden = !raster;
  $('breath-caption').textContent = raster
    ? 'Funktionsdarstellung · Bewegung zur Beobachtung verstärkt'
    : 'Funktionsschema auf dem Präparat · Bewegung zur Beobachtung verstärkt';
  drawSpecimen();
}

function renderBreath(next) {
  state = next;
  const { position, pressure, flow } = state;
  const moving = Math.abs(flow) > 0.02;
  const phase = position === 0 ? 'Ausgeatmet' : position === 1 ? 'Eingeatmet' : `Atemstellung ${Math.round(position * 100)} von 100`;
  range.value = Math.round(position * 100);
  range.setAttribute('aria-valuetext', phase);
  $('volume-text').textContent = position < .02 ? 'kleiner' : position > .98 ? 'größer' : 'dazwischen';
  $('volume-meter').style.width = `${48 + 48 * position}%`;
  $('pressure-marker').style.left = `${50 + 44 * pressure}%`;
  $('pressure-text').textContent = !moving ? 'gleich dem Außendruck' : pressure < 0 ? 'tiefer als der Außendruck' : 'höher als der Außendruck';
  $('flow-text').textContent = !moving ? 'Kein Luftstrom' : flow > 0 ? 'Luft strömt ein' : 'Luft strömt aus';
  renderChain(moving ? Math.sign(flow) : 0, position);
  drawSpecimen();
}

// Ablaufkette zum sichtbaren Zustand: Während der Bewegung läuft die Kette
// der aktuellen Richtung, in den Endlagen ist der Druck ausgeglichen.
let lastDirection = 0;
let chainKey = '';
function renderChain(direction, position) {
  if (direction) lastDirection = direction;
  const kind = (direction || lastDirection) < 0 ? 'aus' : 'ein';
  const running = direction !== 0;
  const key = `${kind}${running}`;
  if (key !== chainKey) {
    chainKey = key;
    $('chain-title').textContent = kind === 'ein' ? 'Ablauf beim Einatmen' : 'Ablauf beim Ausatmen';
    $('chain').classList.toggle('running', running);
    $('chain').replaceChildren(...chains[kind].map(([title, text]) => {
      const item = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = title;
      item.append(strong, ' ', text);
      return item;
    }));
  }
  $('chain-note').textContent = running
    ? (kind === 'ein' ? 'Einatmung läuft: Erst bewegen sich die Muskeln, dann folgen Druck und Luftstrom.' : 'Ausatmung läuft.')
    : position >= 1 ? 'Eingeatmet: Der Druck ist ausgeglichen, es strömt keine Luft mehr.'
    : position <= 0 ? 'Ausgeatmet: Der Druck ist ausgeglichen. Luft bleibt in der Lunge.'
    : 'Angehalten: Ohne Bewegung gleicht sich der Druck aus, der Luftstrom endet.';
}

function cycleLabel() {
  if (motion) return 'Atembewegung anhalten';
  return reduced.matches ? 'Atemzyklus in Schritten starten' : 'Atemzyklus starten';
}

function stopMotion(message = '') {
  cancelAnimationFrame(frame);
  clearTimeout(dwell);
  clearTimeout(restingTimer);
  motion = null;
  $('cycle').textContent = cycleLabel();
  $('breath-action').textContent = message;
}

function animateTo(target, repeat, start = state.position) {
  const duration = Math.max(850, 2450 * Math.abs(target - start));
  const begins = performance.now();

  function end() {
    renderBreath(breathState(target));
    if (repeat) dwell = setTimeout(() => animateTo(1 - target, true), 850);
    else stopMotion(target ? 'Einatmung beendet. Der Druck ist ausgeglichen.' : 'Ausatmung beendet. Luft bleibt in der Lunge.');
  }

  if (reduced.matches) {
    renderBreath(breathState((start + target) / 2, Math.sign(target - start)));
    dwell = setTimeout(end, 1600);
    return;
  }

  function tick(now) {
    const elapsed = now - begins;
    if (elapsed >= duration) end();
    else {
      renderBreath(travel(start, target, elapsed, duration));
      frame = requestAnimationFrame(tick);
    }
  }
  frame = requestAnimationFrame(tick);
}

function startMotion(target, repeat) {
  stopMotion();
  if (state.position === target) {
    renderBreath(breathState(target));
    $('breath-action').textContent = target ? 'Das Modell ist bereits eingeatmet.' : 'Das Modell ist bereits ausgeatmet.';
    return;
  }
  motion = { target };
  $('cycle').textContent = cycleLabel();
  $('breath-action').textContent = repeat ? 'Der Atemzyklus läuft.' : target ? 'Einatmung läuft.' : 'Ausatmung läuft.';
  animateTo(target, repeat);
}

$('cycle').addEventListener('click', () => {
  if (motion) stopMotion('Modell angehalten. Die Anzeige zeigt den angehaltenen Moment.');
  else startMotion(state.position >= 1 || state.flow < 0 ? 0 : 1, true);
});
$('inhale').addEventListener('click', () => startMotion(1, false));
$('exhale').addEventListener('click', () => startMotion(0, false));
range.addEventListener('input', () => {
  stopMotion();
  const position = Number(range.value) / 100;
  const direction = Math.sign(position - state.position);
  renderBreath(breathState(position, direction));
  restingTimer = setTimeout(() => renderBreath(breathState(state.position)), 820);
});
reduced.addEventListener('change', () => {
  if (motion) stopMotion('Modell angehalten.');
  else $('cycle').textContent = cycleLabel();
});
addEventListener('resize', () => {
  lastDrawn = -1;
  drawSpecimen();
});
$('breath-canvas').addEventListener('webglcontextlost', event => {
  event.preventDefault();
  raster = null;
  lastDrawn = -1;
  $('breath-canvas').hidden = true;
  $('breath-source').hidden = false;
  $('breath-caption').textContent = 'Funktionsschema auf dem Präparat · Bewegung zur Beobachtung verstärkt';
  drawSpecimen();
});
$('breath-canvas').addEventListener('webglcontextrestored', initializeSpecimen);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && motion) stopMotion('Modell angehalten.');
});

function selectLayer(item) {
  layer = item;
  $('pleura-title').textContent = item.name;
  $('pleura-info').textContent = item.text;
  for (const element of $('pleura-layers').children) {
    element.setAttribute('aria-pressed', element.dataset.layer === item.id);
  }
  const highlight = $('pleura-highlight');
  const line = svg('path');
  line.setAttribute('d', 'M543 66 Q498 92 443 125 C446 157 467 179 466 225 C465 254 484 273 482 320 C481 354 470 374 470 410 Q470 455 450 496');
  line.setAttribute('transform', `translate(${item.offset} 0)`);
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', '#0b514d');
  line.setAttribute('stroke-width', '3');
  line.setAttribute('stroke-dasharray', '6 4');
  line.setAttribute('stroke-linecap', 'round');
  highlight.replaceChildren(line);
}

function showCoupling() {
  const move = 34 * Number($('wall-range').value) / 100;
  $('coupling-wall').setAttribute('transform', `translate(${move} 0)`);
  $('coupling-lung').setAttribute('d', `M24 24 Q60 11 ${127 + move} 17 V72 Q66 81 24 65 Q10 44 24 24Z`);
  $('wall-range').setAttribute('aria-valuetext', `Brustwand ${$('wall-range').value} von 100 nach außen bewegt`);
}

for (const item of layers) {
  const element = button(item.name);
  const chip = document.createElement('span');
  chip.className = 'layer-chip';
  chip.style.backgroundColor = item.swatch;
  chip.setAttribute('aria-hidden', 'true');
  element.prepend(chip);
  element.dataset.layer = item.id;
  element.addEventListener('click', () => selectLayer(item));
  $('pleura-layers').append(element);
}
selectLayer(layer);
$('wall-range').addEventListener('input', showCoupling);
showCoupling();

$('learn').addEventListener('click', () => {
  if ($('lesson-nav').hidden) setMenu(true);
  else setMenu(false, true);
});
$('close-learn').addEventListener('click', () => setMenu(false, true));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('lesson-nav').hidden && !$('limits-dialog').open) setMenu(false, true);
});
document.addEventListener('click', event => {
  if (!$('lesson-nav').hidden && !$('lesson-nav').contains(event.target) && !$('learn').contains(event.target)) setMenu(false);
});
$('limits').addEventListener('click', () => $('limits-dialog').showModal());
for (const id of ['previous', 'top-previous']) {
  $(id).addEventListener('click', () => showStation(stations[stationIndex - 1].id));
}
for (const id of ['next', 'top-next']) {
  $(id).addEventListener('click', () => showStation(stations[stationIndex + 1].id));
}
for (const element of document.querySelectorAll('[data-lesson], [data-go]')) {
  element.addEventListener('click', () => showStation(element.dataset.lesson ?? element.dataset.go));
}
$('reset').addEventListener('click', () => {
  const { id } = stations[stationIndex];
  if (id === 'anatomie') {
    labels = false;
    selectStructure(structures[3]);
  } else if (id === 'atmung') {
    stopMotion();
    lastDirection = 0;
    renderBreath(breathState(0));
  } else {
    selectLayer(layers[1]);
    $('wall-range').value = 0;
    showCoupling();
    $('coupling').open = false;
  }
  setMenu(false);
});

// Der Build der Sammlung schreibt Modell-Adressen nur im Skript um.
$('cell-link').href = 'https://hinnerk-1.github.io/zelle/#versuch';

initializeAnatomy();
renderBreath(state);
showStation('anatomie', false);
