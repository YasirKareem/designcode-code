// Design&Code · Morphing navigation
// One page, four local sections.
const $ = (s) =>
  document.querySelector(s);
const menu = $(".menu");
const toggle = $(".toggle");
const nav = $("#site-nav");
const links = [...document
  .querySelectorAll("#site-nav a")];
const sections = [...document
  .querySelectorAll("main section")];
// Each link knows its place: --i
links.forEach((a, i) => a
  .parentElement.style
  .setProperty("--i", i));

// 1. One state: open or closed
function setOpen(open) {
  menu.dataset.open = open;
  toggle.ariaExpanded = open;
  nav.inert = !open;
  if (open) nav.querySelector(
    "[aria-current]").focus();
  else if (nav.contains(
    document.activeElement))
    toggle.focus();
}
const isOpen = () =>
  menu.dataset.open === "true";
toggle.onclick = () =>
  setOpen(!isOpen());
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isOpen())
    setOpen(false);
});
// A click outside closes it
addEventListener("pointerdown",
  (e) => {
  if (isOpen() &&
    !menu.contains(e.target))
    setOpen(false);
});

// 2. Navigate: one active section
function show(id) {
  for (const a of links)
    a.ariaCurrent =
      a.hash === `#${id}` ? "page"
        : null;
  for (const s of sections)
    s.hidden = s.id !== id;
  document.body.dataset.page = id;
}
addEventListener("click", (e) => {
  const a = e.target
    .closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  show(a.hash.slice(1));
  setOpen(false);
  $(`${a.hash} h1`).focus();
});
