// --- State Management (Our "Database") ---
let cart = [];
let favorites = [];
let orders = [];
let recentlyViewed = [];
let cartCounter;
let favoriteCounter;
let currentUser;

// --- Static Review Data (In a real app, this would come from a database) ---
const staticReviews = [
  {
    productName: "Pink Starlight Keychain",
    rating: 5,
    comment: "Absolutely love this keychain! It's so cute and well-made.",
    user: "HappyCustomer1",
  },
  {
    productName: "Pink Starlight Keychain",
    rating: 4,
    comment: "Very pretty, but a bit smaller than I expected. Still happy!",
    user: "KeychainLover",
  },
  {
    productName: "Rose Lily Keychain",
    rating: 5,
    comment: "My favorite! The colors are vibrant and it feels durable.",
    user: "RoseFanatic",
  },
  {
    productName: "Crimson Rose Keychain",
    rating: 4,
    comment: "Beautiful design, looks great on my bag. Fast shipping!",
    user: "RedRoseBuyer",
  },
  {
    productName: "Tulip Twin Keychain",
    rating: 5,
    comment: "Unique and adorable. Gets lots of compliments!",
    user: "TulipLover",
  },
];

// Function to load all data from localStorage when the page starts
function loadState() {
  if (!currentUser) return;
  cart = JSON.parse(localStorage.getItem(`pepiCart_${currentUser}`)) || [];
  favorites =
    JSON.parse(localStorage.getItem(`pepiFavorites_${currentUser}`)) || [];
  orders = JSON.parse(localStorage.getItem(`pepiOrders_${currentUser}`)) || [];
}

// Function to save all data to localStorage
function saveState() {
  if (!currentUser) return;
  localStorage.setItem(`pepiCart_${currentUser}`, JSON.stringify(cart));
  localStorage.setItem(
    `pepiFavorites_${currentUser}`,
    JSON.stringify(favorites)
  );
  localStorage.setItem(`pepiOrders_${currentUser}`, JSON.stringify(orders));
}

// --- Initial Setup ---
document.addEventListener("DOMContentLoaded", () => {
  // Simple user simulation. Ask for a username.
  currentUser = sessionStorage.getItem("pepiCurrentUser");
  if (!currentUser) {
    currentUser = prompt(
      "Welcome! To keep your orders private, please enter a username:"
    );
    if (currentUser && currentUser.trim() !== "") {
      sessionStorage.setItem("pepiCurrentUser", currentUser.trim());
    } else {
      alert("A username is required to shop. Please refresh and enter a name.");
      return; // Stop execution if no username is provided
    }
  }

  // Create and append counters once the document is ready
  const cartIcon = document.querySelector(".fa-shopping-cart");
  cartCounter = document.createElement("span");
  cartCounter.className = "cart-counter";
  cartCounter.textContent = "0";
  if (cartIcon) cartIcon.parentElement.appendChild(cartCounter);

  const favoriteIcon = document.querySelector(".fa-heart");
  favoriteCounter = document.createElement("span");
  favoriteCounter.className = "favorite-counter";
  favoriteCounter.textContent = "0";
  if (favoriteIcon) favoriteIcon.parentElement.appendChild(favoriteCounter);

  // Load initial state and products
  renderProducts(); // <-- Render products first!
  loadState();
  updateAllCounters();
  updateRecentlyViewedSection();

  // 1. Mobile Menu Logic
  const menu = document.querySelector("#toggler");
  // When the user scrolls, hide the menu (common UX practice)
  window.onscroll = () => {
    menu.checked = false;
    // Show or hide the "Back to Top" button
    const backToTopBtn = document.querySelector(".back-to-top-btn");
    if (window.scrollY > 300) {
      backToTopBtn.style.display = "flex";
    } else {
      backToTopBtn.style.display = "none";
    }
  };

  initializeButtons();
  initializeSearch();
  populateProductDropdown();
  initializeCategoryFilter();

  // Apply the last selected category filter on page load
  const lastCategory = sessionStorage.getItem("pepiLastCategory");
  if (lastCategory && lastCategory !== "all") {
    const lastCategoryBtn = document.querySelector(
      `.product-menu-btn[data-category="${lastCategory}"]`
    );
    if (lastCategoryBtn) lastCategoryBtn.click();
  }

  // Apply the last search term on page load
  const lastSearch = sessionStorage.getItem("pepiLastSearch");
  if (lastSearch) {
    const searchInput = document.getElementById("product-search");
    if (searchInput) {
      searchInput.value = lastSearch;
      // Trigger the keyup event to apply the filter
      searchInput.dispatchEvent(new Event("keyup"));
    }
  }

  // Logout Logic
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // Clear the current user from session storage
      sessionStorage.removeItem("pepiCurrentUser");
      // Reload the page to prompt for a new user
      window.location.href = "index.html";
    });
  } else {
    document.getElementById("logout-btn").style.display = "none";
  }

  // Hide the loader once all setup is complete
  const loader = document.getElementById("loader");
  if (loader) {
    loader.style.opacity = "0";
    setTimeout(() => (loader.style.display = "none"), 500); // Match CSS transition
  }

  // Make footer link open favorites modal
  const openFavoritesFooter = document.querySelector(".open-favorites-footer");
  if (openFavoritesFooter) {
    openFavoritesFooter.addEventListener("click", (e) => {
      openFavoritesBtn.parentElement.click();
    });
  }
  initializeQuickView();
});

