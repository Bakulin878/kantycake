"use strict";

const discuss = "Подберём с Аделиной";
const custom = "Своя начинка";
const cakeFillings = ["Красный бархат", "Красный бархат с клубникой", "Сникерс"];
const cakeWeight = { unit: "кг", min: 1.5, max: 30, step: 0.5 };
const boxedQuantity = { unit: "шт.", choices: [4, 6, 9, 12] };

const catalog = [
  {
    id: "cake", name: "Торты", category: "cakes", price: 2400, variablePrice: true,
    summary: "От 1,5 кг · оформление по вашему эскизу",
    description: "Торт к празднику с индивидуальным оформлением. Напишите о декоре в заявке.",
    quantity: cakeWeight, fillings: cakeFillings,
  },
  {
    id: "kids", name: "Детские торты", category: "cakes", price: 2400, variablePrice: true,
    summary: "От 1,5 кг · декор по теме праздника",
    description: "Торт для детского праздника. Подберём оформление под любимого героя или тему.",
    quantity: cakeWeight, fillings: cakeFillings,
  },
  {
    id: "wedding", name: "Свадебные торты", category: "cakes", price: 2400, variablePrice: true,
    summary: "От 1,5 кг · одноярусные и многоярусные",
    description: "Ориентир по весу — около 150 г на гостя. Для разных ярусов можно обсудить разные начинки.",
    quantity: cakeWeight, fillings: cakeFillings,
    bases: [{ label: "Одноярусный", price: 2400 }, { label: "Многоярусный", price: 2600 }],
    baseLabel: "Ярусы",
  },
  {
    id: "bento", name: "Бенто-торты", category: "bento", price: 1700, variablePrice: true,
    summary: "Мини-торты · надпись или рисунок на заказ",
    description: "Небольшой торт на 1–3 человек. Напишите желаемый текст или опишите рисунок в заявке.",
    quantity: { unit: "шт.", min: 1, max: 30, step: 1 }, fillings: ["Красный бархат"],
  },
  {
    id: "cupcakes", name: "Капкейки", category: "sets", price: 300,
    summary: "Наборы по 4, 6, 9 или 12 штук",
    description: "Капкейки с кремом. Посыпки из наличия входят в стоимость.",
    quantity: boxedQuantity, fillings: [],
  },
  {
    id: "trifles", name: "Трайфлы", category: "sets", price: 400,
    summary: "Десерты в стаканчиках · от 4 штук",
    description: "Бисквит, крем и начинка слоями. Посыпки из наличия входят в стоимость.",
    quantity: boxedQuantity, fillings: ["Карамельно-банановая"],
    bases: [{ label: "Красный бархат", price: 400 }, { label: discuss, price: 400 }],
    baseLabel: "Основа",
  },
  {
    id: "mochi", name: "Моти", category: "sets", price: 300,
    summary: "Рисовые десерты · наборы по 4, 6 или 9 штук",
    description: "Набор моти с нежной начинкой. Доступные вкусы можно уточнить в заявке.",
    quantity: { unit: "шт.", choices: [4, 6, 9] }, fillings: [],
  },
];

const $ = (id) => document.getElementById(id);
const rubles = new Intl.NumberFormat("ru-RU");
const money = (amount) => `${rubles.format(amount)} ₽`;
const quantityText = (product, quantity) => `${rubles.format(quantity)} ${product.quantity.unit}`;
const imagePath = (product) => `assets/${product.id}.jpg`;
const storageKey = "kantycake-cart-v1";
const productDialog = $("product-dialog");
const cartDialog = $("cart-dialog");
const checkout = $("checkout-form");
const cartItems = $("cart-items");
const cartTrigger = document.querySelector("[data-open-cart]");

let activeProduct;
let cartView = "cart";
let cart = loadCart();

function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

function validQuantity(product, quantity) {
  if (product.quantity.choices) return product.quantity.choices.includes(quantity);
  const { min, max, step } = product.quantity;
  return quantity >= min && quantity <= max && Number.isInteger((quantity - min) / step);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => {
      const product = catalog.find(({ id }) => id === item?.id);
      return product && validQuantity(product, item.quantity)
        && (product.bases ? product.bases.some(({ label }) => label === item.base) : item.base === "")
        && [discuss, custom, ...product.fillings].includes(item.filling)
        && typeof item.customFilling === "string" && item.customFilling.length <= 80;
    });
  } catch {
    return [];
  }
}

