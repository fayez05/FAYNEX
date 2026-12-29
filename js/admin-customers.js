
/* ==================================================
   FAYNEX - ADMIN CUSTOMERS
   Registered accounts + guests who placed orders
================================================== */


/* ==============================
   1. CUSTOMERS ELEMENTS & STATE
============================== */

const customersSearch = document.getElementById("customers-search");
const customersBody = document.getElementById("customers-body");
const customersPagination = document.getElementById("customers-pagination");

const CUSTOMERS_PER_PAGE = 8;

let customersPage = 1;


/* ==============================
   2. STATISTICS
============================== */

function renderCustomersStats() {

    const customers = getAdminCustomers();
    const today = new Date();

    const activeCustomers = customers.filter(customer => customer.orders.length > 0);

    const newCustomers = customers.filter(function (customer) {
        const joined = new Date(customer.joined);
        return joined.getMonth() === today.getMonth() && joined.getFullYear() === today.getFullYear();
    });

    document.getElementById("total-customers").textContent =
        t("admin.customersCount", { count: customers.length });

    document.getElementById("active-customers").textContent = t("adminCustomers.activeCount", { number: activeCustomers.length });

    document.getElementById("new-customers").textContent =
        t("admin.customersCount", { count: newCustomers.length });
}


/* ==============================
   3. CUSTOMERS TABLE
============================== */

function getFilteredCustomers() {

    const searchValue = customersSearch.value.trim().toLowerCase();

    return getAdminCustomers()
        .filter(function (customer) {
            return [customer.name, customer.email, customer.phone]
                .join(" ")
                .toLowerCase()
                .includes(searchValue);
        })
        .sort((a, b) => new Date(b.joined) - new Date(a.joined));
}


function renderCustomersTable() {

    const customers = getFilteredCustomers();

    const totalPages = Math.max(1, Math.ceil(customers.length / CUSTOMERS_PER_PAGE));
    customersPage = Math.min(customersPage, totalPages);

    if (customers.length === 0) {
        renderEmptyRow(customersBody, 7, t("adminCustomers.noneFound"));
        renderAdminPagination(customersPagination, 0, CUSTOMERS_PER_PAGE, 1, function () {});
        return;
    }

    const pageCustomers = customers.slice(
        (customersPage - 1) * CUSTOMERS_PER_PAGE,
        customersPage * CUSTOMERS_PER_PAGE
    );

    customersBody.innerHTML = pageCustomers.map(function (customer) {

        const isRegistered = customer.type === "Registered";
        const name = escapeAdminHTML(customer.name);
        const email = escapeAdminHTML(customer.email);

        return `
            <tr>
                <td>
                    <div class="customer-info">
                        ${createAvatarHTML(customer.name, customer.image)}
                        <div>
                            <h4>${name}</h4>
                            <span>${isRegistered ? `${t("adminCustomers.id")}: <bdi>#${escapeAdminHTML(customer.id)}</bdi>` : t("admin.guest")}</span>
                        </div>
                    </div>
                </td>
                <td>${email}</td>
                <td><bdi dir="ltr">${escapeAdminHTML(customer.phone)}</bdi></td>
                <td>${customer.orders.length}</td>
                <td>
                    <span class="${isRegistered ? "active-status" : "pending-status"}">
                        ${t(isRegistered ? "admin.registered" : "admin.guest")}
                    </span>
                </td>
                <td>${formatAdminDate(customer.joined)}</td>
                <td class="actions">
                    <button class="view-btn" type="button" data-email="${email}" aria-label="${t("admin.viewItem", { name })}">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;

    }).join("");

    renderAdminPagination(customersPagination, customers.length, CUSTOMERS_PER_PAGE, customersPage, function (page) {
        customersPage = page;
        renderCustomersTable();
    });
}


/* ==============================
   4. VIEW CUSTOMER
============================== */

