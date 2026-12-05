// Starter: the two parts we use.
// (?. because the handle is added
// to the page during the lesson.)
const compare =
  document.querySelector(".compare");
const handle =
  compare?.querySelector(".handle");

function setPos(pct) {
  const p = Math.min(100,
    Math.max(0, pct));
  compare.style.setProperty(
    "--pos", `${p}%`);
  handle.ariaValueNow =
    Math.round(p);
}

handle.onkeydown = (e) => {
  const step = { ArrowLeft: -5,
    ArrowRight: 5 }[e.key];
  if (!step) return;
  e.preventDefault();
  const now = +handle.ariaValueNow;
  setPos(now + step);
};

function setFromX(x) {
  const r =
    compare.getBoundingClientRect();
  const pct = (x - r.left) / r.width;
  setPos(pct * 100);
}

let dragging = false;

handle.onpointerdown = (e) => {
  dragging = true;
  handle.setPointerCapture(
    e.pointerId);
};
handle.onpointermove = (e) => {
  if (dragging) setFromX(e.clientX);
};
handle.onpointerup = () => {
  dragging = false;
};
