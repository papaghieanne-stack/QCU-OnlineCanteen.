
// ===== MENU DATA =====

const menu = [
  { id: 1, name: "Chicken Adobo", price: 70, image: "images/Chicken Adobo.jpg" },
  { id: 2, name: "Tapsilog", price: 75, image: "images/Tapsilog.jpg" },
  { id: 3, name: "Sisig Rice", price: 80, image: "images/Sisig Rice.jpg" },
  { id: 4, name: "Siomai Rice", price: 50, image: "images/Siomai Rice.jpg" },
  { id: 5, name: "Fried Chicken Rice", price: 75, image: "images/Fried Chicken Rice.jpg" },
  { id: 6, name: "Tocilog", price: 70, image: "images/Tocilog.jpg" },
  { id: 7, name: "Turon", price: 20, image: "images/Turon.jpg" },
  { id: 8, name: "Banana Cue", price: 15, image: "images/Banana Cue.jpg" },
  { id: 9, name: "Burger", price: 45, image: "images/Burger.jpg" },
  { id: 10, name: "French Fries", price: 35, image: "images/French Fries.jpg" },
  { id: 11, name: "Cheese Sticks", price: 25, image: "images/Cheese Sticks.jpg" },
  { id: 12, name: "Kwek-Kwek", price: 25, image: "images/Kwek-Kwek.jpg" },
  { id: 13, name: "Iced Tea", price: 25, image: "images/Iced Tea.jpg" },
  { id: 14, name: "Buko Juice", price: 30, image: "images/Buko Juice.jpg" },
  { id: 15, name: "Mango Juice", price: 25, image: "images/Mango Juice.jpg" },
  { id: 16, name: "Bottled Water", price: 15, image: "images/Bottled Water.jpg" },
  { id: 17, name: "Coke", price: 20, image: "images/Coke.jpg" }
];

// ===== CART =====

let cart = JSON.parse(localStorage.getItem("cart")) || {};

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function showQuantities() {
    for (const item of menu) {
        const span = document.getElementById("qty-" + item.id);

        if (span) {
            span.textContent = cart[item.id] || 0;
        }
    }
}

// ===== NOTIFICATION =====

let notificationTimer;

function showNotification(message) {
    const notification = document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(function () {
        notification.classList.remove("show");
    }, 2500);
}


// ===== CART BUTTONS =====

document.addEventListener("click", function(e) {

    const button = e.target.closest("button");

    if (!button) return;

    const id = button.dataset.id;

    if (!id) return;

    if (button.classList.contains("plus")) {
        cart[id] = (cart[id] || 0) + 1;
    }

    else if (button.classList.contains("minus")) {
        if (cart[id] > 0) {
            cart[id]--;
        }

        if (cart[id] <= 0) {
            delete cart[id];
        }
    }

    else if (button.classList.contains("remove")) {
        delete cart[id];
    }

    else {
        return;
    }

    saveCart();
    showQuantities();

    if (document.getElementById("order")) {
        showOrder();
    }
});

// ===== DISPLAY ORDER =====

function showOrder() {

    const orderTable = document.getElementById("order");
    const totalElement = document.getElementById("total");

    if (!orderTable || !totalElement) return;

    let html = "";
    let total = 0;

    for (const item of menu) {

        const qty = cart[item.id];

        if (qty > 0) {

            const subtotal = item.price * qty;

            total += subtotal;

            html += `
                <tr>
                    <td>${item.name}</td>
                    <td>₱${item.price.toFixed(2)}</td>
                    <td>${qty}</td>
                    <td>₱${subtotal.toFixed(2)}</td>
                </tr>
            `;
        }
    }

    if (html === "") {
        html = `
            <tr>
                <td colspan="4">Your cart is currently empty.</td>
            </tr>
        `;
    }

    orderTable.innerHTML = html;

    totalElement.textContent = "₱" + total.toFixed(2);
}

// ===== HTML ESCAPE =====

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

// ===== ORDER RECEIPT =====

function displayReceipt(receipt) {

    const receiptSection = document.getElementById("receipt");
    const receiptContent = document.getElementById("receiptContent");

    if (!receiptSection || !receiptContent) return;

    let rows = "";

    for (const item of receipt.items) {
        rows += `
            <tr>
                <td>${escapeHTML(item.name)}</td>
                <td>${item.quantity}</td>
                <td>₱${item.subtotal.toFixed(2)}</td>
            </tr>
        `;
    }

    receiptContent.innerHTML = `
        <h2>QCU ONLINE CANTEEN</h2>
        <h3>ORDER RECEIPT</h3>

        <p><strong>Order Number:</strong> ${escapeHTML(receipt.orderNumber)}</p>
        <p><strong>Date:</strong> ${escapeHTML(receipt.date)}</p>
        <p><strong>Customer:</strong> ${escapeHTML(receipt.customer)}</p>
        <p><strong>Customer Type:</strong> ${escapeHTML(receipt.customerType)}</p>
        <p><strong>Customer ID:</strong> ${escapeHTML(receipt.customerID || "N/A")}</p>
        <p><strong>Pickup Time:</strong> ${escapeHTML(receipt.pickupTime)}</p>
        <p><strong>Payment Method:</strong> ${escapeHTML(receipt.payment)}</p>

        <table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>

        <p class="receipt-total">
            Total: ₱${receipt.total.toFixed(2)}
        </p>

        <p class="receipt-thanks">
            Thank you for ordering at QCU Online Canteen!
        </p>

        <button type="button" id="printReceiptBtn" class="print-btn">
            Print Receipt
        </button>
    `;

    receiptSection.style.display = "block";

    const printButton = document.getElementById("printReceiptBtn");

    if (printButton) {
        printButton.addEventListener("click", function() {
            window.print();
        });
    }
}

