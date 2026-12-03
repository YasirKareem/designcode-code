// Starter: elements, commands, UI.
// (?. because the dialog is added
// to the page during the lesson.)
const palette =
  document.querySelector(".palette");
const input =
  palette?.querySelector("input");
const list =
  palette?.querySelector("ul");
const toast =
  document.querySelector(".toast");

const commands = [
  ["◐", "Toggle theme", "T"],
  ["+", "New project", "N"],
  ["⌕", "Search docs", "S"],
  ["⇪", "Share preview", "P"],
  ["↪", "Sign out", "Q"],
];

function render(items, active) {
  list.replaceChildren(...items.map(
    ([icon, name, key], i) => {
      const li = document
        .createElement("li");
      li.role = "option";
      li.ariaSelected = i === active;
      li.innerHTML =
        `<i>${icon}</i>${name}` +
        `<kbd>${key}</kbd>`;
      return li;
    }));
}

function run([, name]) {
  if (name === "Toggle theme") {
    document.body.classList
      .toggle("light");
  }
  toast.textContent = `${name} ✓`;
  toast.classList.add("show");
}

// Palette state.
let results = commands;
let active = 0;
let lastFocus = null;

function open() {
  lastFocus = document.activeElement;
  results = commands;
  active = 0;
  input.value = "";
  render(results, active);
  palette.showModal();
  input.focus();
}

function close() {
  palette.close();
  input.blur();
  lastFocus?.focus();
}

addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key === "k") {
    e.preventDefault();
    open();
  }
});

input.oninput = () => {
  const q =
    input.value.toLowerCase();
  results = commands.filter((c) =>
    c[1].toLowerCase().includes(q));
  active = 0;
  render(results, active);
};

palette.onkeydown = (e) => {
  const n = results.length;
  if (e.key === "ArrowDown") {
    active = (active + 1) % n;
  } else if (e.key === "ArrowUp") {
    active = (active - 1 + n) % n;
  } else if (e.key === "Enter") {
    if (n) run(results[active]);
    close();
  } else if (e.key === "Escape") {
    close();
  } else return;
  e.preventDefault();
  render(results, active);
};
