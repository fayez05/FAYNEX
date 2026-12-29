
/* ==================================================
   FAYNEX - ADMIN JAVASCRIPT
   Shared code for all dashboard pages.
   Needs main.js and products.js loaded first.
================================================== */


/* ==================================================
   1. MOBILE SIDEBAR
================================================== */

function initializeAdminSidebar() {

    const sidebar = document.querySelector(".sidebar");
    const header = document.querySelector(".dashboard-header");

    if (!sidebar || !header) {
        return;
    }

    // Create the menu button and put it next to the page title
    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "sidebar-toggle";
    toggleButton.setAttribute("aria-label", t("admin.openMenu"));
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.innerHTML = '<i class="fa-solid fa-bars"></i>';

    const titleBlock = header.firstElementChild;
    const titleWrapper = document.createElement("div");
    titleWrapper.className = "header-title";

    header.insertBefore(titleWrapper, titleBlock);
    titleWrapper.append(toggleButton, titleBlock);

    // Dark background behind the open sidebar
    const overlay = document.createElement("div");
    overlay.className = "sidebar-overlay";
    document.body.appendChild(overlay);

    function setSidebarState(isOpen) {
        sidebar.classList.toggle("open", isOpen);
        overlay.classList.toggle("show", isOpen);
        toggleButton.setAttribute("aria-expanded", String(isOpen));
    }

    toggleButton.addEventListener("click", function () {
        setSidebarState(!sidebar.classList.contains("open"));
    });

    overlay.addEventListener("click", function () {
        setSidebarState(false);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            setSidebarState(false);
        }
    });
}


/* ==================================================
   2. FORMAT HELPERS
================================================== */

// 1,234.50 JOD (shared format from main.js)
function formatAdminPrice(value) {
    return formatCurrency(value);
}

