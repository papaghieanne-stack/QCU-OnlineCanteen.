
"use strict";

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

// ===== CUSTOM NOTIFICATION =====

function showNotification(message) {
    const notification = document.getElementById("notification");

    if (!notification) {
        console.warn("Notification element is missing from HTML.");
        return;
    }

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notification.timer);

    notification.timer = setTimeout(function () {
        notification.classList.remove("show");
    }, 2500);
}

// ===== CART =====

function getSavedCart() {
    try {
        return JSON.parse(sessionStorage.getItem("cart")) || {};
    } catch (error) {
        return {};
    }
}

let cart = getSavedCart();

function saveCart() {
    try {
        sessionStorage.setItem("cart", JSON.stringify(cart));
    } catch (error) {
        console.error("Unable to save cart:", error);
    }
}

function showQuantities() {
    menu.forEach(function (item) {
        const span = document.getElementById("qty-" + item.id);

        if (span) {
            span.textContent = cart[item.id] || 0;
        }
    });
}

// ===== CART BUTTONS =====

document.addEventListener("click", function (e) {

    const button = e.target.closest(".plus, .minus, .remove");

    if (!button) return;

    const id = button.dataset.id;

    if (!id || !menu.some(item => item.id === Number(id))) {
        console.warn("Invalid cart button or item ID:", id);
        return;
    }

    if (button.classList.contains("plus")) {

        cart[id] = (Number(cart[id]) || 0) + 1;
        showNotification("Added to cart!");

    } else if (button.classList.contains("minus")) {

        if ((Number(cart[id]) || 0) > 0) {
            cart[id]--;
            showNotification("Quantity decreased.");
        }

        if (cart[id] <= 0) {
            delete cart[id];
        }

    } else if (button.classList.contains("remove")) {

        delete cart[id];
        showNotification("Item removed from cart.");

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

    menu.forEach(function (item) {

        const qty = Number(cart[item.id]) || 0;

        if (qty > 0) {

            const subtotal = item.price * qty;
            total += subtotal;

            html += `
                <tr>
                    <td>${escapeHTML(item.name)}</td>
                    <td>₱${item.price.toFixed(2)}</td>
                    <td>${qty}</td>
                    <td>₱${subtotal.toFixed(2)}</td>
                </tr>
            `;
        }
    });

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
    return String(value).replace(/[&<>"']/g, function (char) {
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

    if (!receiptSection || !receiptContent || !receipt) return;

    let rows = "";

    receipt.items.forEach(function (item) {
        rows += `
            <tr>
                <td>${escapeHTML(item.name)}</td>
                <td>${item.quantity}</td>
                <td>₱${Number(item.subtotal).toFixed(2)}</td>
            </tr>
        `;
    });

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
            <tbody>${rows}</tbody>
        </table>

        <p class="receipt-total">
            Total: ₱${Number(receipt.total).toFixed(2)}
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
        printButton.addEventListener("click", function () {
            window.print();
        });
    }
}

// ===== ORDER HISTORY =====

function displayOrderHistory() {

    const historyContainer = document.getElementById("orderHistory");

    if (!historyContainer) return;

    let history = [];

    try {
        history = JSON.parse(localStorage.getItem("orderHistory")) || [];
    } catch (error) {
        history = [];
    }

    if (history.length === 0) {
        historyContainer.innerHTML = "<p>No previous orders found.</p>";
        return;
    }

    let html = "";

    history.forEach(function (order) {
        html += `
            <div class="history-card">
                <h3>Order ${escapeHTML(order.orderNumber)}</h3>
                <p><strong>Date:</strong> ${escapeHTML(order.date)}</p>
                <p><strong>Customer:</strong> ${escapeHTML(order.customer)}</p>
                <p><strong>Total:</strong> ₱${Number(order.total).toFixed(2)}</p>
                <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>
            </div>
        `;
    });

    historyContainer.innerHTML = html;
}

// ===== CHECKOUT =====

document.addEventListener("DOMContentLoaded", function () {

    showQuantities();

    if (document.getElementById("order")) {
        showOrder();
    }

    try {
        const savedReceipt = JSON.parse(localStorage.getItem("lastReceipt"));

        if (savedReceipt) {
            displayReceipt(savedReceipt);
        }
    } catch (error) {
        localStorage.removeItem("lastReceipt");
    }

    displayOrderHistory();

    const checkoutForm = document.getElementById("checkoutForm");

    if (checkoutForm) {

        checkoutForm.addEventListener("submit", function (e) {

            e.preventDefault();

            if (Object.keys(cart).length === 0) {
                showNotification("Your cart is empty. Add food items first.");
                return;
            }

            const customer = document.getElementById("fullname").value.trim();
            const customerID = document.getElementById("customerID").value.trim();
            const customerType = document.getElementById("customerType").value;
            const pickupTime = document.getElementById("pickupTime").value;
            const payment = document.getElementById("payment").value;

            if (!customer || !pickupTime) {
                showNotification("Please complete the required information.");
                return;
            }

            let items = [];
            let total = 0;

            menu.forEach(function (item) {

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
            });

            if (items.length === 0) {
                showNotification("Your cart is empty.");
                return;
            }

            const confirmed = confirm(
                "Are you sure you want to place your order for ₱" +
                total.toFixed(2) + "?"
            );

            if (!confirmed) return;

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

            localStorage.setItem("lastReceipt", JSON.stringify(receipt));

            let history = [];

            try {
                history = JSON.parse(localStorage.getItem("orderHistory")) || [];
            } catch (error) {
                history = [];
            }

            history.unshift(receipt);

            localStorage.setItem("orderHistory", JSON.stringify(history));

            // Empty cart after successful checkout
            cart = {};
            saveCart();

            showQuantities();
            showOrder();

            displayReceipt(receipt);
            displayOrderHistory();

            checkoutForm.reset();

            showNotification("Order placed successfully! Receipt is ready.");

            const receiptElement = document.getElementById("receipt");

            if (receiptElement) {
                receiptElement.scrollIntoView({
                    behavior: "smooth"
                });
            }

        });
    }

    // ===== CLEAR ORDER HISTORY =====

    const clearHistoryButton = document.getElementById("clearHistoryBtn");

    if (clearHistoryButton) {

        clearHistoryButton.addEventListener("click", function () {

            const confirmed = confirm(
                "Are you sure you want to clear your order history?"
            );

            if (!confirmed) return;

            localStorage.removeItem("orderHistory");

            displayOrderHistory();

            showNotification("Order history cleared.");
        });
    }

});


