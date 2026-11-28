const products = window.NEX_PRODUCTS;
const byId = new Map(products.map(product => [product.id, product]));
const money = (amount, currency = 'EUR') => new Intl.NumberFormat('en-IE', {
  style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2
}).format(currency === 'PKR' ? amount : amount / 100);
const cartKey = (id, variant) => id + '::' + variant;
function resolveLine(key) {
  const [id, option] = key.split('::');
  const product = byId.get(id);
  if (!product) return null;
  const variant = product.variants.find(item => item.id === (option || product.variants[0].id));
  return variant ? {product, variant} : null;
}
function displayPrice(product) {
  return product.variants.length > 1 ? 'From ' + money(product.price) : money(product.price);
}
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const normalizedPath = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
const path = normalizedPath === '/index' ? '/' : normalizedPath;
const CART_KEY = 'nexumtronics-cart-v3';
function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function cleanCart(value) {
  const result = {};
  if (!value || typeof value !== 'object') return result;
  for (const [key, quantity] of Object.entries(value)) {
    const line = resolveLine(key);
    if (!line || !Number.isInteger(quantity) || quantity < 1) continue;
    const normalizedKey = cartKey(line.product.id, line.variant.id);
    result[normalizedKey] = Math.min(10, (result[normalizedKey] || 0) + quantity);
  }
  return result;
}
const previousCart = readStore('nexumtronics-cart-v2', {});
const firstCatalogVisit = readStore(CART_KEY, null) === null;
let cart = cleanCart(readStore(CART_KEY, firstCatalogVisit ? previousCart : {}));
const catalogChanged = firstCatalogVisit && Object.keys(previousCart).length > Object.keys(cart).length;

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  updateCount();
}
function updateCount() {
  $('cart-count').textContent = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}
const cartItems = () => Object.entries(cart).map(([key, quantity]) => {
  const {product, variant} = resolveLine(key);
  return {...product, key, variant:variant.id, price:variant.price, quantity,
    name:product.name + (product.variants.length > 1 ? ' · ' + variant.label : '')};
});
function totals(items = cartItems()) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = 0;
  return {subtotal, delivery, total:subtotal + delivery};
}
function productCard(product) {
  return '<article class="product-card"><a class="product-picture" href="/product/'+product.id+'"><img loading="lazy" src="/images/'+product.image+'.webp" alt="'+escapeHtml(product.name)+'"></a><div class="product-copy"><small>'+product.sku+' · '+product.category+'</small><h3><a href="/product/'+product.id+'">'+escapeHtml(product.name)+'</a></h3><span class="condition-label '+(product.condition==='Refurbished'?'refurbished':'')+'">'+product.condition+'</span><span class="price">'+displayPrice(product)+'</span><div class="card-actions"><a class="text-link" href="/product/'+product.id+'">View details →</a>'+(product.variants.length > 1 ? '<a class="button small" href="/product/'+product.id+'">Choose options</a>' : '<button class="button small" data-add="'+product.id+'">Add to cart</button>')+'</div></div></article>';
}
function quantityControl(id, quantity, detail = false) {
  return '<div class="quantity"><button type="button" data-quantity="'+id+'" data-delta="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" max="10" step="1" value="'+quantity+'" '+(detail?'id="product-quantity"':'data-cart-quantity="'+id+'"')+' aria-label="Quantity for '+byId.get(id.split('::')[0]).name+'"><button type="button" data-quantity="'+id+'" data-delta="1" aria-label="Increase quantity">+</button></div>';
}
let toastTimer;
function toast(message) {
  $('toast-message').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 5000);
}
function addToCart(id, quantity = 1, variantId) {
  const product = byId.get(id);
  if (!product) return;
  const variant = product.variants.find(item => item.id === variantId) || product.variants[0];
  const key = cartKey(id, variant.id);
  const existing = cart[key] || 0;
  cart[key] = Math.min(10, existing + quantity);
  saveCart();
  toast(existing + quantity > 10 ? 'Maximum 10 of each option per order.' : 'Added to your cart');
}

