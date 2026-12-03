// Respect reduced-motion settings.
const calm = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const dock =
  document.querySelector(".dock");
const icons = [...dock.children];
let pointerX = null;

dock.onpointermove = (e) => {
  pointerX = e.clientX;
};
dock.onpointerleave = () => {
  pointerX = null;
};

function distanceTo(icon) {
  const r =
    icon.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  return Math.abs(pointerX - cx);
}

const GROW = calm ? 0.2 : 0.8;
const scales = icons.map(() => 1);

function update() {
  icons.forEach((icon, i) => {
    let target = 1;
    if (pointerX !== null) {
      const t = Math.max(0,
        1 - distanceTo(icon) / 150);
      target += GROW * t;
    }
    target = scales[i] +
      (target - scales[i]) * 0.18;
    scales[i] = target;
    icon.style.setProperty(
      "--s", target);
  });
  requestAnimationFrame(update);
}
requestAnimationFrame(update);
