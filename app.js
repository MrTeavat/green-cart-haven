const $ = (s) => document.querySelector(s);
const PRICE = 70;
const money = (n) => '৳' + n.toFixed(2);

const categories = [
  ['vegetables', 'Vegetables'], ['fruits', 'Fruits'], ['drinks', 'Drinks'],
  ['nuts', 'Fresh nuts'], ['fish', 'Fresh fish'], ['meat', 'Meat'],
];
const products = [
  ['cabbage', 'Cabbage', 'vegetables'], ['cauliflower', 'Cauliflower', 'vegetables'],
  ['red-cabbage', 'Red Cabbage', 'vegetables'], ['green-papaya', 'Green Papaya', 'vegetables fruits'],
  ['red-tomato', 'Red Tomato', 'vegetables'], ['green-tomato', 'Green Tomato', 'vegetables'],
  ['bean', 'Bean', 'vegetables'], ['radish', 'Radish', 'vegetables'],
  ['walnut', 'Wal Nut', 'nuts'], ['cashew', 'Cashew Nut', 'nuts'],
  ['almond', 'Almond', 'nuts'], ['peanuts', 'China Peanuts', 'nuts'],
  ['beef', 'Stew Beef Meat', 'meat'], ['chicken', 'Chicken Meat', 'meat'],
  ['fresh-fish', 'Fresh Fish', 'fish'], ['mix-fish', 'Mix Fish', 'fish'],
].map(([id, name, tags]) => ({ id, name, tags: tags.split(' ') }));
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

/* Categories and product grid */
$('#cats').innerHTML = categories.map(([id, name], i) =>
  `<button type="button" class="cat${i ? '' : ' is-active'}" data-filter="${id}" aria-pressed="false">
    <img src="img/cat-${id}.webp" width="196" height="140" alt=""><span>${name}</span></button>`).join('');

function render(filter) {
  const list = filter ? products.filter((p) => p.tags.includes(filter)) : products;
  $('#grid').innerHTML = list.map((p, i) =>
    `<article class="card"><img src="img/${p.id}.webp" width="360" height="195" alt="" ${i > 3 ? 'loading="lazy"' : ''}>
      <h3>${p.name}</h3><p>1kg</p><p>${money(PRICE)}</p>
      <button type="button" class="add" data-add="${p.id}" aria-label="Add ${p.name} to cart">Add to Cart</button></article>`).join('')
    || '<p class="empty">No products in this category yet.</p>';
  $('#prodTitle').textContent = filter ? categories.find((c) => c[0] === filter)[1] : 'All products';
  $('#showAll').hidden = !filter;
  document.querySelectorAll('.cat').forEach((b, i) => {
    b.classList.toggle('is-active', filter ? b.dataset.filter === filter : i === 0);
    b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
  });
}
render(null);

/* Category dots follow the swipe position on small screens */
const cats = $('#cats');
cats.addEventListener('scroll', () => {
  const max = cats.scrollWidth - cats.clientWidth;
  const on = max > 0 ? Math.round((cats.scrollLeft / max) * 3) : 0;
  [...$('#dots').children].forEach((d, i) => d.classList.toggle('is-on', i === on));
}, { passive: true });

/* Cart, kept between visits */
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('gch-cart')) || {};
  for (const id in saved) if (byId[id] && saved[id] > 0) cart[id] = Math.floor(saved[id]);
} catch { /* storage is unavailable or broken: start with an empty cart */ }

function updateCart() {
  try { localStorage.setItem('gch-cart', JSON.stringify(cart)); } catch { /* private mode */ }
  const ids = Object.keys(cart);
  const count = ids.reduce((n, id) => n + cart[id], 0);
  const total = money(count * PRICE);
  $('#badge').textContent = count;
  $('#badge').hidden = !count;
  $('#cartBtn').setAttribute('aria-label', `Open cart, items: ${count}`);
  $('#userSummary').textContent = count ? `In your cart: ${count} kg, ${total}` : 'Your cart is empty';
  $('#cartTotal').textContent = total;
  $('#cartFoot').hidden = !count;
  $('#cartList').innerHTML = ids.map((id) =>
    `<li><img src="img/${id}.webp" width="84" height="46" alt=""><div>${byId[id].name}<small>${money(cart[id] * PRICE)}</small></div>
      <div class="qty"><button type="button" data-qty="${id}" data-d="-1" aria-label="Less ${byId[id].name}">−</button><span>${cart[id]}</span>
      <button type="button" data-qty="${id}" data-d="1" aria-label="More ${byId[id].name}">+</button></div></li>`).join('')
    || '<li class="none">Your cart is empty. Add something fresh from the product list.</li>';
}
function change(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] < 1) delete cart[id];
  updateCart();
}
updateCart();

let toastTimer;
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('is-on'), 2200);
}
const dialog = $('#cart');
function closePops(except) {
  document.querySelectorAll('[data-pop]').forEach((b) => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    $('#' + b.dataset.pop).hidden = true;
  });
}
function setMenu(open) {
  $('#nav').classList.toggle('is-open', open);
  $('#burger').setAttribute('aria-expanded', String(open));
}
function openCart() { closePops(); setMenu(false); dialog.showModal(); }

document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  const pop = t && t.dataset.pop ? t : null;
  if (!e.target.closest('.pop')) closePops(pop);
  if (!e.target.closest('.header')) setMenu(false);
  if (e.target === dialog) return dialog.close();
  if (!t) return;
  if (pop) {
    const box = $('#' + pop.dataset.pop);
    box.hidden = !box.hidden;
    pop.setAttribute('aria-expanded', String(!box.hidden));
  }
  if (t.dataset.add) { change(t.dataset.add, 1); toast(`${byId[t.dataset.add].name} added to cart`); }
  if (t.dataset.qty) {
    const { qty, d } = t.dataset;
    change(qty, Number(d));
    (dialog.querySelector(`[data-qty="${qty}"][data-d="${d}"]`) || $('#cartClose')).focus();
  }
  if (t.dataset.filter) {
    render(t.dataset.filter);
    if (t.classList.contains('cat')) $('#products').scrollIntoView();
  }
  if ('soon' in t.dataset) toast(`${t.textContent}: coming soon`);
  if (t.closest('.pop') && t.matches('a')) closePops();
  if (t.closest('.nav')) {
    setMenu(false);
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('is-active', a === t));
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePops(); setMenu(false); } });
$('#showAll').onclick = () => render(null);
$('#burger').onclick = () => setMenu(!$('#nav').classList.contains('is-open'));
$('#cartBtn').onclick = openCart;
$('#userCart').onclick = openCart;
$('#cartClose').onclick = () => dialog.close();
$('#cartClear').onclick = () => { cart = {}; updateCart(); $('#cartClose').focus(); };
