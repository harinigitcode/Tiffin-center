// Simple restaurant billing + menu CRUD + monthly sales in plain JS

const MENU_STORAGE_KEY = "harini_menu_items";
const SALES_STORAGE_KEY = "harini_sales";

const defaultMenu = [
  {
    id: "idly",
    name: "Idly",
    price: 20,
    image:
      "https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "dosa",
    name: "Dosa",
    price: 40,
    image:
      "https://images.pexels.com/photos/1624488/pexels-photo-1624488.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "poori",
    name: "Poori",
    price: 35,
    image:
      "https://images.pexels.com/photos/14386712/pexels-photo-14386712.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "vadai",
    name: "Vadai",
    price: 15,
    image:
      "https://images.pexels.com/photos/792403/pexels-photo-792403.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "tea",
    name: "Tea",
    price: 12,
    image:
      "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "coffee",
    name: "Coffee",
    price: 18,
    image:
      "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "juice",
    name: "Juice",
    price: 30,
    image:
      "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
];

let menuItems = [];
let cart = [];

function loadMenuFromStorage() {
  try {
    const stored = localStorage.getItem(MENU_STORAGE_KEY);
    if (!stored) {
      menuItems = [...defaultMenu];
      saveMenuToStorage();
    } else {
      menuItems = JSON.parse(stored);
    }
  } catch (e) {
    console.error("Failed to load menu, using defaults", e);
    menuItems = [...defaultMenu];
  }
}

function saveMenuToStorage() {
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
}

function loadSales() {
  try {
    const stored = localStorage.getItem(SALES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to load sales", e);
    return [];
  }
}

function saveSales(sales) {
  localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
}

function formatCurrency(value) {
  return "₹" + value.toFixed(2);
}

function renderMenu() {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";

  menuItems.forEach((item) => {
    const card = document.createElement("div");
    card.className = "menu-card";
    card.dataset.id = item.id;

    card.innerHTML = `
      <img src="${item.image || ""}" alt="${item.name}" onerror="this.style.display='none';" />
      <div class="menu-card-body">
        <div class="menu-card-name">${item.name}</div>
        <div class="menu-card-price">${formatCurrency(item.price)}</div>
        <div class="menu-card-note">Click to add to cart</div>
      </div>
    `;

    card.addEventListener("click", () => addToCart(item.id));
    grid.appendChild(card);
  });
}

function addToCart(itemId) {
  const item = menuItems.find((m) => m.id === itemId);
  if (!item) return;

  const existing = cart.find((c) => c.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
  }
  renderCart();
}

function updateCartQty(itemId, delta) {
  const item = cart.find((c) => c.id === itemId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== itemId);
  }
  renderCart();
}

function removeFromCart(itemId) {
  cart = cart.filter((c) => c.id !== itemId);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function renderCart() {
  const tbody = document.getElementById("cartItems");
  const totalEl = document.getElementById("billTotal");
  const dateEl = document.getElementById("billDate");

  tbody.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const lineTotal = item.qty * item.price;
    total += lineTotal;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>
        <div class="qty-controls">
          <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
        </div>
      </td>
      <td>${formatCurrency(item.price)}</td>
      <td>${formatCurrency(lineTotal)}</td>
      <td>
        <button class="btn icon-btn danger" data-remove="${item.id}">X</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  totalEl.textContent = formatCurrency(total);
  const now = new Date();
  dateEl.textContent = now.toLocaleString();

  tbody.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const delta = parseInt(btn.getAttribute("data-delta"), 10);
      updateCartQty(id, delta);
    });
  });

  tbody.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-remove");
      removeFromCart(id);
    });
  });
}

function renderManageMenu() {
  const tbody = document.getElementById("manageMenuBody");
  tbody.innerHTML = "";

  menuItems.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>
        <button class="btn icon-btn secondary" data-edit="${item.id}">Edit</button>
        <button class="btn icon-btn danger" data-delete="${item.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-edit");
      startEditMenuItem(id);
    });
  });

  tbody.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-delete");
      if (confirm("Delete this menu item?")) {
        deleteMenuItem(id);
      }
    });
  });
}

function generateIdFromName(name) {
  return name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now().toString(36);
}

function startEditMenuItem(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  document.getElementById("menuItemId").value = item.id;
  document.getElementById("menuName").value = item.name;
  document.getElementById("menuPrice").value = item.price;
  document.getElementById("menuImage").value = item.image || "";
}

