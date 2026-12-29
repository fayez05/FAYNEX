
/* ==================== My Orders (Profile page, Orders tab) ==================== */

// Orders container
const ordersContainer = document.getElementById("orders-container");

// ==================== Helper Functions ====================

// Format prices
function formatOrderPrice(price) {
    const numericPrice = Number(
        String(price ?? 0).replace(/[^0-9.-]/g, "")
    );

    // Shared JOD format from main.js
    return formatCurrency(Number.isFinite(numericPrice) ? numericPrice : 0);
}

// Convert prices to numbers for calculations
function getOrderPrice(price) {
    const numericPrice = Number(
        String(price ?? 0).replace(/[^0-9.-]/g, "")
    );

    return Number.isFinite(numericPrice) ? numericPrice : 0;
}

// Format order date
function formatOrderDate(date) {
    if (!date) {
        return t("common.notAvailable");
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return t("common.notAvailable");
    }

    return formatDate(parsedDate, {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// Escape text before inserting it into HTML
function escapeOrderHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// Get the total number of product units
function getOrderItemsCount(order) {
    if (!Array.isArray(order.products)) {
        return 0;
    }

    return order.products.reduce((total, product) => {
        return total + Math.max(0, Number(product.quantity) || 1);
    }, 0);
}

// Get the CSS class for each order status
function getOrderStatusClass(status) {
    const normalizedStatus = String(status || "Pending")
        .toLowerCase()
        .trim();

    const allowedStatuses = [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
    ];

    return allowedStatuses.includes(normalizedStatus)
        ? normalizedStatus
        : "pending";
}

// Display status with a readable label
function formatOrderStatus(status) {
    const statusClass = getOrderStatusClass(status);

    return getStatusText(statusClass.charAt(0).toUpperCase() + statusClass.slice(1));
}

// Get product name
function getOrderProductName(product) {
    return getItemName(product);
}

// Get product price
function getOrderProductPrice(product) {
    return product.price
        ?? product.productPrice
        ?? 0;
}

// Get product quantity
function getOrderProductQuantity(product) {
    return Math.max(0, Number(product.quantity) || 1);
}


// ==================== Create Order Card ====================

function createOrderCard(order) {
    const orderCard = document.createElement("div");
    orderCard.className = "order-item";

    const orderHeader = document.createElement("div");
    orderHeader.className = "order-header";

    const orderTitle = document.createElement("h3");
    orderTitle.textContent =
        t("orders.orderNumber", { number: order.orderNumber });

    const status = document.createElement("span");
    status.className = `status ${getOrderStatusClass(order.status)}`;
    status.textContent = formatOrderStatus(order.status);

    orderHeader.append(orderTitle, status);

    const orderDetails = document.createElement("div");
    orderDetails.className = "order-details";

    const dateParagraph = document.createElement("p");
    dateParagraph.innerHTML =
        `<strong>${t("common.date")}:</strong> ${escapeOrderHTML(
            formatOrderDate(order.orderDate)
        )}`;

    const totalParagraph = document.createElement("p");
    totalParagraph.innerHTML =
        `<strong>${t("common.total")}:</strong> ${escapeOrderHTML(
            formatOrderPrice(order.total)
        )}`;

    const itemsParagraph = document.createElement("p");
    const itemsCount = getOrderItemsCount(order);

    itemsParagraph.innerHTML =
        `<strong>${t("orders.items")}:</strong> ${t("orders.itemsCount", { count: itemsCount })}`;

    orderDetails.append(
        dateParagraph,
        totalParagraph,
        itemsParagraph
    );

    // Not in the demo (payments.js)
    if (order.paymentStatus) {
        const paymentParagraph = document.createElement("p");

        paymentParagraph.innerHTML =
            `<strong>${t("payment.payment")}:</strong> ${getPaymentStatusText(order)}`;

        orderDetails.append(paymentParagraph);
    }

    const orderActions = document.createElement("div");
    orderActions.className = "order-actions";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "details-btn";
    detailsButton.textContent = t("orders.viewDetails");

    detailsButton.addEventListener("click", () => {
        showOrderDetails(order);
    });

    orderActions.appendChild(detailsButton);

    if (order.canPay) {
        const payButton = document.createElement("button");
        payButton.type = "button";
        payButton.className = "details-btn pay-btn";
        payButton.textContent = t("payment.payNow");

        payButton.addEventListener("click", () => {
            payOrder(order.orderNumber, payButton);
        });

        orderActions.prepend(payButton);
    }

    // Pending orders can still be cancelled by the customer
    if (getOrderStatusClass(order.status) === "pending") {

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "cancel-order-btn";
        cancelButton.textContent = t("orders.cancelOrder");

        cancelButton.addEventListener("click", () => {
            cancelCustomerOrder(order);
        });

        orderActions.appendChild(cancelButton);
    }

    orderCard.append(
        orderHeader,
        orderDetails
    );

    if (order.canPay) {
        const payBeforeText = document.createElement("p");
        payBeforeText.className = "pay-before";
        payBeforeText.textContent = getPayBeforeText(order);
        orderCard.append(payBeforeText);
    }

    orderCard.append(orderActions);

    return orderCard;
}


// Ends keepFocusInside() of the open window. Only one is open at a time.
let leaveOrderModal = null;


// ==================== Create Details Modal ====================

function createOrderModal() {
    // Reuse the modal if it already exists
    let modal = document.getElementById("order-details-modal");

    if (modal) {
        return modal;
    }

    modal = document.createElement("div");
    modal.id = "order-details-modal";
    modal.className = "order-modal";
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
        <div
            class="order-modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            tabindex="-1"
        >

            <div class="order-modal-header">

                <div>
                    <h2 id="order-modal-title">${t("orders.details")}</h2>
                    <p class="order-modal-subtitle">
                        ${t("orders.detailsHint")}
                    </p>
                </div>

                <button
                    type="button"
                    class="order-modal-close"
                    aria-label="${t("orders.closeDetails")}"
                >
                    <i class="fa-solid fa-xmark"></i>
                </button>

            </div>

            <div class="order-modal-body" id="order-modal-body">
            </div>

            <div class="order-modal-footer">
                <button
                    type="button"
                    class="order-modal-done"
                >
                    ${t("common.close")}
                </button>
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    const closeButton = modal.querySelector(".order-modal-close");
    const doneButton = modal.querySelector(".order-modal-done");

    closeButton.addEventListener("click", closeOrderModal);
    doneButton.addEventListener("click", closeOrderModal);

    // Close when clicking outside the modal content
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeOrderModal();
        }
    });

    return modal;
}