function breadcrumb(current) {
  return '<div class="breadcrumb"><a href="/">Home</a> / '+current+'</div>';
}
function heading(title, subtitle = '') {
  return '<div class="page-title"><h1>'+title+'</h1>'+(subtitle?'<p class="muted">'+subtitle+'</p>':'')+'</div>';
}
function homePage() {
  const categories = [['Phones','product-01'],['Laptops','product-20'],['Tablets','product-11'],['Audio','product-04'],['Gaming','product-10']];
  $('main').innerHTML = '<div class="wrap"><section class="hero"><div class="hero-copy"><div class="eyebrow">Technology for your everyday</div><h1>Upgrade your<br>everyday.</h1><p>Explore phones, laptops, and everyday tech at prices you’ll love.</p><a class="button" href="/shop">Shop collection <span aria-hidden="true">→</span></a></div><div class="hero-visual"><img class="hero-laptop" src="/images/product-20.webp" alt="Apple MacBook Pro laptop"><img class="hero-phone" src="/images/product-01.webp" alt="Apple iPhone 8"></div></section><section class="section"><div class="section-head"><h2>Shop by category</h2><a class="text-link" href="/shop">Explore all →</a></div><div class="categories">'+categories.map(([name,image])=>'<a class="category" href="/shop?category='+name+'"><img loading="lazy" src="/images/'+image+'.webp" alt=""><span>'+name+' →</span></a>').join('')+'</div></section><section class="section"><div class="section-head"><h2>Everyday essentials</h2><a class="text-link" href="/shop">View all products →</a></div><div class="products home-products">'+[products[0],products[19],products[9],products[24]].map(productCard).join('')+'</div></section><section class="promo"><div><div class="eyebrow" style="color:#9fb8ff">Audio essentials</div><h2>Big sound.<br>Small footprint.</h2><p>Make room for your favorite music.</p><a class="button" href="/shop?category=Audio">Explore audio →</a></div><img loading="lazy" src="/images/promo.webp" alt="Blue Bluetooth speaker"></section><div class="benefits"><div><span class="benefit-icon" aria-hidden="true">⌂</span><strong>Cash on delivery</strong><p>Preview the cash-on-delivery flow.</p></div><div><span class="benefit-icon" aria-hidden="true">↗</span><strong>Delivery across Pakistan</strong><p>Free delivery on all orders.</p></div><div><span class="benefit-icon" aria-hidden="true">?</span><strong>Here to help</strong><p><a href="/contact">Ask us about a product or order.</a></p></div></div></div>';
}
function shopPage() {
  const allowed = ['All','Phones','Laptops','Tablets','Audio','Computing','Gaming','Wearables','Charging','Smart Home','Networking'];
  const category = allowed.includes(params.get('category')) ? params.get('category') : 'All';
  const query = params.get('q') || '';
  $('header-search').value = query;
  $('main').innerHTML = '<div class="wrap">'+breadcrumb('Shop')+heading('Find your everyday upgrade', 'Explore all 27 electronics products and choose your favorites.')+'<div class="shop-layout"><aside class="filters" aria-label="Filter products"><h3>Categories</h3>'+allowed.map(name=>'<a class="filter-link '+(category===name?'active':'')+'" href="/shop'+(name==='All'?'':'?category='+name)+'">'+name+'</a>').join('')+'</aside><section><div class="toolbar"><p id="result-count" role="status"></p><label><span class="visually-hidden">Sort products</span><select id="sort"><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="name">Name, A to Z</option></select></label></div><div class="products" id="product-grid"></div></section></div></div>';
  function renderResults() {
    let results = products.filter(product => (category==='All' || product.category===category) && (product.name+' '+product.category+' '+product.condition).toLowerCase().includes(query.toLowerCase()));
    if ($('sort').value==='low') results.sort((a,b)=>a.price-b.price);
    if ($('sort').value==='high') results.sort((a,b)=>b.price-a.price);
    if ($('sort').value==='name') results.sort((a,b)=>a.name.localeCompare(b.name));
    $('result-count').textContent = results.length+(results.length===1?' product':' products')+(query?' for “'+query+'”':'');
    $('product-grid').innerHTML = results.length ? results.map(productCard).join('') : '<div class="empty"><h2>No products found</h2><p>Try another search or browse all products.</p><a class="button" href="/shop">Browse all</a></div>';
  }
  $('sort').addEventListener('change',renderResults);
  renderResults();
}
function productPage() {
  const id = path.split('/')[2];
  const product = byId.get(id);
  if (!product) return notFound();
  document.title = product.name+' | Nexumtronics';
  $('main').innerHTML = '<div class="wrap">'+breadcrumb('<a href="/shop">Shop</a> / '+product.name)+'<section class="product-detail"><div class="detail-picture"><img src="/images/'+product.image+'.webp" alt="'+escapeHtml(product.name)+'"></div><div class="detail-copy"><div class="eyebrow">'+product.category+'</div><h1>'+escapeHtml(product.name)+'</h1><div class="price" id="detail-price">'+money(product.price)+'</div>'+(product.variants.length > 1 ? '<label class="field option-field" for="product-option">Choose an option<select id="product-option">'+product.variants.map(variant=>'<option value="'+variant.id+'">'+variant.label+' — '+money(variant.price)+'</option>').join('')+'</select></label>' : '')+'<p class="muted" style="font-size:12px">Product '+product.number+' · '+product.sku+'</p><span class="pill">'+product.condition+'</span><p class="muted">'+product.description+'</p><label for="product-quantity">Quantity</label><div class="purchase-row">'+quantityControl(id,1,true)+'<button class="button" id="detail-add">Add to cart →</button></div><p class="muted" style="font-size:13px">Cash on delivery · Delivery calculated at checkout</p><ul class="feature-list">'+product.features.map(feature=>'<li>'+feature+'</li>').join('')+'</ul><a class="back-link" href="/contact">Have a product question? →</a></div></section><section class="section"><div class="section-head"><h2>You might also like</h2><a class="text-link" href="/shop">View all →</a></div><div class="products home-products">'+products.filter(item=>item.id!==id).slice(0,4).map(productCard).join('')+'</div></section></div>';
  if ($('product-option')) $('product-option').addEventListener('change', () => {
    const variant = product.variants.find(item => item.id === $('product-option').value);
    $('detail-price').textContent = money(variant.price);
  });
  $('detail-add').addEventListener('click',()=>{
    if (!$('product-quantity').reportValidity()) return;
    addToCart(id,Number($('product-quantity').value),$('product-option')?.value);
  });
}
function summary(items, showButton = false) {
  const amounts = totals(items);
  return '<aside class="panel summary"><h2>Order summary</h2>'+(!showButton?items.map(item=>'<div class="order-product"><img src="/images/'+item.image+'.webp" alt=""><span>'+item.name+'<br><span class="muted">Qty '+item.quantity+'</span></span><strong>'+money(item.price*item.quantity)+'</strong></div>').join(''):'')+'<div class="summary-row"><span>Subtotal</span><span>'+money(amounts.subtotal)+'</span></div><div class="summary-row"><span>Delivery</span><span>'+(amounts.delivery?money(amounts.delivery):'Free')+'</span></div><div class="summary-row summary-total"><span>Total</span><span>'+money(amounts.total)+'</span></div><p class="muted" style="font-size:12px">All prices in EUR. Cash-on-delivery checkout preview.</p>'+(showButton?'<a class="button full" href="/checkout">Proceed to checkout →</a><a class="back-link" href="/shop">Continue shopping</a>':'<a class="back-link" href="/cart">Edit cart</a>')+'</aside>';
}
function emptyCart() {
  return '<div class="wrap">'+breadcrumb('Cart')+'<div class="empty"><h1>Your cart is empty</h1><p>Find your next everyday essential and add it to your cart.</p><a class="button" href="/shop">Explore products →</a></div></div>';
}
function cartPage() {
  const items = cartItems();
  if (!items.length) { $('main').innerHTML = emptyCart(); return; }
  const amounts = totals(items);
  $('main').innerHTML = '<div class="wrap">'+breadcrumb('Cart')+heading('Your shopping cart', 'Review your items before checkout.')+'<div class="split"><section><div class="panel">'+items.map(item=>'<article class="cart-item"><a href="/product/'+item.id+'"><img src="/images/'+item.image+'.webp" alt="'+item.name+'"></a><div><h3><a href="/product/'+item.id+'">'+item.name+'</a></h3><small>'+money(item.price)+' each</small><button class="remove" data-remove="'+item.key+'">Remove</button></div><div class="cart-controls">'+quantityControl(item.key,item.quantity)+'<span class="price">'+money(item.price*item.quantity)+'</span></div></article>').join('')+'</div><p class="notice">'+'Free delivery is included with your order.'+'</p></section>'+summary(items,true)+'</div></div>';
}
function field(name,label,attrs='',wide=false) {
  return '<label class="field '+(wide?'wide':'')+'">'+label+'<input name="'+name+'" '+attrs+' required></label>';
}
function checkoutPage() {
  if (!cartItems().length) { $('main').innerHTML = emptyCart(); return; }
  $('main').innerHTML = '<div class="wrap">'+breadcrumb('<a href="/cart">Cart</a> / Checkout')+heading('Checkout', 'Preview the cash-on-delivery checkout experience.')+'<div class="split"><form id="checkout-form" class="panel"><p class="notice">Frontend demo · Your entries stay in this browser.</p><div class="checkout-section"><h2 class="form-heading">Contact details</h2><div class="form-grid">'+field('name','Full name','autocomplete="name" minlength="2" maxlength="100"')+field('phone','Mobile number','type="tel" autocomplete="tel" placeholder="03XX XXXXXXX" pattern="[+0-9 ()-]{10,20}" maxlength="20"')+field('email','Email address','type="email" autocomplete="email" maxlength="150"',true)+'</div></div><div class="checkout-section"><h2 class="form-heading">Delivery address</h2><div class="form-grid">'+field('address','Street address','autocomplete="street-address" placeholder="House, street, area" minlength="8" maxlength="250"',true)+field('city','City','autocomplete="address-level2" minlength="2" maxlength="80"')+'<label class="field">Province / territory<select name="province" required><option value="">Choose province</option>'+['Punjab','Sindh','Khyber Pakhtunkhwa','Balochistan','Islamabad Capital Territory','Azad Jammu and Kashmir','Gilgit-Baltistan'].map(value=>'<option>'+value+'</option>').join('')+'</select></label><label class="field">Postal code <span class="muted">(optional)</span><input name="postal" autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{5}" maxlength="5"></label><label class="field">Country<input value="Pakistan" readonly aria-readonly="true"></label><label class="field wide">Order notes <span class="muted">(optional)</span><textarea name="notes" maxlength="500" placeholder="Apartment number, landmark, or delivery instructions"></textarea></label></div></div><div class="checkout-section"><h2 class="form-heading">Payment method</h2><label class="cod"><input type="radio" name="payment" value="cod" checked><span><strong>Cash on delivery</strong><small>Cash-on-delivery payment preview.</small></span></label></div><label class="check"><input type="checkbox" name="confirmed" required><span>I have reviewed the demo items and total, including the <a class="text-link" href="/delivery">delivery information</a> and <a class="text-link" href="/privacy">privacy policy</a>.</span></label><p class="error" id="checkout-error" role="alert"></p><button class="button full" id="place-order">Create demo order →</button></form><div id="checkout-summary">'+summary(cartItems())+'</div></div></div>';
  $('checkout-form').addEventListener('submit',placeOrder);
}
function placeOrder(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const items = cartItems().map(item => ({
    id: item.id, variant: item.variant, name: item.name,
    price: item.price, quantity: item.quantity, key: item.key
  }));
  if (!items.length) { cartPage(); return; }
  const id = crypto.randomUUID();
  const amounts = totals();
  const order = {
    id, reference: 'DEMO-' + id.slice(0, 8).toUpperCase(),
    items, ...amounts, currency: 'EUR',
    createdAt: new Date().toISOString()
  };
  try {
    sessionStorage.setItem('nex-demo-order-' + id, JSON.stringify(order));
  } catch {
    $('checkout-error').textContent = 'Please enable browser session storage to preview the confirmation.';
    return;
  }
  cart = cleanCart(readStore(CART_KEY, cart));
  for (const item of items) {
    cart[item.key] = Math.max(0, (cart[item.key] || 0) - item.quantity);
    if (!cart[item.key]) delete cart[item.key];
  }
  saveCart();
  location.href = '/order-confirmation?order=' + encodeURIComponent(id);
}
function confirmationPage() {
  const id = params.get('order');
  let order;
  try { order = JSON.parse(sessionStorage.getItem('nex-demo-order-' + id)); } catch {}
  if (!order || !Array.isArray(order.items)) return orderMissing();
  $('main').innerHTML = '<div class="wrap"><section class="confirmation"><div class="success-icon" aria-hidden="true">✓</div><div class="eyebrow">Checkout preview</div><h1>Demo order created.</h1><p class="muted">This is a frontend preview saved in your current browser session.</p><div class="panel"><div class="summary-row"><span>Demo reference</span><strong>'+escapeHtml(order.reference)+'</strong></div><div class="summary-row"><span>Status</span><span class="pill">Demo only</span></div><div class="summary-row"><span>Payment preview</span><span>Cash on delivery</span></div>'+order.items.map(item=>'<div class="summary-row"><span>'+escapeHtml(item.name)+' × '+item.quantity+'</span><strong>'+money(item.price*item.quantity)+'</strong></div>').join('')+'<div class="summary-row"><span>Delivery</span><span>Free</span></div><div class="summary-row summary-total"><span>Demo total</span><span>'+money(order.total)+'</span></div></div><a class="button" href="/shop">Continue shopping →</a></section></div>';
}
function orderMissing() {
  $('main').innerHTML = '<div class="wrap empty"><h1>Demo order unavailable</h1><p>Create a checkout preview in this browser tab to see its confirmation.</p><a class="button" href="/shop">Browse products</a></div>';
}

