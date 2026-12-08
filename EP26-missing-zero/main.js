// Design&Code · 404 Lost signal
// Where "Back to Home" leads:
const HOME_URL = "/";

const $ = (s) =>
  document.querySelector(s);
const sign = $(".sign");
const zero = $(".zero");
const scanner = $(".scanner");
const lens = $(".lens");
const dial = $(".dial");
const pulse = $(".pulse");
const glint = $(".glint");
const reticle = $(".reticle");
const body = document.body;
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");

$(".home").href = HOME_URL;
document.documentElement
  .classList.add("js");

// SVG units: the empty slot, where
// the scanner starts, its curve
const SLOT = { x: 320, y: 120 };
const FROM = { x: 780, y: 380 };
const BEND = { x: 640, y: -80 };
// The timeline, in ms
const T = { enter: 700, dock: 1800,
  scan: 2700, lock: 3100 };
const END = T.lock + 600;

const clamp = (v) =>
  Math.min(1, Math.max(0, v));
const span = (t, a, b) =>
  clamp((t - a) / (b - a));
const ease = (p) => 1 - (1 - p) ** 3;
const curve = (a, b, c, p) =>
  (1 - p) ** 2 * a +
  2 * (1 - p) * p * b + p * p * c;
const move = (el, x, y, deg = 0) =>
  el.setAttribute("transform",
    `translate(${x} ${y})` +
    ` rotate(${deg})`);
const turn = (el, deg) =>
  move(el, 0, 0, deg);

// A screen point as an offset
// inside the 0 (at most 56 units)
function toSlot(x, y) {
  const m = sign.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = new DOMPoint(x, y)
    .matrixTransform(m.inverse());
  const dx = p.x - SLOT.x;
  const dy = p.y - SLOT.y;
  const d = Math.hypot(dx, dy) || 1;
  const r = 56 * clamp(d / 300);
  return { x: (dx / d) * r,
    y: (dy / d) * r };
}
function state(name) {
  if (body.dataset.state === name)
    return;
  body.dataset.state = name;
  if (name === "found")
    body.dataset.ready = "";
}

// Each layer draws itself at time t
const layers = [];
let start = null;
let last = 0;
let goal = { x: 0, y: 0 };
const aim = { x: 0, y: 0 };

function frame(now) {
  start ??= now;
  const dt = now - last;
  last = now;
  const t = calm.matches
    ? END : now - start;
  layers.forEach((draw) =>
    draw(t, dt));
  requestAnimationFrame(frame);
}
function play() {
  start = null;
  state("missing");
  // ?. keeps a partial page working
  zero?.style.setProperty(
    "--draw", 1);
}

// Where the lens should look
const look = (x, y) =>
  (goal = toSlot(x, y));
// Touch: look where the finger lands
addEventListener("pointerdown",
  (e) => look(e.clientX, e.clientY));
document.documentElement
  .addEventListener("pointerleave",
    (e) => e.pointerType !== "touch"
      && (goal = { x: 0, y: 0 }));
// Keyboard: look at the focus
addEventListener("focusin", (e) => {
  const r = e.target
    .getBoundingClientRect?.();
  if (r) look(r.x + r.width / 2,
    r.y);
});
// One expanding ring, s = 0..1
function ping(s) {
  pulse.setAttribute("r",
    99 + 60 * s);
  pulse.style.opacity =
    s > 0 && s < 1 ? 1 - s : 0;
}
// A short arc on the 0 that faces
// the pointer
function glow(on) {
  const deg = Math.atan2(aim.y,
    aim.x) * (180 / Math.PI);
  turn(glint, deg);
  glint.style.opacity = on *
    Math.hypot(aim.x, aim.y) / 56;
}

// 1. Fly in along a curve
layers.push(function travel(t) {
  const p = ease(span(t,
    T.enter, T.dock));
  scanner.style.opacity =
    span(t, T.enter, T.enter + 300);
  move(scanner,
    curve(FROM.x, BEND.x, SLOT.x, p),
    curve(FROM.y, BEND.y, SLOT.y, p),
    (1 - p) * -270);
});

// 2. Sweep, then lock in as 0
layers.push(function scan(t) {
  const s = span(t, T.dock, T.scan);
  const l = ease(span(t,
    T.scan, T.lock));
  turn(dial, s * 540);
  ping(s);
  dial.style.opacity = s && 1 - l;
  lens.style.opacity = 1 - l;
  zero.style.setProperty(
    "--draw", 1 - l);
  if (s) state(l < 1 ? "scanning"
    : "found");
});

// 3. The lens follows you
addEventListener("pointermove",
  (e) => look(e.clientX, e.clientY));
layers.push(function follow(t, dt) {
  const k = 1 - Math.exp(-dt / 90);
  aim.x += (goal.x - aim.x) * k;
  aim.y += (goal.y - aim.y) * k;
  const on = span(t, T.lock, END);
  move(reticle, aim.x * on,
    aim.y * on);
  glow(on);
});
$(".again").onclick = play;

play();
requestAnimationFrame(frame);
