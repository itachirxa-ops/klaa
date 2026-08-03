document.addEventListener("DOMContentLoaded", () => {
  const orderItemsContainer = document.querySelector(".order-items-container");

  // Logout Logic for orders page
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // Clear the current user from session storage
      sessionStorage.removeItem("pepiCurrentUser");
      // Redirect to the main page to log in again
      window.location.href = "index.html";
    });
  }

  // Load the orders from our localStorage "database"
  // Get the current user from sessionStorage
  const currentUser = sessionStorage.getItem("pepiCurrentUser");

  // Load orders for the specific user
  const orders =
    JSON.parse(localStorage.getItem(`pepiOrders_${currentUser}`)) || [];

  if (!orderItemsContainer) {
    console.error("Order items container not found!");
    return;
  }

  // Check if there are any orders
  if (orders.length === 0) {
    orderItemsContainer.innerHTML =
      '<p style="font-size: 1.7rem; text-align: center;">You have no past orders.</p>';
    return;
  }

  // Display each order, with the newest first
  orders
    .slice()
    .reverse()
    .forEach((order) => {
      // Calculate the total price for the entire order
      const orderTotalPrice = order.items
        .reduce((total, item) => {
          const itemPrice = parseFloat(item.price.replace("$", ""));
          return total + itemPrice * item.quantity;
        }, 0)
        .toFixed(2);

      const orderGroup = document.createElement("div");
      orderGroup.className = "order-group";
      const itemsHtml = order.items
        .map((item) => {
          // Calculate the total price for this line item (price * quantity)
          const itemTotalPrice = (
            parseFloat(item.price.replace("$", "")) * item.quantity
          ).toFixed(2);
          return `
            <div class="cart-item">
              <span>${item.name} (x${item.quantity})</span>
              <span>$${itemTotalPrice}</span>
            </div>`;
        })
        .join("");
      orderGroup.innerHTML = `
        <h3>Order placed on: ${order.date}</h3>
        ${itemsHtml}
        <div class="cart-total" style="margin-top: 1rem;"><strong>Order Total:</strong> <span>$${orderTotalPrice}</span></div>`;
      orderItemsContainer.appendChild(orderGroup);
    });
});