// 23 Nov 2026
function formatAdminDate(date) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "-";
    }

    return formatDate(parsedDate, {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Make text safe before putting it inside HTML
function escapeAdminHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

// "Test User" -> "TU"
function getInitials(name) {
    return String(name || "?")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(function (word) {
            return word.charAt(0).toUpperCase();
        })
        .join("");
}


// A circle with the picture, or with the initials if there is none
function createAvatarHTML(name, image) {
    return image
        ? `<img class="admin-avatar" src="${escapeAdminHTML(image)}" alt="">`
        : `<div class="admin-avatar">${escapeAdminHTML(getInitials(name))}</div>`;
}


/* ==================================================
   3. ORDER STATUS
================================================== */

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Always returns one of ORDER_STATUSES
function getOrderStatus(order) {
    const status = String(order.status || "Pending").toLowerCase();

    return ORDER_STATUSES.find(function (item) {
        return item.toLowerCase() === status;
    }) || "Pending";
}

// CSS class used by the dashboard tables
function getStatusBadgeClass(status) {
    return {
        Pending: "status pending-status",
        Processing: "status processing-status",
        Shipped: "status shipped-status",
        Delivered: "status active-status",
        Cancelled: "status out-stock"
    }[status] || "status pending-status";
}


/* ==================================================
   4. STORE DATA
================================================== */

// All orders, newest first
function getAdminOrders() {
    return getAllOrders().slice().sort(function (a, b) {
        return new Date(b.orderDate) - new Date(a.orderDate);
    });
}

// A cancelled order is not a sale, and a card order is one only after the payment
function isSale(order) {
    return getOrderStatus(order) !== "Cancelled" && (!order.payBefore || order.paymentStatus === "Paid");
}

// Revenue from all the sales
function getOrdersRevenue(orders) {
    return orders.reduce(function (sum, order) {
        if (!isSale(order)) {
            return sum;
        }

        return sum + (Number(order.total) || 0);
    }, 0);
}

// Customer full name from an order
function getOrderCustomerName(order) {
    return getFullName(order.customer || {}) || t("admin.guest");
}

// Registered users + guests who placed orders
function getAdminCustomers() {

    const orders = getAllOrders();

    const customers = getUsers().map(function (user) {
        return {
            id: user.id,
            name: getFullName(user),
            email: user.email,
            phone: user.phone || "-",
            image: user.image,
            joined: user.createdAt,
            points: user.points,
            type: "Registered",
            orders: getUserOrders(user)
        };
    });

    // Guests: orders with an email that has no account
    orders.forEach(function (order) {

        const email = String(order.customer?.email || "").toLowerCase();

        if (!email || order.userId || findUserByEmail(email)) {
            return;
        }

        let guest = customers.find(function (customer) {
            return customer.type === "Guest" && customer.email === email;
        });

        if (!guest) {
            guest = {
                id: "GUEST-" + (customers.length + 1),
                name: getOrderCustomerName(order),
                email: email,
                phone: order.customer?.phone || "-",
                joined: order.orderDate,
                type: "Guest",
                orders: []
            };

            customers.push(guest);
        }

        guest.orders.push(order);

        // Joined = date of the first order
        if (new Date(order.orderDate) < new Date(guest.joined)) {
            guest.joined = order.orderDate;
        }
    });

    return customers;
}

// Best-selling products by quantity
function getTopProducts(orders, limit = 5) {

    const totals = {};

    orders.forEach(function (order) {

        if (!isSale(order) || !Array.isArray(order.products)) {
            return;
        }

        order.products.forEach(function (product) {

            const name = product.name || t("product.aProduct");

            if (!totals[name]) {
                const { translations } = getStoreProducts().find(({ id }) => id === product.id) ?? product;

                totals[name] = { name, translations, quantity: 0, revenue: 0, image: product.image };
            }

            const quantity = Number(product.quantity) || 1;

            totals[name].quantity += quantity;
            totals[name].revenue += quantity * (Number(product.price) || 0);
        });
    });

    return Object.values(totals)
        .sort(function (a, b) {
            return b.quantity - a.quantity;
        })
        .slice(0, limit);
}


/* ==================================================
   SALES AND PROFIT
================================================== */

const SALES_PERIODS = {
    day: "admin.today",
    month: "admin.thisMonth",
    "3-months": "admin.last3Months",
    "6-months": "admin.last6Months",
    year: "admin.last12Months"
};

// The bars of the chart: [{ label, start, end }]
function getPeriodParts(period) {

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    // Every 3 hours
    if (period === "day") {
        return Array.from({ length: 8 }, function (_, index) {
            const hour = index * 3;
            return {
                label: String(hour).padStart(2, "0") + ":00",
                start: new Date(year, month, today.getDate(), hour),
                end: new Date(year, month, today.getDate(), hour + 3)
            };
        });
    }

    // Every 7 days. The last part has the days after 28.
    if (period === "month") {
        const lastDay = new Date(year, month + 1, 0).getDate();

        return [1, 8, 15, 22, 29].filter(day => day <= lastDay).map(function (day) {
            const lastDayOfPart = Math.min(day + 6, lastDay);
            return {
                label: day === lastDayOfPart ? String(day) : `${day}-${lastDayOfPart}`,
                start: new Date(year, month, day),
                end: new Date(year, month, lastDayOfPart + 1)
            };
        });
    }

    // Every month, and this month is the last one
    const monthsCount = { "3-months": 3, "6-months": 6, year: 12 }[period];

    return Array.from({ length: monthsCount }, function (_, index) {
        const start = new Date(year, month - monthsCount + 1 + index, 1);
        return {
            label: formatDate(start, { month: "short" }),
            // 12 months in a small card: J, F, M, ...
            shortLabel: formatDate(start, { month: "narrow" }),
            start,
            end: new Date(start.getFullYear(), start.getMonth() + 1, 1)
        };
    });
}

// What the store paid for the products, or null if one of them has no cost price
function getOrderCost(order) {

    const products = order.products || [];

    if (products.some(product => (product.cost ?? null) === null)) {
        return null;
    }

    return products.reduce((sum, product) => sum + Number(product.cost) * (Number(product.quantity) || 1), 0);
}

// Only the sales are counted. The profit is what stays after the tax
// and the cost, and only for the orders that have a cost.
function getSalesReport(orders, period) {

    const parts = getPeriodParts(period).map(part => ({ ...part, value: 0 }));
    const report = { orders: 0, sales: 0, tax: 0, cost: 0, profit: 0, ordersWithoutCost: 0, parts };

    orders.forEach(function (order) {

        const date = new Date(order.orderDate);
        const part = parts.find(({ start, end }) => date >= start && date < end);

        if (!part || !isSale(order)) {
            return;
        }

        const total = Number(order.total) || 0;
        const tax = Number(order.tax) || 0;
        const cost = getOrderCost(order);

        part.value += total;
        report.orders++;
        report.sales += total;
        report.tax += tax;

        if (cost === null) {
            report.ordersWithoutCost++;
        } else {
            report.cost += cost;
            report.profit += total - tax - cost;
        }
    });

    return report;
}

// The sentence under the profit, or "" when every order is counted
function getMissingCostText({ ordersWithoutCost }) {

    if (ordersWithoutCost === 0) {
        return "";
    }

    return t("admin.ordersWithoutCost", { count: ordersWithoutCost });
}

/* ==================================================
   5. TABLE HELPERS
================================================== */

// One row with a message when the table is empty
function renderEmptyRow(tableBody, columns, message) {
    tableBody.innerHTML = `
        <tr>
            <td colspan="${columns}" class="empty-row">${escapeAdminHTML(message)}</td>
        </tr>
    `;
}

// The first page, the last page, and the ones near this page.
// null is the place of the pages between them: [1, null, 7, 8, 9, null, 625]
function getPageNumbers(currentPage, totalPages) {

    const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
        .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1);

    return pages.flatMap((page, index) => index > 0 && page - pages[index - 1] > 1 ? [null, page] : [page]);
}

// Page buttons under a table
function renderAdminPagination(container, totalItems, perPage, currentPage, onPageChange) {

    if (!container) {
        return;
    }

    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    container.innerHTML = "";
    container.hidden = totalPages <= 1;

    function addButton(content, page, isActive, isDisabled, name) {
        const button = document.createElement("button");
        button.type = "button";
        button.innerHTML = content;
        button.disabled = isDisabled;

        if (name) {
            button.setAttribute("aria-label", name);
        }

        if (isActive) {
            button.classList.add("active-page");
            button.setAttribute("aria-current", "page");
        }

        button.addEventListener("click", function () {
            onPageChange(page);
        });

        container.appendChild(button);
    }

    addButton('<i class="fa-solid fa-angle-left"></i>', currentPage - 1, false, currentPage === 1, t("shop.previous"));

    getPageNumbers(currentPage, totalPages).forEach(function (page) {
        if (page === null) {
            container.append("…");
            return;
        }

        addButton(String(page), page, page === currentPage, false);
    });

    addButton('<i class="fa-solid fa-angle-right"></i>', currentPage + 1, false, currentPage === totalPages, t("shop.next"));
}


/* ==================================================
   6. ADMIN MODAL
================================================== */

let leaveAdminModal = null;

function openAdminModal(title, bodyHTML, footerButtons = []) {

    closeAdminModal();

    const modal = document.createElement("div");
    modal.className = "admin-modal";
    modal.id = "admin-modal";

    modal.innerHTML = `
        <div class="admin-modal-content" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
            <div class="admin-modal-header">
                <h2 id="admin-modal-title">${escapeAdminHTML(title)}</h2>
                <button type="button" class="admin-modal-close" aria-label="${t("common.close")}">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="admin-modal-body">${bodyHTML}</div>
            <div class="admin-modal-footer"></div>
        </div>
    `;

    // Footer buttons: [{ text, className, onClick }]
    const footer = modal.querySelector(".admin-modal-footer");

    const buttons = footerButtons.length
        ? footerButtons
        : [{ text: t("common.close"), onClick: closeAdminModal }];

    buttons.forEach(function (buttonData) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = buttonData.text;

        if (buttonData.className) {
            button.className = buttonData.className;
        }

        button.addEventListener("click", buttonData.onClick);
        footer.appendChild(button);
    });

    // Close with ×, outside click, or Escape
    modal.querySelector(".admin-modal-close").addEventListener("click", closeAdminModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeAdminModal();
        }
    });

    document.body.appendChild(modal);

    leaveAdminModal = keepFocusInside(modal);
    (modal.querySelector(".admin-modal-body :is(input, select, textarea)")
        ?? modal.querySelector(".admin-modal-close")).focus();

    return modal;
}

