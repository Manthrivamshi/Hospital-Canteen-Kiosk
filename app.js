const categories = ["All", "Meals", "Snacks", "Drinks", "Patient-friendly"];

const menuItems = [
  {
    id: "veg-thali",
    name: "Veg Thali",
    category: "Meals",
    price: 95,
    calories: 620,
    prep: "12 min",
    tags: ["Veg", "Balanced"],
    art: "thali",
    tone: "art-gold"
  },
  {
    id: "idli-sambar",
    name: "Idli Sambar",
    category: "Meals",
    price: 55,
    calories: 310,
    prep: "8 min",
    tags: ["Veg", "Light"],
    art: "idli",
    tone: "art-blue"
  },
  {
    id: "curd-rice",
    name: "Curd Rice",
    category: "Patient-friendly",
    price: 50,
    calories: 280,
    prep: "6 min",
    tags: ["Low spice", "Soft"],
    art: "bowl",
    tone: "art-teal"
  },
  {
    id: "poha",
    name: "Poha",
    category: "Snacks",
    price: 45,
    calories: 260,
    prep: "7 min",
    tags: ["Veg", "Quick"],
    art: "plate",
    tone: "art-gold"
  },
  {
    id: "veg-sandwich",
    name: "Veg Sandwich",
    category: "Snacks",
    price: 65,
    calories: 340,
    prep: "9 min",
    tags: ["Veg", "Takeaway"],
    art: "sandwich",
    tone: "art-red"
  },
  {
    id: "diabetic-meal",
    name: "Diabetic Meal Box",
    category: "Patient-friendly",
    price: 110,
    calories: 420,
    prep: "14 min",
    tags: ["No sugar", "Low oil"],
    art: "box",
    tone: "art-teal"
  },
  {
    id: "lemon-water",
    name: "Fresh Lemon Water",
    category: "Drinks",
    price: 25,
    calories: 70,
    prep: "3 min",
    tags: ["Fresh", "Cold"],
    art: "glass",
    tone: "art-blue"
  },
  {
    id: "tea",
    name: "Tea",
    category: "Drinks",
    price: 15,
    calories: 90,
    prep: "4 min",
    tags: ["Hot", "Quick"],
    art: "cup",
    tone: "art-red"
  }
];

const state = {
  category: "All",
  query: "",
  cart: new Map(),
  mode: "Dine-in",
  payment: "UPI",
  recentOrders: JSON.parse(localStorage.getItem("canteenOrders") || "[]")
};

const els = {
  clock: document.querySelector("#clock"),
  categoryTabs: document.querySelector("#categoryTabs"),
  menuGrid: document.querySelector("#menuGrid"),
  searchInput: document.querySelector("#searchInput"),
  cartList: document.querySelector("#cartList"),
  cartCount: document.querySelector("#cartCount"),
  subtotal: document.querySelector("#subtotal"),
  serviceFee: document.querySelector("#serviceFee"),
  total: document.querySelector("#total"),
  placeOrder: document.querySelector("#placeOrder"),
  resetOrder: document.querySelector("#resetOrder"),
  modeButtons: document.querySelectorAll(".mode-button"),
  paymentOptions: document.querySelector("#paymentOptions"),
  qrPreview: document.querySelector("#qrPreview"),
  wardFields: document.querySelector("#wardFields"),
  wardInput: document.querySelector("#wardInput"),
  patientInput: document.querySelector("#patientInput"),
  successModal: document.querySelector("#successModal"),
  successTitle: document.querySelector("#successTitle"),
  receiptLines: document.querySelector("#receiptLines"),
  newOrder: document.querySelector("#newOrder"),
  printReceipt: document.querySelector("#printReceipt"),
  recentOrders: document.querySelector("#recentOrders")
};

function money(value) {
  return `Rs ${value}`;
}

function iconUse(id) {
  return `<svg aria-hidden="true"><use href="#${id}"></use></svg>`;
}

