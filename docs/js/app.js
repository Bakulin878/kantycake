"use strict";

const $ = (id) => document.getElementById(id);
const rubles = new Intl.NumberFormat("ru-RU");
const money = (amount) => `${rubles.format(amount)} ₽`;
const quantityText = (product, quantity) => `${rubles.format(quantity)} ${product.quantity.unit}`;
const storageKey = "kantycake-cart-v1";
const productsPerPage = 12;
const productsById = new Map(catalog.map((product) => [product.id, product]));
const products = $("products");
const moreProducts = $("more-products");
const productDialog = $("product-dialog");
const productQuantity = $("product-quantity-input");
const productFilling = $("product-filling");
const cartDialog = $("cart-dialog");
const checkout = $("checkout-form");
const pickupAddress = $("pickup-address")?.textContent.trim() || "Уфа, Комсомольская улица, 106/1";
const cartItems = $("cart-items");
const cartTrigger = document.querySelector("[data-open-cart]");

let activeProduct;
let activeCategory = "all";
let shownProducts = 0;
let cartView = "cart";
let cartWasUpdated = false;
const cart = loadCart();

function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

function validQuantity(product, quantity) {
  const { min, max, step } = product.quantity;
  return Number.isFinite(quantity) && quantity >= min && quantity <= max
    && Number.isInteger((quantity - min) / step);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(saved)) return [];
    const availableItems = saved.filter((item) => {
      const product = productsById.get(item?.id);
      return product && validQuantity(product, item.quantity)
        && (product.fillings?.length ? product.fillings.includes(item.filling) : item.filling === "");
    });
    cartWasUpdated = availableItems.length < saved.length;
    return availableItems;
  } catch {
    return [];
  }
}

function lineTotal(item) {
  return productsById.get(item.id).price * item.quantity;
}

function cartTotal() {
  return cart.reduce((total, item) => total + lineTotal(item), 0);
}

function renderCatalog() {
  const matchingProducts = activeCategory === "all" ? catalog : catalog.filter((product) => (
    activeCategory === "seasonal" ? product.seasonal : product.category === activeCategory
  ));
  const nextProducts = matchingProducts.slice(shownProducts, shownProducts + productsPerPage);
  products.insertAdjacentHTML("beforeend", nextProducts.map((product, index) => {
    const id = escapeHtml(product.id);
    const name = escapeHtml(product.name);
    const image = escapeHtml(product.image);
    const unit = product.quantity.min > 1 ? ` / ${escapeHtml(product.quantity.unit)}` : "";
    const price = `${money(product.price)}${unit}`;
    return `
      <article class="product-card">
        <button class="product-photo" type="button" data-product="${id}" aria-label="Открыть карточку: ${name}">
          <img src="${image}" alt="${name} KantyCake" ${shownProducts + index > 3 ? 'loading="lazy"' : ""} width="600" height="600">
        </button>
        <div class="product-content">
          <h3>${name}</h3>
          ${product.summary ? `<p>${escapeHtml(product.summary)}</p>` : ""}
          <div class="product-bottom">
            <strong>${price}</strong>
            <button type="button" class="button secondary" data-product="${id}" aria-label="Выбрать: ${name}">Выбрать <span aria-hidden="true">↗</span></button>
          </div>
        </div>
      </article>`;
  }).join(""));
  shownProducts += nextProducts.length;
  moreProducts.hidden = shownProducts >= matchingProducts.length;
  $("empty-catalog").hidden = matchingProducts.length > 0;
}

function openProduct(product) {
  activeProduct = product;
  $("product-title").textContent = product.name;
  $("product-image").src = product.image;
  $("product-image").alt = `${product.name} KantyCake`;
  const description = product.description || product.summary || "";
  $("product-description").textContent = description;
  $("product-description").hidden = !description;
  $("product-filling-detail").textContent = fillingText(product.fixedFilling);
  $("product-filling-detail").hidden = !product.fixedFilling;

  const fillings = product.fillings ?? [];
  $("filling-field").hidden = !fillings.length;
  productFilling.disabled = !fillings.length;
  productFilling.replaceChildren(new Option("Выберите начинку", ""), ...fillings.map((label) => new Option(label, label)));

  const { min, max, step, unit } = product.quantity;
  $("quantity-input-label").textContent = unit === "наб." ? "Количество наборов" : "Количество, шт.";
  productQuantity.min = min;
  productQuantity.max = max;
  productQuantity.step = step;
  productQuantity.value = min;
  const minimum = min > 1 ? `От ${quantityText(product, min)} по ${money(product.price)} за штуку. ` : "";
  $("product-note").textContent = `${minimum}Аделина подтвердит доступность и итоговую стоимость.`;
  $("product-source").href = product.sourceUrl;
  updateProduct();
  productDialog.showModal();
}

