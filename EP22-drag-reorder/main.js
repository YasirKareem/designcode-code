// Starter: elements and helpers.
const list =
  document.querySelector(".tasks");
const marker =
  document.querySelector(".marker");
const live =
  document.querySelector(".live");
let drag = null;

// Draws the insertion line.
function showMarker(before) {
  const rest = [...list.children]
    .filter((c) => c !== drag.card);
  const ref = before ?? rest.at(-1);
  const box =
    ref.getBoundingClientRect();
  const y = before
    ? box.top - 6 : box.bottom + 3;
  marker.style.left =
    `${box.left}px`;
  marker.style.width =
    `${box.width}px`;
  marker.style.translate =
    `0 ${y}px`;
  marker.hidden = false;
}

// Tells screen readers the result.
function announce(card) {
  const all = [...list.children];
  live.textContent = `Moved to ${
    all.indexOf(card) + 1} of ${
    all.length}`;
}

// 1. Grab: capture the pointer
list.onpointerdown = (e) => {
  const grip =
    e.target.closest(".grip");
  if (!grip) return;
  const card = grip.parentElement;
  grip.setPointerCapture(
    e.pointerId);
  card.classList.add("dragging");
  drag = {
    card,
    startY: e.clientY,
    before: card.nextElementSibling,
  };
};

// 2. Follow it, find the slot
list.onpointermove = (e) => {
  if (!drag) return;
  const dy = e.clientY - drag.startY;
  drag.card.style.translate =
    `0 ${dy}px`;
  drag.before = slotAt(e.clientY);
  showMarker(drag.before);
};

function slotAt(y) {
  for (const card of list.children) {
    if (card === drag.card) continue;
    const box =
      card.getBoundingClientRect();
    const middle =
      box.top + box.height / 2;
    if (y < middle) return card;
  }
  return null;
}

// 3. Drop: really move the element
function drop() {
  if (!drag) return;
  const { card, before } = drag;
  list.insertBefore(card, before);
  card.style.translate = "";
  card.classList.remove("dragging");
  marker.hidden = true;
  drag = null;
  announce(card);
}
list.onpointerup = drop;
list.onpointercancel = drop;

// 4. Keyboard: arrows on the grip
list.onkeydown = (e) => {
  const grip =
    e.target.closest(".grip");
  if (!grip) return;
  const card = grip.parentElement;
  if (e.key === "ArrowUp") {
    card.previousElementSibling
      ?.before(card);
  } else if (e.key === "ArrowDown") {
    card.nextElementSibling
      ?.after(card);
  } else return;
  e.preventDefault();
  grip.focus();
  announce(card);
};
