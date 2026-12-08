// Design&Code · Payment success
// A demo: no request, no real card.
const $ = (s) =>
  document.querySelector(s);
const pay = $(".pay");
const ticket = $(".ticket");
const go = $(".go");
const msg = $(".msg");
const fail = $("#fail");
const label = go.textContent;
// Less motion: every phase is 0 ms
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
const ms = (t) =>
  calm.matches ? 0 : t;
const time = () => ({ duration:
  ms(900), easing: "ease-in-out" });
const parts = [...document
  .querySelectorAll("[data-flip]")];
const box = (el) =>
  el.getBoundingClientRect();
// Ended or cancelled: carry on
const done = (run) =>
  run.finished.catch(() => {});

// The state, its message and label
function set(state) {
  pay.dataset.state = state;
  msg.textContent =
    msg.dataset[state] ?? "";
  go.textContent =
    go.dataset[state] ?? label;
  go.ariaDisabled = state === "busy";
}
// Resized mid-flight? Go to the end
// (only if the size really changed)
const size = () =>
  `${innerWidth}x${innerHeight}`;
let last = size();
addEventListener("resize", () => {
  if (size() === last) return;
  last = size();
  document.getAnimations()
    .forEach((a) => a.finish());
});

// 1. FLIP: first, last, invert, play
function flip(change) {
  const first = parts.map(box);
  const h = ticket.offsetHeight;
  change();
  const dh = ticket.offsetHeight - h;
  const runs = parts.map((el, i) => {
    const a = first[i];
    const b = box(el);
    return el.animate({ transform: [
      `translate(${a.x - b.x}px, ` +
      `${a.y - b.y}px) scale(` +
      `${a.width / b.width}, ` +
      `${a.height / b.height})`,
      "none"] }, time());
  });
  // The card prints down
  runs.push(ticket.animate({
    clipPath: [`inset(0 0 ${dh}px` +
      " round 18px)", "inset(0)"] },
    time()));
  return Promise.all(runs.map(done));
}

// 2. Pay: process, then print
let busy = false;
go.onclick = async () => {
  if (busy) return;
  busy = true;
  if (pay.dataset.state === "paid") {
    await done(pay.animate({
      opacity: [1, 0] }, ms(200)));
    ticket.className = "ticket";
    set("idle");
    await done(pay.animate({
      opacity: [0, 1] }, ms(600)));
    busy = false;
    return;
  }
  set("busy");
  await done($(".scan").animate(
    { translate: ["-100%", "250%"] },
    { duration: ms(600),
      iterations: 2 }));
  if (fail.checked) {
    set("fail");
    ticket.animate({ translate:
      [0, "-8px", "8px", 0] },
      ms(300));
  } else {
    await flip(() => ticket
      .classList.add("receipt"));
    // 3. Success: draw the check
    const [ring, tick] =
      $(".check").children;
    tick.animate({ strokeDashoffset:
      [1, 1, 0] }, ms(600));
    await done(ring.animate({
      strokeDashoffset: [1, 0] },
      ms(600)));
    set("paid");
  }
  busy = false;
};
