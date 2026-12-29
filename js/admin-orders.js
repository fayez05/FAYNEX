
/* ==================================================
   FAYNEX - ADMIN ORDERS
================================================== */


/* ==============================
   1. ORDERS ELEMENTS & STATE
============================== */

const ordersSearch = document.getElementById("orders-search");
const ordersBody = document.getElementById("orders-body");
const ordersPagination = document.getElementById("orders-pagination");
const statusCards = document.querySelectorAll(".category-card[data-filter]");

// How often the page looks for new orders
const ORDERS_UPDATE_TIME = 30 * 1000;

let ordersPage = 1;
let ordersStatusFilter = null;

// What the page shows now: { orders, total, counts }
let shownOrders = null;


/* ==============================
   2. STATUS COUNTS
============================== */

function renderStatusCounts() {

    statusCards.forEach(function (card) {

        const status = card.dataset.filter;

        document.getElementById("count-" + status.toLowerCase()).textContent =
            t("admin.ordersCount", { count: shownOrders.counts[status] });

        card.classList.toggle("active", ordersStatusFilter === status);
    });
}


/* ==============================
   3. ORDERS TABLE
============================== */

function getPaymentLabel(order) {

    const method = order.paymentMethod === "Cash on Delivery"
        ? getPaymentText(order.paymentMethod)
        : t("adminOrders.card");

    // The demo has no payment status (payments.js)
    return [method, getPaymentStatusText(order)].filter(Boolean).join(" · ");
}


function renderOrdersTable() {

    renderAdminPagination(ordersPagination, shownOrders.total, ADMIN_ROWS_PER_PAGE, ordersPage, function (page) {
        ordersPage = page;
        showOrders();
    });

    if (shownOrders.total === 0) {
        renderEmptyRow(ordersBody, 7, t("adminOrders.noneFound"));
        return;
    }

    ordersBody.innerHTML = shownOrders.orders.map(function (order) {

        const status = getOrderStatus(order);
        const orderNumber = escapeAdminHTML(order.orderNumber);

        return `
            <tr>
                <td>${t("orders.number", { number: orderNumber })}</td>
                <td class="name-cell">${escapeAdminHTML(getOrderCustomerName(order))}</td>
                <td>${formatAdminDate(order.orderDate)}</td>
                <td>${formatAdminPrice(order.total)}</td>
                <td><span class="${getStatusBadgeClass(status)}">${getStatusText(status)}</span></td>
                <td>${getPaymentLabel(order)}</td>
                <td class="actions">
                    <button class="view-btn" type="button" data-order="${orderNumber}" aria-label="${t("adminOrders.view", { number: orderNumber })}">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="edit-btn" type="button" data-order="${orderNumber}" aria-label="${t("adminOrders.changeStatusOf", { number: orderNumber })}">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                </td>
            </tr>
        `;

    }).join("");
}

function getChosenOrders() {
    return getOrdersList({ search: ordersSearch.value.trim(), status: ordersStatusFilter, page: ordersPage });
}

const loadOrders = createNewestLoader(getChosenOrders);

async function showOrders() {

    const result = await loadOrders();

    // The last order of the last page got another status
    if (result && result.orders.length === 0 && result.total > 0) {
        ordersPage = Math.ceil(result.total / ADMIN_ROWS_PER_PAGE);
        await showOrders();
        return;
    }

    if (result) {
        shownOrders = result;
        renderStatusCounts();
        renderOrdersTable();
    }
}


/* ==============================
   4. VIEW ORDER
============================== */

function findOrder(orderNumber) {
    return shownOrders.orders.find(function (order) {
        return order.orderNumber === orderNumber;
    });
}