function unitPrice(product, base) {
  return product.bases?.find(({ label }) => label === base)?.price ?? product.price;
}

function lineTotal(item) {
  const product = catalog.find(({ id }) => id === item.id);
  return unitPrice(product, item.base) * item.quantity;
}

function cartTotal() {
  return cart.reduce((total, item) => total + lineTotal(item), 0);
}

function renderCatalog(category) {
  const visibleProducts = category === "all" ? catalog : catalog.filter((product) => product.category === category);
  $("products").innerHTML = visibleProducts.map((product) => {
    const unit = product.quantity.unit === "кг" || product.quantity.choices ? `/${product.quantity.unit}` : "";
    const price = `${product.variablePrice ? "от " : ""}${money(product.price)}${unit}`;
    return `
      <article class="product-card">
        <button class="product-photo" type="button" data-product="${product.id}" aria-label="Открыть карточку: ${product.name}">
          <img src="${imagePath(product)}" alt="${product.name} KantyCake" ${catalog.indexOf(product) > 3 ? 'loading="lazy"' : ""} width="600" height="600">
        </button>
        <div class="product-content">
          <h3>${product.name}</h3>
          <p>${product.summary}</p>
          <div class="product-bottom">
            <strong>${price}</strong>
            <button type="button" class="button secondary" data-product="${product.id}" aria-label="Выбрать: ${product.name}">Выбрать <span aria-hidden="true">↗</span></button>
          </div>
        </div>
      </article>`;
  }).join("");
}

function setOptions(select, values) {
  select.replaceChildren(...values.map(({ value, label }) => new Option(label, value)));
}

function openProduct(product) {
  activeProduct = product;
  $("product-title").textContent = product.name;
  $("product-image").src = imagePath(product);
  $("product-image").alt = `${product.name} KantyCake`;
  $("product-description").textContent = product.description;
  const baseField = $("base-field");
  baseField.hidden = !product.bases;
  baseField.firstChild.textContent = product.baseLabel || "Основа";
  setOptions($("product-base"), (product.bases || []).map(({ label }) => ({ value: label, label })));
  setOptions($("product-filling"), [discuss, ...product.fillings, custom].map((label) => ({ value: label, label })));
  $("custom-filling").value = "";

  const { choices, min, max, step, unit } = product.quantity;
  const quantitySelect = $("product-quantity-select");
  const quantityInput = $("product-quantity-input");
  $("quantity-select-field").hidden = !choices;
  quantitySelect.disabled = !choices;
  setOptions(quantitySelect, (choices || []).map((value) => ({ value, label: quantityText(product, value) })));
  $("quantity-input-field").hidden = Boolean(choices);
  quantityInput.disabled = Boolean(choices);
  quantityInput.required = !choices;
  if (!choices) {
    $("quantity-input-label").textContent = unit === "кг" ? "Вес торта, кг" : "Количество, шт.";
    quantityInput.min = min;
    quantityInput.max = max;
    quantityInput.step = step;
    quantityInput.value = min;
  }
  $("product-price-label").textContent = product.variablePrice ? "Предварительная сумма" : "Стоимость без доп. декора";
  updateProduct();
  productDialog.showModal();
}

function selectedQuantity() {
  return activeProduct.quantity.choices ? Number($("product-quantity-select").value) : $("product-quantity-input").valueAsNumber;
}

function updateProduct() {
  const hasCustomFilling = $("product-filling").value === custom;
  const customInput = $("custom-filling");
  $("custom-field").hidden = !hasCustomFilling;
  customInput.disabled = !hasCustomFilling;
  customInput.required = hasCustomFilling;
  const quantity = selectedQuantity();
  const price = unitPrice(activeProduct, $("product-base").value);
  const unit = activeProduct.quantity.unit === "кг" ? "кг" : "штуку";
  const prefix = activeProduct.variablePrice ? "от " : "";
  $("product-note").textContent = `Базовая цена ${prefix}${money(price)} за ${unit}. Дополнительный декор оплачивается отдельно.`;
  const total = validQuantity(activeProduct, quantity) ? `${prefix}${money(price * quantity)}` : "—";
  $("product-total").textContent = total;
}

