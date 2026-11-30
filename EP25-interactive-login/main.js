// Starter: elements and helpers.
const $ = (s) =>
  document.querySelector(s);
const email = $("#email");
const password = $("#password");
const crew = [...document
  .querySelectorAll(".crew > div")]
  .map((el) => ({ el, x: 0, y: 0 }));
// 1 for left-to-right, -1 for RTL
const side =
  document.dir === "rtl" ? -1 : 1;
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
let mood = "idle";
let pointer = null;
const moods = {};

// The pose of one pal in this mood
function pose(el) {
  const m = moods[mood] ?? {};
  const name = el.className;
  const p = { look: "pointer",
    open: 1, tilt: 0,
    ...m.all, ...m[name] };
  const to = point(p.look);
  return { ...p, ...aim(el, to) };
}

// The point a pal looks at
function point(look) {
  if (look === "field") {
    return caret(mood === "email"
      ? email : password);
  }
  if (look === "away") {
    return { y: -innerHeight,
      x: side > 0 ? -innerWidth
        : innerWidth * 2 };
  }
  return pointer;
}

// Where the typed text ends
function caret(input) {
  const r =
    input.getBoundingClientRect();
  const w = Math.min(r.width - 16,
    16 + input.value.length * 8);
  const ltr = getComputedStyle(input)
    .direction === "ltr";
  return { y: r.top + r.height / 2,
    x: ltr ? r.left + w
      : r.right - w };
}

// Direction to a point, at most 1
function aim(el, to) {
  if (!to) return { x: 0, y: 0 };
  const r =
    el.getBoundingClientRect();
  const x = to.x - r.x
    - r.width / 2;
  const y = to.y - r.y
    - r.height / 3;
  const d = Math.hypot(x, y) || 1;
  const k = Math.min(1, d / 300) / d;
  return { x: x * k, y: y * k };
}

// How far to ease this frame
let last = 0;
function smooth(now) {
  const dt =
    Math.min(50, now - last);
  last = now;
  if (calm.matches) return 1;
  return 1 - Math.exp(-dt / 70);
}

// Pupils, face, eyelids and tilt
function draw(pal, p) {
  const set = (k, v) =>
    pal.el.style.setProperty(k, v);
  set("--lx", pal.x * 4 + "px");
  set("--ly", pal.y * 4 + "px");
  set("--fx", pal.x * 9 + "px");
  set("--fy", pal.y * 6 + "px");
  set("--open", p.open);
  set("--tilt",
    p.tilt * side + "deg");
}

// Show or hide the password
function toggle() {
  const b = $(".show");
  const on =
    password.type === "password";
  password.type =
    on ? "text" : "password";
  b.setAttribute("aria-pressed", on);
  [b.textContent, b.dataset.swap] =
    [b.dataset.swap, b.textContent];
  return on;
}

// Leaving: back to calm
addEventListener("focusout", () => {
  mood = "idle";
});
addEventListener("pointerout",
  (e) => {
    if (!e.relatedTarget)
      pointer = null;
  });
// Demo only: nothing is sent or kept
addEventListener("submit", (e) => {
  e.preventDefault();
  $(".note").hidden = false;
});

onpointermove = (e) => {
  pointer =
    { x: e.clientX, y: e.clientY };
};

// Every frame, ease the eyes there
function tick(now) {
  const k = smooth(now);
  for (const pal of crew) {
    const g = pose(pal.el);
    pal.x += (g.x - pal.x) * k;
    pal.y += (g.y - pal.y) * k;
    draw(pal, g);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// A pose per pal, for each field
moods.email = {
  all: { look: "field", tilt: 4 },
};
moods.password = {
  star: { open: 0.1, tilt: -12 },
  blob: { open: 0.1 },
  pill: { look: "away", tilt: -7 },
};
addEventListener("focusin", (e) => {
  mood = e.target.dataset.mood
    ?? "idle";
});

// Show: the star sneaks a peek
moods.peek = {
  ...moods.password,
  star: { look: "field", tilt: 9 },
};
$(".show").onclick = () => {
  if (!toggle()) return;
  mood = "peek";
  setTimeout(() => {
    if (mood === "peek")
      mood = "password";
  }, 900);
};
