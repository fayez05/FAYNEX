
/* ==============================
   1. GET ORDER ELEMENTS
============================== */

const orderNumberElement = document.getElementById("order-number");
const orderDateElement = document.getElementById("order-date");
const orderStatusElement = document.getElementById("order-status");


/* ==============================
   2. GET SAVED ORDER
============================== */

const shownOrderNumber = new URLSearchParams(window.location.search).get("order");

// With the server, the order in the address, or the newest one
const lastOrder = SERVER_DATA
    ? SERVER_DATA.orders.find(order => order.orderNumber === shownOrderNumber) ?? SERVER_DATA.orders[0]
    : JSON.parse(localStorage.getItem("faynexLastOrder") || "null");


/* ==============================
   3. DISPLAY ORDER INFORMATION
============================== */

if (lastOrder) {

    const order = lastOrder;


    /* Display Order Number */

    if (orderNumberElement) {

        orderNumberElement.textContent =
            order.orderNumber
                ? t("orders.number", { number: order.orderNumber })
                : t("common.notAvailable");

    }


    /* Display Order Date */

    if (orderDateElement && order.orderDate) {

        const date = new Date(order.orderDate);

        orderDateElement.textContent = formatDate(date, {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

    } else if (orderDateElement) {

        orderDateElement.textContent = t("common.notAvailable");

    }


    /* Display Order Status */

    if (orderStatusElement) {

        orderStatusElement.textContent = getStatusText(order.status);

    }

} else {

    /* No Order Found */

    if (orderNumberElement) {

        orderNumberElement.textContent = t("orderComplete.notFound");

    }

    if (orderDateElement) {

        orderDateElement.textContent = t("common.notAvailable");

    }

    if (orderStatusElement) {

        orderStatusElement.textContent = t("common.notAvailable");

    }

}


/* ==============================
   4. CARD PAYMENT (payments.js)
============================== */

const completeIcon = document.getElementById("complete-icon");
const completeTitle = document.getElementById("complete-title");
const completeText = document.getElementById("complete-text");
const payAgainButton = document.getElementById("pay-again");

const PAYMENT_CHECKS = 3;
const TIME_BETWEEN_CHECKS = 2000;

// state: waiting, paid, or unpaid
function showPaymentState(state, icon, title, text) {
    completeIcon.className = `success-icon payment-${state}`;
    completeIcon.querySelector("i").className = `fa-solid ${icon}`;
    completeTitle.textContent = title;
    completeText.textContent = text;
}

function showPayment(order) {

    orderStatusElement.textContent = getStatusText(order.status);
    payAgainButton.hidden = !order.canPay;

    if (order.paymentStatus === "Paid") {
        showPaymentState("paid", "fa-circle-check",
            t("orderComplete.orderPlacedSuccessfully"), t("payment.paidText"));
        return;
    }

    if (order.paymentStatus === "Refunded") {
        showPaymentState("unpaid", "fa-rotate-left", t("payment.refunded"), t("payment.refundedText"));
        return;
    }

    showPaymentState("unpaid", "fa-circle-exclamation",
        t("payment.notCompleted"), order.canPay ? getPayBeforeText(order) : t("payment.orderCancelled"));
}

async function checkPayment(order) {

    showPaymentState("waiting", "fa-clock", t("payment.checking"), t("payment.checkingText"));

    try {
        let result;

        // The answer of PayTabs can come some seconds after the customer
        for (let tries = 1; tries <= PAYMENT_CHECKS; tries++) {
            result = await sendToServer("POST", `orders/${order.orderNumber}/check-payment`);

            if (!result.order.canPay || tries === PAYMENT_CHECKS) {
                break;
            }

            await new Promise(resolve => setTimeout(resolve, TIME_BETWEEN_CHECKS));
        }

        showPayment(result.order);
    } catch (error) {
        showPayment(order);
        showNotification(error.message, t("payment.notCompleted"), "error");
    }
}

// Only the orders with a card have a time to pay
if (lastOrder?.payBefore) {

    payAgainButton.addEventListener("click", function () {
        payOrder(lastOrder.orderNumber, payAgainButton);
    });

    if (lastOrder.canPay) {
        checkPayment(lastOrder);
    } else {
        showPayment(lastOrder);
    }
}
