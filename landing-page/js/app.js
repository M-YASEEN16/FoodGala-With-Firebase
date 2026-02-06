/* ===============================
   Dummy Food Data
================================ */
const foodData = [
  {
    id: 1,
    name: "Classic Beef Burger",
    vendor: "Burger King",
    price: 12.99,
    image: "assets/burger.png",
    rating: 4.8
  },
  {
    id: 2,
    name: "Pepperoni Feast Pizza",
    vendor: "Pizza Hut",
    price: 18.5,
    image: "assets/pizza.png",
    rating: 4.9
  },
  {
    id: 3,
    name: "Premium Sushi Platter",
    vendor: "Sushi Master",
    price: 24,
    image: "assets/sushi.png",
    rating: 4.9
  },
  {
    id: 4,
    name: "Grilled Chicken Salad",
    vendor: "Healthy Bites",
    price: 10.5,
    image: "assets/hero-bg.png",
    rating: 4.6
  },
  {
    id: 5,
    name: "Cheesy Mushroom Burger",
    vendor: "Burger King",
    price: 14.5,
    image: "assets/burger.png",
    rating: 4.7
  },
  {
    id: 6,
    name: "Spicy Tuna Roll",
    vendor: "Sushi Master",
    price: 16,
    image: "assets/sushi.png",
    rating: 4.8
  }
];

/* ===============================
   Global State (Persistent)
================================ */
let cart = JSON.parse(localStorage.getItem("food_cart")) || [];
let favorites = JSON.parse(localStorage.getItem("food_favorites")) || [];
let isLoggedIn = JSON.parse(localStorage.getItem("isLoggedIn")) || false;

/* ===============================
   DOM Elements
================================ */
const foodContainer = document.getElementById("food-container");
const cartBadge = document.querySelector(".cart-badge");
const loginBtn = document.querySelector('button[onclick="handleLogin()"]');

/* ===============================
   Init
================================ */
document.addEventListener("DOMContentLoaded", () => {
  renderFoodItems();
  updateCartBadge();
  syncLoginUI();
  initAnimations();
});

/* ===============================
   Render Food Cards
================================ */
function renderFoodItems() {
  foodContainer.innerHTML = foodData
    .map(
      food => `
    <div class="col-lg-4 col-md-6 gs-food-card">
      <div class="card h-100 border-0 shadow-sm rounded-4 food-card">
        <div class="food-img-wrapper">
          <img src="${food.image}" alt="${food.name}" loading="lazy">
          <button 
            class="fav-btn ${favorites.some(f => f.id === food.id) ? "active" : ""}"
            aria-label="Add to favorites"
            onclick="toggleFavorite(${food.id})"
          >
            <i class="fas fa-heart"></i>
          </button>
        </div>
        <div class="card-body p-4">
          <div class="d-flex justify-content-between mb-2">
            <small class="text-muted">
              <i class="fas fa-store me-1 text-primary"></i>${food.vendor}
            </small>
            <small class="text-warning">
              <i class="fas fa-star me-1"></i>${food.rating}
            </small>
          </div>
          <h5 class="fw-bold">${food.name}</h5>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <h5 class="text-primary fw-bold mb-0">$${food.price.toFixed(2)}</h5>
            <button 
              class="btn btn-sm btn-primary rounded-pill px-3"
              onclick="addToCart(${food.id})"
            >
              <i class="fas fa-plus me-1"></i> Add
            </button>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

/* ===============================
   Add to Cart (Qty Logic)
================================ */
window.addToCart = function (id) {
  if (!isLoggedIn) {
    Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login to add items to cart",
      confirmButtonColor: "#FF6B6B"
    });
    return;
  }

  const item = foodData.find(f => f.id === id);
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  localStorage.setItem("food_cart", JSON.stringify(cart));
  updateCartBadge();

  Swal.fire({
    icon: "success",
    title: "Added to Cart",
    text: `${item.name} added successfully`,
    timer: 1400,
    showConfirmButton: false
  });
};

/* ===============================
   Favorites (Login Guard)
================================ */
window.toggleFavorite = function (id) {
  if (!isLoggedIn) {
    Swal.fire({
      icon: "info",
      title: "Login Required",
      text: "Login to save favorites",
      confirmButtonColor: "#FF6B6B"
    });
    return;
  }

  const index = favorites.findIndex(f => f.id === id);
  const item = foodData.find(f => f.id === id);

  if (index === -1) {
    favorites.push(item);
  } else {
    favorites.splice(index, 1);
  }

  localStorage.setItem("food_favorites", JSON.stringify(favorites));
  renderFoodItems();
};

/* ===============================
   Cart Badge
================================ */
function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalQty;
}

/* ===============================
   Cart Modal
================================ */
window.showCart = function () {
  if (!cart.length) {
    Swal.fire("Cart Empty", "Add some food first 🍔", "info");
    return;
  }

  const list = cart
    .map(
      item => `
      <li class="list-group-item d-flex justify-content-between">
        ${item.name} x ${item.qty}
        <span class="fw-bold">$${(item.price * item.qty).toFixed(2)}</span>
      </li>
    `
    )
    .join("");

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  Swal.fire({
    title: "Your Cart",
    html: `
      <ul class="list-group mb-3">${list}</ul>
      <h5>Total: $${total.toFixed(2)}</h5>
    `,
    confirmButtonText: "Place Order",
    showCancelButton: true,
    confirmButtonColor: "#FF6B6B"
  }).then(res => {
    if (res.isConfirmed) {
      Swal.fire("Order Placed!", "Food is on the way 🚀", "success");
      cart = [];
      localStorage.setItem("food_cart", JSON.stringify(cart));
      updateCartBadge();
    }
  });
};

/* ===============================
   Login Simulation (Firebase Ready)
================================ */
window.handleLogin = function () {
  isLoggedIn = !isLoggedIn;
  localStorage.setItem("isLoggedIn", JSON.stringify(isLoggedIn));
  syncLoginUI();

  Swal.fire({
    icon: "success",
    title: isLoggedIn ? "Logged In" : "Logged Out",
    timer: 1200,
    showConfirmButton: false
  });
};

function syncLoginUI() {
  if (!loginBtn) return;

  if (isLoggedIn) {
    loginBtn.textContent = "Logout";
    loginBtn.classList.replace("btn-primary", "btn-outline-dark");
  } else {
    loginBtn.textContent = "Login";
    loginBtn.classList.replace("btn-outline-dark", "btn-primary");
  }
}

/* ===============================
   Feedback Form
================================ */
document
  .getElementById("feedback-form")
  .addEventListener("submit", e => {
    e.preventDefault();
    Swal.fire("Thank You!", "Feedback submitted ❤️", "success");
    e.target.reset();
  });

/* ===============================
   GSAP Animations
================================ */
function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".navbar", {
    y: -80,
    opacity: 0,
    duration: 1
  });

  gsap.from(".hero-text > *", {
    y: 40,
    opacity: 0,
    stagger: 0.2,
    duration: 1
  });

  gsap.utils.toArray(".gs-reveal").forEach(el => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 80%"
      },
      y: 40,
      opacity: 0,
      duration: 0.8
    });
  });

  gsap.from(".gs-food-card", {
    scrollTrigger: {
      trigger: "#food-container",
      start: "top 75%"
    },
    y: 50,
    opacity: 0,
    stagger: 0.15,
    duration: 0.8
  });
}
