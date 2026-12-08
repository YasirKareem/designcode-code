// Starter: SVG helpers
const NS =
  "http://www.w3.org/2000/svg";
const $ = (s) =>
  document.querySelector(s);

function add(parent, tag, attrs) {
  const el = document
    .createElementNS(NS, tag);
  for (const k in attrs)
    el.setAttribute(k, attrs[k]);
  return parent.appendChild(el);
}

// rx, ry, tilt, speed (rad/s), a0
const ORBITS = [
  { rx: 250, ry: 46, tilt: -18,
    speed: .5, a0: 2, c: "violet" },
  { rx: 272, ry: 60, tilt: 24,
    speed: .3, a0: 4.6, c: "cyan" },
  { rx: 200, ry: 36, tilt: -62,
    speed: .8, a0: 1.45, c: "gold" },
];
for (const o of ORBITS) {
  const g = { class: o.c,
    transform: `rotate(${o.tilt})` };
  o.back = add($(".back"), "g", g);
  o.front = add($(".front"), "g", g);
  const r = { rx: o.rx, ry: o.ry };
  add(o.back, "ellipse", r);
  add(o.front, "ellipse", r);
  o.dot = add(o.back, "circle",
    { class: "dot", r: 9 });
}
const halo = $(".halo");
function draw(t) {
  halo.style.opacity =
    .8 + .2 * Math.sin(t * 1.4);
  for (const o of ORBITS) {
    const a = o.a0 + o.speed * t;
    const y = o.ry * Math.sin(a);
    o.dot.setAttribute("cx",
      o.rx * Math.cos(a));
    o.dot.setAttribute("cy", y);
    // Near half (y > 0): in front
    const layer = y > 0
      ? o.front : o.back;
    if (o.dot.parentNode !== layer)
      layer.append(o.dot);
    o.dot.setAttribute("r",
      9 + 3 * Math.sin(a));
  }
}
draw(0);

// Time counts only while playing
let time = 0, last = null, raf = 0;
function frame(now) {
  const dt = now - (last ?? now);
  time += Math.min(dt, 50) / 1000;
  last = now;
  draw(time);
  raf = requestAnimationFrame(frame);
}
function play(on) {
  cancelAnimationFrame(raf);
  last = null;
  raf = on ?
    requestAnimationFrame(frame) : 0;
  $(".play").dataset.playing = on;
}
$(".play").onclick =
  () => play(!raf);
document.onvisibilitychange =
  () => (last = null);
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
calm.onchange = (e) =>
  play(!e.matches);
play(!calm.matches);
