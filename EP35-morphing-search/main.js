// Design&Code · Morphing search
// Local demo data only: nothing is
// sent, stored or logged.
const $ = (s) =>
  document.querySelector(s);
const search = $(".search");
const toggle = $(".toggle");
const panel = $("#panel");
const input = $("#q");
const count = $(".count");
const picked = $(".picked");
const data = $("#topics");
// Fill the list from <template>
// (the list arrives in step 01)
$(".results")?.append(
  data.content.cloneNode(true));
const rows = [...document
  .querySelectorAll(".results li")]
  .filter((li) =>
    !li.matches(".empty"));
const empty = $(".results .empty");
for (const li of [...rows, empty])
  if (li) li.hidden = true;
// "3 results", "8 results, 5 shown"
const countText = (n) => (n === 0
  ? data.dataset.none : n === 1
  ? data.dataset.one : n > 5
  ? data.dataset.more
  : data.dataset.many)
    .replace("#", n);
// Wraps the first match in <mark>,
// with DOM nodes, never innerHTML
function mark(li, word) {
  const span =
    li.querySelector("span");
  const name = (span.dataset.name ??=
    span.textContent);
  const at = name.toLowerCase()
    .indexOf(word);
  if (!word || at < 0)
    return span
      .replaceChildren(name);
  const m =
    document.createElement("mark");
  m.textContent =
    name.slice(at, at + word.length);
  span.replaceChildren(
    name.slice(0, at), m,
    name.slice(at + word.length));
}
// Marks matches, fills the count
// and the "No results" row
function paint(found, q, none, all) {
  for (const li of found)
    mark(li, q.split(/\s+/)[0]);
  empty.hidden = !none;
  empty.querySelector("b")
    .textContent = q;
  const text = q
    ? countText(all) : "";
  if (count.textContent !== text)
    count.textContent = text;
}
// "Selected: Typography"
function showPick(button) {
  const name = button
    .querySelector("span")
    .textContent;
  picked.textContent =
    `${picked.dataset.text} ${name}`;
}
// Up and Down move through results
search?.addEventListener("keydown",
  (e) => {
  const dir = { ArrowDown: 1,
    ArrowUp: -1 }[e.key];
  if (!dir) return;
  const items = [input, ...rows
    .filter((li) => !li.hidden)
    .map((li) =>
      li.firstElementChild)];
  const i = items.indexOf(
    document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  items[i + dir]?.focus();
});

// 1. One state: open or closed
function setOpen(open) {
  search.dataset.open = open;
  toggle.ariaExpanded = open;
  panel.inert = !open;
  if (open) return input.focus();
  input.value = "";
  input.dispatchEvent(
    new Event("input"));
  toggle.focus();
}
toggle.onclick = () => setOpen(
  search.dataset.open !== "true");
$(".close").onclick = () =>
  setOpen(false);
search.addEventListener("keydown",
  (e) => e.key === "Escape" &&
    setOpen(false));
$(".results").onclick = (e) => {
  const pick = e.target
    .closest("button");
  if (!pick) return;
  showPick(pick);
  setOpen(false);
};

// 2. Every word must match
function filter(q) {
  const words = q.split(/\s+/);
  if (!words[0]) return [];
  return rows.filter((li) => {
    const text = (li.textContent +
      " " + li.dataset.tags)
      .toLowerCase();
    return words.every((w) =>
      text.includes(w));
  });
}
// 3. Show up to five matches
input.addEventListener("input",
  () => {
  const q = input.value.trim()
    .toLowerCase();
  const all = filter(q);
  const found = all.slice(0, 5);
  for (const li of rows)
    li.hidden = !found.includes(li);
  const none =
    q !== "" && !found.length;
  search.style.setProperty("--n",
    found.length || Number(none));
  paint(found, q, none, all.length);
});