function renderProducts() {
  const productContainer = document.getElementById("product-container");
  if (!productContainer) return;

  // Use the 'products' array from products.js
  products.forEach((product) => {
    const productBox = document.createElement("div");
    productBox.className = "box";
    productBox.dataset.category = product.category || "other";
    productBox.id = product.id;

    let priceHtml = `$${product.price.toFixed(2)}`;
    if (product.oldPrice) {
      priceHtml += ` <span class="old-price">$${product.oldPrice.toFixed(
        2
      )}</span>`;
    }

    productBox.innerHTML = `
      <div class="image">
        ${product.sale ? '<span class="sale-badge">-20%</span>' : ""}
        <img src="${product.image}" alt="${product.name}" />
        <div class="icons">
          <a href="#" class="favorite-btn" aria-label="Add to Favorites"><i class="fas fa-heart"></i></a>
          <a href="#" class="cart-btn">add to cart</a>
          <a href="#" class="share-btn" aria-label="Share"><i class="fas fa-share"></i></a>
        </div>
      </div>
      <div class="content">
        <h3>${product.name}</h3>
        <div class="price">${priceHtml}</div>
      </div>`;
    productContainer.appendChild(productBox);
  });
}

function updateRecentlyViewedSection() {
  const section = document.getElementById("recently-viewed-section");
  const container = document.getElementById("recently-viewed-container");

  if (!section || !container) return;

  if (recentlyViewed.length === 0) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";
  container.innerHTML = "";

  recentlyViewed.forEach((product) => {
    const productBox = document.createElement("div");
    productBox.className = "box";
    productBox.id = product.id;
    // We find the original product box to get its full HTML content
    const originalBox = document.querySelector(`#${product.id}`);
    if (originalBox) {
      productBox.innerHTML = originalBox.innerHTML;
      // Make the image clickable to open quick view again
      productBox.querySelector(".image img").addEventListener("click", () => {
        originalBox.querySelector(".image img").click();
      });
      container.appendChild(productBox);
    }
  });

  // Re-initialize buttons for the newly created elements
  initializeButtonsForContainer(container);
}

function initializeSearch() {
  const searchInput = document.getElementById("product-search");
  if (!searchInput) return;

  searchInput.addEventListener("keyup", () => {
    const searchTerm = searchInput.value.toLowerCase();
    // Save the search term to session storage
    sessionStorage.setItem("pepiLastSearch", searchInput.value);

    const productBoxes = document.querySelectorAll(
      ".products .box-container .box"
    );

    let productsFound = false;
    productBoxes.forEach((box) => {
      const productName = box
        .querySelector(".content h3")
        .textContent.toLowerCase();
      if (productName.includes(searchTerm)) {
        box.style.display = "block";
        productsFound = true;
      } else {
        box.style.display = "none";
      }
    });

    // Show or hide the 'no products found' message
    const noProductsMessage = document.getElementById("no-products-message");
    if (productsFound) {
      noProductsMessage.style.display = "none";
    } else {
      noProductsMessage.style.display = "block";
    }
  });
}

function initializeCategoryFilter() {
  const categoryButtons = document.querySelectorAll(".product-menu-btn");
  const productBoxes = document.querySelectorAll(".products .box");

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Manage active state for buttons
      categoryButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const selectedCategory = button.dataset.category;

      // Save the selected category to session storage
      sessionStorage.setItem("pepiLastCategory", selectedCategory);

      let productsFound = false;
      productBoxes.forEach((box) => {
        const productCategory = box.dataset.category;
        if (
          selectedCategory === "all" ||
          productCategory === selectedCategory
        ) {
          box.style.display = "block";
          productsFound = true;
        } else {
          box.style.display = "none";
        }
      });

      // Show or hide the 'no products found' message
      const noProductsMessage = document.getElementById("no-products-message");
      if (productsFound) {
        noProductsMessage.style.display = "none";
      } else {
        noProductsMessage.style.display = "block";
      }
    });
  });
}

