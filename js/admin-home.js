
/* ==================================================
   FAYNEX - ADMIN DASHBOARD HOME
================================================== */


/* ==============================
   1. HELPERS
============================== */

// Is the date in the current month?
function isThisMonth(date) {
    const parsedDate = new Date(date);
    const today = new Date();

    return parsedDate.getMonth() === today.getMonth()
        && parsedDate.getFullYear() === today.getFullYear();
}

// Read customer messages from the Contact page
function getContactMessages() {

    if (SERVER_DATA) {
        return SERVER_DATA.messages;
    }

    try {
        const messages = JSON.parse(localStorage.getItem("faynexMessages") || "[]");
        return Array.isArray(messages) ? messages : [];
    } catch (error) {
        return [];
    }
}


/* ==============================
   2. STATISTICS
============================== */

function renderHomeStats() {

    const products = getStoreProducts();
    const orders = getAdminOrders();
    const customers = getAdminCustomers();

    const ordersThisMonth = orders.filter(order => isThisMonth(order.orderDate));
    const customersThisMonth = customers.filter(customer => isThisMonth(customer.joined));
    const outOfStock = products.filter(product => Number(product.stock) <= 0).length;

    document.getElementById("stat-products").textContent = products.length;
    document.getElementById("stat-products-note").textContent =
        outOfStock ? `${outOfStock} out of stock` : "All in stock";

    document.getElementById("stat-orders").textContent = orders.length;
    document.getElementById("stat-orders-note").textContent =
        `${ordersThisMonth.length} this month`;

    document.getElementById("stat-customers").textContent = customers.length;
    document.getElementById("stat-customers-note").textContent =
        `${customersThisMonth.length} new this month`;

    document.getElementById("stat-revenue").textContent = formatAdminPrice(getOrdersRevenue(orders));
    document.getElementById("stat-revenue-note").textContent =
        `${formatAdminPrice(getOrdersRevenue(ordersThisMonth))} this month`;
}


/* ==============================
   3. RECENT ORDERS
============================== */

// The home page uses its own status colors (admin-home.css)
function getHomeStatusClass(status) {
    return "status " + status.toLowerCase();
}

function renderRecentOrders() {

    const tableBody = document.getElementById("recent-orders-body");
    const orders = getAdminOrders().slice(0, 5);

    if (orders.length === 0) {
        renderEmptyRow(tableBody, 5, "No orders yet.");
        return;
    }

    tableBody.innerHTML = orders.map(function (order) {

        const status = getOrderStatus(order);

        return `
            <tr>
                <td>#${escapeAdminHTML(order.orderNumber)}</td>
                <td>${escapeAdminHTML(getOrderCustomerName(order))}</td>
                <td>${formatAdminDate(order.orderDate)}</td>
                <td>${formatAdminPrice(order.total)}</td>
                <td><span class="${getHomeStatusClass(status)}">${status}</span></td>
            </tr>
        `;

    }).join("");
}


/* ==============================
   4. SALES OVERVIEW
============================== */

function renderSalesOverview(report) {

    document.getElementById("sales-total").textContent = formatAdminPrice(report.sales);
    document.getElementById("sales-profit").textContent = formatAdminPrice(report.profit);
    document.getElementById("sales-missing-cost").textContent = getMissingCostText(report);

    renderBarChart(document.getElementById("sales-chart"), report.parts);
}


/* ==============================
   5. TOP SELLING PRODUCTS
============================== */

function renderTopProducts() {

    const list = document.getElementById("top-products-list");
    const topProducts = getTopProducts(getAllOrders(), 3);

    if (topProducts.length === 0) {
        list.innerHTML = '<p class="empty-row">No sales yet.</p>';
        return;
    }

    list.innerHTML = topProducts.map(function (product) {

        // Fix the image path if the product was added from Home (main.js)
        return `
            <div class="product-item">
                <img src="${escapeAdminHTML(getSavedImageSrc(product.image))}" alt="${escapeAdminHTML(product.name)}">
                <div class="product-info">
                    <h4>${escapeAdminHTML(product.name)}</h4>
                    <span>${product.quantity} Sales</span>
                </div>
                <strong>${formatAdminPrice(product.revenue)}</strong>
            </div>
        `;

    }).join("");
}