function openOrderDetails(orderNumber) {

    const order = findOrder(orderNumber);

    if (!order) {
        return;
    }

    const addressText = getAddressText(order.shippingAddress || {});
    const pointsLine = getOrderPointsLine(order);

    const productsHTML = (order.products || []).map(function (product) {

        const options = getVariantText(product);

        return `
            <li>
                <span>${escapeAdminHTML(getItemName(product))} × ${Number(product.quantity) || 1}
                    ${options ? `<small>(${escapeAdminHTML(options)})</small>` : ""}</span>
                <strong>${formatAdminPrice((Number(product.price) || 0) * (Number(product.quantity) || 1))}</strong>
            </li>
        `;

    }).join("");

    const body = `
        <div class="details-grid">
            <div><span>${t("common.customer")}</span><strong>${escapeAdminHTML(getOrderCustomerName(order))}</strong></div>
            <div><span>${t("common.email")}</span><strong>${escapeAdminHTML(order.customer?.email || "-")}</strong></div>
            <div><span>${t("common.phone")}</span><strong><bdi dir="ltr">${escapeAdminHTML(order.customer?.phone || "-")}</bdi></strong></div>
            <div><span>${t("common.date")}</span><strong>${formatAdminDate(order.orderDate)}</strong></div>
            <div><span>${t("adminOrders.payment")}</span><strong>${[getPaymentText(order.paymentMethod), getPaymentStatusText(order)].filter(Boolean).join(" · ")}</strong></div>
            <div><span>${t("common.status")}</span><strong>${getStatusText(getOrderStatus(order))}</strong></div>
        </div>

        <div class="details-grid">
            <div><span>${t("orders.deliveryAddress")}</span><strong>${escapeAdminHTML(addressText || "-")}</strong></div>
        </div>

        <h3 class="details-title">${t("common.products")}</h3>
        <ul class="details-list">${productsHTML}</ul>

        <h3 class="details-title">${t("adminOrders.summary")}</h3>
        <ul class="details-list">
            <li><span>${t("common.subtotal")}</span><span>${formatAdminPrice(order.subtotal)}</span></li>
            <li><span>${t("common.discount")}</span><span>${formatAdminPrice(-order.discount)}</span></li>
            ${order.pointsUsed ? `<li><span>${t("points.used", { points: Number(order.pointsUsed) })}</span><span>${formatAdminPrice(-order.pointsDiscount)}</span></li>` : ""}
            <li><span>${t("common.shipping")}</span><span>${Number(order.shipping) ? formatAdminPrice(order.shipping) : t("common.free")}</span></li>
            <li class="total-line"><span>${t("common.total")}</span><span>${formatAdminPrice(order.total)}</span></li>
            <li><span>${t("orders.includesTax")}</span><span>${formatAdminPrice(order.tax)}</span></li>
            ${pointsLine ? `<li><span>${pointsLine.name}</span><span>${pointsLine.value}</span></li>` : ""}
        </ul>
    `;

    openAdminModal(t("orders.orderNumber", { number: order.orderNumber }), body);
}


/* ==============================
   5. CHANGE ORDER STATUS
============================== */

// A card order is different: it moves only after the payment, and stays
// cancelled after its money went back
function getAllowedStatuses(order) {

    if (!order.payBefore) {
        return ORDER_STATUSES;
    }

    if (getOrderStatus(order) === "Cancelled") {
        return ["Cancelled"];
    }

    return order.paymentStatus === "Paid" ? ORDER_STATUSES : ["Pending", "Cancelled"];
}

function getStatusHint(order) {

    if (!order.payBefore || getOrderStatus(order) === "Cancelled") {
        return "";
    }

    return order.paymentStatus === "Paid" ? t("adminOrders.cancelReturns") : t("adminOrders.notPaidYet");
}

function openStatusEditor(orderNumber) {

    const order = findOrder(orderNumber);

    if (!order) {
        return;
    }

    const currentStatus = getOrderStatus(order);

    const hint = getStatusHint(order);

    const options = getAllowedStatuses(order).map(function (status) {
        return `<option value="${status}" ${status === currentStatus ? "selected" : ""}>${getStatusText(status)}</option>`;
    }).join("");

    const body = `
        <label for="order-status-select" class="details-title">${t("orderComplete.orderStatus")}</label>
        <select id="order-status-select" class="modal-select">${options}</select>
        ${hint ? `<p class="status-hint">${hint}</p>` : ""}
    `;

    openAdminModal(t("adminOrders.update", { number: order.orderNumber }), body, [
        { text: t("common.cancel"), onClick: closeAdminModal },
        {
            text: t("adminOrders.saveStatus"),
            className: "modal-save-btn",
            onClick: function () {
                const newStatus = document.getElementById("order-status-select").value;
                saveOrderStatus(orderNumber, newStatus);
            }
        }
    ]);
}


function saveDemoOrders(orders, orderNumber, newStatus) {

    localStorage.setItem("faynexOrders", JSON.stringify(orders));

    // Keep the last order (confirmation page) in sync
    try {
        const lastOrder = JSON.parse(localStorage.getItem("faynexLastOrder") || "null");

        if (lastOrder && lastOrder.orderNumber === orderNumber) {
            localStorage.setItem("faynexLastOrder", JSON.stringify({ ...lastOrder, status: newStatus }));
        }
    } catch (error) {
        // Nothing to update
    }
}

