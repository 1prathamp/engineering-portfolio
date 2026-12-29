// Turns the wing picture into a 3D model that visitors can turn and zoom.
//
//   <figure class="viewer" data-stl="geometry/wing.stl"><img ...></figure>
//
// The STL file comes from the project's repository, like the files in files.js.
// If it can't be loaded, the picture stays.
// Triangles are painted from back to front, which is enough for a simple shape like this wing.
const figure = document.querySelector('.viewer');
const start = { turn: 0.8, tilt: 0.35, zoom: 1, x: 0, y: 0 };
const view = { ...start };
const middle = [0.5, 0.035, 0];
const distance = 12; // from the eye to the wing, in meters

// Dimension lines in meters: from, to, the points on the wing they measure,
// and where the text goes if there is no room on the line.
const dimensions = [
  { text: '6 m span', line: [[-0.6, 0, -3], [-0.6, 0, 3]], wing: [[0, 0, -3], [0, 0, 3]] },
  { text: '1 m chord', line: [[0, -0.25, 3], [1, -0.25, 3]], wing: [[0, 0, 3], [1, 0, 3]], label: [0.5, -0.75, 3] },
  { text: '0.12 m thick', line: [[0.3, 0.0976, 3], [0.3, -0.0226, 3]], label: [0.3, 0.75, 3] },
];

let triangles, canvas, pen, width, height, waiting;

// Load the model only when the visitor gets near it.
new IntersectionObserver((entries, observer) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  observer.disconnect();
  load().catch((error) => console.error('The 3D wing could not be loaded.', error));
}, { rootMargin: '300px' }).observe(figure);

async function load() {
  const response = await fetch(document.body.dataset.files + figure.dataset.stl);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  triangles = readStl(await response.arrayBuffer());
  build();
}

// A binary STL has an 80 byte header, the number of triangles, then 50 bytes for each one.
function readStl(buffer) {
  const data = new DataView(buffer);
  const count = data.getUint32(80, true);
  if (buffer.byteLength !== 84 + 50 * count) throw new Error('Not a binary STL file');
  const list = [];
  for (let i = 0; i < count; i++) {
    const corners = [0, 1, 2].map((c) => [0, 4, 8].map((n) => data.getFloat32(84 + 50 * i + 12 + 12 * c + n, true)));
    const [a, b, c] = corners;
    const u = b.map((n, k) => n - a[k]);
    const v = c.map((n, k) => n - a[k]);
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...normal);
    if (length) list.push({ corners, normal: normal.map((n) => n / length) });
  }
  return list;
}

function build() {
  canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '3D model of the wing: 6 m span, 1 m chord, 0.12 m thick. Arrow keys turn it, plus and minus zoom, 0 resets.');
  pen = canvas.getContext('2d');

  const buttons = document.createElement('div');
  for (const [text, label, action] of [
    ['+', 'Zoom in', () => zoom(1.4)],
    ['−', 'Zoom out', () => zoom(1 / 1.4)],
    ['Reset', 'Reset the view', reset],
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', action);
    buttons.append(button);
  }
  figure.querySelector('img').replaceWith(canvas, buttons);
  figure.querySelector('figcaption').hidden = false;

  listen();
  new ResizeObserver(() => {
    const sharp = Math.min(devicePixelRatio, 3);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    draw();
  }).observe(canvas);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
}

function listen() {
  const fingers = new Map();
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const place = (event) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left - width / 2, y: event.clientY - box.top - height / 2 };
  };

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    if (fingers.size < 2) fingers.set(event.pointerId, place(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const now = place(event);
    if (fingers.size === 2) { // two fingers: pinch to zoom, move together to slide
      const before = spread();
      fingers.set(event.pointerId, now);
      const after = spread();
      view.x += after.x - before.x;
      view.y += after.y - before.y;
      zoom(after.gap / Math.max(before.gap, 1), after);
    } else {
      fingers.set(event.pointerId, now);
      if (event.shiftKey) {
        view.x += now.x - last.x;
        view.y += now.y - last.y;
        redraw();
      } else turn((now.x - last.x) * 0.008, (now.y - last.y) * 0.008);
    }
  });
  for (const name of ['pointerup', 'pointercancel']) {
    canvas.addEventListener(name, (event) => fingers.delete(event.pointerId));
  }

  // The wheel zooms only after a click on the wing, so it doesn't trap people scrolling past.
  canvas.addEventListener('wheel', (event) => {
    if (document.activeElement !== canvas && !event.ctrlKey) return;
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode ? 30 : 1);
    zoom(Math.exp(-pixels * (event.ctrlKey ? 0.01 : 0.0015)), place(event));
  }, { passive: false });

  const keys = {
    ArrowLeft: () => turn(-0.1, 0), ArrowRight: () => turn(0.1, 0),
    ArrowUp: () => turn(0, -0.1), ArrowDown: () => turn(0, 0.1),
    '+': () => zoom(1.2), '=': () => zoom(1.2), '-': () => zoom(1 / 1.2), 0: reset,
  };
  canvas.addEventListener('keydown', (event) => {
    if (!keys[event.key] || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    keys[event.key]();
  });
}

