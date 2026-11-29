
const foodItems = [
  {
    id: 1,
    name: "Dilli Wali Chaat",
    category: "Chaat",
    price: 89,
    rating: 4.9,
    tag: "Bestseller",
    description: "Crispy papdi, tangy chutneys & all the drama.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Paneer Tikka Roll",
    category: "Rolls",
    price: 149,
    rating: 4.8,
    tag: "Crowd fave",
    description: "Smoky paneer wrapped in a soft flaky paratha.",
    image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Steamy Momos",
    category: "Momos",
    price: 119,
    rating: 4.9,
    tag: "Hot & fresh",
    description: "Soft little dumplings with spicy red chutney.",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Homestyle Thali",
    category: "Meals",
    price: 199,
    rating: 4.7,
    tag: "Full meal",
    description: "Comfort food with dal, sabzi, roti & rice.",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Chocolate Brownie",
    category: "Desserts",
    price: 99,
    rating: 4.8,
    tag: "Sweet tooth",
    description: "Fudgy, gooey and absolutely worth it.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Masala Fries",
    category: "Chaat",
    price: 79,
    rating: 4.6,
    tag: "Snack attack",
    description: "Golden fries tossed in our secret masala.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    name: "Classic Veg Roll",
    category: "Rolls",
    price: 109,
    rating: 4.7,
    tag: "Quick bite",
    description: "Crunchy veggies, mint chutney & a little spice.",
    image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    name: "Gulab Jamun",
    category: "Desserts",
    price: 69,
    rating: 4.9,
    tag: "Sweet classic",
    description: "Warm, soft and soaked in cardamom syrup.",
    image: "https://images.unsplash.com/photo-1666190094764-3c7a7f1f5d8b?auto=format&fit=crop&w=600&q=80"
  }
];

const foodGrid = document.getElementById("foodGrid");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");

const cartCount = document.getElementById("cartCount");
const cartTitleCount = document.getElementById("cartTitleCount");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const deliveryFee = document.getElementById("deliveryFee");
const cartTotal = document.getElementById("cartTotal");

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const toast = document.getElementById("toast");

let activeCategory = "All";
let searchTerm = "";
let cart = [];
let favorites = new Set();

const FREE_DELIVERY_LIMIT = 499;
const DELIVERY_CHARGE = 35;

function formatPrice(amount) {
  return `₹${amount}`;
}

