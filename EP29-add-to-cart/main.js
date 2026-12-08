// Design&Code · Add to bag
const $ = (s) =>
  document.querySelector(s);
const $$ = (s) =>
  document.querySelectorAll(s);
const art = $(".art");
const add = $(".add");
const bag = $(".bag");
const badge = $(".count");
const toast = $(".toast");
const live = $("[aria-live]");
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");

// The truth: items in the bag, and
// how many are still on their way
const cart = {
  count: 0, pending: 0 };
function render() {
  const shown =
    cart.count - cart.pending;
  // ?. keeps a partial page working
  badge?.replaceChildren(shown);
  if (badge) badge.dataset.count =
    shown;
}
// Screen readers hear it at once
function say() {
  const { added, total } =
    live.dataset;
  const name = $("h1").textContent;
  live.textContent =
    `${added} ${name}. ` +
    total.replace("{n}", cart.count);
}
// One short "Added" toast, one timer
let hide = 0;
function flash() {
  toast.classList.add("show");
  clearTimeout(hide);
  hide = setTimeout(() =>
    toast.classList.remove("show"),
    1400);
}

// Geometry helpers
function center(el) {
  const r =
    el.getBoundingClientRect();
  return { x: r.left + r.width / 2,
    y: r.top + r.height / 2 };
}
// A point on a quadratic curve
const bez = (a, c, b, t) => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x
      + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y
      + t * t * b.y,
  };
};
// The parcel starts as a round
// product chip, then becomes a box
const TAPE =
  "linear-gradient(#2bb5a9,#2bb5a9)";
const CHIP = { borderRadius: "50%",
  backgroundColor: "#fff",
  backgroundImage: "none",
  color: "#7b3ff2" };
const BOX = { borderRadius: "8px",
  backgroundColor: "#7b3ff2",
  backgroundImage: TAPE,
  color: "#fff" };
const BUMP = [{ scale: 1 },
  { scale: 1.16 }, { scale: 1 }];
function parcel() {
  const el = $("#parcel").content
    .firstElementChild
    .cloneNode(true);
  document.body.append(el);
  return el;
}
// Resizing: land every parcel now
addEventListener("resize", () => {
  for (const el of $$(".parcel")) {
    el.getAnimations()
      .forEach((a) => a.finish());
  }
});

// Add: the cart changes right away,
// then everyone else hears about it
add.addEventListener("click", () => {
  cart.count++;
  render();
  say();
  dispatchEvent(new CustomEvent(
    "cart:add", { detail: {} }));
});

// 1. A curve from the art to the bag
function route(a, b) {
  // the bend stays below the bag
  const c = { y: b.y,
    x: a.x + (b.x - a.x) * 0.2 };
  const frames = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const { x, y } = bez(a, c, b, t);
    frames.push({
      ...(i === 0 && CHIP),
      ...(i === 2 && BOX),
      translate: `${x}px ${y}px`,
      scale: 1 - 0.55 * t,
    });
  }
  return frames;
}

// 2. Fly a parcel along the curve
let flying = 0;
let last = null;
addEventListener("cart:add", (e) => {
  if (calm.matches) return;
  // full sky: land with the last one
  if (flying >= 3) {
    e.detail.flight = last;
    return;
  }
  flying++;
  const el = parcel();
  const anim = el.animate(
    route(center(art), center(bag)),
    { duration: 800,
      easing: "ease-in-out" });
  last = e.detail.flight = anim
    .finished.catch(() => {})
    .then(() => {
      el.remove();
      flying--;
    });
});

// 3. Count on arrival, not on click
addEventListener("cart:add", (e) => {
  const flight = e.detail.flight;
  if (!flight) return flash();
  cart.pending++;
  render();
  flight.then(() => {
    cart.pending--;
    render();
    bag.animate(BUMP, 260);
    flash();
  });
});
