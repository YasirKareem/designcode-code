// Starter: local data, a mock API
// with realistic delays, rendering.
const TOPICS = [
  "Grid layout", "Grid areas",
  "Subgrid", "Gap and gutters",
  "Gradients", "Generators",
  "Getters and setters",
  "Event delegation", "Flexbox",
  "Container queries", "Promises",
  "Custom properties",
  "Cascade layers", "Closures",
];
const input = document
  .querySelector("#q");
const list = document
  .querySelector(".results");
const status = document
  .querySelector(".status");
const log = document
  .querySelector(".log");

// Mock server. Short queries match
// more, so they answer more slowly.
function api(q, { signal } = {}) {
  const ms = Math.max(
    200, 1400 - q.length * 300);
  const row = logRequest(q, ms);
  return new Promise((ok, fail) => {
    const id = setTimeout(() => {
      row.dataset.state = "done";
      ok(TOPICS.filter((t) => t
        .toLowerCase().includes(
          q.toLowerCase())));
    }, ms);
    signal?.addEventListener(
      "abort", () => {
        clearTimeout(id);
        row.dataset.state =
          "aborted";
        fail(new DOMException(
          "Aborted", "AbortError"));
      });
  });
}

function logRequest(q, ms) {
  const row =
    document.createElement("li");
  row.textContent = `"${q}" ${ms}ms`;
  log.prepend(row);
  log.children[8]?.remove();
  return row;
}

function render(q, items) {
  // Honesty check: do these results
  // match what is typed right now?
  status.dataset.stale =
    q !== input.value;
  const n = items.length;
  status.textContent =
    `${n} results for "${q}"`;
  list.replaceChildren(...items.map(
    (text) => highlight(text, q)));
}

function highlight(text, q) {
  const li =
    document.createElement("li");
  const at = text.toLowerCase()
    .indexOf(q.toLowerCase());
  const mark =
    document.createElement("mark");
  mark.textContent =
    text.slice(at, at + q.length);
  li.append(text.slice(0, at), mark,
    text.slice(at + q.length));
  return li;
}

// Cancelled requests are expected.
function ignoreAbort(err) {
  if (err.name !== "AbortError") {
    throw err;
  }
}

// Search on every keystroke
let onSearch = async (q, signal) => {
  const items =
    await api(q, { signal });
  render(q, items);
};

// Keep only the latest request
function latestOnly(fn) {
  let current;
  return (q) => {
    current?.abort();
    current = new AbortController();
    return fn(q, current.signal)
      .catch(ignoreAbort);
  };
}
onSearch = latestOnly(onSearch);

// Wait for a pause in typing
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(
      () => fn(...args), ms);
  };
}
onSearch = debounce(onSearch, 250);

input.addEventListener("input",
  () => onSearch(input.value));