// Render food cards
function renderFoodItems() {
  const filteredItems = foodItems.filter(item => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm) ||
      item.description.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  if (filteredItems.length === 0) {
    foodGrid.innerHTML = `
      <div class="empty-menu">
        <h3>No bites found 🥲</h3>
        <p>Try searching for something else.</p>
      </div>
    `;
    return;
  }

  foodGrid.innerHTML = filteredItems.map(item => {
    const isFavorite = favorites.has(item.id);

    return `
      <article class="food-card">
        <div class="food-image-wrap">
          <img
            class="food-image"
            src="${item.image}"
            alt="${item.name}"
            loading="lazy"
          >

          <span class="food-tag">${item.tag}</span>

          <button
            class="favorite-button ${isFavorite ? "favorited" : ""}"
            data-favorite="${item.id}"
            aria-label="Add ${item.name} to favourites"
          >
            ${isFavorite ? "♥" : "♡"}
          </button>
        </div>

        <div class="food-info">
          <div class="food-name-row">
            <h3 class="food-name">${item.name}</h3>
            <span class="food-rating">★ ${item.rating}</span>
          </div>

          <p class="food-description">${item.description}</p>

          <div class="food-bottom">
            <span class="food-price">${formatPrice(item.price)}</span>

            <button class="add-button" data-add="${item.id}">
              <span>+</span> Add
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

// Category filter
categoryList.addEventListener("click", event => {
  const button = event.target.closest(".category");

  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(category => {
    category.classList.toggle("active", category === button);
  });

  renderFoodItems();
});

// Search
searchInput.addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderFoodItems();
});

// Add food or favourite
foodGrid.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");

  if (addButton) {
    addToCart(Number(addButton.dataset.add));
  }

  if (favoriteButton) {
    toggleFavorite(Number(favoriteButton.dataset.favorite));
  }
});

function addToCart(foodId) {
  const existingItem = cart.find(item => item.id === foodId);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: foodId,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  showToast("Added to your happy bag ✨");
}

function toggleFavorite(foodId) {
  if (favorites.has(foodId)) {
    favorites.delete(foodId);
    showToast("Removed from favourites");
  } else {
    favorites.add(foodId);
    showToast("Saved to your foodie wishlist ♥");
  }

  renderFoodItems();
}

// Change quantity
function changeQuantity(foodId, amount) {
  const item = cart.find(item => item.id === foodId);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(cartItem => cartItem.id !== foodId);
  }

  saveCart();
  renderCart();
}

// Remove item
function removeFromCart(foodId) {
  cart = cart.filter(item => item.id !== foodId);

  saveCart();
  renderCart();
  showToast("Item removed from your bag");
}

// Calculate subtotal
function getSubtotal() {
  return cart.reduce((total, cartItem) => {
    const food = foodItems.find(item => item.id === cartItem.id);

    return total + food.price * cartItem.quantity;
  }, 0);
}

// Render cart drawer
function renderCart() {
  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = getSubtotal();
  const fee = subtotal === 0 || subtotal >= FREE_DELIVERY_LIMIT
    ? 0
    : DELIVERY_CHARGE;

  cartCount.textContent = totalQuantity;
  cartTitleCount.textContent = `(${totalQuantity})`;

  cartSubtotal.textContent = formatPrice(subtotal);
  deliveryFee.textContent = fee === 0 && subtotal > 0
    ? "FREE"
    : formatPrice(fee);

  cartTotal.textContent = formatPrice(subtotal + fee);

  const progress = Math.min(
    (subtotal / FREE_DELIVERY_LIMIT) * 100,
    100
  );

  document.getElementById("progressFill").style.width = `${progress}%`;

  const deliveryMessage = document.getElementById("deliveryMessage");

  if (subtotal === 0) {
    deliveryMessage.textContent = "Add something delicious to your bag!";
  } else if (subtotal >= FREE_DELIVERY_LIMIT) {
    deliveryMessage.textContent = "Yay! You've unlocked free delivery 🎉";
  } else {
    deliveryMessage.textContent =
      `Add ₹${FREE_DELIVERY_LIMIT - subtotal} more for free delivery!`;
  }

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span>🛍️</span>
        <strong>Your bag is feeling lonely.</strong>
        <p>Add a little happiness from the menu!</p>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart.map(cartItem => {
    const food = foodItems.find(item => item.id === cartItem.id);

    return `
      <div class="cart-item">
        <img src="${food.image}" alt="${food.name}">

        <div class="cart-item-info">
          <strong>${food.name}</strong>
          <small>${formatPrice(food.price)} each</small>

          <div class="cart-item-actions">
            <button
              class="quantity-button"
              data-decrease="${food.id}"
              aria-label="Decrease quantity"
            >−</button>

            <span>${cartItem.quantity}</span>

            <button
              class="quantity-button"
              data-increase="${food.id}"
              aria-label="Increase quantity"
            >+</button>

            <button
              class="remove-item"
              data-remove="${food.id}"
            >Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// Cart quantity and remove controls
cartItems.addEventListener("click", event => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");

  if (increase) {
    changeQuantity(Number(increase.dataset.increase), 1);
  }

  if (decrease) {
    changeQuantity(Number(decrease.dataset.decrease), -1);
  }

  if (remove) {
    removeFromCart(Number(remove.dataset.remove));
  }
});

// Open and close cart
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("show");
  document.body.style.overflow = "";
}

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
  }
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});

navLinks.addEventListener("click", event => {
  if (event.target.tagName === "A") {
    navLinks.classList.remove("show");
  }
});

// Toast notification
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// Save cart in localStorage
function saveCart() {
  localStorage.setItem("gullybite-cart", JSON.stringify(cart));
}

function loadCart() {
  try {
    const savedCart = JSON.parse(
      localStorage.getItem("gullybite-cart")
    );

    if (Array.isArray(savedCart)) {
      cart = savedCart.filter(item => {
        return foodItems.some(food => food.id === item.id) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0;
      });
    }
  } catch {
    cart = [];
  }
}

// Demo checkout
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your bag is empty. Add some yummy food!");
    return;
  }

  const total = getSubtotal();
  const fee = total >= FREE_DELIVERY_LIMIT ? 0 : DELIVERY_CHARGE;

  alert(
    `Order summary\n\nSubtotal: ${formatPrice(total)}\n` +
    `Delivery: ${formatPrice(fee)}\n` +
    `Total: ${formatPrice(total + fee)}\n\n` +
    `This is a demo checkout. No real order or payment is made.`
  );
});

// Demo newsletter form
document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("newsletterEmail").value;

  if (email.trim()) {
    showToast("You're on the list! Stay hungry 💌");
    event.target.reset();
  }
});

// Initial setup
loadCart();
renderFoodItems();
renderCart();
