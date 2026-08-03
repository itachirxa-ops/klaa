document.addEventListener("DOMContentLoaded", () => {
  // Get product data from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const productName = urlParams.get("name");
  const productPrice = urlParams.get("price");
  const productImage = urlParams.get("image");

  // Populate the page with the product data
  document.querySelector(".product-title").textContent = productName;
  document.querySelector(".product-detail-info .price").textContent =
    productPrice;
  document.querySelector(".product-detail-image img").src = productImage;
  document.querySelector(".product-detail-image img").alt = productName;

  // Add to Cart Logic
  const addToCartBtn = document.querySelector(".add-to-cart-detail-btn");
  addToCartBtn.addEventListener("click", (e) => {
    e.preventDefault();

    // We need to get the current user and cart from localStorage
    const currentUser = sessionStorage.getItem("pepiCurrentUser");
    if (!currentUser) {
      alert("Please go back to the main page and enter a username first.");
      return;
    }

    let cart =
      JSON.parse(localStorage.getItem(`pepiCart_${currentUser}`)) || [];

    const existingItem = cart.find((item) => item.name === productName);

    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        name: productName,
        price: productPrice,
        image: productImage,
        quantity: 1,
      });
    }

    // Save the updated cart back to localStorage
    localStorage.setItem(`pepiCart_${currentUser}`, JSON.stringify(cart));

    // Provide user feedback
    addToCartBtn.textContent = "Added!";
    setTimeout(() => {
      window.location.href = "index.html#products";
    }, 1000);
  });
});