// ==================== Show Order Details ====================

function showOrderDetails(order) {
    const modal = createOrderModal();
    const modalBody = modal.querySelector("#order-modal-body");

    const customer = order.customer || {};
    const address = order.shippingAddress || {};
    const products = Array.isArray(order.products)
        ? order.products
        : [];

    const statusClass = getOrderStatusClass(order.status);
    const statusLabel = formatOrderStatus(order.status);

    const fullName = [
        customer.firstName,
        customer.lastName
    ].filter(Boolean).join(" ");

    const shippingAddress = getAddressText(address) || t("common.notAvailable");

    const productRows = products.length
        ? products.map(product => {
            const productName = getOrderProductName(product);
            const quantity = getOrderProductQuantity(product);
            const price = getOrderPrice(
                getOrderProductPrice(product)
            );

            const image = getSavedImageSrc(product.image);

            const productDetails = [
                ...getOptionLines(product),
                `${t("common.quantity")}: ${quantity}`,
                `${t("cart.price")}: ${formatOrderPrice(price)}`
            ];

            return `
                <div class="order-product-row">

                    ${
                        image
                            ? `<img
                                class="order-product-image"
                                src="${escapeOrderHTML(image)}"
                                alt="${escapeOrderHTML(productName)}"
                            >`
                            : `<div class="order-product-image order-product-no-image">
                                <i class="fa-solid fa-box"></i>
                            </div>`
                    }

                    <div class="order-product-info">
                        <h4>${escapeOrderHTML(productName)}</h4>
                        ${productDetails.map(detail =>
                            `<p>${escapeOrderHTML(detail)}</p>`
                        ).join("")}
                    </div>

                    <div class="order-product-price">
                        ${escapeOrderHTML(
                            formatOrderPrice(price * quantity)
                        )}
                    </div>

                </div>
            `;
        }).join("")
        : `
            <p class="order-modal-empty">
                ${t("orders.noProducts")}
            </p>
        `;

    const subtotal = getOrderPrice(order.subtotal);
    const discount = getOrderPrice(order.discount);
    const shipping = getOrderPrice(order.shipping);
    const tax = getOrderPrice(order.tax);
    const total = getOrderPrice(order.total);
    const pointsLine = getOrderPointsLine(order);

    modalBody.innerHTML = `

        <!-- Order Summary -->

        <section class="order-modal-section">

            <div class="order-modal-order-header">

                <div>
                    <span class="order-modal-label">${t("orderComplete.orderNumber")}</span>
                    <h3>
                        ${escapeOrderHTML(t("orders.number", { number: order.orderNumber }))}
                    </h3>
                </div>

                <span class="status ${statusClass}">
                    ${statusLabel}
                </span>

            </div>

            <div class="order-modal-info-grid">

                <div>
                    <span class="order-modal-label">${t("orderComplete.orderDate")}</span>
                    <p>
                        ${escapeOrderHTML(
                            formatOrderDate(order.orderDate)
                        )}
                    </p>
                </div>

                <div>
                    <span class="order-modal-label">${t("checkout.paymentMethod")}</span>
                    <p>
                        ${escapeOrderHTML(
                            getPaymentText(order.paymentMethod)
                        )}
                    </p>
                </div>

                ${order.paymentStatus ? `
                    <div>
                        <span class="order-modal-label">${t("payment.payment")}</span>
                        <p>${getPaymentStatusText(order)}</p>
                    </div>
                ` : ""}

            </div>

        </section>


        <!-- Products -->

        <section class="order-modal-section">

            <h3 class="order-modal-section-title">
                <i class="fa-solid fa-box"></i>
                ${t("orders.products")}
            </h3>

            <div class="order-modal-products">
                ${productRows}
            </div>

        </section>


        <!-- Shipping Information -->

        <section class="order-modal-section">

            <h3 class="order-modal-section-title">
                <i class="fa-solid fa-location-dot"></i>
                ${t("orders.shippingInformation")}
            </h3>

            <div class="order-modal-info-grid">

                <div>
                    <span class="order-modal-label">${t("common.customer")}</span>
                    <p>
                        ${escapeOrderHTML(fullName || t("common.notAvailable"))}
                    </p>
                </div>

                <div>
                    <span class="order-modal-label">${t("common.email")}</span>
                    <p>
                        ${escapeOrderHTML(customer.email || t("common.notAvailable"))}
                    </p>
                </div>

                <div>
                    <span class="order-modal-label">${t("common.phone")}</span>
                    <p>
                        <bdi dir="ltr">${escapeOrderHTML(customer.phone || t("common.notAvailable"))}</bdi>
                    </p>
                </div>

                <div>
                    <span class="order-modal-label">${t("orders.deliveryAddress")}</span>
                    <p>
                        ${escapeOrderHTML(shippingAddress)}
                    </p>
                </div>

            </div>

        </section>


        <!-- Price Summary -->

        <section class="order-modal-section">

            <h3 class="order-modal-section-title">
                <i class="fa-solid fa-receipt"></i>
                ${t("common.orderSummary")}
            </h3>

            <div class="order-price-row">
                <span>${t("common.subtotal")}</span>
                <span>${escapeOrderHTML(formatOrderPrice(subtotal))}</span>
            </div>

            <div class="order-price-row">
                <span>${t("common.discount")}</span>
                <span class="order-discount">
                    ${escapeOrderHTML(formatOrderPrice(-discount))}
                </span>
            </div>

            ${order.pointsUsed ? `
                <div class="order-price-row">
                    <span>${t("points.used", { points: Number(order.pointsUsed) })}</span>
                    <span class="order-discount">
                        ${escapeOrderHTML(formatOrderPrice(-getOrderPrice(order.pointsDiscount)))}
                    </span>
                </div>
            ` : ""}

            <div class="order-price-row">
                <span>${t("common.shipping")}</span>
                <span>${shipping === 0 ? t("common.free") : escapeOrderHTML(formatOrderPrice(shipping))}</span>
            </div>

            <div class="order-price-row order-price-total">
                <strong>${t("common.total")}</strong>
                <strong>${escapeOrderHTML(formatOrderPrice(total))}</strong>
            </div>

            <div class="order-price-row included-tax">
                <span>${t("orders.includesTax")}</span>
                <span>${escapeOrderHTML(formatOrderPrice(tax))}</span>
            </div>

            ${pointsLine ? `
                <div class="order-price-row order-points">
                    <span>${pointsLine.name}</span>
                    <span>${pointsLine.value}</span>
                </div>
            ` : ""}

        </section>

    `;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("order-modal-open");

    leaveOrderModal = keepFocusInside(modal);
    modal.querySelector(".order-modal-content").focus();
}


