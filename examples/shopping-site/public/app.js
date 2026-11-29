const productsElement = document.querySelector('#products');
const cartElement = document.querySelector('#cart');
const quoteElement = document.querySelector('#quote');
const orderElement = document.querySelector('#order');
const errorElement = document.querySelector('#error');
const couponElement = document.querySelector('#coupon');
const quoteButton = document.querySelector('#quote-button');
const checkoutButton = document.querySelector('#checkout-button');
const cart = new Map();
let products = [];
let lastQuote = null;
let key = null;
let busy = false;
const yen = (value) => `${value.toLocaleString('ja-JP')}円`;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function showError(error) {
  errorElement.textContent = error ? error.message : '';
  errorElement.hidden = !error;
}

function buttons() {
  document.querySelectorAll('input, select').forEach((input) => { input.disabled = busy; });
  document.querySelectorAll('[data-add]').forEach((button) => {
    button.disabled = busy || products.find((product) => product.sku === button.dataset.add).stock === 0;
  });
  quoteButton.disabled = busy || cart.size === 0;
  checkoutButton.disabled = busy || !lastQuote;
}

function invalidate() {
  lastQuote = null;
  key = null;
  quoteElement.textContent = 'カートを作り、見積りを確認してください。';
  showError(null);
  renderCart();
  buttons();
}

function quantity(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 20) {
    throw new Error('数量は1〜20の整数で入力してください。');
  }
  return number;
}

function renderProducts() {
  productsElement.replaceChildren();
  for (const product of products) {
    const card = element('article');
    card.append(element('h3', product.title), element('p', `${yen(product.price)} / 在庫 ${product.stock}`));
    const label = element('label', '数量 ');
    const input = element('input');
    Object.assign(input, { type: 'number', min: '1', max: '20', value: '1' });
    input.setAttribute('aria-label', `${product.title}の追加数量`);
    label.append(input);
    const button = element('button', `${product.title}を追加`);
    button.dataset.add = product.sku;
    button.addEventListener('click', () => {
      try {
        cart.set(product.sku, quantity((cart.get(product.sku) ?? 0) + quantity(input.value)));
        invalidate();
      } catch (error) {
        showError(error);
      }
    });
    card.append(label, button);
    productsElement.append(card);
  }
  buttons();
}

function renderCart() {
  cartElement.replaceChildren();
  if (cart.size === 0) return cartElement.append(element('p', 'カートは空です。'));
  for (const [sku, count] of cart) {
    const product = products.find((item) => item.sku === sku);
    const row = element('p', `${product.title} / ${yen(product.price)} × `);
    const input = element('input');
    Object.assign(input, { type: 'number', min: '1', max: '20', value: String(count) });
    input.setAttribute('aria-label', `${product.title}のカート数量`);
    input.addEventListener('change', () => {
      try {
        cart.set(sku, quantity(input.value));
        invalidate();
      } catch (error) {
        input.value = String(count);
        showError(error);
      }
    });
    row.append(input);
    cartElement.append(row);
  }
}

function renderPrice(container, quote) {
  const list = element('dl');
  for (const [label, value] of [
    ['小計', quote.subtotal], ['数量割引', -quote.bulkDiscount],
    ['クーポン割引', -quote.couponDiscount], ['送料', quote.shipping], ['合計', quote.total],
  ]) {
    list.append(element('dt', label), element('dd', yen(value)));
  }
  container.append(list);
}

async function request(path, input, idempotencyKey) {
  const headers = { 'Content-Type': 'application/json' };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  const response = await fetch(path, input === undefined ? {} : {
    method: 'POST', headers, body: JSON.stringify(input),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

async function perform(operation) {
  busy = true;
  buttons();
  showError(null);
  try {
    await operation();
  } catch (error) {
    showError(error);
  } finally {
    busy = false;
    buttons();
  }
}

const input = () => ({
  lines: [...cart].map(([sku, quantity]) => ({ sku, quantity })), coupon: couponElement.value,
});

couponElement.addEventListener('change', invalidate);
quoteButton.addEventListener('click', () => perform(async () => {
  lastQuote = await request('/api/quote', input());
  quoteElement.replaceChildren();
  renderPrice(quoteElement, lastQuote);
}));
checkoutButton.addEventListener('click', () => perform(async () => {
  key ??= crypto.randomUUID();
  const result = await request('/api/orders', input(), key);
  orderElement.replaceChildren(element('p', `注文 ${result.order.id} を確定しました${result.replayed ? '（再送結果）' : ''}。`));
  for (const item of result.order.quote.items) {
    orderElement.append(element('p', `${item.title} × ${item.quantity} / ${yen(item.lineTotal)}`));
  }
  renderPrice(orderElement, result.order.quote);
  cart.clear();
  invalidate();
  products = await request('/api/products');
  renderProducts();
}));

await perform(async () => {
  products = await request('/api/products');
  renderProducts();
  renderCart();
});
