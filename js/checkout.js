
/* ==============================
   CHECK LOGIN
============================== */

// Orders need an account. login.js brings the user back here.
function sendToCheckoutLogin() {
    window.location.replace("login.html?checkout=true");
}

if (!getCurrentUser()) {
    sendToCheckoutLogin();
}


/* ==============================
   1. CHECKOUT ELEMENTS
============================== */

const checkoutItems = document.getElementById("checkout-items");

const checkoutSubtotal = document.getElementById("checkout-subtotal");
const checkoutDiscountRow = document.getElementById("checkout-discount-row");
const checkoutDiscount = document.getElementById("checkout-discount");
const checkoutShipping = document.getElementById("checkout-shipping");
const checkoutTax = document.getElementById("checkout-tax");
const checkoutTotal = document.getElementById("checkout-total");

const pointsBox = document.getElementById("points-box");
const pointsBalance = document.getElementById("points-balance");
const pointsChoice = document.getElementById("points-choice");
const pointsInput = document.getElementById("points-input");
const useAllPointsButton = document.getElementById("use-all-points");
const checkoutPointsRow = document.getElementById("checkout-points-row");
const checkoutPointsName = document.getElementById("checkout-points-name");
const checkoutPointsDiscount = document.getElementById("checkout-points-discount");
const checkoutComingPoints = document.getElementById("checkout-coming-points");

// How many points the customer uses in this order
let pointsToUse = 0;


/* ==============================
   2. PRICE HELPERS
============================== */

// The cart has the price without tax, and the page shows it with tax
function getCheckoutPrice(price) {
    return addTax(Number(
        String(price).replace(/[^0-9.-]/g, "")
    ) || 0);
}


function formatCheckoutPrice(price) {
    // Shared JOD format from main.js
    return formatCurrency(price);
}


/* ==============================
   3. DISPLAY ORDER SUMMARY
============================== */

function renderCheckout() {

    if (!checkoutItems) {
        return;
    }

    const cart = getCart();

    checkoutItems.innerHTML = "";


    /* Display Products */

    cart.forEach(function (product) {

        const price = getCheckoutPrice(product.price);

        const quantity = Math.max(
            1,
            Math.floor(Number(product.quantity) || 1)
        );

        const item = document.createElement("div");

        item.className = "summary-item checkout-product-item";


        const productInfo = document.createElement("div");

        productInfo.className = "checkout-product-info";


        const productName = document.createElement("span");

        productName.textContent = getItemName(product);


        const productQuantity = document.createElement("small");

        productQuantity.textContent = t("checkout.quantity", { quantity });


        productInfo.appendChild(productName);
        productInfo.appendChild(productQuantity);


        const productPrice = document.createElement("span");

        productPrice.textContent = formatCheckoutPrice(
            price * quantity
        );


        item.appendChild(productInfo);
        item.appendChild(productPrice);

        checkoutItems.appendChild(item);


        /* Display Optional Product Details */

        const optionLines = getOptionLines(product);

        if (optionLines.length > 0) {

            const details = document.createElement("p");

            details.className = "checkout-product-details";

            details.textContent = optionLines.join(" | ");

            checkoutItems.appendChild(details);

        }

    });


    /* Calculate Subtotal */

    const subtotal = cart.reduce(function (sum, product) {

        const price = getCheckoutPrice(product.price);

        const quantity = Math.max(
            1,
            Math.floor(Number(product.quantity) || 1)
        );

        return sum + price * quantity;

    }, 0);


    updateCheckoutSummary(subtotal);

}


/* ==============================
   4. UPDATE ORDER TOTALS
============================== */

function updateCheckoutSummary(subtotal) {

    renderPointsBox(subtotal);

    const { discount, shipping, tax, total } =
        getOrderTotals(subtotal, getSavedCoupon()?.percent ?? 0, getPointsValue(pointsToUse));


    checkoutPointsRow.hidden = pointsToUse === 0;
    checkoutPointsName.textContent = t("points.used", { points: pointsToUse });
    checkoutPointsDiscount.textContent = formatCheckoutPrice(-getPointsValue(pointsToUse));

    showComingPoints(checkoutComingPoints, total);


    if (checkoutSubtotal) {

        checkoutSubtotal.textContent =
            formatCheckoutPrice(subtotal);

    }


    if (checkoutDiscountRow && checkoutDiscount) {

        checkoutDiscountRow.hidden = discount === 0;

        checkoutDiscount.textContent =
            formatCheckoutPrice(-discount);

    }


    if (checkoutShipping) {

        checkoutShipping.textContent =
            shipping === 0
                ? t("common.free")
                : formatCheckoutPrice(shipping);

    }


    if (checkoutTax) {

        checkoutTax.textContent =
            formatCheckoutPrice(tax);

    }


    if (checkoutTotal) {

        checkoutTotal.textContent =
            formatCheckoutPrice(total);

    }

}