// ==================== Close Modal ====================

function closeOrderModal() {
    const modal = document.getElementById("order-details-modal");

    if (!modal) {
        return;
    }

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("order-modal-open");
    leaveOrderModal?.();
    leaveOrderModal = null;
}


// Close modal with Escape key
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeOrderModal();
    }
});


// ==================== Load Orders ====================

// The demo saves the orders in this browser
function getDemoOrders() {
    let orders = [];

    try {
        const savedOrders = JSON.parse(
            localStorage.getItem("faynexOrders") || "[]"
        );

        if (Array.isArray(savedOrders)) {
            orders = savedOrders;
        }
    } catch (error) {
        console.error("Could not read saved orders:", error);
    }

    // Include the latest order if it is not already in the list
    try {
        const lastOrder = JSON.parse(
            localStorage.getItem("faynexLastOrder") || "null"
        );

        if (
            lastOrder &&
            !orders.some(order =>
                order.orderNumber === lastOrder.orderNumber
            )
        ) {
            orders.push(lastOrder);

            localStorage.setItem(
                "faynexOrders",
                JSON.stringify(orders)
            );
        }
    } catch (error) {
        console.error("Could not read the latest order:", error);
    }

    return orders;
}

function renderMyOrders() {
    const currentUser = getCurrentUser();

    if (!ordersContainer || !currentUser) {
        return;
    }

    let orders = SERVER_DATA ? SERVER_DATA.orders : getDemoOrders();

    // Users see only their own orders
    const userOrderNumbers = getUserOrders(currentUser).map(order => order.orderNumber);

    orders = orders.filter(order => userOrderNumbers.includes(order.orderNumber));

    ordersContainer.innerHTML = "";

    // Empty state
    if (orders.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-orders";
        emptyMessage.textContent =
            t("orders.empty");

        ordersContainer.appendChild(emptyMessage);
        return;
    }

    // Show newest orders first
    orders.sort((firstOrder, secondOrder) => {
        return new Date(secondOrder.orderDate || 0)
            - new Date(firstOrder.orderDate || 0);
    });

    orders.forEach(order => {
        ordersContainer.appendChild(createOrderCard(order));
    });
}


