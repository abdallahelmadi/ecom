const products = [
  {
    id: 0,
    name: 'Dome Table Lamp',
    price: 89,
    category: 'Lighting',
    badge: 'Best seller',
    description:
      'A glossy tangerine orange dome and a gently flared base. A pop of color for your nightstand or reading nook.',
    reviews: [
      ['Maya', 5, 'The orange looks amazing against my blue wall.'],
      ['Jon', 5, 'Just the right size for a bedside table.'],
    ],
  },
  {
    id: 2,
    name: 'Checker Cushion',
    price: 42,
    category: 'Textiles',
    description:
      'Soft, tufted checks in olive green and cream. The wavy pattern brings a little movement to a plain sofa.',
    reviews: [
      ['Lea', 5, 'So soft, and the checks look great on my couch.'],
      ['Sam', 4, 'A bit firmer than expected but very cozy.'],
    ],
  },
  {
    id: 1,
    name: 'Loop Mug',
    price: 24,
    category: 'Kitchen',
    badge: 'New',
    description: 'A sunny yellow stoneware mug with a chunky round handle and a smooth glazed finish.',
    reviews: [['Noor', 5, 'I reach for this mug every morning.']],
  },
  {
    id: 3,
    name: 'Ripple Vase',
    price: 55,
    category: 'Decor',
    description:
      'Deep cobalt blue glaze catches the light on each vertical ridge. Display on its own or add a few fresh stems.',
    reviews: [
      ['June', 5, 'The blue is even better in person.'],
      ['Ada', 4, 'Perfect for a couple of flowers. The neck is quite narrow.'],
    ],
  },
  {
    id: 4,
    name: 'Flute Glasses, Set of 2',
    price: 32,
    category: 'Kitchen',
    description:
      'A pair of ribbed lilac purple tumblers with thick bases, ready for iced coffee or sparkling water.',
    reviews: [['Remi', 4, 'Beautiful color, especially in the sunlight.']],
  },
  {
    id: 5,
    name: 'Knot Sculpture',
    price: 48,
    category: 'Decor',
    badge: 'New',
    description:
      'A continuous loop of glossy cherry red. A playful accent for your bookshelf or coffee table.',
    reviews: [],
  },
  {
    id: 6,
    name: 'Orb Table Lamp',
    price: 79,
    category: 'Lighting',
    badge: 'Best seller',
    description: 'A frosted globe on a forest green base casts a gentle, even glow.',
    reviews: [
      ['Ali', 5, 'Soft light for the evening.'],
      ['Jules', 5, 'Fits perfectly on my small shelf.'],
    ],
  },
  {
    id: 7,
    name: 'Sunset Throw',
    price: 68,
    category: 'Textiles',
    description: 'Wide bands of pink and orange with a soft fringe. Keep it close for cold evenings.',
    reviews: [['Eva', 5, 'Warm, fluffy and large enough to share.']],
  },
];

const $ = (selector) => document.querySelector(selector);
const dialog = $('dialog');
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const money = (amount) => '$' + amount.toFixed(2);
const photo = (p) => `<img src="assets/item-${p.id}.webp" alt="${p.name}">`;
const product = (id) => products.find((p) => p.id === Number(id));
const categories = ['All products', 'Lighting', 'Decor', 'Kitchen', 'Textiles'];
let category = categories[0];
let collection = 'Shop';
let noticeTimer;

function notify(message) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = message;
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 2800);
}

let state = { cart: {}, saved: [], reviews: {} };
try {
  Object.assign(state, JSON.parse(localStorage.getItem('forma-v1')));
} catch {
  notify('Browser storage unavailable. Changes will last until you refresh.');
}

function save() {
  try {
    localStorage.setItem('forma-v1', JSON.stringify(state));
  } catch {
    notify('Could not save to this browser. Changes are temporary.');
  }
  render();
}

function reviews(p) {
  return [...(state.reviews[p.id] || []), ...p.reviews];
}

function average(p) {
  const list = reviews(p);
  return list.length ? list.reduce((sum, entry) => sum + entry[1], 0) / list.length : 0;
}

function rating(p, full = false) {
  const count = reviews(p).length;
  const summary = count ? average(p).toFixed(1) : 'New';
  return `<button class="rating" data-reviews="${p.id}" aria-label="Read or write reviews for ${p.name}">
    ${icon('star')}${summary} <span>(${count}${full ? (count === 1 ? ' review' : ' reviews') : ''})</span></button>`;
}

function heart(p) {
  return `<button class="favorite icon" data-save="${p.id}" aria-pressed="${state.saved.includes(p.id)}" aria-label="Save ${p.name}">${icon('heart')}</button>`;
}