function populateProductDropdown() {
  const dropdownContent = document.getElementById("product-dropdown-content");
  const productBoxes = document.querySelectorAll(
    ".products .box-container .box"
  );
  if (!dropdownContent) return;

  // Clear previous links
  dropdownContent.innerHTML = "";

  productBoxes.forEach((box, index) => {
    const productName = box.querySelector(".content h3").textContent;
    const productPrice = box.querySelector(".content .price").textContent;
    const productImage = box.querySelector(".image img").src;

    // Create a unique ID for each product box
    const productId = `product-${index}`;
    box.id = productId;

    // Create a link for the dropdown
    const link = document.createElement("a");
    link.href = `#${productId}`;
    link.textContent = productName;
    dropdownContent.appendChild(link);
  });
}

function initializeQuickView() {
  const productContainer = document.getElementById("product-container");
  const quickViewModalOverlay = document.querySelector(
    ".quick-view-modal-overlay"
  );
  const closeQuickViewBtn = document.querySelector(".close-quick-view-modal");

  if (!productContainer || !quickViewModalOverlay || !closeQuickViewBtn) return;

  // Event delegation for opening the modal
  productContainer.addEventListener("click", (e) => {
    // Open modal only if an image inside the .image container is clicked
    if (e.target.tagName === "IMG" && e.target.closest(".image")) {
      const box = e.target.closest(".box");
      const productName = box.querySelector(".content h3").textContent;
      const productPrice = box.querySelector(".content .price").textContent;
      const productImageSrc = box.querySelector(".image img").src;

      // Populate and show the modal
      const modalImage = quickViewModalOverlay.querySelector(
        ".quick-view-image img"
      );
      modalImage.src = productImageSrc;
      modalImage.alt = productName;
      quickViewModalOverlay.querySelector("#quick-view-heading").textContent =
        productName;
      quickViewModalOverlay.querySelector(
        ".quick-view-details .price"
      ).textContent = productPrice;

      // --- Handle Sale Price in Quick View ---
      const oldPriceEl = box.querySelector(".content .price .old-price");
      const quickViewPriceContainer = quickViewModalOverlay.querySelector(
        ".quick-view-details .price"
      );
      if (oldPriceEl) {
        // If there's an old price, show it with strikethrough
        quickViewPriceContainer.innerHTML = `${productPrice} <span class="old-price" style="font-size: 2rem; color: #999; text-decoration: line-through;">${oldPriceEl.textContent}</span>`;
      } else {
        quickViewPriceContainer.textContent = productPrice;
      }
      // --- End of Sale Price Handling ---

      // --- Populate Customer Reviews ---
      const reviewsContainer = quickViewModalOverlay.querySelector(
        ".quick-view-reviews-container"
      );
      reviewsContainer.innerHTML = ""; // Clear previous reviews

      const productReviews = staticReviews.filter(
        (review) => review.productName === productName
      );

      if (productReviews.length > 0) {
        productReviews.forEach((review) => {
          const reviewItem = document.createElement("div");
          reviewItem.className = "quick-view-review-item";
          let starsHtml = "";
          for (let i = 0; i < 5; i++) {
            starsHtml += `<i class="fas fa-star${
              i < review.rating ? "" : "-o"
            }"></i>`; // Use fas fa-star for filled, fas fa-star-o for empty
          }
          reviewItem.innerHTML = `
            <div class="stars">${starsHtml}</div>
            <p>${review.comment}</p>
            <span class="user-name">- ${review.user}</span>
          `;
          reviewsContainer.appendChild(reviewItem);
        });
        quickViewModalOverlay.querySelector(
          ".quick-view-reviews"
        ).style.display = "block";
      } else {
        quickViewModalOverlay.querySelector(
          ".quick-view-reviews"
        ).style.display = "none";
      }
      // --- End of Customer Reviews ---

      // --- Add to Recently Viewed ---
      const productId = box.id;
      // Remove if it already exists to avoid duplicates
      recentlyViewed = recentlyViewed.filter((item) => item.id !== productId);
      // Add to the beginning of the array
      recentlyViewed.unshift({
        id: productId,
        name: productName,
      });
      // Keep the list at a max of 4 items
      if (recentlyViewed.length > 4) {
        recentlyViewed.pop();
      }
      saveState();
      updateRecentlyViewedSection();
      // --- End of Recently Viewed ---

      // --- Populate Related Products ---
      const relatedProductsContainer = quickViewModalOverlay.querySelector(
        ".related-products-container"
      );
      relatedProductsContainer.innerHTML = ""; // Clear previous

      const currentCategory = box.dataset.category;
      const allProducts = document.querySelectorAll(".products .box");

      let relatedFound = 0;
      allProducts.forEach((otherBox) => {
        // Find up to 3 related products
        if (relatedFound >= 3) return;

        const otherCategory = otherBox.dataset.category;
        const otherName = otherBox.querySelector(".content h3").textContent;

        // Check if it's in the same category but not the same product
        if (otherCategory === currentCategory && otherName !== productName) {
          const otherImageSrc = otherBox.querySelector(".image img").src;

          const relatedItem = document.createElement("div");
          relatedItem.className = "related-product-item";
          relatedItem.innerHTML = `<img src="${otherImageSrc}" alt="${otherName}">`;

          // When a related item is clicked, it re-opens the quick view for that item
          relatedItem.addEventListener("click", () => {
            otherBox.querySelector(".image img").click();
          });

          relatedProductsContainer.appendChild(relatedItem);
          relatedFound++;
        }
      });

      // Hide the related products section if none were found
      quickViewModalOverlay.querySelector(".related-products").style.display =
        relatedFound > 0 ? "block" : "none";
      // --- End of Related Products ---

      quickViewModalOverlay.style.display = "flex";
    }
  });

  // Logic for the "Add to Cart" button inside the modal
  const quickViewAddToCartBtn = document.querySelector(
    ".quick-view-add-to-cart-btn"
  );
  quickViewAddToCartBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const productName = quickViewModalOverlay.querySelector(
      "#quick-view-heading"
    ).textContent;
    const existingItem = cart.find((item) => item.name === productName);

    if (existingItem) {
      existingItem.quantity++;
    } else {
      const productPrice = quickViewModalOverlay.querySelector(
        ".quick-view-details .price"
      ).textContent;
      const productImageSrc = quickViewModalOverlay.querySelector(
        ".quick-view-image img"
      ).src;
      cart.push({
        name: productName,
        price: productPrice,
        image: productImageSrc,
        quantity: 1,
      });
    }
    saveState();
    updateAllCounters();
    quickViewModalOverlay.style.display = "none"; // Close modal after adding
  });

  // Close the modal
  closeQuickViewBtn.addEventListener("click", () => {
    quickViewModalOverlay.style.display = "none";
  });
}

