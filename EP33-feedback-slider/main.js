// Design&Code · Feedback slider
// A demo: nothing is sent or stored.
const $ = (s) =>
  document.querySelector(s);
const card = $(".card");
const rate = $("#rate");
const word = $(".word");
const send = $(".send");
const thanks = $(".thanks");
const label = send.textContent;
const brow = $("#brow");
const eye = $("#eye");
const mouth = $(".mouth");
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
// Very poor … Excellent
const COLORS = ["#f87171",
  "#fb923c", "#facc15", "#a3e635",
  "#34d399"];

// 1. The value, in words
const names = [...rate.list.options]
  .map((o) => o.label);
function say() {
  const v = +rate.value;
  word.textContent = names[v - 1];
  rate.ariaValueText =
    `${names[v - 1]} (${v}/5)`;
}
rate.addEventListener("input", say);
say();

// 2. One number draws the face
function draw(m) {
  const s = (m - 3) / 2;
  const y = 132 - 6 * s;
  const c = 132 + 26 * s;
  mouth.setAttribute("d",
    `M64 ${y} Q100 ${c} 136 ${y}`);
  const a = 68 - 3 * s;
  const b = a + 11 * Math.min(s, 0);
  brow.setAttribute("d",
    `M62 ${a} L86 ${b}`);
  eye.setAttribute("ry",
    8 - 3 * s * s);
  const lo = Math.min(m | 0, 4);
  card.style.setProperty("--mood",
    `color-mix(in oklch,
    ${COLORS[lo]} ${(m - lo) * 100}%,
    ${COLORS[lo - 1]})`);
}

// 3. Ease m toward the value
let m = 3, then = 0, id = 0;
function tick(now) {
  const v = +rate.value;
  // clamp 0…1: no overshoot
  const k = Math.min(1,
    Math.max(0, now - then) / 150);
  m += (v - m) * k;
  then = now;
  if (calm.matches ||
    Math.abs(v - m) < .01) m = v;
  draw(m);
  if (m !== v)
    id = requestAnimationFrame(tick);
}
rate.oninput = () => {
  cancelAnimationFrame(id);
  then = performance.now();
  id = requestAnimationFrame(tick);
};

// 4. Submit, then rate again
send.onclick = (e) => {
  if (e.detail > 1) return;
  const sent =
    card.classList.toggle("sent");
  rate.disabled = sent;
  send.textContent = sent
    ? send.dataset.again : label;
  thanks.textContent = sent
    ? `${thanks.dataset.text} ` +
      rate.ariaValueText : "";
};
