
/* ==================================================
   FAYNEX - ADMIN DASHBOARD HOME
================================================== */


/* ==============================
   1. HELPERS
============================== */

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

function renderHomeStats(numbers) {

    const products = getStoreProducts();
    const outOfStock = products.filter(product => Number(product.stock) <= 0).length;

    document.getElementById("stat-products").textContent = products.length;
    document.getElementById("stat-products-note").textContent =
        outOfStock ? t("adminDashboard.outOfStock", { number: outOfStock }) : t("adminDashboard.allInStock");

    document.getElementById("stat-orders").textContent = numbers.orders;
    document.getElementById("stat-orders-note").textContent =
        t("adminDashboard.thisMonth", { value: numbers.ordersThisMonth });

    document.getElementById("stat-customers").textContent = numbers.customers;
    document.getElementById("stat-customers-note").textContent =
        t("adminDashboard.newThisMonth", { number: numbers.customersThisMonth });

    document.getElementById("stat-revenue").textContent = formatAdminPrice(numbers.revenue);
    document.getElementById("stat-revenue-note").textContent =
        t("adminDashboard.thisMonth", { value: formatAdminPrice(numbers.revenueThisMonth) });
}


/* ==============================
   3. RECENT ORDERS
============================== */

// The home page uses its own status colors (admin-home.css)
function getHomeStatusClass(status) {
    return "status " + status.toLowerCase();
}

function renderRecentOrders(orders) {

    const tableBody = document.getElementById("recent-orders-body");

    if (orders.length === 0) {
        renderEmptyRow(tableBody, 5, t("admin.noOrders"));
        return;
    }

    tableBody.innerHTML = orders.map(function (order) {

        const status = getOrderStatus(order);

        return `
            <tr>
                <td>${escapeAdminHTML(t("orders.number", { number: order.orderNumber }))}</td>
                <td class="name-cell">${escapeAdminHTML(getOrderCustomerName(order))}</td>
                <td>${formatAdminDate(order.orderDate)}</td>
                <td>${formatAdminPrice(order.total)}</td>
                <td><span class="${getHomeStatusClass(status)}">${getStatusText(status)}</span></td>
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

function renderTopProducts(topProducts) {

    const list = document.getElementById("top-products-list");

    if (topProducts.length === 0) {
        list.innerHTML = `<p class="empty-row">${t("adminDashboard.noSales")}</p>`;
        return;
    }

    list.innerHTML = topProducts.map(function (product) {

        // Fix the image path if the product was added from Home (main.js)
        return `
            <div class="product-item">
                <img src="${escapeAdminHTML(getSavedImageSrc(product.image))}" alt="${escapeAdminHTML(getItemName(product))}">
                <div class="product-info">
                    <h4>${escapeAdminHTML(getItemName(product))}</h4>
                    <span>${t("adminReports.salesCount", { count: product.quantity })}</span>
                </div>
                <strong>${formatAdminPrice(product.revenue)}</strong>
            </div>
        `;

    }).join("");
}


/* ==============================
   6. CUSTOMERS OVERVIEW
============================== */

function renderCustomersOverview({ customers, guests, customersWithOrders }) {

    document.getElementById("customers-overview").innerHTML = `
        <ul class="details-list">
            <li><span>${t("adminDashboard.registeredCustomers")}</span><strong>${customers - guests}</strong></li>
            <li><span>${t("adminDashboard.guestCustomers")}</span><strong>${guests}</strong></li>
            <li><span>${t("adminDashboard.customersWithOrders")}</span><strong>${customersWithOrders}</strong></li>
            <li class="total-line"><span>${t("common.totalCustomers")}</span><span>${customers}</span></li>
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
        const choice = variant === product ? "" : getVariantText(variant, product);

        return `
            <li>
                <span>
                    <a href="${escapeAdminHTML(link)}">${escapeAdminHTML(getItemName(product))}</a>
                    ${choice ? `<small>(${escapeAdminHTML(choice)})</small>` : ""}
                </span>
                <strong>${variant.stock > 0 ? t("admin.itemsLeft", { number: variant.stock }) : t("admin.outOfStock")}</strong>
            </li>
        `;
    }).join("");

    return `
        <h3 class="details-title">${t("admin.lowStock")}</h3>
        <ul class="details-list" id="low-stock-list">${items}</ul>
    `;
}


function openNotifications() {

    const messages = getContactMessages().slice().reverse();

    const messagesHTML = messages.length
        ? messages.map(function (message) {
            return `
                <div class="details-grid">
                    <div><span>${t("adminDashboard.from")}</span><strong>${escapeAdminHTML(message.name)}</strong></div>
                    <div><span>${t("common.email")}</span><strong>${escapeAdminHTML(message.email)}</strong></div>
                    <div><span>${t("contact.subject")}</span><strong>${escapeAdminHTML(message.subject)}</strong></div>
                    <div><span>${t("common.date")}</span><strong>${formatAdminDate(message.date)}</strong></div>
                </div>
                <p>${escapeAdminHTML(message.message)}</p>
                <hr class="details-separator">
            `;
        }).join("")
        : `<p class="empty-row">${t("adminDashboard.noMessages")}</p>`;

    openAdminModal(t("adminDashboard.notifications"), `
        ${createLowStockHTML()}
        <h3 class="details-title">${t("adminDashboard.customerMessages")}</h3>
        ${messagesHTML}
    `);

    // Opening the list marks all messages as read
    const readMessages = getContactMessages().map(function (message) {
        return { ...message, status: "Read" };
    });

    if (SERVER_DATA) {
        SERVER_DATA.messages = readMessages;
        runAdminTask(t("notice.notSaved"), function () {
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

    initializeSalesPeriod(document.getElementById("sales-period"), renderSalesOverview);

    // Each part shows when it arrives
    runAdminTask(t("admin.notLoaded"), () => Promise.all([
        getStoreNumbers().then(function (numbers) {
            renderHomeStats(numbers);
            renderCustomersOverview(numbers);
        }),
        getOrdersList({}).then(({ orders }) => renderRecentOrders(orders.slice(0, 5))),
        getProductSales().then(products => renderTopProducts(products.slice(0, 3)))
    ]));

    renderNotificationsCount();

    document.getElementById("messages-btn")
        .addEventListener("click", openNotifications);

});
