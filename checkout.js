const order = $('#order');
const checkoutPage = $('#checkout');
const shopTitle = document.title;
let completedTotal = null;

function updateSummary() {
  let subtotal = 0;
  $('#items').innerHTML = Object.entries(state.cart)
    .map(([id, qty]) => {
      const item = product(id);
      const amount = item.price * qty;
      subtotal += amount;
      return `<div class="purchase">
      <div>${photo(item)}<b aria-label="Quantity ${qty}">${qty}</b></div>
      <span><strong>${item.name}</strong><small>${item.category}</small></span>
      <strong>${money(amount)}</strong>
    </div>`;
    })
    .join('');
  const shipping = Number(order.elements.delivery.value);
  $('#subtotal').textContent = money(subtotal);
  $('#shipping').textContent = shipping ? money(shipping) : 'Free';
  $('#total').textContent = money(subtotal + shipping);
  return subtotal + shipping;
}

function renderCheckout() {
  const empty = Object.keys(state.cart).length === 0;
  const complete = empty && completedTotal !== null;
  order.hidden = empty;
  $('#outcome').hidden = !empty;
  $('#back-to-cart').hidden = empty;
  $('#checkout h1').hidden = empty;
  if (!empty) {
    updateSummary();
    return;
  }
  $('#outcome .stamp').innerHTML = complete
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>'
    : icon('bag');
  $('#outcome h2').textContent = complete ? 'Demo order complete!' : 'Your cart is empty';
  $('#outcome p').textContent = complete
    ? `Your demo total was ${money(completedTotal)}. No payment was taken and no items will be shipped.`
    : 'Add a product to your cart to start checkout.';
}

function routeCheckout() {
  const active = location.hash === '#checkout';
  if (!active && checkoutPage.hidden) return;
  if (dialog.open) dialog.close();
  checkoutPage.hidden = !active;
  $('#store').hidden = active;
  document.title = active ? 'Checkout — Forma' : shopTitle;
  if (active) {
    renderCheckout();
    $('#checkout h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else {
    completedTotal = null;
    if (location.hash === '#shop') $('#shop').scrollIntoView();
    else window.scrollTo(0, 0);
    if (location.hash === '#cart') cart();
  }
}

$('#back-to-cart').onclick = () => {
  location.hash = 'cart';
};
$('#edit-cart').onclick = cart;
dialog.addEventListener('close', () => {
  if (!checkoutPage.hidden) renderCheckout();
});
order.addEventListener('change', (e) => {
  if (e.target.name === 'delivery') updateSummary();
});

$('#sample').onclick = () => {
  const sample = {
    email: 'alex@example.com',
    firstName: 'Alex',
    lastName: 'Taylor',
    street: '123 Sample Street',
    unit: 'Apt 4',
    city: 'Portland',
    region: 'Oregon',
    postal: '97205',
    country: 'United States',
  };
  for (const [name, value] of Object.entries(sample)) {
    order.elements[name].value = value;
  }
};

for (const field of order.querySelectorAll('input[required]')) {
  field.pattern = '.*\\S.*';
}

order.onsubmit = (e) => {
  e.preventDefault();
  if (!Object.keys(state.cart).length) return;
  completedTotal = updateSummary();
  state.cart = {};
  save();
  order.reset();
  renderCheckout();
  $('#outcome a').focus({ preventScroll: true });
  window.scrollTo(0, 0);
};

window.addEventListener('hashchange', routeCheckout);
routeCheckout();