function closeAdminModal() {
    document.getElementById("admin-modal")?.remove();
    leaveAdminModal?.();
    leaveAdminModal = null;
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeAdminModal();
    }
});


/* ==================================================
   7. BAR CHART
================================================== */

// data: [{ label, value }]
function renderBarChart(container, data) {

    if (!container) {
        return;
    }

    const maxValue = Math.max(1, ...data.map(function (item) {
        return item.value;
    }));

    const barWidth = container.clientWidth / data.length;
    const isNarrow = barWidth < 80;

    container.className = barWidth < 35 ? "bar-chart many-bars" : "bar-chart";
    container.innerHTML = "";

    data.forEach(function (item) {

        const barItem = document.createElement("div");
        barItem.className = "bar-item";

        const value = document.createElement("span");
        value.className = "bar-value";
        value.title = formatCurrency(item.value);

        // Short numbers (12.3K) when the bars are narrow
        value.textContent = isNarrow
            ? item.value.toLocaleString(LANGUAGES[pageLanguage].locale, { notation: "compact", maximumFractionDigits: 1 })
            : formatCurrency(item.value, 0);

        const bar = document.createElement("div");
        bar.className = "bar";
        // 75% max, to leave room for the value and the label
        bar.style.height = Math.max(2, (item.value / maxValue) * 75) + "%";

        const label = document.createElement("span");
        label.className = "bar-label";
        label.title = item.label;

        label.textContent = barWidth < 35 ? item.shortLabel ?? item.label : item.label;

        barItem.append(value, bar, label);
        container.appendChild(barItem);
    });
}