/* ==============================
   6. CUSTOMERS OVERVIEW
============================== */

function renderCustomersOverview() {

    const container = document.getElementById("customers-overview");
    const customers = getAdminCustomers();

    const registered = customers.filter(customer => customer.type === "Registered").length;
    const guests = customers.length - registered;
    const withOrders = customers.filter(customer => customer.orders.length > 0).length;

    container.innerHTML = `
        <ul class="details-list">
            <li><span>Registered Customers</span><strong>${registered}</strong></li>
            <li><span>Guest Customers</span><strong>${guests}</strong></li>
            <li><span>Customers With Orders</span><strong>${withOrders}</strong></li>
            <li class="total-line"><span>Total Customers</span><span>${customers.length}</span></li>
        </ul>
    `;
}


/* ==============================
   7. NOTIFICATIONS
   Customer messages, and products that need more stock
============================== */

// Every variant has its own stock.
// Hidden products are not sold, so their stock does not matter.
function getLowStockItems() {
    return getVisibleProducts()
        .flatMap(product => getVariants(product).map(variant => ({ product, variant })))
        .filter(({ variant }) => isLowStock(variant))
        .sort((a, b) => a.variant.stock - b.variant.stock);
}

// Messages leave the count after reading them,
// and products leave it after adding more stock
function renderNotificationsCount() {

    const newMessages = getContactMessages().filter(message => message.status === "New");
    const count = newMessages.length + getLowStockItems().length;

    const badge = document.getElementById("messages-count");

    badge.textContent = count;
    badge.hidden = count === 0;
}

function createLowStockHTML() {

    const lowStockItems = getLowStockItems();

    if (lowStockItems.length === 0) {
        return "";
    }

    const items = lowStockItems.map(function ({ product, variant }) {

        const link = "add-product.html?id=" + encodeURIComponent(product.id);
        const choice = variant === product ? "" : getVariantText(variant);

        return `
            <li>
                <span>
                    <a href="${escapeAdminHTML(link)}">${escapeAdminHTML(product.name)}</a>
                    ${choice ? `<small>(${escapeAdminHTML(choice)})</small>` : ""}
                </span>
                <strong>${variant.stock > 0 ? `${variant.stock} left` : "Out of stock"}</strong>
            </li>
        `;
    }).join("");

    return `
        <h3 class="details-title">Low Stock</h3>
        <ul class="details-list" id="low-stock-list">${items}</ul>
    `;
}


function openNotifications() {

    const messages = getContactMessages().slice().reverse();

    const messagesHTML = messages.length
        ? messages.map(function (message) {
            return `
                <div class="details-grid">
                    <div><span>From</span><strong>${escapeAdminHTML(message.name)}</strong></div>
                    <div><span>Email</span><strong>${escapeAdminHTML(message.email)}</strong></div>
                    <div><span>Subject</span><strong>${escapeAdminHTML(message.subject)}</strong></div>
                    <div><span>Date</span><strong>${formatAdminDate(message.date)}</strong></div>
                </div>
                <p>${escapeAdminHTML(message.message)}</p>
                <hr class="details-separator">
            `;
        }).join("")
        : '<p class="empty-row">No messages yet.</p>';

    openAdminModal("Notifications", `
        ${createLowStockHTML()}
        <h3 class="details-title">Customer Messages</h3>
        ${messagesHTML}
    `);

    // Opening the list marks all messages as read
    const readMessages = getContactMessages().map(function (message) {
        return { ...message, status: "Read" };
    });

    if (SERVER_DATA) {
        SERVER_DATA.messages = readMessages;
        runAdminTask("Not Saved", function () {
            return sendToServer("POST", "admin/messages/read", { ids: messages.map(message => message.id) });
        });
    } else {
        localStorage.setItem("faynexMessages", JSON.stringify(readMessages));
    }

    renderNotificationsCount();
}


/* ==============================
   8. INITIALIZE DASHBOARD HOME
============================== */

document.addEventListener("DOMContentLoaded", function () {

    renderHomeStats();
    renderRecentOrders();
    initializeSalesPeriod(document.getElementById("sales-period"), renderSalesOverview);
    renderTopProducts();
    renderCustomersOverview();
    renderNotificationsCount();

    document.getElementById("messages-btn")
        .addEventListener("click", openNotifications);

});
