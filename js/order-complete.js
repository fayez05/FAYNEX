
/* ==============================
   1. GET ORDER ELEMENTS
============================== */

const orderNumberElement = document.getElementById("order-number");
const orderDateElement = document.getElementById("order-date");
const orderStatusElement = document.getElementById("order-status");


/* ==============================
   2. GET SAVED ORDER
============================== */

// With the server, the newest order of the customer
const lastOrder = SERVER_DATA
    ? SERVER_DATA.orders[0]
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