/* ==============================
   USE POINTS (points.js)
============================== */

function getMostPointsNow(subtotal) {

    // The coupon is taken off first
    const { total } = getOrderTotals(subtotal, getSavedCoupon()?.percent ?? 0);

    return getMostPoints(getMyPoints().balance, total);
}

function renderPointsBox(subtotal) {

    const { balance } = getMyPoints();
    const mostPoints = getMostPointsNow(subtotal);

    // The cart or the coupon may have changed
    pointsToUse = Math.min(pointsToUse, mostPoints);

    pointsBox.hidden = !getPointsSettings().isActive || balance <= 0;
    pointsChoice.hidden = mostPoints === 0;

    pointsBalance.textContent = mostPoints === 0
        ? t("points.cannotUse", { count: balance })
        : t("points.canUse", { count: balance, most: mostPoints });

    pointsInput.max = mostPoints;
    pointsInput.value = pointsToUse;
}

function usePoints(points) {

    const subtotal = getCheckoutSubtotal(getCart());

    // Only hundreds, and not more than the order takes
    const hundreds = Math.floor((Number(points) || 0) / POINTS_STEP) * POINTS_STEP;

    pointsToUse = Math.max(0, Math.min(hundreds, getMostPointsNow(subtotal)));

    updateCheckoutSummary(subtotal);
}

pointsInput.addEventListener("change", function () {
    usePoints(pointsInput.value);
});

// Enter chooses the points, and does not place the order
pointsInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        usePoints(pointsInput.value);
    }
});

useAllPointsButton.addEventListener("click", function () {
    usePoints(Infinity);
});


/* ==============================
   5. HANDLE PLACE ORDER
============================== */

const checkoutForm = document.getElementById("checkout-form");

function getCheckoutSubtotal(cart) {
    return cart.reduce(function (sum, product) {
        return sum + getCheckoutPrice(product.price) * (Number(product.quantity) || 1);
    }, 0);
}

// The server checks the stock, calculates the total, and empties the cart
function sendOrderToServer(order) {
    return runFormTask(checkoutForm, t("checkout.notPlaced"), async function () {

        await waitForSaves();

        let savedOrder;

        try {
            ({ order: savedOrder } = await sendToServer("POST", "orders", order));
        } catch (error) {

            // The admin stopped the coupon: show the total without it
            if (error.code === "INVALID_COUPON") {
                saveCoupon(null);
                renderCheckout();
            }

            // The points were used in another tab
            if (error.code === "WRONG_POINTS") {
                pointsToUse = 0;
                renderCheckout();
            }

            throw error;
        }

        saveCoupon(null);

        if (savedOrder.canPay) {
            try {
                await openPaymentPage(savedOrder.orderNumber);
                return;
            } catch {
                // The order is saved, and its page has a button to try again
            }
        }

        window.location.href = `order-complete.html?order=${savedOrder.orderNumber}`;
    });
}


