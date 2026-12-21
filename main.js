import { cards, layers, sequence, stations, structures } from './src/content.mjs';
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
  $('quiz').open = false;
  showCard(station.card);
  if (id === 'atmung') initializeSpecimen();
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
  $('explore').textContent = item.go === 'pleura' ? 'Schichten untersuchen ›' : 'Bewegung untersuchen ›';
  drawPins();
}

function drawPins() {
  $('labels').setAttribute('aria-pressed', labels);
  const buttons = $('pins').children;
  $('anatomy-leaders').replaceChildren();
  structures.forEach((item, index) => {
    const pin = buttons[index];
    const visible = labels || item === structure;
    pin.setAttribute('aria-pressed', item === structure);
    pin.querySelector('span').hidden = !visible;
    if (!item.pin) return;
    const line = svg('path');
    line.setAttribute('d', `M${item.pin.join(' ')} L${item.point.join(' ')}`);
    line.setAttribute('class', item === structure ? 'anatomy-leader selected' : 'anatomy-leader');
    $('anatomy-leaders').append(line);
  });
}

function initializeAnatomy() {
  for (const item of structures) {
    $('structure-select').add(new Option(item.name, item.id));
    const pin = button('');
    pin.className = 'pin';
    pin.setAttribute('aria-label', item.name);
    const [x, y] = item.pin ?? item.point;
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
  drawSpecimen();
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
  line.setAttribute('d', 'M520 66 Q464 92 428 126 Q428 145 443 180 Q471 257 467 307 Q465 372 451 421 Q439 461 440 499');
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

let cardIndex = 0;
let answers = new Map();

function showCard(index) {
  cardIndex = index;
  $('quiz-count').textContent = `Karte ${index + 1} von ${cards.length}`;
  $('quiz-statement').textContent = cards[index][0];
  $('prev-card').disabled = index === 0;
  $('next-card').disabled = index === cards.length - 1;
  showAnswer();
}

function showAnswer() {
  const [, correct, explanation] = cards[cardIndex];
  const answer = answers.get(cardIndex);
  $('quiz-feedback').textContent = answer === undefined ? '' : `${answer === correct ? 'Richtig.' : 'Überlege noch einmal.'} ${explanation}`;
  for (const element of document.querySelectorAll('[data-answer]')) {
    element.setAttribute('aria-pressed', String(answer) === element.dataset.answer);
  }
}

function changeCard(step) {
  showCard(cardIndex + step);
  $('quiz-statement').setAttribute('tabindex', '-1');
  $('quiz-statement').focus({ preventScroll: true });
}

$('prev-card').addEventListener('click', () => changeCard(-1));
$('next-card').addEventListener('click', () => changeCard(1));
for (const element of document.querySelectorAll('[data-answer]')) {
  element.addEventListener('click', () => {
    answers.set(cardIndex, element.dataset.answer === 'true');
    showAnswer();
  });
}

let sequenceIndex = 0;

function resetSequence() {
  sequenceIndex = 0;
  $('ordered').replaceChildren();
  $('sequence-feedback').textContent = '';
  $('retry-sequence').hidden = true;
  for (const element of $('sequence-choices').children) element.hidden = false;
}

for (const index of [2, 0, 3, 1]) {
  const [id, label] = sequence[index];
  const element = button(label);
  element.addEventListener('click', () => {
    const [expected, , explanation] = sequence[sequenceIndex];
    if (id !== expected) {
      $('sequence-feedback').textContent = sequenceIndex
        ? 'Dieser Schritt folgt später. Was passiert unmittelbar nach dem letzten gewählten Schritt?'
        : 'Beginne mit dem Auslöser. Was bewegt die Brustwand und das Zwerchfell?';
      return;
    }
    const step = document.createElement('li');
    step.textContent = label;
    $('ordered').append(step);
    sequenceIndex++;
    element.hidden = true;
    const complete = sequenceIndex === sequence.length;
    $('sequence-feedback').textContent = `Richtig. ${explanation}${complete ? ' Die Kette ist vollständig.' : ''}`;
    $('retry-sequence').hidden = !complete;
    const next = [...$('sequence-choices').children].find(choice => !choice.hidden);
    (next ?? $('retry-sequence')).focus({ preventScroll: true });
  });
  $('sequence-choices').append(element);
}
$('retry-sequence').addEventListener('click', () => {
  resetSequence();
  $('sequence-choices').firstElementChild.focus({ preventScroll: true });
});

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
  element.addEventListener('click', () => {
    if (element === $('explore') && structure.go === 'pleura') {
      selectLayer(layers.find(item => item.id === structure.id));
    }
    showStation(element.dataset.lesson ?? element.dataset.go);
  });
}
$('reset').addEventListener('click', () => {
  const { id, card } = stations[stationIndex];
  if (id === 'anatomie') {
    labels = false;
    selectStructure(structures[3]);
  } else if (id === 'atmung') {
    stopMotion();
    renderBreath(breathState(0));
    resetSequence();
    $('sequence').open = false;
  } else {
    selectLayer(layers[1]);
    $('wall-range').value = 0;
    showCoupling();
    $('coupling').open = false;
  }
  answers = new Map();
  showCard(card);
  $('quiz').open = false;
  setMenu(false);
});

initializeAnatomy();
renderBreath(state);
showStation('anatomie', false);