function dishSvg(type) {
  const common = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"';
  const steam = '<path d="M47 29c-7-7 7-10 0-17M61 29c-7-7 7-10 0-17M75 29c-7-7 7-10 0-17" />';
  const shapes = {
    thali: `${steam}<ellipse cx="61" cy="61" rx="44" ry="22" /><circle cx="45" cy="58" r="8" /><circle cx="64" cy="58" r="8" /><circle cx="83" cy="58" r="8" />`,
    idli: `${steam}<ellipse cx="61" cy="68" rx="39" ry="14" /><circle cx="47" cy="57" r="13" /><circle cx="75" cy="57" r="13" />`,
    bowl: `${steam}<path d="M25 55h72c-2 21-14 31-36 31S27 76 25 55Z" /><path d="M34 55c7-8 47-8 54 0" />`,
    plate: `<ellipse cx="61" cy="67" rx="43" ry="17" /><path d="M37 57c7-14 34-20 49-6" /><path d="M48 52 41 40M63 49l-1-14M78 52l8-10" />`,
    sandwich: `<path d="M24 70h74L61 34 24 70Z" /><path d="M33 70h56L61 48 33 70Z" /><path d="M42 70c5-10 33-10 38 0" />`,
    box: `<path d="M28 45h66v42H28V45Z" /><path d="m28 45 13-15h40l13 15M42 58h38M42 72h23" />`,
    glass: `<path d="M42 31h38l-5 57H47L42 31Z" /><path d="M45 49h32" /><path d="m69 21-9 16" /><circle cx="59" cy="64" r="4" />`,
    cup: `${steam}<path d="M35 47h48v17a22 22 0 0 1-22 22h-4a22 22 0 0 1-22-22V47Z" /><path d="M83 54h8a9 9 0 0 1 0 18h-8" />`
  };

  return `<svg viewBox="0 0 122 100" role="img" aria-label=""> <g ${common}>${shapes[type]}</g></svg>`;
}

function renderCategories() {
  els.categoryTabs.innerHTML = categories
    .map(
      (category) => `
        <button class="category-tab ${state.category === category ? "active" : ""}" data-category="${category}" role="tab" aria-selected="${state.category === category}" type="button">
          ${category}
        </button>
      `
    )
    .join("");
}

function matchesItem(item) {
  const query = state.query.trim().toLowerCase();
  const isCategoryMatch = state.category === "All" || item.category === state.category;
  const searchBlob = [item.name, item.category, ...item.tags].join(" ").toLowerCase();
  return isCategoryMatch && (!query || searchBlob.includes(query));
}

