// Design&Code · Interactive cart
// Demo data only: no purchases,
// nothing is sent or stored.
const $ = (s) =>
  document.querySelector(s);
const cartEl = $(".cart");
const list = $(".items");
const count = $(".count");
const total = $(".total");
const live = $("[role=status]");
const tpl = $("#products");
const text = tpl.dataset;
const calm = matchMedia("(prefers-"
  + "reduced-motion: reduce)");
// A fresh row for a product id
const rowFor = (id) => tpl.content
  .querySelector(`[data-id="${id}"]`)
  .cloneNode(true);
// Rows leave toward the line end
const slide = document.dir === "rtl"
  ? "-40px 0" : "40px 0";
const ids = [...tpl.content.children]
  .map((li) => li.dataset.id);
const data = (id, key) =>
  Number(rowFor(id).dataset[key]);
// Prices are whole cents: 12900
const money = (cents) =>
  (cents / 100).toLocaleString(
    "en-US", { style: "currency",
      currency: "USD" });
const items = (n) => n === 1
  ? text.one
  : text.many.replace("#", n);
const say = (msg) =>
  (live.textContent = msg);
// Start with both demo products
for (const id of ids)
  list?.append(rowFor(id));
// After a removal: announce it,
// then focus a neighbour, restore,
// or the title
function farewell(li, none) {
  const name = li
    .querySelector("h3").textContent;
  say(`${text.removed} ${name}.` +
    (none ? ` ${text.empty}` : ""));
  const near = [
    li.nextElementSibling,
    li.previousElementSibling,
  ].find((r) => r && !r.inert);
  const back = $(".restore");
  (near?.querySelector(".remove") ??
    (back.closest("[inert]")
      ? $("h1") : back)).focus();
}
// Each row shows its quantity;
// "−" stops at 1
function paint(cart) {
  for (const li of list.children) {
    const qty =
      cart.get(li.dataset.id);
    if (!qty) continue;
    const out =
      li.querySelector("output");
    if (out.value !== String(qty))
      out.value = qty;
    li.querySelector(".dec")
      .disabled = qty === 1;
  }
}
// Fresh rows grow in; focus title
function refill() {
  list.replaceChildren();
  for (const id of ids) {
    const row = rowFor(id);
    list.append(row);
    const h =
      `${row.offsetHeight}px`;
    row.animate([{ height: "0px",
      opacity: 0 }, { height: h }],
      calm.matches ? 0 : 500);
  }
  say(text.restored);
  $("h1").focus();
}

// 1. State: quantity per product
const cart = new Map(ids.map(
  (id) => [id, data(id, "qty")]));
function render() {
  let n = 0, cents = 0;
  for (const [id, qty] of cart) {
    n += qty;
    cents += qty * data(id, "price");
  }
  count.textContent = items(n);
  total.textContent = money(cents);
  paint(cart);
}
// + and −, never below 1
list.addEventListener("click",
  (e) => {
  const b = e.target
    .closest(".qty button");
  const id = b?.closest("li")
    .dataset.id;
  if (!cart.has(id)) return;
  const step = b.matches(".inc")
    ? 1 : -1;
  const qty = cart.get(id) + step;
  cart.set(id, Math.max(1, qty));
  render();
});
render();

// 2. Remove: state, then motion
list.addEventListener("click",
  (e) => {
  const li = e.target
    .closest(".remove")
    ?.closest("li");
  if (!cart.delete(li?.dataset.id))
    return;
  li.inert = true;
  render();
  sync();
  farewell(li, cart.size === 0);
  const h = `${li.offsetHeight}px`;
  const gone = () => li.remove();
  li.animate([{ height: h },
    { height: "0px", opacity: 0,
      translate: slide }],
    calm.matches ? 0 : 500)
    .finished.then(gone, gone);
});

// 3. Empty ⇄ filled
const empty = $(".empty");
function sync() {
  const none = cart.size === 0;
  cartEl.classList.toggle(
    "is-empty", none);
  empty.inert = !none;
}
$(".restore").onclick = () => {
  for (const id of ids)
    cart.set(id, data(id, "qty"));
  refill();
  render();
  sync();
};