function askToReopenOrder(orderNumber) {
    return askToConfirm(
        t("adminOrders.reopenTitle"), t("adminOrders.reopenQuestion", { number: orderNumber }), t("adminOrders.reopen")
    );
}

// The server changes the order, the stock, and the payment together
async function sendOrderStatus(orderNumber, status, canReopen) {

    const send = data => sendToServer("PUT", `admin/orders/${orderNumber}/status`, { status, ...data });

    try {
        return (await send({ canReopen })).order;
    } catch (error) {

        // The customer cancelled it after this page was opened
        if (error.code !== "ORDER_CANCELLED") {
            throw error;
        }

        return await askToReopenOrder(orderNumber) ? (await send({ canReopen: true })).order : null;
    }
}

async function saveOrderStatus(orderNumber, newStatus) {

    let changes = { status: newStatus };

    const oldOrder = findOrder(orderNumber);
    const oldStatus = oldOrder ? getOrderStatus(oldOrder) : null;
    const isReopening = oldStatus === "Cancelled" && newStatus !== "Cancelled";

    if (isReopening && !await askToReopenOrder(orderNumber)) {
        return;
    }

    if (SERVER_DATA) {

        let order;

        if (!await runAdminTask(t("adminOrders.statusNotChanged"), async function () {
            order = await sendOrderStatus(orderNumber, newStatus, isReopening);
        })) {
            return;
        }

        // The order stays cancelled, so show that
        changes = { status: order ? newStatus : "Cancelled" };
    }

    // Cancelling gives the products back to stock, un-cancelling takes them again
    if (oldOrder && oldStatus !== "Cancelled" && changes.status === "Cancelled") {
        changeProductsStock(oldOrder.products, +1);
    }

    if (oldOrder && isReopening) {
        changeProductsStock(oldOrder.products, -1);
    }

    // The points of the order follow its status (points.js)
    if (oldOrder && !SERVER_DATA) {
        changeDemoOrderPoints({ ...oldOrder, status: oldStatus }, newStatus);
    }

    if (!SERVER_DATA) {
        const orders = getAllOrders().map(function (order) {
            return order.orderNumber === orderNumber ? { ...order, ...changes } : order;
        });

        saveDemoOrders(orders, orderNumber, newStatus);
    }

    closeAdminModal();
    await showOrders();

    if (changes.status !== newStatus) {
        return;
    }

    showNotification(
        t("adminOrders.statusChanged", { number: orderNumber, status: getStatusText(newStatus) }),
        t("adminOrders.statusChangedTitle")
    );
}


/* ==============================
   6. EVENTS
============================== */

ordersSearch.addEventListener("input", function () {
    ordersPage = 1;
    showOrders();
});

// Click a status card to filter, click again to show all
statusCards.forEach(function (card) {
    card.addEventListener("click", function () {
        ordersStatusFilter = ordersStatusFilter === card.dataset.filter ? null : card.dataset.filter;
        ordersPage = 1;
        showOrders();
    });
});

// View and edit buttons
ordersBody.addEventListener("click", function (event) {

    const viewButton = event.target.closest(".view-btn");
    const editButton = event.target.closest(".edit-btn");

    if (viewButton) {
        openOrderDetails(viewButton.dataset.order);
    }

    if (editButton) {
        openStatusEditor(editButton.dataset.order);
    }
});


/* ==============================
   7. NEW ORDERS
   The page updates alone, so the admin does not refresh it
============================== */

const countOrders = ({ counts }) => Object.values(counts).reduce((sum, count) => sum + count, 0);

async function updateOrders() {

    // Nobody looks at the page, or the admin is in the middle of something
    if (document.hidden || !shownOrders || document.querySelector("#admin-modal, dialog[open]")) {
        return;
    }

    const before = shownOrders;
    // Without a message: the page tries again after 30 seconds
    const result = await getChosenOrders().catch(() => null);

    // The admin searched or changed something in the meantime
    if (!result || shownOrders !== before || document.querySelector("#admin-modal, dialog[open]")) {
        return;
    }

    if (JSON.stringify(result) === JSON.stringify(before)) {
        return;
    }

    shownOrders = result;
    renderStatusCounts();
    renderOrdersTable();

    const newOrders = countOrders(result) - countOrders(before);

    if (newOrders > 0) {
        showNotification(t("adminOrders.arrived", { count: newOrders }), t("adminOrders.arrivedTitle"));
    }
}

setInterval(updateOrders, ORDERS_UPDATE_TIME);
document.addEventListener("visibilitychange", updateOrders);


/* ==============================
   8. INITIALIZE ORDERS PAGE
============================== */

showOrders();