/* ==================================================
   8. SERVER CHANGES
================================================== */

// Shows the error if the server refuses a change.
// Returns true only if the change was saved.
async function runAdminTask(errorTitle, task) {
    try {
        await task();
        return true;
    } catch (error) {
        showNotification(error.message, errorTitle, "error");
        return false;
    }
}



/* ==================================================
   9. ADMIN ACCOUNT AND LOGOUT
================================================== */

const DEMO_ADMIN = { firstName: "Store", lastName: "Admin", email: "", phone: "", image: "" };

// The demo has no admin login, so its name and picture are kept in this browser
function getAdminAccount() {

    if (SERVER_DATA) {
        return SERVER_DATA.user;
    }

    try {
        return { ...DEMO_ADMIN, ...JSON.parse(localStorage.getItem("faynexAdmin")) };
    } catch {
        return DEMO_ADMIN;
    }
}

function saveAdminAccount(admin) {

    if (SERVER_DATA) {
        SERVER_DATA.user = admin;
        return;
    }

    localStorage.setItem("faynexAdmin", JSON.stringify(admin));
}

// The name and picture in the header of the dashboard
function renderAdminAccount() {

    const admin = getAdminAccount();

    // The database is not available
    if (!admin) {
        return;
    }

    const name = getFullName(admin);

    document.querySelectorAll("[data-admin-name]").forEach(function (element) {
        element.textContent = name;
    });

    document.querySelectorAll("[data-admin-avatar]").forEach(function (element) {
        element.innerHTML = createAvatarHTML(name, admin.image);
    });
}

async function logOutAdmin() {

    closeAdminModal();

    // The demo has nothing to log out from
    if (!SERVER_DATA || await runAdminTask(t("account.notLoggedOut"), logoutUser)) {
        window.location.href = "../pages/login.html?loggedout=true";
    }
}

// The browser writes "Choose File" in its own language, so
// .file-picker hides that and shows our text over it
document.addEventListener("change", function ({ target }) {
    if (target.matches(".file-picker input")) {
        target.closest(".file-picker").querySelector(".file-picker-name").textContent =
            target.files[0]?.name ?? t("admin.noFile");
    }
});

// In the menu of every page. js/i18n.js does the click.
function renderLanguageButton() {
    document.querySelector(".sidebar .logout").insertAdjacentHTML("afterbegin", createLanguageButton());
}

function initializeAdminLogout() {

    document.querySelector(".sidebar .logout a")?.addEventListener("click", function (event) {

        event.preventDefault();

        openAdminModal(t("account.logOut"), `<p>${t("account.logOutQuestion")}</p>`, [
            { text: t("common.cancel"), onClick: closeAdminModal },
            { text: t("account.logOut"), className: "modal-save-btn", onClick: logOutAdmin }
        ]);
    });
}


/* ==================================================
   10. INITIALIZE ADMIN
================================================== */

document.addEventListener("DOMContentLoaded", function () {
    initializeAdminSidebar();
    renderLanguageButton();
    initializeAdminLogout();
    renderAdminAccount();
});
