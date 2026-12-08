// Design&Code · Lost connection
const $ = (s) =>
  document.querySelector(s);
const rig = $(".rig");
const plug = $(".plug");
const left = $(".cable.left");
const flow = $(".flow");
const halo = $(".halo");
const spark = $(".spark");
const live = $(".sr");
const body = document.body;
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
document.documentElement
  .classList.add("js");

// SVG units: where the plug rests,
// the socket's mouth, snap distance
const HOME = { x: 250, y: 190 };
const MOUTH = { x: 414, y: 170 };
const SNAP = 40;

const pos = { ...HOME };
let grab = { x: 0, y: 0 };
let held = false;
let moved = false;
let connected = false;
let since = -1e9;
let now = 0;

const clamp = (v, a, b) =>
  Math.min(b, Math.max(a, v));
const dist = (a, b) =>
  Math.hypot(a.x - b.x, a.y - b.y);
// A screen point in SVG units
const toSvg = (e) =>
  new DOMPoint(e.clientX, e.clientY)
    .matrixTransform(rig
      .getScreenCTM().inverse());
// Where the pointer grabbed the plug
const offset = (p) => ({
  x: p.x - pos.x,
  y: p.y - pos.y,
});
// A hand puts the plug somewhere
function moveTo(x, y) {
  pos.x = clamp(x, 80, 600);
  pos.y = clamp(y, 90, 255);
  held = moved = true;
}

// The wall cable ends at the plug
function cable(x, y) {
  const bx = x - 78;
  return `M-60 230C60 250 ${bx - 80}`
    + ` ${y + 30} ${bx} ${y}`;
}
function draw() {
  // ?. keeps a partial page working
  plug?.setAttribute("transform",
    `translate(${pos.x} ${pos.y})`);
  const d = cable(pos.x, pos.y);
  left.setAttribute("d", d);
  flow.setAttribute("d", d);
}
// The spark and the flowing current
function burst(age) {
  const p = clamp(age / 500, 0, 1);
  const done =
    calm.matches || p >= 1;
  spark.setAttribute("r",
    12 + 40 * p);
  spark.style.opacity =
    done ? 0 : 1 - p;
  flow.style.opacity = connected
    ? 0.9 : 0;
  flow.style.strokeDashoffset =
    calm.matches ? 0 : -age * 0.05;
}

function connect() {
  if (connected) return;
  connected = true;
  held = false;
  since = now;
  body.dataset.state = "connected";
  live.textContent =
    live.dataset.on;
}
function unplug() {
  if (!connected) return;
  connected = false;
  moved = false;
  body.dataset.state = "idle";
  live.textContent =
    live.dataset.off;
}
const toggle = () =>
  connected ? unplug() : connect();
$(".action").onclick = toggle;

// The real network, for honesty
function showNet() {
  body.dataset.net = navigator.onLine
    ? "online" : "offline";
}

// Each frame: ease home or into the
// socket unless a hand holds it
const layers = [];
let last = 0;
function frame(t) {
  const dt = t - last;
  last = now = t;
  if (!held) {
    const to =
      connected ? MOUTH : HOME;
    const k = calm.matches ? 1
      : 1 - Math.exp(-dt / 90);
    pos.x += (to.x - pos.x) * k;
    pos.y += (to.y - pos.y) * k;
  }
  layers.forEach((f) => f());
  draw();
  burst(t - since);
  requestAnimationFrame(frame);
}
// Let go: it springs home (or snaps)
for (const type of ["pointerup",
  "pointercancel", "blur"]) {
  plug?.addEventListener(type,
    () => (held = false));
}
const KEYS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

// 1. Drag: the plug follows you
plug?.addEventListener(
  "pointerdown", (e) => {
    if (connected) return;
    held = true;
    plug.setPointerCapture(
      e.pointerId);
    grab = offset(toSvg(e));
  });
plug?.addEventListener(
  "pointermove", (e) => {
    if (!plug.hasPointerCapture(
      e.pointerId)) return;
    const p = toSvg(e);
    moveTo(p.x - grab.x,
      p.y - grab.y);
  });

// 2. Close enough? Snap it in
layers.push(function snap() {
  const d = dist(pos, MOUTH);
  const near = clamp(
    1 - (d - SNAP) / 120, 0, 1);
  halo.style.opacity =
    connected ? 0 : near * 0.8;
  if (moved && d < SNAP) connect();
  if (!held) moved = false;
});

// 3. Keys move it, Enter plugs in
plug?.addEventListener("keydown",
  (e) => {
    const k = KEYS[e.key];
    if (k && !connected) {
      const n = e.shiftKey ? 6 : 24;
      moveTo(pos.x + k[0] * n,
        pos.y + k[1] * n);
    } else if (e.key === "Enter"
      || e.key === " ") {
      if (!e.repeat) toggle();
    } else return;
    e.preventDefault();
  });
addEventListener("online", showNet);
addEventListener("offline", showNet);

showNet();
requestAnimationFrame(frame);
