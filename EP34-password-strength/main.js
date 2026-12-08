// Design&Code · Password strength
// An educational estimate. It runs
// here only: nothing is sent,
// stored or logged.
const $ = (s) =>
  document.querySelector(s);
const card = $(".card");
const pw = $("#pw");
const word = $("#level");
// speaks a new level, never the text
const say = $("[aria-live]");
const NOTE = say.dataset.text;
const NAMES = word.dataset.names
  .split(/\s*,\s*/);
const items = document
  .querySelectorAll(".checks li");
// Ticks the checklist, in order
const mark = (ok) =>
  items.forEach((li, i) => li
    .classList.toggle("ok", ok[i]));
// 4 shield facets, then 4 segments
const parts = document
  .querySelectorAll(".facet, i");
// A tiny sample of common choices;
// one found anywhere counts as 1
const COMMON = ["password",
  "qwerty", "qwertyuiop", "letmein",
  "welcome", "admin", "iloveyou",
  "monkey", "dragon", "sunshine",
  "football", "secret", "summer",
  "asdfghjkl", "zxcvbnm"];
// p@ssw0rd reads as password
const LEET = { 0: "o", 1: "i",
  2: "z", 3: "e", 4: "a", 5: "s",
  6: "g", 7: "t", 8: "b", 9: "g",
  "@": "a", $: "s" };
// How many kinds: lower, upper,
// other letters (Arabic…), digits,
// the rest (symbols, spaces)
const KINDS = [/\p{Ll}/u, /\p{Lu}/u,
  /\p{Lo}/u, /\p{N}/u,
  /[^\p{L}\p{N}]/u];
const kinds = (v) => KINDS
  .filter((k) => k.test(plain(v)))
  .length;
const cp = (ch) => ch.codePointAt(0);
// é = é; Arabic marks (tashkeel)
// do not count as extra characters
const plain = (v) =>
  v.normalize("NFC")
    .replace(/\p{M}/gu, "");

// 1. Analyse: facts, no verdict
const run = (a, b, c) => {
  const d = cp(b) - cp(a);
  return Math.abs(d) < 2 &&
    cp(c) - cp(b) === d;
};
function analyse(value) {
  const c = [...plain(value)
    .toLowerCase()].slice(0, 128);
  let eff = 0, pattern = false;
  c.forEach((ch, i) => {
    const tri = c.slice(i - 2, i + 1)
      .join("");
    const old = i > 1 && (run(...tri)
      || c.slice(0, i - 1).join("")
        .includes(tri));
    if (old) pattern = true;
    else eff++;
  });
  const flat = c.join("").replace(
    /[@$\d]/g, (d) => LEET[d]);
  const found = COMMON.filter((w) =>
    flat.includes(w));
  for (const w of found)
    eff -= w.length - 1;
  // a year (1800–2099): 1 at most
  const years = c.join("")
    .match(/(1[89]|20)\d\d/g) ?? [];
  eff -= 3 * years.length;
  return { length: c.length, eff,
    pattern, kinds: kinds(value),
    common: found.length > 0 };
}

// 2. Facts to a level, 0…4
function level(a) {
  if (!a.length) return 0;
  if (a.eff < 8) return 1;
  const n =
    a.eff + (a.kinds > 2 ? 2 : 0);
  return n < 12 ? 2 : n < 16 ? 3 : 4;
}

// 3. Live feedback on every input
function update() {
  const a = analyse(pw.value);
  const n = level(a);
  card.dataset.level = n;
  parts.forEach((p, i) => p.classList
    .toggle("on", i % 4 < n));
  mark([a.length > 11,
    a.length && !a.pattern,
    a.length && !a.common,
    a.kinds > 2]);
  if (word.textContent !== NAMES[n])
    say.textContent =
      NOTE + NAMES[n];
  word.textContent = NAMES[n];
}
pw.addEventListener("input", update);
update();

// 4. Show or hide, then try again
$(".toggle").onclick = () => {
  pw.type = pw.type === "password"
    ? "text" : "password";
};
$(".reset").onclick = () => {
  pw.value = "";
  pw.type = "password";
  update();
};