function renderMenu() {
  const filtered = menuItems.filter(matchesItem);

  els.menuGrid.innerHTML = filtered
    .map(
      (item) => `
        <article class="food-card">
          <div class="dish-art ${item.tone}">
            ${dishSvg(item.art)}
          </div>
          <div class="food-content">
            <div class="food-title">
              <h3>${item.name}</h3>
              <span class="price">${money(item.price)}</span>
            </div>
            <div class="tag-row">
              ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
            </div>
            <div class="food-meta">
              <span>${item.calories} kcal</span>
              <span>${item.prep}</span>
            </div>
            <button class="add-button" data-add="${item.id}" type="button">
              ${iconUse("icon-plus")}
              Add
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function cartEntries() {
  return [...state.cart.values()];
}

function getSubtotal() {
  return cartEntries().reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);
}

function getServiceFee() {
  if (cartEntries().length === 0) return 0;
  return state.mode === "Ward delivery" ? 15 : 0;
}

function getTotal() {
  return getSubtotal() + getServiceFee();
}

function updatePaymentPreview() {
  if (state.payment === "UPI") {
    els.qrPreview.classList.remove("hidden");
    els.qrPreview.querySelector("strong").textContent = `UPI ${money(getTotal())}`;
    return;
  }

  els.qrPreview.classList.add("hidden");
}

function renderCart() {
  const entries = cartEntries();
  const itemCount = entries.reduce((sum, entry) => sum + entry.qty, 0);

  els.cartCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  els.cartList.innerHTML = entries.length
    ? entries
        .map(
          ({ item, qty }) => `
            <div class="cart-item">
              <div>
                <h3>${item.name}</h3>
                <p>${qty} x ${money(item.price)} = ${money(qty * item.price)}</p>
              </div>
              <div class="quantity-controls" aria-label="${item.name} quantity">
                <button data-decrease="${item.id}" type="button" aria-label="Decrease ${item.name}">
                  ${iconUse("icon-minus")}
                </button>
                <span>${qty}</span>
                <button data-increase="${item.id}" type="button" aria-label="Increase ${item.name}">
                  ${iconUse("icon-plus")}
                </button>
              </div>
            </div>
          `
        )
        .join("")
    : `
      <div class="empty-cart">
        ${iconUse("icon-cart")}
        <p>No items added</p>
      </div>
    `;

  els.subtotal.textContent = money(getSubtotal());
  els.serviceFee.textContent = money(getServiceFee());
  els.total.textContent = money(getTotal());
  els.placeOrder.disabled = entries.length === 0;
  updatePaymentPreview();
}

function renderRecentOrders() {
  if (!state.recentOrders.length) {
    els.recentOrders.innerHTML = "";
    return;
  }

  els.recentOrders.innerHTML = `
    <p class="section-label">Recent</p>
    ${state.recentOrders
      .slice(0, 3)
      .map(
        (order) => `
          <div class="recent-order">
            <strong>${order.token}</strong>
            <span>${order.mode} - ${money(order.total)}</span>
          </div>
        `
      )
      .join("")}
  `;
}

function addItem(id) {
  const item = menuItems.find((candidate) => candidate.id === id);
  if (!item) return;
  const existing = state.cart.get(id);
  state.cart.set(id, { item, qty: existing ? existing.qty + 1 : 1 });
  renderCart();
}

function changeQuantity(id, delta) {
  const existing = state.cart.get(id);
  if (!existing) return;
  const nextQty = existing.qty + delta;

  if (nextQty <= 0) {
    state.cart.delete(id);
  } else {
    state.cart.set(id, { ...existing, qty: nextQty });
  }

  renderCart();
}

function resetOrder() {
  state.cart.clear();
  state.mode = "Dine-in";
  state.payment = "UPI";
  els.wardInput.value = "";
  els.patientInput.value = "";
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode);
  });
  document.querySelectorAll(".payment-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.payment === state.payment);
  });
  els.wardFields.classList.add("hidden");
  renderCart();
}

function makeToken() {
  const today = new Date();
  const datePart = `${today.getMonth() + 1}${today.getDate()}`;
  const randomPart = String(Math.floor(100 + Math.random() * 900));
  return `HC-${datePart}-${randomPart}`;
}

function placeOrder() {
  if (!cartEntries().length) return;

  const token = makeToken();
  const total = getTotal();
  const order = {
    token,
    total,
    mode: state.mode,
    payment: state.payment,
    time: new Date().toISOString()
  };

  state.recentOrders.unshift(order);
  state.recentOrders = state.recentOrders.slice(0, 6);
  localStorage.setItem("canteenOrders", JSON.stringify(state.recentOrders));

  els.successTitle.textContent = `Token ${token}`;
  els.receiptLines.innerHTML = `
    <div><span>Items</span><strong>${cartEntries().reduce((sum, entry) => sum + entry.qty, 0)}</strong></div>
    <div><span>Order type</span><strong>${state.mode}</strong></div>
    <div><span>Payment</span><strong>${state.payment}</strong></div>
    <div><span>Total</span><strong>${money(total)}</strong></div>
  `;
  els.successModal.classList.remove("hidden");
  renderRecentOrders();
}

function tickClock() {
  const now = new Date();
  els.clock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

els.categoryTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderMenu();
});

els.menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addItem(button.dataset.add);
});

els.cartList.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");

  if (increase) changeQuantity(increase.dataset.increase, 1);
  if (decrease) changeQuantity(decrease.dataset.decrease, -1);
});

els.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderMenu();
});

els.modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    els.modeButtons.forEach((candidate) => candidate.classList.toggle("active", candidate === button));
    els.wardFields.classList.toggle("hidden", state.mode !== "Ward delivery");
    renderCart();
  });
});

els.paymentOptions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-payment]");
  if (!button) return;
  state.payment = button.dataset.payment;
  document.querySelectorAll(".payment-button").forEach((candidate) => {
    candidate.classList.toggle("active", candidate === button);
  });
  updatePaymentPreview();
});

els.placeOrder.addEventListener("click", placeOrder);
els.resetOrder.addEventListener("click", resetOrder);
els.newOrder.addEventListener("click", () => {
  els.successModal.classList.add("hidden");
  resetOrder();
});
els.printReceipt.addEventListener("click", () => window.print());

els.successModal.addEventListener("click", (event) => {
  if (event.target === els.successModal) {
    els.successModal.classList.add("hidden");
  }
});

renderCategories();
renderMenu();
renderCart();
renderRecentOrders();
tickClock();
setInterval(tickClock, 15000);
