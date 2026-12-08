// Design&Code · Newsletter
const $ = (s) =>
  document.querySelector(s);
const card = $(".card");
const send = $(".form button");
const email = $("#email");
const env = $(".env");
const flap = $(".flap");
const hint = $("#hint");
const again = $(".again");
const live = $("[aria-live]");
const msg = card.dataset;
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");

// One place sets the state: CSS
// reads it, screen readers hear it
let state = "idle";
function set(next, say = "") {
  say = say.replace(/\s+/g, " ");
  state = next;
  card.dataset.state = next;
  const bad = next === "invalid";
  hint.textContent = bad ? say : "";
  email.ariaInvalid = bad || null;
  live.textContent = say;
  // focus follows: fix it, or go on
  if (bad) email.focus();
  if (next === "success") {
    again.focus();
  }
}
// A box, measured from the envelope
function box(el) {
  const a =
    el.getBoundingClientRect();
  const b =
    env.getBoundingClientRect();
  return { x: a.left - b.left,
    y: a.top - b.top,
    w: a.width, h: a.height };
}
// A letter laid exactly over the
// field; its text is never HTML
function letter(field) {
  const el =
    document.createElement("div");
  el.className = "letter";
  const to =
    document.createElement("p");
  to.textContent = field.value;
  el.append(to);
  env.append(el);
  const f = box(field);
  Object.assign(el.style, {
    left: `${f.x + f.w / 2}px`,
    top: `${f.y + f.h / 2}px`,
    width: `${f.w}px`,
    height: `${f.h}px` });
  return el;
}
// One animation; less motion = 0 ms
const play = (el, to, ms, o) =>
  el.animate(to, {
    duration: calm.matches ? 0 : ms,
    easing: "ease-in-out",
    fill: "forwards",
    ...o,
  }).finished;
// Fixing the address clears errors
email?.addEventListener("input",
  () => state === "invalid" &&
    set("idle"));

// 1. Page, fold, curve, drop, seal
const FOLD = [{ zIndex: -1 },
  { rotate: "x 180deg", zIndex: 1,
    background: "#f3effe" }];
async function deliver(el) {
  await play(el, { width: "128px",
    height: "152px", fontSize: "9px",
    rotate: "-4deg" }, 700);
  await play(el, FOLD, 700,
    { pseudoElement: "::after" });
  // up first, then across: a curve
  play(el, { left: "84px",
    rotate: "0deg" }, 800,
    { easing: "ease-in" });
  await play(el, { top: "-34px" },
    800, { easing: "ease-out" });
  el.style.zIndex = 2; // in pocket
  await play(el, { top: "90px" },
    500, { easing: "ease-in" });
  await play(flap,
    { rotate: "x 90deg" }, 400);
  flap.style.zIndex = 4; // on top
  await play(flap,
    { rotate: "x 0deg" }, 400);
}

// 2. Validate, then deliver
async function subscribe(e) {
  e.preventDefault();
  if (/ing$/.test(state)) return;
  const v = email.validity;
  const bad = v.valueMissing
    ? msg.empty
    : v.valid ? "" : msg.bad;
  if (bad) {
    return set("invalid", bad);
  }
  set("sending", msg.sending);
  email.readOnly = true;
  await deliver(letter(email));
  set("success", msg.done);
}
// Enter in the field clicks it too
send.onclick = subscribe;

// 3. Try again: nothing left over
again.onclick = () => {
  document.getAnimations()
    .forEach((a) => a.cancel());
  $(".letter")?.remove();
  flap.style.zIndex = "";
  email.readOnly = false;
  email.value = "";
  set("idle");
  email.focus();
};
