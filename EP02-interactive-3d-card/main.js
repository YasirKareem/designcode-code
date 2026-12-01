const card = document
  .querySelector(".card");

const set = (key, value) =>
  card.style.setProperty(key, value);

function tilt(e) {
  const r =
    card.getBoundingClientRect();
  const x = (e.clientX - r.left)
    / r.width;
  const y = (e.clientY - r.top)
    / r.height;
  const ry = (x - 0.5) * 28;
  const rx = (0.5 - y) * 20;
  card.classList.add("is-active");
  set("--ry", `${ry}deg`);
  set("--rx", `${rx}deg`);
  set("--mx", `${x * 100}%`);
  set("--my", `${y * 100}%`);
}

card.addEventListener(
  "pointermove", tilt);

function reset() {
  card.classList.remove("is-active");
  set("--rx", "0deg");
  set("--ry", "0deg");
}

card.addEventListener(
  "pointerleave", reset);