function initializeButtonsForContainer(container) {
  if (!container) return;
  // 2. Add to Cart Logic
  const cartButtons = container.querySelectorAll(".cart-btn");

  cartButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault(); // Prevents the page from jumping up

      // Get product info from the clicked button's parent elements
      const box = button.closest(".box");
      const productName = box.querySelector(".content h3").textContent;
      const productPrice = box.querySelector(".content .price").textContent;
      const productImageSrc = box.querySelector(".image img").src;

      // --- UPGRADE: Handle quantities instead of preventing duplicates ---
      const existingItem = cart.find((item) => item.name === productName);

      if (existingItem) {
        existingItem.quantity++;
      } else {
        // Add the item if it's not already in the cart
        cart.push({
          name: productName,
          price: productPrice,
          image: productImageSrc,
          quantity: 1, // Start with quantity 1
        });
      }

      saveState();
      updateAllCounters();
      // Give visual feedback without an alert
      button.textContent = "Added!";
      setTimeout(() => {
        button.textContent = "add to cart";
      }, 1500); // Revert after 1.5 seconds
    });
  });

  // 3. Favorite Logic
  const favoriteButtons = container.querySelectorAll(".favorite-btn");

  favoriteButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault();

      const box = button.closest(".box");
      const heartIcon = button.querySelector("i");
      const isFavorited = heartIcon.classList.contains("favorited");

      // Get product info to store it
      const productName = box.querySelector(".content h3").textContent;
      const productPrice = box.querySelector(".content .price").textContent;
      const productImageSrc = box.querySelector(".image img").src;

      if (!isFavorited) {
        // Add the whole product object to the array
        favorites.push({
          name: productName,
          price: productPrice,
          image: productImageSrc,
        });
        heartIcon.classList.add("favorited");
      } else {
        // Find and remove the specific product from the array
        favorites = favorites.filter((item) => item.name !== productName);
        heartIcon.classList.remove("favorited");
      }

      saveState();
      updateAllCounters();
    });
  });

  // Share Button Logic
  const shareButtons = container.querySelectorAll(".share-btn");
  shareButtons.forEach((button) => {
    button.addEventListener("click", async (e) => {
      e.preventDefault();
      const box = button.closest(".box");
      const productName = box.querySelector(".content h3").textContent;
      const shareData = {
        title: "Pepi Flowers",
        text: `Check out this cute keychain: ${productName}!`,
        url: window.location.href,
      };

      // Use Web Share API if available
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          console.log("Product shared successfully!");
        } catch (err) {
          console.error("Share failed:", err.message);
        }
      } else {
        // Fallback for desktop browsers: copy link to clipboard
        try {
          await navigator.clipboard.writeText(shareData.url);
          alert("Link copied to clipboard!");
        } catch (err) {
          console.error("Failed to copy: ", err);
        }
      }
    });
  });
}