if (checkoutForm) {

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();


        /* Validate Form */

        // Card number, expiry and CVV rules (section 7)
        validateCardFields();

        if (!checkoutForm.checkValidity()) {

            checkoutForm.reportValidity();

            return;

        }


        /* Get Current Cart */

        const cart = getCart();


        /* Check Stock (products.js) */

        // A cart from before the limit
        const tooMany = cart.find(item => countPieces(cart, item.name) > MAX_PIECES);

        if (tooMany) {
            showTooManyPieces(tooMany);
            return;
        }

        const stockProblems = getStockProblems(cart);

        if (stockProblems.length > 0) {

            const problem = stockProblems[0];

            if (problem.unavailable) {

                showNotification(
                    t("checkout.notAvailable", { name: problem.name }),
                    t("checkout.notAvailableTitle"),
                    "error"
                );

                return;

            }

            showNotification(
                problem.stock === 0
                    ? t("checkout.outOfStock", { name: problem.name })
                    : t("checkout.onlyLeft", { name: problem.name, stock: problem.stock }),
                t("checkout.notEnoughStock"),
                "error"
            );

            return;

        }


        /* Get Billing Information */

        const firstName = checkoutForm.elements.firstName.value.trim();

        const lastName = checkoutForm.elements.lastName.value.trim();

        const email = checkoutForm.querySelector(
            'input[type="email"]'
        ).value.trim();

        const phone = checkoutForm.querySelector(
            "#phone"
        ).value.trim();


        /* Get Shipping Information */

        const country = checkoutForm.querySelector(
            "#country"
        ).value;

        const governorate = checkoutForm.elements.governorate.value;

        const streetAddress = checkoutForm.elements.streetAddress.value.trim();
        const apartment = checkoutForm.elements.apartment.value.trim();
        const zipCode = checkoutForm.elements.zipCode.value.trim();


        /* Get Payment Method */

        const selectedPayment = checkoutForm.querySelector(
            'input[name="payment"]:checked'
        );

        // The orders are saved in English
        const paymentMethod = selectedPayment?.value === "cod" ? "Cash on Delivery" : "Credit / Debit Card";


        /* Calculate Order Totals */

        const coupon = getSavedCoupon();

        const { subtotal, discount, shipping, tax, total } =
            getOrderTotals(getCheckoutSubtotal(cart), coupon?.percent ?? 0, getPointsValue(pointsToUse));


        /* Send the Order to the Server */

        // The card details are never sent
        if (SERVER_DATA) {
            sendOrderToServer({
                customer: { firstName, lastName, email, phone },
                shippingAddress: { country, governorate, streetAddress, apartment, zipCode },
                paymentMethod: selectedPayment?.value === "cod" ? "CashOnDelivery" : "Card",
                coupon: coupon?.code ?? "",
                points: pointsToUse,
                expectedTotal: total
            });

            return;
        }


        /* Link the Order to the Logged In User */

        const currentUser = getCurrentUser();

        // Logged out in another tab
        if (!currentUser) {
            sendToCheckoutLogin();
            return;
        }


        /* Generate Sequential Order Number */

        const orderCounter =
            Number(localStorage.getItem("faynexOrderCounter") || 0) + 1;


        /* Create Order */

        const order = {

            orderNumber: "FYN-" + orderCounter,

            orderDate: new Date().toISOString(),

            userId: currentUser.id,

            customer: {
                firstName,
                lastName,
                email,
                phone
            },

            shippingAddress: {
                country,
                governorate,
                streetAddress,
                apartment,
                zipCode
            },

            paymentMethod,

            coupon: coupon?.code ?? "",

            // Orders keep the price the customer paid, with tax
            products: cart.map(product => ({
                ...product,
                price: getCheckoutPrice(product.price),
                cost: findVariant(getProductById(product.id), product).cost ?? null
            })),

            subtotal,
            discount,
            shipping,
            tax,
            total,

            pointsUsed: pointsToUse,
            pointsDiscount: getPointsValue(pointsToUse),
            pointsEarned: getEarnedPoints(total),

            status: "Pending"

        };


        /* Save Order Counter */

        localStorage.setItem(
            "faynexOrderCounter",
            orderCounter
        );


        /* Save All Orders */

        const savedOrders = JSON.parse(
            localStorage.getItem("faynexOrders") || "[]"
        );


        /* Preserve the Previous Order if Needed */

        const previousOrderData = localStorage.getItem("faynexLastOrder");

        if (previousOrderData) {

            const previousOrder = JSON.parse(previousOrderData);

            const previousOrderExists = savedOrders.some(
                savedOrder =>
                    savedOrder.orderNumber === previousOrder.orderNumber
            );

            if (
                previousOrder.orderNumber &&
                !previousOrderExists
            ) {

                savedOrders.push(previousOrder);

            }

        }


        /* Add the New Order */

        savedOrders.push(order);


        /* Store the Orders List */

        localStorage.setItem(
            "faynexOrders",
            JSON.stringify(savedOrders)
        );


        /* Save Last Order for Confirmation Page */

        localStorage.setItem(
            "faynexLastOrder",
            JSON.stringify(order)
        );


        /* Take the Ordered Products From Stock (products.js) */

        changeProductsStock(cart, -1);


        /* Take the Used Points (points.js) */

        useDemoOrderPoints(order);


        /* Clear Cart and Coupon */

        saveCart([]);
        saveCoupon(null);


        /* Redirect to Confirmation Page */

        window.location.href = "order-complete.html";

    });

}


/* ==============================
   6. PAYMENT METHOD TOGGLE
============================== */

const paymentMethods = document.querySelectorAll(
    'input[name="payment"]'
);

const cardDetails = document.getElementById("card-details");

const cardholderName = document.getElementById("cardholder-name");
const cardNumber = document.getElementById("card-number");
const cardExpiry = document.getElementById("card-expiry");
const cardCVV = document.getElementById("card-cvv");


const testPayment = document.getElementById("test-payment");

// The store works without PayTabs, and then there is only cash on delivery
if (SERVER_DATA && !SERVER_DATA.hasCardPayments) {
    document.querySelector('input[name="payment"][value="card"]').closest("label").remove();
    document.querySelector('input[name="payment"][value="cod"]').checked = true;
}

document.getElementById("test-payment-text").textContent = t("payment.testText", TEST_CARD);

