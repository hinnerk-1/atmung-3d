import { deform, diaphragmEdge, displacement } from './model.mjs';

const WIDTH = 840;
const HEIGHT = 560;

function shader(gl, type, source) {
  const compiled = gl.createShader(type);
  gl.shaderSource(compiled, source);
  gl.compileShader(compiled);
  if (!gl.getShaderParameter(compiled, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(compiled));
  return compiled;
}

function prepareMesh(gl, program) {
  const columns = 112;
  const rows = 96;
  const vertices = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const x = WIDTH * column / columns;
      const y = HEIGHT * row / rows;
      const [dx, dy] = displacement(x, y);
      vertices.push(x, y, dx, dy);
      if (row === rows || column === columns) continue;
      const top = row * (columns + 1) + column;
      const bottom = top + columns + 1;
      indices.push(top, top + 1, bottom, top + 1, bottom + 1, bottom);
    }
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const [name, offset] of [['point', 0], ['shift', 8]]) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 16, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return indices.length;
}

// Zeichenfläche an Anzeigegröße und Pixeldichte anpassen, höchstens Bildgröße.
function fitCanvas(gl, canvas, source) {
  const shown = canvas.clientWidth || source.clientWidth;
  const width = Math.min(source.naturalWidth, Math.round(shown * devicePixelRatio)) || source.naturalWidth;
  if (canvas.width === width) return;
  canvas.width = width;
  canvas.height = Math.round(width * HEIGHT / WIDTH);
  gl.viewport(0, 0, canvas.width, canvas.height);
}

export function createRasterRenderer(canvas, source) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, `
    attribute vec2 point;
    attribute vec2 shift;
    uniform float position;
    varying vec2 uv;
    void main() {
      vec2 size = vec2(840.0, 560.0);
      uv = point / size;
      vec2 p = (point + position * shift) / size;
      gl_Position = vec4(2.0 * p.x - 1.0, 1.0 - 2.0 * p.y, 0.0, 1.0);
    }
  `));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D specimen;
    varying vec2 uv;
    void main() {
      gl_FragColor = texture2D(specimen, uv);
    }
  `));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const indexCount = prepareMesh(gl, program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const position = gl.getUniformLocation(program, 'position');
  return (value) => {
    fitCanvas(gl, canvas, source);
    gl.uniform1f(position, value);
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
  };
}

function curve(points, position) {
  const deformed = points.map(([x, y]) => deform(x, y, position));
  const path = deformed.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);
  if (path.length < 3) return `M${path.join(' L')}`;
  // Quadratische Segmente mit gemeinsamen Tangenten an den Verbindungspunkten.
  let line = `M${path[0]}`;
  for (let i = 1; i < path.length - 1; i++) {
    const [x, y] = deformed[i];
    const [nextX, nextY] = deformed[i + 1];
    line += ` Q${path[i]} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
  }
  return `${line} T${path.at(-1)}`;
}

const lungContours = [
  [[390, 203], [392, 143], [370, 119], [324, 127], [280, 164], [252, 248],
    [242, 332], [250, 402], [258, 419], [297, 371], [347, 363], [380, 359], [403, 341], [406, 260], [390, 203]],
  [[449, 203], [447, 147], [469, 118], [520, 134], [572, 194], [592, 275],
    [594, 365], [585, 417], [574, 422], [540, 392], [504, 377], [462, 382], [438, 346], [436, 263], [449, 203]],
];
const chestContours = [
  [[278, 177], [257, 211], [237, 276], [225, 344], [234, 419], [247, 480]],
  [[561, 177], [583, 211], [604, 276], [615, 344], [605, 419], [594, 480]],
];
const airflowPaths = [
  [[419, 46], [419, 108], [419, 191]],
  [[409, 207], [390, 230], [341, 241]],
  [[430, 207], [455, 234], [499, 253]],
];

export function updateOverlay(elements, state, fallback) {
  const { position, flow } = state;
  elements.current.setAttribute('d', curve(diaphragmEdge, position));
  elements.guide.setAttribute('d', curve(diaphragmEdge, 0));
  elements.guide.toggleAttribute('hidden', position < 0.03);
  elements.fallback.toggleAttribute('hidden', !fallback);
  if (fallback) {
    elements.fallback.innerHTML = lungContours.map(points =>
      `<path d="${curve(points, position)}Z" fill="#bb716049" stroke="#883b32" stroke-width="3"/>`
    ).join('') + chestContours.map(points =>
      `<path d="${curve(points, position)}" fill="none" stroke="#6b5441" stroke-width="4"/>`
    ).join('');
  }

  const showFlow = Math.abs(flow) > 0.02;
  elements.air.toggleAttribute('hidden', !showFlow);
  elements.muscles.toggleAttribute('hidden', !showFlow);
  if (!showFlow) return;

  const air = flow > 0 ? airflowPaths : airflowPaths.map(points => [...points].reverse());
  elements.air.innerHTML = air.map(points => {
    const d = curve(points, position);
    return `<path d="${d}" stroke="#fffaf4" stroke-width="8"/><path d="${d}" stroke="#146488" stroke-width="4.5" marker-end="url(#air-head)"/>`;
  }).join('');

  const musclePaths = [
    [[220, 372], [194, 357]],
    [[620, 372], [646, 357]],
    [[339, 411], [339, 444]],
    [[500, 420], [500, 453]],
  ];
  elements.muscles.innerHTML = musclePaths.map(points => {
    const order = flow > 0 ? points : [...points].reverse();
    return `<path d="${curve(order, position)}"/>`;
  }).join('');
}
