/* ==================================================
   FAYNEX - CARD PAYMENTS
   With the server, the customer writes the card on the
   page of PayTabs, in test mode. The demo has no server,
   so its orders have no payment status.
================================================== */


/* ==============================
   1. TEST CARD
   Shown to the visitors, because no real card works
============================== */

const TEST_CARD = { number: "4111 1111 1111 1111", cvv: "123" };


/* ==============================
   2. TEXTS
============================== */

// "Paid", or "" for the orders of the demo
function getPaymentStatusText({ paymentStatus }) {
    return paymentStatus ? t(`paymentStatus.${paymentStatus}`) : "";
}

// "Pay before 06:40 PM, or the order is cancelled."
function getPayBeforeText({ payBefore }) {

    const time = new Date(payBefore).toLocaleTimeString(LANGUAGES[pageLanguage].dateLocale, {
        hour: "2-digit", minute: "2-digit", hour12: true
    });

    return t("payment.payBefore", { time });
}


/* ==============================
   3. OPEN THE PAYMENT PAGE
============================== */

async function openPaymentPage(orderNumber) {

    const { url } = await sendToServer("POST", `orders/${orderNumber}/pay`);

    // Without an address, the order is already paid
    window.location.href = url ?? `order-complete.html?order=${orderNumber}`;
}

// For the "Pay Now" buttons
async function payOrder(orderNumber, button) {

    button.disabled = true;

    try {
        await openPaymentPage(orderNumber);
    } catch (error) {
        showNotification(error.message, t("payment.notCompleted"), "error");
        button.disabled = false;
    }
}