function card(p) {
  return `<article>
    <div class="picture">
      <button data-product="${p.id}">${photo(p)}</button>
      ${p.badge ? `<span class="badge ${p.badge === 'New' ? 'new' : ''}">${p.badge}</span>` : ''}
      ${heart(p)}
    </div>
    <div class="line"><h3><button data-product="${p.id}">${p.name}</button></h3><strong>${money(p.price)}</strong></div>
    <div class="line">${rating(p)}<button class="add" data-add="${p.id}">${icon('plus')} Add to cart</button></div>
  </article>`;
}

function render() {
  $('#count').textContent = Object.values(state.cart).reduce((a, b) => a + b, 0);
  $('[data-action="saved"]').classList.toggle('has-items', state.saved.length > 0);
  document.querySelectorAll('header nav [data-collection]').forEach((button) => {
    button.classList.toggle('active', button.dataset.collection === collection);
  });
  $('.filters').innerHTML = categories
    .map(
      (name) =>
        `<button data-category="${name}" aria-pressed="${name === category}">${name === categories[0] ? 'All<span> products</span>' : name}</button>`,
    )
    .join('');
  $('#selection').innerHTML =
    collection === 'Shop'
      ? ''
      : `<button data-collection="Shop" aria-label="Clear collection">${collection} ${icon('close')}</button>`;
  const list = products.filter(
    (p) =>
      (category === categories[0] || category === p.category) &&
      (collection === 'Shop' || p.badge === (collection === 'New arrivals' ? 'New' : 'Best seller')),
  );
  const order = $('select').value;
  if (order === 'low') list.sort((a, b) => a.price - b.price);
  if (order === 'high') list.sort((a, b) => b.price - a.price);
  if (order === 'rating') list.sort((a, b) => average(b) - average(a));
  $('.sort span').textContent = order === 'default' ? 'Sort by' : $('select').selectedOptions[0].text;
  $('#products').innerHTML =
    list.map(card).join('') ||
    '<div class="empty">No products match these filters.<button class="primary" data-collection="Shop">View all products</button></div>';
}
$('select').onchange = render;