function deleteMenuItem(id) {
  menuItems = menuItems.filter((m) => m.id !== id);
  saveMenuToStorage();
  renderMenu();
  renderManageMenu();
}

function resetMenuForm() {
  document.getElementById("menuItemId").value = "";
  document.getElementById("menuName").value = "";
  document.getElementById("menuPrice").value = "";
  document.getElementById("menuImage").value = "";
}

function handleMenuFormSubmit(event) {
  event.preventDefault();
  const idField = document.getElementById("menuItemId");
  const nameField = document.getElementById("menuName");
  const priceField = document.getElementById("menuPrice");
  const imageField = document.getElementById("menuImage");

  const name = nameField.value.trim();
  const price = Number(priceField.value);
  const image = imageField.value.trim();

  if (!name || !price || price <= 0) {
    alert("Please enter a valid name and price.");
    return;
  }

  const existingId = idField.value;
  if (existingId) {
    const item = menuItems.find((m) => m.id === existingId);
    if (item) {
      item.name = name;
      item.price = price;
      item.image = image || item.image;
    }
  } else {
    const newItem = {
      id: generateIdFromName(name),
      name,
      price,
      image: image || "",
    };
    menuItems.push(newItem);
  }

  saveMenuToStorage();
  renderMenu();
  renderManageMenu();
  resetMenuForm();
}

function recordSaleFromCart() {
  if (!cart.length) {
    alert("Cart is empty. Please add items before recording a sale.");
    return false;
  }

  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const now = new Date();

  const sale = {
    id: "sale-" + now.getTime(),
    timestamp: now.toISOString(),
    total,
    items: cart.map((c) => ({ id: c.id, name: c.name, qty: c.qty, price: c.price })),
  };

  const sales = loadSales();
  sales.push(sale);
  saveSales(sales);
  return true;
}

function renderSalesReport() {
  const sales = loadSales();
  const tbody = document.getElementById("salesReportBody");
  tbody.innerHTML = "";

  if (!sales.length) {
    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td colspan="3" class="muted">No data yet. Complete a payment to record sales.</td>';
    tbody.appendChild(tr);
    return;
  }

  const byMonth = {};
  sales.forEach((sale) => {
    const d = new Date(sale.timestamp);
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    if (!byMonth[key]) {
      byMonth[key] = { total: 0, count: 0 };
    }
    byMonth[key].total += sale.total;
    byMonth[key].count += 1;
  });

  Object.keys(byMonth)
    .sort()
    .forEach((monthKey) => {
      const info = byMonth[monthKey];
      const [year, month] = monthKey.split("-");
      const label = `${month}/${year}`;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${label}</td>
        <td>${formatCurrency(info.total)}</td>
        <td>${info.count}</td>
      `;
      tbody.appendChild(tr);
    });
}

function openQrModal() {
  const modal = document.getElementById("qrModal");
  modal.classList.remove("hidden");
}

function closeQrModal() {
  const modal = document.getElementById("qrModal");
  modal.classList.add("hidden");
}

function handlePaymentReceived() {
  const success = recordSaleFromCart();
  if (!success) return;
  alert("Payment recorded and added to monthly sales.");
  clearCart();
  renderSalesReport();
  closeQrModal();
}

function initEvents() {
  document.getElementById("clearCartBtn").addEventListener("click", () => {
    if (!cart.length) return;
    if (confirm("Clear all items from the cart?")) {
      clearCart();
    }
  });

  document.getElementById("printBillBtn").addEventListener("click", () => {
    if (!cart.length) {
      alert("Cart is empty. Add some items before printing.");
      return;
    }
    window.print();
  });

  document.getElementById("payNowBtn").addEventListener("click", () => {
    if (!cart.length) {
      alert("Cart is empty. Add some items before paying.");
      return;
    }
    openQrModal();
  });

  document.getElementById("qrCancelBtn").addEventListener("click", () => {
    closeQrModal();
  });

  document.getElementById("qrConfirmBtn").addEventListener("click", () => {
    handlePaymentReceived();
  });

  document.getElementById("menuForm").addEventListener("submit", handleMenuFormSubmit);
  document.getElementById("resetMenuFormBtn").addEventListener("click", resetMenuForm);

  document.getElementById("refreshReportBtn").addEventListener("click", renderSalesReport);
}

document.addEventListener("DOMContentLoaded", () => {
  loadMenuFromStorage();
  renderMenu();
  renderCart();
  renderManageMenu();
  renderSalesReport();
  initEvents();
});