function updateProduct() {
  const quantity = productQuantity.valueAsNumber;
  $("product-total").textContent = validQuantity(activeProduct, quantity) ? money(activeProduct.price * quantity) : "—";
}

function fillingText(filling) {
  return filling ? `Начинка: ${filling}` : "";
}

function adjustedQuantity(product, quantity, direction) {
  return quantity + product.quantity.step * direction;
}

function renderCart() {
  cartItems.innerHTML = cart.map((item, index) => {
    const product = productsById.get(item.id);
    const name = escapeHtml(product.name);
    const filling = fillingText(item.filling || product.fixedFilling);
    const canDecrease = validQuantity(product, adjustedQuantity(product, item.quantity, -1));
    const canIncrease = validQuantity(product, adjustedQuantity(product, item.quantity, 1));
    return `
      <article class="cart-item">
        <img src="${escapeHtml(product.image)}" alt="" width="70" height="70">
        <div>
          <h3>${name}</h3>
          ${filling ? `<p>${escapeHtml(filling)}</p>` : ""}
          <div class="quantity-controls">
            <button type="button" data-cart-action="decrease" data-index="${index}" aria-label="Уменьшить количество: ${name}" ${canDecrease ? "" : "disabled"}>−</button>
            <span>${escapeHtml(quantityText(product, item.quantity))}</span>
            <button type="button" data-cart-action="increase" data-index="${index}" aria-label="Увеличить количество: ${name}" ${canIncrease ? "" : "disabled"}>+</button>
          </div>
        </div>
        <div class="cart-item-price">
          <strong>${money(lineTotal(item))}</strong>
          <button type="button" data-cart-action="remove" data-index="${index}" aria-label="Убрать из корзины: ${name}">Убрать</button>
        </div>
      </article>`;
  }).join("");
  $("cart-count").textContent = cart.length;
  cartTrigger.setAttribute("aria-label", `Корзина, позиций: ${cart.length}`);
  $("cart-notice").hidden = !cartWasUpdated;
  $("empty-cart").hidden = cart.length > 0;
  $("cart-footer").hidden = cartView !== "cart" || !cart.length;
  $("cart-total").textContent = money(cartTotal());
  $("checkout-total").textContent = money(cartTotal());
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // The cart remains usable in this tab when browser storage is unavailable.
  }
  renderCart();
}

function showCartView(view) {
  cartView = view;
  $("cart-title").textContent = { cart: "Корзина", checkout: "Заявка на заказ", preview: "Проверьте заявку" }[view];
  $("cart-back").hidden = view === "cart";
  $("cart-view").hidden = view !== "cart";
  $("cart-footer").hidden = view !== "cart" || !cart.length;
  checkout.hidden = view !== "checkout";
  $("order-preview").hidden = view !== "preview";
  if (!cartDialog.open) cartDialog.showModal();
  if (view === "checkout") $("cart-title").focus();
  if (view === "preview") $("send-order").focus();
  if (view === "cart") cartDialog.querySelector(".drawer-close").focus();
}

function updateFulfillment() {
  const delivery = checkout.elements.fulfillment.value === "Доставка";
  $("address-field").hidden = !delivery;
  checkout.elements.address.required = delivery;
  checkout.elements.address.disabled = !delivery;
}

function todayInUfa() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Yekaterinburg", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

function orderText(fields) {
  const date = fields.get("date").split("-").reverse().join(".");
  const orderLines = cart.map((item) => {
    const product = productsById.get(item.id);
    const details = [fillingText(item.filling || product.fixedFilling), product.sourceUrl].filter(Boolean).join(" · ");
    return `• ${product.name}, ${quantityText(product, item.quantity)} — ${money(lineTotal(item))}\n  ${details}`;
  });
  return [
    "Здравствуйте, Аделина! Хочу оставить заявку KantyCake.", "", ...orderLines, "",
    `Предварительная сумма: ${money(cartTotal())}`,
    `Дата: ${date}`,
    `Получение: ${fields.get("fulfillment")}`,
    fields.has("address") ? `Адрес доставки: ${fields.get("address").trim()}` : `Самовывоз: ${pickupAddress}`,
    `Имя: ${fields.get("name").trim()}`,
    `Телефон: ${fields.get("phone").trim()}`,
    ...(fields.get("note").trim() ? [`Пожелания: ${fields.get("note").trim()}`] : []),
  ].join("\n");
}

