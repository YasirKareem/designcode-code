// Starter: elements and keyframes.
const $ = (s) =>
  document.querySelector(s);
const button = $(".save");
const label = $(".label");
const icon = $(".icon");
const ring = $(".ring");
const check = $(".check");
const EASE =
  "cubic-bezier(.45,0,.25,1)";
const fadeOut = { opacity: [1, 0] };
const fadeIn = { opacity: [0, 1] };

// Reduced motion: same steps, 0ms
const calm = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// element.animate() + .finished
function play(el, frames, time) {
  return el.animate(frames, {
    duration: calm ? 0 : time,
    easing: EASE,
    fill: "forwards",
  }).finished;
}

// 1. Busy: shrink into a circle
button.onclick = async () => {
  button.disabled = true;
  button.ariaBusy = "true";
  play(label, fadeOut, 200);
  await play(button,
    { width: ["220px", "56px"] },
    450);
  // 2. Progress (a timed demo, not
  // a real request)
  play(icon, fadeIn, 200);
  await play(ring,
    { strokeDashoffset: [126, 0] },
    1200);
  // 3. Success: tint, draw the check
  play(button, { backgroundColor:
    ["#1b1d2a", "#17a05d"] }, 300);
  await play(check,
    { strokeDashoffset: [27, 0] },
    400);
  // 4. Settle: back into a pill
  label.textContent = "Saved";
  play(icon, fadeOut, 200);
  await play(button,
    { width: ["56px", "220px"] },
    500);
  await play(label, fadeIn, 250);
  button.ariaBusy = "false";
};
