// Starter: elements and helpers.
const $ = (s) =>
  document.querySelector(s);
const list = $(".items");
const toast = $(".toast");
const UNDO_MS = 4000;
let pending = null;

function showToast(text) {
  $(".msg").textContent = text;
  toast.hidden = false;
}
function hideToast() {
  toast.hidden = true;
}

// 1. Delete: remove it, remember it
list.onclick = (e) => {
  const btn =
    e.target.closest(".del");
  if (!btn) return;
  // 4. One pending delete at a time
  clearTimeout(pending?.timer);
  const item = btn.closest("li");
  const index =
    [...list.children].indexOf(item);
  item.remove();
  pending = { item, index };
  const title = item
    .querySelector("h2").textContent;
  showToast(`Deleted "${title}"`);
  // 2. Gone for good after 4s
  $(".bar").animate([
    { scale: "1 1" },
    { scale: "0 1" },
  ], UNDO_MS);
  pending.timer = setTimeout(() => {
    pending = null;
    hideToast();
  }, UNDO_MS);
};

// 3. Undo: stop the timer, restore
$(".undo").onclick = () => {
  if (!pending) return;
  clearTimeout(pending.timer);
  const { item, index } = pending;
  list.insertBefore(item,
    list.children[index] ?? null);
  pending = null;
  hideToast();
};
