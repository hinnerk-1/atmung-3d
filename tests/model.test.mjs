import test from 'node:test';
import assert from 'node:assert/strict';
import { breathState, deform, diaphragmEdge, travel } from '../src/model.mjs';

test('Volumenzunahme und -abnahme erzeugen entgegengesetzte Druckunterschiede und Luftströme', () => {
  const inhale = travel(0, 1, 1500, 3000);
  const exhale = travel(1, 0, 1500, 3000);
  assert.ok(inhale.flow > 0 && inhale.pressure < 0);
  assert.ok(exhale.flow < 0 && exhale.pressure > 0);
  assert.ok(Math.abs(inhale.position - exhale.position) < 1e-8);
});

test('Druck und Luftstrom sind an beiden Endlagen und im ruhenden Modell null', () => {
  for (const [position, direction] of [[0, -1], [1, 1], [.5, 0]]) {
    assert.deepEqual(breathState(position, direction), { position, pressure: 0, flow: 0 });
  }
  assert.equal(travel(0, 1, 9000, 3000).flow, 0);
  assert.equal(travel(1, 0, 3000, 3000).pressure, 0);
});

test('Hals, oberer Brustkorb, sichtbare obere Wirbelsäule und Bildränder bleiben fixiert', () => {
  for (const point of [[418, 50], [245, 100], [610, 100], [420, 324], [120, 400], [720, 400], [325, 557]]) {
    assert.deepEqual(deform(...point, 1), point);
  }
});

test('Rippen bewegen sich nach oben und außen, beide Lungenbasen und die Leber sinken', () => {
  for (const [x, outward] of [[237, -1], [600, 1]]) {
    const [nextX, nextY] = deform(x, 380, 1);
    assert.ok(outward * (nextX - x) > 10);
    assert.ok(nextY < 380);
  }
  for (const [x, y] of [[340, 365], [500, 377], [335, 453]]) assert.ok(deform(x, y, 1)[1] > y + 15);
});

test('Das Zwerchfell hat zwei Kuppeln mit flacherer Mitte, rechts anatomisch höher', () => {
  const peaks = diaphragmEdge.filter(([, y], i) => i && i < diaphragmEdge.length - 1 && y < diaphragmEdge[i - 1][1] && y < diaphragmEdge[i + 1][1]);
  assert.equal(peaks.length, 2);
  const [right, left] = peaks;
  assert.ok(right[0] < 420 && left[0] > 420);
  assert.ok(right[1] < left[1]);
  assert.ok(diaphragmEdge[7][1] > left[1] + 5);
});

test('Kuppeln sinken und flachen ab, die rechte anatomische Kuppel bleibt höher', () => {
  const right = deform(...diaphragmEdge[4], 1);
  const left = deform(...diaphragmEdge[9], 1);
  const middle = deform(...diaphragmEdge[7], 1);
  assert.ok(right[1] > 401 && left[1] > 405);
  assert.ok(right[1] < left[1] && left[1] < middle[1]);
  assert.ok(deform(...diaphragmEdge[0], 1)[1] - right[1] < diaphragmEdge[0][1] - diaphragmEdge[4][1]);
});

test('Die gerasterte Verformung faltet keine Dreiecke um', () => {
  for (let step = 0; step <= 100; step++) {
    const position = step / 100;
    const dx = 840 / 112;
    const dy = 560 / 96;
    const signedArea = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let row = 0; row < 96; row++) {
      for (let column = 0; column < 112; column++) {
        const x = column * dx;
        const y = row * dy;
        const a = deform(x, y, position);
        const b = deform(x + dx, y, position);
        const c = deform(x, y + dy, position);
        const d = deform(x + dx, y + dy, position);
        assert.ok(signedArea(a, b, c) > 0);
        assert.ok(signedArea(b, d, c) > 0);
      }
    }
  }
});
