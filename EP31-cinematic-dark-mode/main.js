// Design&Code · Cinematic dark mode
const $ = (s) =>
  document.querySelector(s);
const root =
  document.documentElement;
const app = $(".app");
const toggle = $(".toggle");
const calm = matchMedia(
  "(prefers-reduced-motion:reduce)");
const system = matchMedia(
  "(prefers-color-scheme: dark)");

// 1. State: one theme, on <html>
function apply(theme) {
  root.dataset.theme = theme;
  delete toggle.dataset.theme;
  toggle.ariaPressed =
    theme === "dark";
}
const next = () =>
  root.dataset.theme === "dark"
    ? "light" : "dark";
apply(system.matches
  ? "dark" : "light");

// 2. Button centre → farthest corner
function circle() {
  const b =
    toggle.getBoundingClientRect();
  const a =
    app.getBoundingClientRect();
  const x = b.x + b.width / 2 - a.x;
  const y = b.y + b.height / 2 - a.y;
  const r = Math.hypot(
    Math.max(x, a.width - x),
    Math.max(y, a.height - y));
  const at = `at ${x}px ${y}px`;
  return [`circle(0px ${at})`,
    `circle(${r}px ${at})`];
}

// 3. The next theme, in a circle
let busy = false;
toggle.onclick = async () => {
  if (busy) return;
  busy = true;
  const theme = next();
  toggle.ariaPressed =
    theme === "dark";
  toggle.dataset.theme = theme;
  const ghost = app.cloneNode(true);
  ghost.classList.add("ghost");
  ghost.dataset.theme = theme;
  ghost.inert = true;
  ghost.ariaHidden = "true";
  document.body.append(ghost);
  await ghost.animate(
    { clipPath: circle() },
    { duration: 800,
      easing: "ease-in-out" })
    .finished.catch(() => {});
  apply(theme);
  ghost.remove();
  busy = false;
};

// 4. Less motion: switch at once
const reveal = toggle.onclick;
toggle.onclick = () => calm.matches
  ? apply(next()) : reveal();
addEventListener("resize", () => {
  $(".ghost")?.getAnimations()
    .forEach((a) => a.finish());
});