function updatePaymentMethod() {

    const selectedPayment = document.querySelector(
        'input[name="payment"]:checked'
    );

    const isCard = selectedPayment?.value === "card";

    // Only the demo asks for the card on this page
    const isCardPayment = isCard && !SERVER_DATA;

    testPayment.hidden = !isCard || !SERVER_DATA;


    /* Show or hide card details */

    if (cardDetails) {

        cardDetails.hidden = !isCardPayment;

    }


    /* Update required fields */

    if (cardholderName) {
        cardholderName.required = isCardPayment;
    }

    if (cardNumber) {
        cardNumber.required = isCardPayment;
    }

    if (cardExpiry) {
        cardExpiry.required = isCardPayment;
    }

    if (cardCVV) {
        cardCVV.required = isCardPayment;
    }

}


/* Listen for payment method changes */

paymentMethods.forEach(function (method) {

    method.addEventListener("change", updatePaymentMethod);

});


/* Initialize selected payment method */

updatePaymentMethod();


/* ==============================
   7. CARD VALIDATION
   Demo only: the card is checked in the browser,
   no money is taken and the card is not saved.
============================== */

// Luhn check: the standard test that a card number is real-looking
function isValidCardNumber(digits) {

    if (!/^\d{13,16}$/.test(digits)) {
        return false;
    }

    let sum = 0;

    digits.split("").reverse().forEach(function (digit, index) {

        let value = Number(digit);

        if (index % 2 === 1) {
            value *= 2;

            if (value > 9) {
                value -= 9;
            }
        }

        sum += value;
    });

    return sum % 10 === 0;
}


// MM/YY, valid month, and not in the past
function isValidExpiry(value) {

    const match = /^(\d{2})\/(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);

    if (month < 1 || month > 12) {
        return false;
    }

    const today = new Date();

    // The card works until the end of its expiry month
    const endOfExpiryMonth = new Date(year, month, 1);

    return endOfExpiryMonth > today;
}


// Set a message on each card field that is wrong
function validateCardFields() {

    const isCardPayment = !SERVER_DATA
        && document.querySelector('input[name="payment"]:checked')?.value === "card";

    const fields = [cardholderName, cardNumber, cardExpiry, cardCVV];

    fields.forEach(field => field?.setCustomValidity(""));

    if (!isCardPayment) {
        return;
    }

    if (cardholderName && cardholderName.value.trim().length < 3) {
        cardholderName.setCustomValidity(t("checkout.enterCardName"));
    }

    if (cardNumber && !isValidCardNumber(cardNumber.value.replace(/\s/g, ""))) {
        cardNumber.setCustomValidity(t("checkout.enterCardNumber"));
    }

    if (cardExpiry && !isValidExpiry(cardExpiry.value)) {
        cardExpiry.setCustomValidity(t("checkout.enterExpiryDate"));
    }

    if (cardCVV && !/^\d{3,4}$/.test(cardCVV.value)) {
        cardCVV.setCustomValidity(t("checkout.enterCvv"));
    }
}


/* Format while typing */

// "4242424242424242" -> "4242 4242 4242 4242"
cardNumber?.addEventListener("input", function () {
    const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
    cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    cardNumber.setCustomValidity("");
});

// "1230" -> "12/30"
cardExpiry?.addEventListener("input", function () {
    const digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
    cardExpiry.value = digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
    cardExpiry.setCustomValidity("");
});

// Numbers only
cardCVV?.addEventListener("input", function () {
    cardCVV.value = cardCVV.value.replace(/\D/g, "").slice(0, 4);
    cardCVV.setCustomValidity("");
});

cardholderName?.addEventListener("input", function () {
    cardholderName.setCustomValidity("");
});


/* ==============================
   8. FILL LOGGED IN USER DATA
============================== */

function fillCheckoutUserData() {

    const user = getCurrentUser();

    if (!user || !checkoutForm) {
        return;
    }

    const userFields = [
        { input: checkoutForm.elements.firstName, value: user.firstName },
        { input: checkoutForm.elements.lastName, value: user.lastName },
        { input: checkoutForm.querySelector('input[type="email"]'), value: user.email },
        { input: checkoutForm.querySelector("#phone"), value: user.phone }
    ];

    // Fill only empty fields
    userFields.forEach(function (field) {
        if (field.input && !field.input.value && field.value) {
            field.input.value = field.value;
        }
    });
}


/* ==============================
   9. INITIALIZE CHECKOUT
============================== */

// Nothing to pay for, for example with the Back button after an order
function leaveEmptyCheckout() {
    if (getCurrentUser() && getCart().length === 0) {
        window.location.replace("cart.html");
    }
}

leaveEmptyCheckout();

// The browser can keep the whole page, and then the scripts do not run again
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        leaveEmptyCheckout();
    }
});

renderCheckout();

// The admin may have stopped the coupon
updateSavedCoupon().then(function (isChanged) {
    if (isChanged) {
        renderCheckout();
    }
});

// Products from another page or device arrived (main.js)
document.addEventListener("faynex:cart-changed", renderCheckout);
fillCheckoutUserData();