function initializeButtons() {
  initializeButtonsForContainer(document);

  // Smooth Scrolling for Navigation Links (should only be initialized once)
  document
    .querySelectorAll(
      ".navbar a, .dropdown-content a, .back-to-top-btn, .footer a"
    )
    .forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (targetId && targetId.startsWith("#")) {
          e.preventDefault();
          document
            .querySelector(targetId)
            .scrollIntoView({ behavior: "smooth" });
        }
      });
    });
}
// 4. Cart Modal Logic
const cartModalOverlay = document.querySelector(".cart-modal-overlay");
const cartItemsContainer = document.querySelector(".cart-items");
const cartTotalPriceEl = document.querySelector("#cart-total-price");
const closeCartModalBtn = document.querySelector(".close-cart-modal");
const clearCartBtn = document.querySelector(".clear-cart-btn");

// The shopping cart icon in the header
const openCartBtn = document.querySelector(".fa-shopping-cart");

function updateCartModal() {
  // 1. Clear previous items
  cartItemsContainer.innerHTML = "";

  // 2. Check if cart is empty
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    cartTotalPriceEl.textContent = "$0.00";
    return;
  }

  // 3. Add new items and calculate total
  let totalPrice = 0;
  cart.forEach((item, index) => {
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item";
    // Add a remove button with a data-index attribute
    // Also add quantity controls
    itemEl.innerHTML = `
      <div class="cart-item-details">
        <img src="${item.image}" alt="${
      item.name
    }" style="width: 5rem; height: 5rem; object-fit: cover; border-radius: 0.5rem;">
        <span>${item.name}</span>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn" data-index="${index}" data-action="decrease">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn" data-index="${index}" data-action="increase">+</button>
      </div>
      <span>${(parseFloat(item.price.replace("$", "")) * item.quantity).toFixed(
        2
      )}</span> 
      <span class="remove-item-btn" data-index="${index}">&times;</span>`;
    cartItemsContainer.appendChild(itemEl);

    // Extract number from price string (e.g., "$0.50")
    const price = parseFloat(item.price.replace("$", "")) * item.quantity;
    totalPrice += price;
  });

  // 4. Update total price
  cartTotalPriceEl.textContent = `$${totalPrice.toFixed(2)}`;
}

openCartBtn.parentElement.addEventListener("click", (e) => {
  e.preventDefault();
  updateCartModal();
  cartModalOverlay.style.display = "flex";
});

closeCartModalBtn.addEventListener("click", () => {
  cartModalOverlay.style.display = "none";
});

clearCartBtn.addEventListener("click", () => {
  // Only proceed if the cart has items and the user confirms
  if (
    cart.length > 0 &&
    confirm("Are you sure you want to clear all items from your cart?")
  ) {
    cart = []; // Empty the cart array
    saveState(); // Save the new empty state
    updateAllCounters(); // Update header counters
    updateCartModal(); // Re-render the now-empty cart modal
  }
});