// ==================== Cancel Confirmation Modal ====================

// Same look as the order details modal. Calls onConfirm only on "Yes".
function showCancelConfirm(order, onConfirm) {
    let modal = document.getElementById("cancel-confirm-modal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "cancel-confirm-modal";
        modal.className = "order-modal";
        modal.setAttribute("aria-hidden", "true");

        modal.innerHTML = `
            <div
                class="order-modal-content confirm-modal-content"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="cancel-confirm-title"
                aria-describedby="cancel-confirm-text"
                tabindex="-1"
            >

                <div class="order-modal-header">
                    <h2 id="cancel-confirm-title">${t("orders.cancelTitle")}</h2>
                </div>

                <div class="order-modal-body">
                    <p class="confirm-modal-text" id="cancel-confirm-text"></p>
                </div>

                <div class="order-modal-footer">
                    <button type="button" class="confirm-keep-btn">
                        ${t("orders.keepOrder")}
                    </button>

                    <button type="button" class="confirm-cancel-btn">
                        ${t("orders.yesCancel")}
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector(".confirm-keep-btn")
            .addEventListener("click", closeCancelConfirm);

        // Close when clicking outside the modal content
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeCancelConfirm();
            }
        });
    }

    const isCardPaid = order.payBefore && order.paymentStatus === "Paid";

    modal.querySelector("#cancel-confirm-text").textContent = [
        t("orders.cancelQuestion", { number: order.orderNumber }),
        isCardPaid ? t("payment.cancelReturns") : ""
    ].join(" ").trim();

    // Replace the old listener with one for this order
    const yesButton = modal.querySelector(".confirm-cancel-btn");
    yesButton.onclick = function () {
        closeCancelConfirm();
        onConfirm();
    };

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("order-modal-open");
    leaveOrderModal = keepFocusInside(modal);
    modal.querySelector(".confirm-keep-btn").focus();
}


function closeCancelConfirm() {
    const modal = document.getElementById("cancel-confirm-modal");

    if (!modal) {
        return;
    }

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("order-modal-open");
    leaveOrderModal?.();
    leaveOrderModal = null;
}


// Close with Escape key
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCancelConfirm();
    }
});


// ==================== Cancel Order ====================

function cancelCustomerOrder(order) {
    showCancelConfirm(order, function () {
        applyOrderCancel(order.orderNumber);
    });
}


// Refresh the page after an order was cancelled
function showOrderCancelled(order) {

    // Put the products back in stock (products.js)
    changeProductsStock(order.products, +1);

    renderMyOrders();

    // Tell the Profile page to refresh its recent orders
    document.dispatchEvent(new CustomEvent("faynex:orders-changed"));

    showNotification(
        t("orders.cancelled", { number: order.orderNumber }),
        t("orders.cancelledTitle")
    );
}

async function cancelOrderOnServer(orderNumber) {
    try {
        const { order, points } = await sendToServer("POST", `orders/${orderNumber}/cancel`);

        SERVER_DATA.points = points;

        SERVER_DATA.orders = SERVER_DATA.orders.map(function (item) {
            return item.orderNumber === orderNumber ? order : item;
        });

        showOrderCancelled(order);
    } catch (error) {
        showNotification(error.message, t("orders.cannotCancel"), "error");
    }
}

function applyOrderCancel(orderNumber) {

    if (SERVER_DATA) {
        cancelOrderOnServer(orderNumber);
        return;
    }

    const orders = JSON.parse(localStorage.getItem("faynexOrders") || "[]");
    const order = orders.find(item => item.orderNumber === orderNumber);

    // Only pending orders can be cancelled
    if (!order || getOrderStatusClass(order.status) !== "pending") {
        showNotification(
            t("orders.tooLate"),
            t("orders.cannotCancel"),
            "error"
        );
        renderMyOrders();
        return;
    }

    // The used points come back (points.js)
    changeDemoOrderPoints(order, "Cancelled");

    order.status = "Cancelled";
    order.cancelledAt = new Date().toISOString();

    localStorage.setItem("faynexOrders", JSON.stringify(orders));

    // Keep the confirmation page order in sync
    const lastOrder = JSON.parse(localStorage.getItem("faynexLastOrder") || "null");

    if (lastOrder && lastOrder.orderNumber === orderNumber) {
        localStorage.setItem("faynexLastOrder", JSON.stringify(order));
    }

    showOrderCancelled(order);
}


// ==================== Initialize ====================

renderMyOrders();