function cartDetails(item) {
  const filling = item.filling === custom ? item.customFilling : item.filling;
  return [item.base, `Начинка: ${filling}`].filter(Boolean).join(" · ");
}

function adjustedQuantity(product, quantity, direction) {
  const { choices, step } = product.quantity;
  return choices ? choices[choices.indexOf(quantity) + direction] : quantity + step * direction;
}

function renderCart() {
  cartItems.innerHTML = cart.map((item, index) => {
    const product = catalog.find(({ id }) => id === item.id);
    const canDecrease = validQuantity(product, adjustedQuantity(product, item.quantity, -1));
    const canIncrease = validQuantity(product, adjustedQuantity(product, item.quantity, 1));
    return `
      <article class="cart-item">
        <img src="${imagePath(product)}" alt="" width="70" height="70">
        <div>
          <h3>${product.name}</h3>
          <p>${escapeHtml(cartDetails(item))}</p>
          <div class="quantity-controls">
            <button type="button" data-cart-action="decrease" data-index="${index}" aria-label="Уменьшить количество: ${product.name}" ${canDecrease ? "" : "disabled"}>−</button>
            <span>${quantityText(product, item.quantity)}</span>
            <button type="button" data-cart-action="increase" data-index="${index}" aria-label="Увеличить количество: ${product.name}" ${canIncrease ? "" : "disabled"}>+</button>
          </div>
        </div>
        <div class="cart-item-price">
          <strong>${money(lineTotal(item))}</strong>
          <button type="button" data-cart-action="remove" data-index="${index}" aria-label="Убрать из корзины: ${product.name}">Убрать</button>
        </div>
      </article>`;
  }).join("");
  $("cart-count").textContent = cart.length;
  cartTrigger.setAttribute("aria-label", `Корзина, позиций: ${cart.length}`);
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
  if (view === "checkout") checkout.elements.name.focus();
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
    const product = catalog.find(({ id }) => id === item.id);
    return `• ${product.name}, ${quantityText(product, item.quantity)} — ${money(lineTotal(item))}\n  ${cartDetails(item)}`;
  });
  return [
    "Здравствуйте, Аделина! Хочу оставить заявку KantyCake.", "", ...orderLines, "",
    `Предварительная сумма: ${money(cartTotal())}`,
    `Дата: ${date}`,
    `Получение: ${fields.get("fulfillment")}`,
    fields.has("address") ? `Адрес доставки: ${fields.get("address").trim()}` : "Самовывоз: Уфа, ул. Российская, 10",
    `Имя: ${fields.get("name").trim()}`,
    `Телефон: ${fields.get("phone").trim()}`,
    ...(fields.get("note").trim() ? [`Пожелания: ${fields.get("note").trim()}`] : []),
  ].join("\n");
}

$("catalog-filters").addEventListener("click", (event) => {
  const active = event.target.closest("[data-category]");
  if (!active) return;
  for (const button of $("catalog-filters").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button === active);
  }
  renderCatalog(active.dataset.category);
});

$("products").addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (button) openProduct(catalog.find(({ id }) => id === button.dataset.product));
});

$("product-form").addEventListener("input", updateProduct);
$("product-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const quantity = selectedQuantity();
  if (!validQuantity(activeProduct, quantity)) return;
  const customInput = $("custom-filling");
  if (!customInput.disabled && !customInput.value.trim()) {
    customInput.value = "";
    customInput.reportValidity();
    return;
  }
  const item = {
    id: activeProduct.id,
    base: $("product-base").value,
    filling: $("product-filling").value,
    customFilling: customInput.disabled ? "" : customInput.value.trim(),
    quantity,
  };
  const matching = cart.find((entry) => entry.id === item.id && entry.base === item.base
    && entry.filling === item.filling && entry.customFilling === item.customFilling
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
    const product = catalog.find(({ id }) => id === item.id);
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
    $("send-order").href = `https://wa.me/79276388900?text=${encodeURIComponent(message)}`;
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

renderCatalog("all");
renderCart();
updateFulfillment();