// ===== ORDER HISTORY =====

function displayOrderHistory() {

    const historyContainer = document.getElementById("orderHistory");

    if (!historyContainer) return;

    const history = JSON.parse(localStorage.getItem("orderHistory")) || [];

    if (history.length === 0) {
        historyContainer.innerHTML = "<p>No previous orders found.</p>";
        return;
    }

    let html = "";

    for (const order of history) {

        html += `
            <div class="history-card">
                <h3>Order ${escapeHTML(order.orderNumber)}</h3>
                <p><strong>Date:</strong> ${escapeHTML(order.date)}</p>
                <p><strong>Customer:</strong> ${escapeHTML(order.customer)}</p>
                <p><strong>Total:</strong> ₱${order.total.toFixed(2)}</p>
                <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>
            </div>
        `;
    }

    historyContainer.innerHTML = html;
}


// ===== CHECKOUT =====

document.addEventListener("DOMContentLoaded", function() {

    showQuantities();

    if (document.getElementById("order")) {
        showOrder();
    }

    // Restore latest receipt
    const savedReceipt = JSON.parse(localStorage.getItem("lastReceipt"));

    if (savedReceipt) {
        displayReceipt(savedReceipt);
    }

    displayOrderHistory();

    // CUSTOM CONFIRMATION MODAL
    const confirmModal = document.getElementById("confirmModal");
    const confirmMessage = document.getElementById("confirmMessage");
    const cancelOrder = document.getElementById("cancelOrder");
    const confirmOrder = document.getElementById("confirmOrder");

    let pendingAction = null;

    function openConfirmModal(message, buttonText, action, title) {

        if (!confirmModal) return;

        confirmMessage.textContent = message;
        confirmOrder.textContent = buttonText;

        confirmModal.querySelector("h3").textContent = title;

        pendingAction = action;

        confirmModal.style.display = "flex";
    }

    function closeConfirmModal() {
        confirmModal.style.display = "none";
        pendingAction = null;
    }

    cancelOrder.addEventListener("click", function() {
        closeConfirmModal();
    });

    confirmOrder.addEventListener("click", function() {

        if (pendingAction) {
            const action = pendingAction;
            closeConfirmModal();
            action();
        }

    });

    // ===== CHECKOUT FORM =====

    const checkoutForm = document.getElementById("checkoutForm");

    if (checkoutForm) {

        checkoutForm.addEventListener("submit", function(e) {

            e.preventDefault();

            if (Object.keys(cart).length === 0) {
                showNotification("Your cart is empty. Please add food items first.");
                return;
            }

            const customer = document.getElementById("fullname").value.trim();
            const customerID = document.getElementById("customerID").value.trim();
            const customerType = document.getElementById("customerType").value;
            const pickupTime = document.getElementById("pickupTime").value;
            const payment = document.getElementById("payment").value;

            if (!customer || !pickupTime) {
                showNotification("Please complete the required checkout information.");
                return;
            }

            let items = [];
            let total = 0;

            for (const item of menu) {

                const quantity = Number(cart[item.id]) || 0;

                if (quantity > 0) {

                    const subtotal = item.price * quantity;

                    items.push({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: quantity,
                        subtotal: subtotal
                    });

                    total += subtotal;
                }
            }

            if (items.length === 0) {
                showNotification("Your cart is empty.");
                return;
            }

            // Prepare receipt
            const receipt = {
                orderNumber: "QCU-" + Date.now(),
                date: new Date().toLocaleString(),
                customer: customer,
                customerID: customerID,
                customerType: customerType,
                pickupTime: pickupTime,
                payment: payment,
                items: items,
                total: total
            };

            // CUSTOM PLACE ORDER CONFIRMATION
            openConfirmModal(
                "Are you sure you want to place your order for ₱" + total.toFixed(2) + "?",
                "Place Order",
                function() {

                    localStorage.setItem("lastReceipt", JSON.stringify(receipt));

                    let history = JSON.parse(localStorage.getItem("orderHistory")) || [];

                    history.unshift(receipt);

                    localStorage.setItem("orderHistory", JSON.stringify(history));

                    cart = {};
                    saveCart();

                    showQuantities();
                    showOrder();

                    displayReceipt(receipt);
                    displayOrderHistory();

                    checkoutForm.reset();

                    showNotification("Order placed successfully! Your receipt is ready.");

                    document.getElementById("receipt").scrollIntoView({
                        behavior: "smooth"
                    });

                },
                "Confirm Order"
            );

        });

    }

    // ===== CLEAR ORDER HISTORY =====

    const clearHistoryButton = document.getElementById("clearHistoryBtn");

    if (clearHistoryButton) {

        clearHistoryButton.addEventListener("click", function() {

            openConfirmModal(
                "Are you sure you want to clear your order history?",
                "Yes, Clear",
                function() {

                    localStorage.removeItem("orderHistory");

                    displayOrderHistory();

                    showNotification("Order history cleared successfully!");

                },
                "Clear Order History"
            );

        });

    }

});
  
  // ===== FLOATING NOTIFICATION =====

let notificationTimer;

function showNotification(message) {
    const notification = document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(function () {
        notification.classList.remove("show");
    }, 2500);
}

// Clear order history
   const confirmed = confirm(
    "Are you sure you want to place your order for ₱" +
    total.toFixed(2) + "?"
);

if (!confirmed) return;

}
});