function turn(sideways, up) {
  view.turn += sideways;
  view.tilt = Math.max(-1.57, Math.min(1.57, view.tilt + up));
  redraw();
}

// Zooms around a point, so what is under the mouse or the fingers stays there.
function zoom(amount, point = { x: 0, y: 0 }) {
  const next = Math.max(0.6, Math.min(12, view.zoom * amount));
  const change = next / view.zoom;
  view.x = point.x + (view.x - point.x) * change;
  view.y = point.y + (view.y - point.y) * change;
  view.zoom = next;
  redraw();
}

function reset() {
  Object.assign(view, start);
  redraw();
}

function redraw() {
  // Don't let the wing get dragged out of sight.
  view.x = Math.max(-width * view.zoom / 2, Math.min(width * view.zoom / 2, view.x));
  view.y = Math.max(-height * view.zoom / 2, Math.min(height * view.zoom / 2, view.y));
  waiting ||= requestAnimationFrame(draw);
}

function draw() {
  waiting = 0;
  if (!width) return; // the section is folded up
  const [sinTurn, cosTurn, sinTilt, cosTilt] = [Math.sin(view.turn), Math.cos(view.turn), Math.sin(view.tilt), Math.cos(view.tilt)];
  const rotate = ([x, y, z]) => {
    const across = cosTurn * x + sinTurn * z;
    const near = cosTurn * z - sinTurn * x;
    return [across, cosTilt * y - sinTilt * near, sinTilt * y + cosTilt * near];
  };
  const size = Math.min(width / 7, height / 3.2) * view.zoom;
  const project = (point) => {
    const [x, y, near] = rotate(point.map((n, k) => n - middle[k]));
    const scale = size * distance / (distance - near);
    return [width / 2 + view.x + x * scale, height / 2 + view.y - y * scale, near];
  };

  pen.clearRect(0, 0, width, height);
  pen.lineJoin = 'round';
  pen.lineWidth = 0.7;
  const visible = [];
  for (const { corners, normal } of triangles) {
    const [a, b, c] = corners.map(project);
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0) continue; // faces away
    const [x, y, near] = rotate(normal);
    const light = Math.max(0, -0.35 * x + 0.75 * y + 0.55 * near);
    visible.push({ a, b, c, light, depth: a[2] + b[2] + c[2] });
  }
  visible.sort((one, two) => one.depth - two.depth);
  for (const { a, b, c, light } of visible) {
    pen.fillStyle = pen.strokeStyle = `hsl(228 ${28 - 8 * light}% ${36 + 44 * light}%)`;
    pen.beginPath();
    pen.moveTo(a[0], a[1]);
    pen.lineTo(b[0], b[1]);
    pen.lineTo(c[0], c[1]);
    pen.closePath();
    pen.fill();
    pen.stroke(); // hides the thin gaps between triangles
  }

  const style = getComputedStyle(figure);
  const ink = style.color;
  const paper = getComputedStyle(document.body).backgroundColor;
  pen.font = `600 15px ${style.fontFamily}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const labels = [];
  for (const { text, line, wing, label } of dimensions) {
    const [from, to] = line.map(project);
    pen.strokeStyle = ink;
    pen.lineWidth = 1;
    if (wing) wing.map(project).forEach((point, k) => stroke(point, [from, to][k]));
    pen.strokeStyle = style.getPropertyValue('--accent');
    pen.lineWidth = 2.5;
    stroke(from, to);
    pen.lineWidth = 1;
    const center = line[0].map((n, k) => (n + line[1][k]) / 2);
    if (label) {
      pen.strokeStyle = ink;
      stroke(project(center), project(label));
    }
    labels.push([text, project(label || center)]);
  }
  for (const [text, [x, y]] of labels) {
    pen.strokeStyle = paper; // an outline keeps the text readable on top of the wing
    pen.lineWidth = 7;
    pen.strokeText(text, x, y);
    pen.fillStyle = ink;
    pen.fillText(text, x, y);
  }
}

function stroke(from, to) {
  pen.beginPath();
  pen.moveTo(from[0], from[1]);
  pen.lineTo(to[0], to[1]);
  pen.stroke();
}
