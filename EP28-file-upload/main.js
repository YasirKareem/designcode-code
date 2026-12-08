// Design&Code · File upload
const $ = (s) =>
  document.querySelector(s);
const zone = $(".zone");
const input = $("#file");
const bar = $(".bar");
const live = $("[aria-live]");
const body = document.body;
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
const wait = (ms) => new Promise(
  (go) => setTimeout(go,
    calm.matches ? 0 : ms));

// One state at a time, announced
// (an error says why, too)
function state(name,
  why = body.dataset.why) {
  body.className = name;
  body.dataset.why = why;
  const parts =
    [$(`h1 .on-${name}`)];
  if (name === "error") {
    parts.push($(`.why-${why}`));
  }
  live.textContent = parts
    .map((el) =>
      el?.textContent.trim())
    .filter(Boolean).join(" ");
}
// Rounded up: never looks smaller
const size = (n) => n < 1e6
  ? `${Math.ceil(n / 1024)} KB`
  : `${(Math.ceil(n / 104857.6) / 10)
    .toFixed(1)} MB`;
// Name and size as plain text only;
// the extension never gets cut off
function showFile(file) {
  const name = file.name;
  const dot = name.lastIndexOf(".");
  const cut = dot > 0 ? dot
    : name.length;
  $(".base").textContent =
    name.slice(0, cut);
  $(".ext").textContent =
    name.slice(cut);
  $(".name").title = name;
  $(".size").textContent =
    size(file.size);
}
function progress(p) {
  bar.style.setProperty("--p", p);
  bar.setAttribute(
    "aria-valuenow", p);
}

// Every file passes these stages in
// order. Returning false stops it.
const stages = [];
let busy = false;
async function take(files) {
  const file = files?.[0];
  if (!file || busy) return;
  busy = true;
  showFile(file);
  progress(0);
  try {
    for (const stage of stages) {
      const go = await stage(file,
        files.length);
      if (go === false) break;
    }
  } finally {
    busy = false;
    // the same file may come again
    input.value = "";
  }
}
function reset() {
  if (busy) return;
  input.value = "";
  progress(0);
  state("idle");
}
const over = () =>
  body.className === "over";
// Stray drops must not open files
for (const type of ["dragover",
  "drop"]) {
  addEventListener(type,
    (e) => e.preventDefault());
}

// 1. Drag & drop: open, close, take
let depth = 0;
let before = "idle";
zone.addEventListener("dragenter",
  () => {
    if (depth++ || busy) return;
    before = body.className;
    state("over");
  });
zone.addEventListener("dragleave",
  () => {
    if (--depth || !over()) return;
    state(before);
  });
zone.addEventListener("drop",
  (e) => {
    depth = 0;
    if (over()) state(before);
    take(e.dataTransfer.files);
  });

// 2. Check the file, then upload it
const TYPES = ["image/png",
  "image/jpeg", "image/webp",
  "application/pdf"];
const MAX = 5 * 1024 * 1024;
stages.push((file, count) => {
  const why = count > 1 ? "many"
    : !TYPES.includes(file.type)
    ? "type"
    : file.size > MAX ? "size" : "";
  if (why) state("error", why);
  return !why;
});
stages.push(async () => {
  state("selected");
  await wait(500);
  state("busy");
  for (let p = 0; p <= 100; p += 5) {
    progress(p);
    await wait(60); // simulated
  }
  state("done");
});

// 3. Choose a file, or remove it
input.addEventListener("change",
  () => take(input.files));
$(".remove").addEventListener(
  "click", () => {
    reset();
    input.focus();
  });
addEventListener("keydown", (e) => {
  if (e.key === "Escape") reset();
});

// Try-it chips: a pretend file you
// drag in. They fire the same drag
// events a real file would.
function sample(chip) {
  const kb = Number(chip.dataset.kb);
  return new File(
    [new Uint8Array(kb * 1024)],
    chip.dataset.name,
    { type: chip.dataset.type });
}
function fire(type, file) {
  const dt = new DataTransfer();
  if (file) dt.items.add(file);
  zone.dispatchEvent(new DragEvent(
    type, { dataTransfer: dt,
      bubbles: true,
      cancelable: true }));
}
const inZone = (e) => {
  const r =
    zone.getBoundingClientRect();
  return e.clientX > r.left &&
    e.clientX < r.right &&
    e.clientY > r.top &&
    e.clientY < r.bottom;
};
for (const chip of document
  .querySelectorAll(".sample")) {
  let from = null;
  let lifted = false;
  let inside = false;
  let skip = false;
  const home = () => {
    from = null;
    lifted = inside = false;
    chip.style.transform = "";
    chip.classList.remove("lifted");
  };
  chip.addEventListener(
    "pointerdown", (e) => {
      // Touch: tap the chip instead
      if (e.pointerType === "touch")
        return;
      chip.setPointerCapture(
        e.pointerId);
      from = { x: e.clientX,
        y: e.clientY };
    });
  chip.addEventListener(
    "pointermove", (e) => {
      if (!from) return;
      const x = e.clientX - from.x;
      const y = e.clientY - from.y;
      if (!lifted &&
        Math.hypot(x, y) < 6) return;
      lifted = true;
      chip.classList.add("lifted");
      chip.style.transform =
        `translate(${x}px, ${y}px)`;
      const now = inZone(e);
      if (now !== inside) {
        inside = now;
        fire(now ? "dragenter"
          : "dragleave");
      }
      if (now) fire("dragover");
    });
  chip.addEventListener(
    "pointerup", () => {
      // skip just the click ending
      // this drag, if one comes
      skip = lifted;
      setTimeout(() => {
        skip = false;
      });
      if (inside) {
        fire("drop", sample(chip));
      }
      home();
    });
  chip.addEventListener(
    "pointercancel", () => {
      if (inside) fire("dragleave");
      home();
    });
  // Click or Enter: drop it in
  chip.addEventListener("click",
    () => {
      if (skip) {
        skip = false;
        return;
      }
      fire("dragenter");
      fire("drop", sample(chip));
    });
}