function show(title, html, type = 'drawer') {
  dialog.className = type;
  dialog.innerHTML = `<div class="heading"><h2 id="title">${title}</h2>
    <button class="icon" aria-label="Close" data-action="close">${icon('close')}</button></div>${html}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector('[autofocus]') || dialog.querySelector('[data-action="close"]')).focus();
}

function showList(list) {
  $('#matches').innerHTML =
    list
      .map(
        (p) =>
          `<div class="row"><button class="result" data-product="${p.id}">${photo(p)}
    <span><strong>${p.name}</strong>${money(p.price)}</span></button>${heart(p)}</div>`,
      )
      .join('') ||
    `<div class="empty">${dialog.querySelector('input') ? 'No products found. Try a different search.' : 'Your wishlist is empty.'}
    <button class="primary" data-collection="Shop">Browse products</button></div>`;
}

function wishlist() {
  show('Wishlist', '<div id="matches"></div>');
  showList(state.saved.map(product));
}

function search() {
  show(
    'Search',
    '<input type="search" aria-label="Search products" placeholder="Search by product, category or color" autofocus><div id="matches"></div>',
  );
  showList(products);
  dialog.querySelector('input').oninput = (e) => {
    const query = e.target.value.trim().toLowerCase();
    showList(
      products.filter((p) =>
        [p.name, p.category, p.description].join(' ').toLowerCase().includes(query),
      ),
    );
  };
}

function escapeText(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span.innerHTML;
}

function detail(p, scrollToReviews = false) {
  const list = reviews(p);
  show(
    p.name,
    `
    <div class="detail">
      <div class="picture">${photo(p)}${heart(p)}</div>
      <div><small>${p.category}</small><h3>${money(p.price)}</h3>
        ${rating(p, true)}<p>${p.description}</p>
        <button class="primary" data-add="${p.id}">${icon('bag')} Add to cart</button>
      </div>
    </div>
    <section class="reviews">
      <div class="line"><h3>Reviews (${list.length})</h3>
      <button class="outline" data-action="write">Write a review</button></div>
      <form hidden>
        <fieldset><legend>Your rating</legend>
          ${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}" aria-label="${n} stars" required>${icon('star')}</label>`).join('')}
        </fieldset>
        <label>Your name<input name="author" required maxlength="50" pattern=".*\\S.*"></label>
        <label>Your review<textarea name="comment" required maxlength="1000" rows="3"></textarea></label>
        <small>Reviews are saved in this browser only.</small>
        <button class="primary">Submit review</button>
      </form>
      ${
        list
          .map(
            ([name, stars, comment]) => `<div class="review">
        <strong>${escapeText(name)}</strong> <span aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
        <p>${escapeText(comment)}</p></div>`,
          )
          .join('') || '<p>Be the first to review this product.</p>'
      }
    </section>`,
    'product',
  );
  if (scrollToReviews) $('.reviews').scrollIntoView({ block: 'nearest' });
  const form = $('dialog form');
  form.comment.oninput = () =>
    form.comment.setCustomValidity(form.comment.value.trim() ? '' : 'Please enter your review.');
  form.onsubmit = (e) => {
    e.preventDefault();
    const entry = [form.author.value.trim(), Number(form.stars.value), form.comment.value.trim()];
    (state.reviews[p.id] ??= []).unshift(entry);
    save();
    detail(p, true);
    $('.review').scrollIntoView({ block: 'nearest' });
  };
}

function cart() {
  let total = 0;
  const rows = Object.entries(state.cart)
    .map(([id, qty]) => {
      const p = product(id);
      total += p.price * qty;
      return `<div class="row">${photo(p)}
      <div><strong>${p.name}</strong>
      <div class="quantity">
        <button data-less="${id}" aria-label="Decrease quantity">${icon('minus')}</button>${qty}
        <button data-add="${id}" aria-label="Increase quantity">${icon('plus')}</button></div></div>
      <div>${money(p.price * qty)}
      <button data-remove="${id}">Remove</button></div></div>`;
    })
    .join('');
  show(
    'Your cart',
    rows
      ? `
    <div>${rows}</div><div class="summary">
    <div class="line"><h3>Subtotal</h3><h3>${money(total)}</h3></div>
    <button class="primary" data-action="checkout">${$('#checkout').hidden ? 'Checkout' : 'Return to checkout'} ${icon('arrow')}</button>
    <button class="link" data-collection="Shop">Continue shopping</button></div>`
      : '<div class="empty">Your cart is empty.<button class="primary" data-collection="Shop">Shop now</button></div>',
  );
}

const actions = {
  close: () => dialog.close(),
  search,
  saved: wishlist,
  cart: () => cart(),
  checkout() {
    dialog.close();
    location.hash = 'checkout';
  },
  menu: () => show('Menu', '<nav>' + $('header nav').innerHTML + '</nav>'),
  home() {
    category = categories[0];
    collection = 'Shop';
    $('select').value = 'default';
    render();
  },
  about: () =>
    show(
      'About Forma',
      '<p>Forma is a small collection of colorful objects for everyday life. Think sculptural lamps, soft textiles and cheerful ceramics for the places you call home.</p><p>This sample store uses demo products and reviews. Your cart, favorites and new reviews stay in this browser.</p><button class="primary" data-collection="Shop">Shop all products</button>',
      'message',
    ),
  write() {
    const form = $('dialog form');
    form.hidden = !form.hidden;
    $('[data-action="write"]').textContent = form.hidden ? 'Write a review' : 'Cancel';
    if (!form.hidden) {
      form.scrollIntoView({ block: 'nearest' });
      form.querySelector('input').focus({ preventScroll: true });
    }
  },
};

document.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  }
  const button = e.target.closest('button,a');
  if (!button) return;
  const data = button.dataset;
  if (data.action) actions[data.action]();
  if (data.collection) {
    dialog.close();
    if (!$('#checkout').hidden) location.hash = 'shop';
    category = categories[0];
    collection = data.collection;
    render();
    $('#shop').scrollIntoView({ behavior: 'smooth' });
  }
  if (data.category) {
    category = data.category;
    render();
    document.querySelector(`[data-category="${category}"]`).focus({ preventScroll: true });
  }
  if (data.product) detail(product(data.product));
  if (data.reviews) {
    if (dialog.open) $('.reviews').scrollIntoView();
    else detail(product(data.reviews), true);
  }
  if (data.save) {
    const id = Number(data.save);
    if (state.saved.includes(id)) state.saved = state.saved.filter((x) => x !== id);
    else state.saved.push(id);
    button.setAttribute('aria-pressed', state.saved.includes(id));
    save();
    if (dialog.open && $('#title').textContent === 'Wishlist') showList(state.saved.map(product));
  }
  const id = data.add || data.less || data.remove;
  if (id) {
    const qty = (state.cart[id] || 0) + (data.add ? 1 : -1);
    if (qty && !data.remove) state.cart[id] = qty;
    else delete state.cart[id];
    const scroll = dialog.scrollTop;
    save();
    cart();
    if (data.less || data.remove || button.closest('.quantity')) {
      dialog.scrollTop = scroll;
      dialog
        .querySelector(`[data-${data.add ? 'add' : 'less'}="${id}"]`)
        ?.focus({ preventScroll: true });
    }
  }
});
render();