function openCustomerDetails(email) {

    const customer = getAdminCustomers().find(item => item.email === email);

    if (!customer) {
        return;
    }

    // A guest has no account to keep points in
    const hasPoints = customer.type === "Registered" && getPointsSettings().isActive;

    const orders = customer.orders
        .slice()
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

    const ordersHTML = orders.length
        ? orders.map(function (order) {
            return `
                <li>
                    <span><bdi>${escapeAdminHTML(t("orders.number", { number: order.orderNumber }))}</bdi> · ${formatAdminDate(order.orderDate)} · ${getStatusText(getOrderStatus(order))}</span>
                    <strong>${formatAdminPrice(order.total)}</strong>
                </li>
            `;
        }).join("")
        : "<li><span>" + t("admin.noOrders") + "</span></li>";

    const body = `
        <div class="details-grid">
            <div><span>${t("admin.name")}</span><strong>${escapeAdminHTML(customer.name)}</strong></div>
            <div><span>${t("admin.type")}</span><strong>${t(customer.type === "Registered" ? "admin.registered" : "admin.guest")}</strong></div>
            <div><span>${t("common.email")}</span><strong>${escapeAdminHTML(customer.email)}</strong></div>
            <div><span>${t("common.phone")}</span><strong><bdi dir="ltr">${escapeAdminHTML(customer.phone)}</bdi></strong></div>
            <div><span>${t("adminCustomers.joined")}</span><strong>${formatAdminDate(customer.joined)}</strong></div>
            <div><span>${t("adminCustomers.totalSpent")}</span><strong>${formatAdminPrice(getOrdersRevenue(orders))}</strong></div>
            ${hasPoints ? `<div><span>${t("points.points")}</span><strong id="customer-points">${getCustomerPoints(customer)}</strong></div>` : ""}
        </div>

        <h3 class="details-title">${t("common.orders")} (${orders.length})</h3>
        <ul class="details-list">${ordersHTML}</ul>

        ${hasPoints ? CHANGE_POINTS_HTML : ""}
    `;

    openAdminModal(customer.name, body);

    if (hasPoints) {
        connectPointsForm(customer);
    }
}


/* ==============================
   CHANGE THE POINTS OF A CUSTOMER (points.js)
============================== */

function getCustomerPoints({ id, points }) {
    return SERVER_DATA ? points : getPointsBalance(id);
}

const CHANGE_POINTS_HTML = `
    <h3 class="details-title">${t("adminPoints.change")}</h3>

    <form class="change-points-form" id="change-points-form">
        <input type="number" name="amount" step="1" min="-100000" max="100000" required
            placeholder="${t("adminPoints.amount")}" aria-label="${t("adminPoints.amount")}">
        <input type="text" name="reason" maxlength="200" required
            placeholder="${t("adminPoints.reason")}" aria-label="${t("adminPoints.reason")}">
        <button type="submit">${t("common.saveChanges")}</button>
        <p>${t("adminPoints.changeHint")}</p>
    </form>
`;

function connectPointsForm(customer) {

    const form = document.getElementById("change-points-form");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const amount = Number(form.elements.amount.value);
        const reason = form.elements.reason.value.trim();

        if (amount === 0 || !reason) {
            showNotification(t("adminPoints.fillBoth"), t("adminPoints.notChanged"), "error");
            return;
        }

        runFormTask(form, t("adminPoints.notChanged"), async function () {

            if (SERVER_DATA) {
                const { balance } = await sendToServer("POST", `admin/customers/${customer.id}/points`, { amount, reason });
                SERVER_DATA.users.find(user => user.id === customer.id).points = balance;
            } else {
                saveDemoPoints({ userId: customer.id, type: "Admin", amount, reason });
            }

            openCustomerDetails(customer.email);
            showNotification(t("adminPoints.changed"), t("adminPoints.changedTitle"));
        });
    });
}


/* ==============================
   5. NEWSLETTER SUBSCRIBERS
   Saved by the Newsletter form on the Home page
============================== */

function getSubscribers() {

    if (SERVER_DATA) {
        return SERVER_DATA.subscribers;
    }

    let subscribers = [];

    try {
        subscribers = JSON.parse(localStorage.getItem("faynexSubscribers") || "[]");
    } catch (error) {
        subscribers = [];
    }

    if (!Array.isArray(subscribers)) {
        subscribers = [];
    }

    return subscribers;
}

function renderSubscribers() {

    const tableBody = document.getElementById("subscribers-body");

    const subscribers = getSubscribers();

    document.getElementById("subscribers-count").textContent = subscribers.length;

    if (subscribers.length === 0) {
        renderEmptyRow(tableBody, 4, t("adminCustomers.noSubscribers"));
        return;
    }

    // Newest first
    tableBody.innerHTML = subscribers
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map(function (subscriber, index) {

            const hasAccount = Boolean(findUserByEmail(subscriber.email));

            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeAdminHTML(subscriber.email)}</td>
                    <td>${formatAdminDate(subscriber.date)}</td>
                    <td>
                        <span class="${hasAccount ? "active-status" : "pending-status"}">
                            ${t(hasAccount ? "admin.registered" : "admin.guest")}
                        </span>
                    </td>
                </tr>
            `;

        }).join("");
}


/* ==============================
   6. INITIALIZE CUSTOMERS PAGE
============================== */

customersSearch.addEventListener("input", function () {
    customersPage = 1;
    renderCustomersTable();
});

customersBody.addEventListener("click", function (event) {
    const button = event.target.closest(".view-btn");

    if (button) {
        openCustomerDetails(button.dataset.email);
    }
});

renderCustomersStats();
renderCustomersTable();
renderSubscribers();
