// Starter: the SVG and two helpers.
const svg =
  document.querySelector("svg");
const $ = (id) =>
  document.getElementById(id);
const pos = (c) => [
  c.cx.baseVal.value,
  c.cy.baseVal.value,
];
const calm = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const handles =
  svg.querySelectorAll(".handle");
let active = null;

function toSvg(e) {
  const p = new DOMPoint(
    e.clientX, e.clientY);
  return p.matrixTransform(
    svg.getScreenCTM().inverse());
}

svg.onpointerdown = (e) => {
  if (!e.target.matches(".handle"))
    return;
  active = e.target;
  active.setPointerCapture(
    e.pointerId);
};
svg.onpointerup = () => {
  active = null;
};

svg.addEventListener(
  "pointermove", (e) => {
    if (!active) return;
    const p = toSvg(e);
    active.setAttribute("cx", p.x);
    active.setAttribute("cy", p.y);
  });

function draw() {
  const [x1, y1] = pos(handles[0]);
  const [x2, y2] = pos(handles[1]);
  $("curve").setAttribute("d",
    `M80 360 C${x1} ${y1}, ` +
    `${x2} ${y2}, 640 360`);
  $("g1").setAttribute("d",
    `M80 360 L${x1} ${y1}`);
  $("g2").setAttribute("d",
    `M640 360 L${x2} ${y2}`);
}
svg.addEventListener(
  "pointermove", draw);

function tick(t) {
  const curve = $("curve");
  const len = curve.getTotalLength();
  const s = calm ? 0.5
    : 0.5 - Math.cos(t / 700) / 2;
  const p =
    curve.getPointAtLength(s * len);
  $("dot").setAttribute("cx", p.x);
  $("dot").setAttribute("cy", p.y);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