// Event delegation for removing items from cart
cartItemsContainer.addEventListener("click", function (e) {
  const target = e.target;
  const index = parseInt(target.dataset.index);

  if (target.classList.contains("remove-item-btn")) {
    // Remove the item from the cart array by its index
    cart.splice(index, 1);
  } else if (target.classList.contains("quantity-btn")) {
    const action = target.dataset.action;
    if (action === "increase") {
      cart[index].quantity++;
    } else if (action === "decrease") {
      cart[index].quantity--;
      // If quantity reaches 0, remove the item
      if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
      }
    }
  } else {
    return; // Exit if the click was not on a relevant button
  }
  // Update everything
  saveState();
  updateAllCounters();
  updateCartModal(); // Re-render the cart modal
});

// 5. Favorites Modal Logic
const favoritesModalOverlay = document.querySelector(
  ".favorites-modal-overlay"
);
const favoriteItemsContainer = document.querySelector(".favorite-items");
const closeFavoritesModalBtn = document.querySelector(".close-favorites-modal");
const clearFavoritesBtn = document.querySelector(".clear-favorites-btn");

// The heart icon in the header
const openFavoritesBtn = document.querySelector(".fa-heart");

function updateFavoritesModal() {
  // 1. Clear previous items
  favoriteItemsContainer.innerHTML = "";

  // 2. Check if favorites is empty
  if (favorites.length === 0) {
    favoriteItemsContainer.innerHTML = "<p>You have no favorite items yet.</p>";
    return;
  }

  // 3. Add new items
  favorites.forEach((item, index) => {
    const itemEl = document.createElement("div");
    itemEl.className = "favorite-item";
    // Add a remove button with a data-name attribute
    itemEl.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1.5rem;">
        <img src="${item.image}" alt="${item.name}" style="width: 5rem; height: 5rem; object-fit: cover; border-radius: 0.5rem;">
        <div>
          <span style="display: block;">${item.name}</span>
          <strong style="font-size: 1.5rem; color: var(--pink);">${item.price}</strong>
        </div>
      </div>
      <span class="remove-item-btn" data-name="${item.name}">&times;</span>
    `;
    favoriteItemsContainer.appendChild(itemEl);
  });
}

openFavoritesBtn.parentElement.addEventListener("click", (e) => {
  e.preventDefault();
  updateFavoritesModal();
  favoritesModalOverlay.style.display = "flex";
});

closeFavoritesModalBtn.addEventListener("click", () => {
  favoritesModalOverlay.style.display = "none";
});

clearFavoritesBtn.addEventListener("click", () => {
  if (
    favorites.length > 0 &&
    confirm("Are you sure you want to clear all your favorite items?")
  ) {
    favorites = []; // Empty the favorites array
    saveState();
    updateAllCounters();
    updateFavoritesModal();
  }
});

// Event delegation for removing items from favorites
favoriteItemsContainer.addEventListener("click", function (e) {
  if (e.target.classList.contains("remove-item-btn")) {
    const name = e.target.dataset.name;
    // Remove the item from the favorites array by its name
    favorites = favorites.filter((item) => item.name !== name);

    // Update everything
    saveState();
    updateAllCounters();
    updateFavoritesModal(); // Re-render the favorites modal
  }
});

// --- New Function to Update All Header Counters ---
function updateAllCounters() {
  // Exit if counters haven't been created yet
  if (!cartCounter || !favoriteCounter) return;

  // Update cart counter
  cartCounter.textContent = cart.length;
  cartCounter.style.display = cart.length > 0 ? "inline-block" : "none";

  // Update favorite counter
  favoriteCounter.textContent = favorites.length;
  favoriteCounter.style.display =
    favorites.length > 0 ? "inline-block" : "none";

  // Update favorited icons on products
  const favoritedNames = favorites.map((item) => item.name);
  document.querySelectorAll(".products .box").forEach((box) => {
    const productName = box.querySelector(".content h3").textContent;
    const heartIcon = box.querySelector(".favorite-btn i");
    if (favoritedNames.includes(productName)) {
      heartIcon.classList.add("favorited");
    } else {
      heartIcon.classList.remove("favorited");
    }
  });
}

// 6. "Buy Now" and Orders Logic
const buyNowBtn = document.querySelector(".buy-now-btn");

buyNowBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // Create a new order object
  const newOrder = {
    date: new Date().toLocaleString(),
    items: [...cart], // Copy items from cart
  };

  // Add to our "database" (the orders array)
  orders.push(newOrder);

  // Clear the cart
  cart = [];

  // Save the new state and update UI
  saveState();
  updateAllCounters();
  updateCartModal(); // This will now show the cart as empty

  // Close cart modal and show a confirmation
  cartModalOverlay.style.display = "none";
  alert("Thank you for your purchase! You can view your order in 'My Orders'.");
});