$("catalog-filters").addEventListener("click", (event) => {
  const active = event.target.closest("[data-category]");
  if (!active || active.dataset.category === activeCategory) return;
  for (const button of $("catalog-filters").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button === active);
  }
  activeCategory = active.dataset.category;
  shownProducts = 0;
  products.replaceChildren();
  renderCatalog();
});

moreProducts.addEventListener("click", () => {
  const firstNewProduct = shownProducts;
  renderCatalog();
  products.children[firstNewProduct]?.querySelector(".product-photo").focus();
});

products.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (button) openProduct(productsById.get(button.dataset.product));
});

productQuantity.addEventListener("input", updateProduct);
$("product-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const quantity = productQuantity.valueAsNumber;
  if (!validQuantity(activeProduct, quantity)) return;
  const item = {
    id: activeProduct.id,
    filling: productFilling.value,
    quantity,
  };
  const matching = cart.find((entry) => entry.id === item.id && entry.filling === item.filling
    && validQuantity(activeProduct, entry.quantity + item.quantity));
  if (matching) matching.quantity += item.quantity;
  else cart.push(item);
  saveCart();
  productDialog.close();
  showCartView("cart");
});

cartTrigger.addEventListener("click", () => showCartView("cart"));
$("return-to-catalog").addEventListener("click", () => cartDialog.close());
$("open-checkout").addEventListener("click", () => {
  checkout.elements.date.min = todayInUfa();
  showCartView("checkout");
});
$("cart-back").addEventListener("click", () => showCartView(cartView === "preview" ? "checkout" : "cart"));

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;
  const { index, cartAction } = button.dataset;
  const item = cart[Number(index)];
  if (!item) return;
  if (cartAction === "remove") {
    cart.splice(Number(index), 1);
  } else {
    const product = productsById.get(item.id);
    const next = adjustedQuantity(product, item.quantity, cartAction === "increase" ? 1 : -1);
    if (!validQuantity(product, next)) return;
    item.quantity = next;
  }
  saveCart();
  const focusTarget = cartItems.querySelector(`[data-index="${index}"][data-cart-action="${cartAction}"]:enabled`)
    || cartItems.querySelector(`[data-index="${index}"]:enabled`)
    || (cart.length ? $("open-checkout") : $("return-to-catalog"));
  focusTarget.focus();
});

checkout.addEventListener("change", (event) => {
  if (event.target.name === "fulfillment") updateFulfillment();
});
checkout.elements.phone.addEventListener("input", (event) => event.target.setCustomValidity(""));
checkout.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!cart.length) return;
  const errorNotice = $("checkout-error");
  errorNotice.hidden = true;
  try {
    const { date, phone, name, address } = checkout.elements;
    date.min = todayInUfa();
    name.value = name.value.trim();
    address.value = address.value.trim();
    const digits = phone.value.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15 || !/^\+?[\d\s()-]+$/.test(phone.value.trim())) {
      phone.setCustomValidity("Укажите номер телефона, по которому Аделина сможет связаться с вами.");
    }
    if (!checkout.reportValidity()) return;
    const message = orderText(new FormData(checkout));
    const whatsappUrl = new URL($("contact-whatsapp")?.href ?? "https://wa.me/79276388900");
    whatsappUrl.search = `text=${encodeURIComponent(message)}`;
    $("send-order").href = whatsappUrl.href;
    $("order-message").textContent = message;
    $("copy-status").textContent = "";
    showCartView("preview");
  } catch (error) {
    errorNotice.hidden = false;
    window.KantyCakeMonitoring?.capture(error, "checkout");
  }
});

$("copy-order").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("order-message").textContent);
    $("copy-status").textContent = "Текст заявки скопирован.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($("order-message"));
    selection.removeAllRanges();
    selection.addRange(range);
    $("copy-status").textContent = "Текст выделен. Вы можете скопировать его вручную.";
  }
});

for (const dialog of [productDialog, cartDialog]) {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

renderCatalog();
renderCart();
const checkoutPickupAddress = checkout.querySelector('input[value="Самовывоз"] + span small');
if (checkoutPickupAddress) checkoutPickupAddress.textContent = pickupAddress;
updateFulfillment();