function contentPage(title,html) {
  $('main').innerHTML = '<div class="wrap">'+breadcrumb(title)+'<article class="content-page">'+heading(title)+html+'</article></div>';
}
function aboutPage() {
  contentPage('Technology that fits your everyday.','<p class="lead">Nexumtronics brings phones, laptops, tablets, audio, and everyday accessories together in one place.</p><img style="border-radius:16px;margin-top:25px;width:100%;max-height:370px;object-fit:cover" src="/images/product-21.webp" alt="Apple MacBook Air laptop"><h2>Explore with confidence</h2><p>Browse by category, compare prices, and check product details before adding your favorites to your cart.</p><h2>A simpler way to order</h2><p>Choose your products and preview the cash-on-delivery checkout. The cart shows your selected prices and delivery total.</p><h2>Questions before ordering?</h2><p>Explore the contact page and its form preview.</p><a class="button" href="/shop">Explore the collection →</a>');
}
function faqPage() {
  const faqs = [
    ['How do I try checkout?','Add items to your cart, review quantities, and continue to checkout. Enter sample details, then select Create demo order. The confirmation is stored in your current browser session.'],
    ['Which payment option is shown?','The checkout previews a cash-on-delivery payment option.'],
    ['How much is delivery?','Delivery is currently free for all orders. Your checkout shows the full total in euros.'],
    ['Where do you deliver?','The checkout currently accepts delivery addresses in Pakistan. Use the contact page for questions about your area.'],
    ['Where is my order reference?','Your demo reference appears after checkout. The confirmation is available in the same browser tab until the session is cleared.'],
    ['Can I change my cart?','You can change quantities or remove products on the cart page before creating a checkout preview.'],
    ['How do I check device compatibility?','Read the product details and contact us with your device model if you need to confirm compatibility.'],
    ['Does the contact form work?','The frontend form checks your entries and previews a local confirmation.']
  ];
  contentPage('Frequently asked questions',faqs.map(([question,answer])=>'<details class="faq"><summary>'+question+'</summary><p>'+answer+'</p></details>').join(''));
}
function contactPage() {
  $('main').innerHTML = '<div class="wrap">'+breadcrumb('Contact')+heading('Let’s help you out.', 'Questions about products, delivery, or your order?')+'<div class="contact-grid"><section class="panel"><h2>Contact Nexumtronics</h2><p class="muted">Preview the contact form below. Your entries stay in this browser.</p><h3 style="margin-top:28px">Before you send</h3><p><a class="text-link" href="/faq">Read common questions →</a></p><p><a class="text-link" href="/delivery">Delivery information →</a></p><p class="muted" style="font-size:13px">Please avoid sending payment details or sensitive documents.</p></section><form id="contact-form"><div class="form-grid">'+field('name','Full name','autocomplete="name" minlength="2" maxlength="100"')+field('email','Email address','type="email" autocomplete="email" maxlength="150"')+'<label class="field wide">Order reference <span class="muted">(optional)</span><input name="reference" id="contact-reference" maxlength="80"></label><label class="field wide">Your message<textarea name="message" required minlength="10" maxlength="2000"></textarea></label></div><p class="error" id="contact-error" role="alert"></p><button class="button" id="send-message">Preview message →</button><p id="contact-status" class="status" role="status"></p></form></div></div>';
  $('contact-reference').value = params.get('order') || '';
  $('contact-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    $('contact-status').textContent = 'Your form is valid. This frontend demo previews the message locally.';
    $('contact-error').textContent = '';
  });
}
function notFound() {
  contentPage('Page not found','<p class="lead">The page you’re looking for is unavailable.</p><a class="button" href="/shop">Browse products</a>');
}
document.addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.add) addToCart(button.dataset.add);
  if (button.dataset.remove) { delete cart[button.dataset.remove]; saveCart(); cartPage(); }
  if (button.dataset.quantity) {
    const id = button.dataset.quantity;
    const delta = Number(button.dataset.delta);
    if ($('product-quantity') && path.startsWith('/product/')) {
      const input = $('product-quantity');
      input.value = Math.min(10, Math.max(1,(Number(input.value)||1)+delta));
    } else {
      cart[id] = Math.min(10,Math.max(1,(cart[id]||1)+delta));
      saveCart(); cartPage();
    }
  }
});
document.addEventListener('change',event=>{
  if (event.target.dataset.cartQuantity) {
    const id = event.target.dataset.cartQuantity;
    cart[id] = Math.min(10,Math.max(1,Math.floor(Number(event.target.value)||1)));
    saveCart(); cartPage();
  }
});
window.addEventListener('storage',event=>{
  if (event.key===CART_KEY) {
    cart = cleanCart(readStore(CART_KEY,{}));
    updateCount();
    if (path==='/cart') cartPage();
    if (path==='/checkout') {
      if (!cartItems().length) location.href = '/cart';
      else if ($('checkout-summary')) $('checkout-summary').innerHTML = summary(cartItems());
    }
  }
});
$('toast-close').addEventListener('click',()=> $('toast').classList.remove('show'));
saveCart();
if (catalogChanged) toast('Our product range has changed. Please review your selections.');
const routes = {'/':homePage,'/shop':shopPage,'/cart':cartPage,'/checkout':checkoutPage,'/order-confirmation':confirmationPage,'/about':aboutPage,'/contact':contactPage,'/faq':faqPage,
'/delivery':()=>contentPage('Delivery & returns','<p class="lead">Review delivery charges and payment details before placing your order.</p><h2>Delivery within Pakistan</h2><p>Delivery is currently free for all orders. Product prices and checkout totals are displayed in euros.</p><h2>Cash on delivery</h2><p>The checkout shows a cash-on-delivery option and previews the full order total.</p><h2>Delivery timing</h2><p>This frontend design previews the delivery information shown during checkout.</p><h2>Changes, damaged items, and returns</h2><p>The contact page includes a form preview for product and order questions.</p><a class="button" href="/contact">Contact us →</a>'),
'/privacy':()=>contentPage('Privacy policy','<p class="lead">This frontend preview keeps shopping activity in your browser.</p><h2>Shopping cart</h2><p>Your cart is stored locally on this device so it is available as you browse pages.</p><h2>Checkout preview</h2><p>The form validates your entries in the browser. The demo confirmation stores product names, quantities, prices, and a reference number in your current browser session.</p><h2>Contact form</h2><p>The contact form validates your entries locally and shows a preview confirmation.</p><h2>Product images</h2><p>Product photos are ordinary files served with the website.</p>')};
if (path.startsWith('/product/')) productPage(); else (routes[path] || notFound)();
